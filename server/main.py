"""Team Flow 서버 (FastAPI).

실행 (teamflow-service 폴더에서):
    uvicorn server.main:app --reload        → 브라우저에서 http://127.0.0.1:8000

- /api/...    : 로그인, 기록 주고받기(동기화), 동료평가 집계
- 나머지 주소 : web 폴더의 화면을 그대로 보여 줍니다.
"""
import json
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone

import uuid
from urllib.parse import quote

from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, Request, Response, UploadFile
from fastapi.responses import JSONResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

import time

from . import ai, auth, rules
from .db import ROOT, Base, SessionLocal, engine, get_db
from .models import Counter, Course, Evaluation, FileBlob, Item, User, UserState

VERSION = "1.0.0"
WEB_DIR = ROOT / "web"
MAX_ITEM = 200_000       # 기록 한 건 최대 크기 (글자 수)
MAX_PERSONAL = 600_000   # 개인 설정 최대 크기
MAX_CHANGES = 300        # 한 번에 보낼 수 있는 변경 수


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if os.environ.get("RENDER") and not os.environ.get("DATABASE_URL"):
        print("[Team Flow] 경고: DATABASE_URL 이 없어 임시 SQLite 를 씁니다. 서버가 잠들면 기록이 사라져요. render.yaml 의 데이터베이스 설정을 확인하세요.")
    Base.metadata.create_all(engine)
    if os.environ.get("AUTO_SEED", "1") == "1":  # DB가 비어 있거나 예시 데이터 판이 바뀌면 계정과 예시 기록을 만듭니다
        from .seed import ensure_seed
        rows = ensure_seed(demo=os.environ.get("DEMO_DATA", "1") == "1")
        if rows:
            print(f"[Team Flow] 계정 {len(rows)}개와 예시 기록을 만들었어요 (교수 prof01, 학생 stu01~).")
    with SessionLocal() as db:
        rules.load_term_shift(db)
    yield


app = FastAPI(title="Team Flow", version=VERSION, lifespan=lifespan,
              docs_url="/api/docs", openapi_url="/api/openapi.json")


@app.middleware("http")
async def security_headers(request: Request, call_next):
    res = await call_next(request)
    res.headers.setdefault("X-Content-Type-Options", "nosniff")
    res.headers.setdefault("Referrer-Policy", "same-origin")
    if request.url.path.startswith("/api/"):
        res.headers["Cache-Control"] = "no-store"
    return res


# ---------------- 공통 ----------------
def next_rev(db: Session) -> int:
    c = db.get(Counter, "rev", with_for_update=True)
    if c is None:
        c = Counter(name="rev", value=0)
        db.add(c)
    c.value += 1
    db.flush()
    return c.value


def current_rev(db: Session) -> int:
    c = db.get(Counter, "rev")
    return c.value if c else 0


def schedule_overrides(db: Session, acc: rules.Access) -> dict:
    out = {}
    for it in db.query(Item).filter(Item.kind == "course", Item.deleted.is_(False),
                                    Item.scope.in_([rules.course_scope(c) for c in acc.courses])).all():
        try:
            out[it.scope[7:]] = json.loads(it.data)
        except ValueError:
            pass
    return out


def course_payload(acc: rules.Access) -> list[dict]:
    """화면의 COURSE_SEED 형식. 학생에게는 자기 팀만 보냅니다."""
    out = []
    for c in acc.courses.values():
        teams = [t for t in c.teams if acc.prof or t.id in acc.teams]
        out.append({
            "id": c.id, "name": c.name, "term": c.term, "start": c.start, "end": c.end,
            "mid": [c.mid_from, c.mid_to], "fin": [c.fin_from, c.fin_to], "extraOn": c.extra_on,
            "extraWeeks": json.loads(c.extra_weeks or "[]"), "ended": c.ended,
            "teams": [{"id": t.id, "name": t.name, "topic": t.topic, "live": True,
                       "members": [m.user.name for m in t.members]} for t in teams],
        })
    return out


def projects_payload(acc: rules.Access) -> list[dict]:
    """학생: 내 팀 목록. 교수: 담당 과목의 팀 (화면 내부 계산용)."""
    return [{"id": t.id, "name": t.topic, "team": t.name, "course": t.course.name, "courseId": t.course_id,
             "due": t.due, "term": t.course.term, "ended": t.course.ended or None,
             "members": [m.user.name for m in t.members]}
            for t in acc.teams.values()]


def item_out(acc: rules.Access, it: Item) -> dict:
    data = None if it.deleted else rules.sanitize(acc, it.kind, it.key, json.loads(it.data))
    return {"scope": it.scope, "kind": it.kind, "key": it.key, "data": data, "rev": it.rev}


def readable_items(db: Session, acc: rules.Access, since: int | None) -> list[dict]:
    q = db.query(Item).filter(Item.scope.in_(acc.scopes()))
    q = q.filter(Item.rev > since) if since is not None else q.filter(Item.deleted.is_(False))
    return [item_out(acc, it) for it in q.order_by(Item.rev).all() if acc.can_read(it.scope, it.kind)]


def final_flags(db: Session, acc: rules.Access) -> dict:
    ov = schedule_overrides(db, acc)
    return {cid: rules.final_closed(c, ov.get(cid)) for cid, c in acc.courses.items()}


def evals_payload(db: Session, acc: rules.Access):
    return rules.prof_evals(db, acc, schedule_overrides(db, acc)) if acc.prof else None


def me_payload(user: User) -> dict:
    return {"id": user.id, "loginId": user.login_id, "name": user.name, "role": user.role,
            "mustChangePassword": user.must_change_pw, "consented": user.consent_at is not None}


# ---------------- 로그인 ----------------
class LoginIn(BaseModel):
    login_id: str = Field(min_length=1, max_length=40)
    password: str = Field(min_length=1, max_length=200)


class PasswordIn(BaseModel):
    current: str = Field(min_length=1, max_length=200)
    new: str = Field(min_length=8, max_length=200)


@app.get("/api/health")
def health():
    return {"ok": True, "version": VERSION}


@app.post("/api/login")
def login(body: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)):
    login_id = body.login_id.strip()
    if auth.too_many_fails(request, login_id):
        raise HTTPException(429, "로그인을 여러 번 실패했어요. 5분 뒤에 다시 시도해 주세요.")
    user = db.query(User).filter_by(login_id=login_id).first()
    if not user or not auth.verify_password(body.password, user.pw_hash):
        auth.record_fail(request, login_id)
        raise HTTPException(401, "아이디 또는 비밀번호가 맞지 않아요.")
    auth.clear_fails(request, login_id)
    token = auth.create_session(db, user)
    secure = request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https"
    response.set_cookie(auth.COOKIE, token, max_age=auth.SESSION_DAYS * 86400,
                        httponly=True, samesite="lax", secure=secure, path="/")
    return me_payload(user)


@app.post("/api/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    auth.delete_session(db, request.cookies.get(auth.COOKIE))
    response.delete_cookie(auth.COOKIE, path="/")
    return {"ok": True}


@app.get("/api/me")
def me(user: User = Depends(auth.current_user)):
    return me_payload(user)


@app.post("/api/password")
def change_password(body: PasswordIn, user: User = Depends(auth.current_user), db: Session = Depends(get_db)):
    if not auth.verify_password(body.current, user.pw_hash):
        raise HTTPException(400, "지금 비밀번호가 맞지 않아요.")
    if body.new == body.current:
        raise HTTPException(400, "새 비밀번호는 지금 비밀번호와 달라야 해요.")
    user.pw_hash = auth.hash_password(body.new)
    user.must_change_pw = False
    db.commit()
    return {"ok": True}


@app.post("/api/consent")
def consent(user: User = Depends(auth.current_user), db: Session = Depends(get_db)):
    if user.consent_at is None:
        user.consent_at = datetime.now(timezone.utc)
        db.commit()
    return {"ok": True}


# ---------------- 화면 데이터 ----------------
@app.get("/api/bootstrap")
def bootstrap(user: User = Depends(auth.current_user), db: Session = Depends(get_db)):
    """로그인 직후 한 번: 내 정보 + 수업·팀 + 개인 설정 + 볼 수 있는 기록 전체."""
    acc = rules.Access(db, user)
    st = db.get(UserState, user.id)
    return {
        "me": me_payload(user),
        "today": rules.today(),
        "courses": course_payload(acc),
        "projects": projects_payload(acc),
        "personal": json.loads(st.data) if st else None,
        "rev": current_rev(db),
        "items": readable_items(db, acc, None),
        "final": final_flags(db, acc),
        "evals": evals_payload(db, acc),
    }


@app.get("/api/sync")
def sync_pull(since: int = Query(0, ge=0), user: User = Depends(auth.current_user), db: Session = Depends(get_db)):
    """since 번호 이후에 바뀐 기록만 (몇 초마다 불러요)."""
    acc = rules.Access(db, user)
    items = readable_items(db, acc, since)
    return {"rev": current_rev(db), "items": items, "final": final_flags(db, acc),
            "evals": evals_payload(db, acc) if items or since == 0 else None}


class Change(BaseModel):
    scope: str = Field(max_length=80)
    kind: str = Field(max_length=20)
    key: str = Field(max_length=120)
    data: dict | None = None  # None = 삭제


class SyncIn(BaseModel):
    changes: list[Change] = Field(max_length=MAX_CHANGES)


@app.post("/api/sync")
def sync_push(body: SyncIn, user: User = Depends(auth.current_user), db: Session = Depends(get_db)):
    """화면에서 바뀐 기록을 받아 규칙을 검사한 뒤 저장합니다."""
    acc = rules.Access(db, user)
    results = []
    for ch in body.changes:
        it = db.query(Item).filter_by(scope=ch.scope, kind=ch.kind, key=ch.key).first()
        old = json.loads(it.data) if it and not it.deleted else None
        raw = json.dumps(ch.data, ensure_ascii=False) if ch.data is not None else None
        err = None
        if raw is not None and len(raw) > MAX_ITEM:
            err = "기록이 너무 커요."
        err = err or rules.check_write(acc, ch.scope, ch.kind, ch.key, ch.data, old)
        if err:
            results.append({"key": ch.key, "kind": ch.kind, "scope": ch.scope, "ok": False, "error": err,
                            "item": item_out(acc, it) if it else None})
            continue
        if old is None and ch.data is None:
            results.append({"key": ch.key, "ok": True})
            continue
        if ch.data is not None and old == ch.data:
            results.append({"key": ch.key, "ok": True})
            continue
        rev = next_rev(db)
        if it is None:
            it = Item(scope=ch.scope, kind=ch.kind, key=ch.key)
            db.add(it)
        it.data = raw if raw is not None else it.data
        it.deleted = ch.data is None
        it.author_id = user.id
        it.rev = rev
        it.updated_at = datetime.now(timezone.utc)
        if ch.kind == "gprofile" and ch.data is not None:
            record_evaluations(db, acc, ch.scope[5:], ch.data)
        results.append({"key": ch.key, "ok": True, "rev": rev})
    db.commit()
    return {"rev": current_rev(db), "results": results}


def record_evaluations(db: Session, acc: rules.Access, team_id: str, profile: dict):
    """학생 성장 기록에 들어 있는 동료평가 제출을 따로 저장합니다 (교수 집계용, 원문은 공개하지 않음)."""
    team = acc.teams.get(team_id)
    if team is None:
        return
    course = team.course
    ov = schedule_overrides(db, acc).get(course.id)
    status = rules.rounds(course, ov)
    members = set(acc.team_members.get(team_id, [])) - {acc.user.name}
    for phase, sub in (profile.get("evaluation") or {}).items():
        if not isinstance(sub, dict) or not isinstance(sub.get("responses"), dict):
            continue
        locked = status.get(phase) == "closed" or (phase == "최종" and course.final_closed)
        ev = db.query(Evaluation).filter_by(team_id=team_id, rater_id=acc.user.id, phase=phase).first()
        if ev and locked:
            continue  # 마감된 평가는 바꿀 수 없음
        data = {"responses": {k: v for k, v in sub["responses"].items() if k in members},
                "team": sub.get("team"), "secs": sub.get("secs"), "quick": bool(sub.get("quick")),
                "note": sub.get("note", ""), "time": sub.get("time", "")}
        if ev is None:
            db.add(Evaluation(team_id=team_id, rater_id=acc.user.id, phase=phase,
                              data=json.dumps(data, ensure_ascii=False)))
        else:
            ev.data = json.dumps(data, ensure_ascii=False)
            ev.submitted_at = datetime.now(timezone.utc)
    db.flush()


# ---------------- 결과물 파일 ----------------
# 파일 내용은 file_blobs 표에, 이름·설명 같은 정보는 items 표(kind=file, scope=팀)에 저장해요.
# 그래서 '누가 볼 수 있는지'는 다른 팀 기록과 똑같이 rules.py 가 정합니다 (팀원 + 담당 교수).
MAX_FILE = 10 * 1024 * 1024   # 파일 하나 최대 10 MB
MAX_FILES = 5                 # 한 번에 5개까지
INLINE_TYPES = {"image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml", "application/pdf",
                "text/plain", "text/markdown", "text/csv"}


def _file_item(db: Session, acc: rules.Access, fid: str) -> Item:
    it = db.query(Item).filter_by(kind="file", key=fid, deleted=False).first()
    if it is None or not acc.can_read(it.scope, "file"):
        raise HTTPException(404, "파일을 찾을 수 없어요.")
    return it


@app.post("/api/files")
async def upload_files(team: str = Form(..., max_length=20), task: str = Form(..., max_length=120),
                       description: str = Form("", max_length=300), files: list[UploadFile] = File(default=[]),
                       url: str = Form("", max_length=500), link_title: str = Form("", max_length=100),
                       user: User = Depends(auth.current_user), db: Session = Depends(get_db)):
    """학생: 작업에 결과물 파일을 올려요. 같은 팀원과 담당 교수가 볼 수 있어요."""
    acc = rules.Access(db, user)
    if acc.prof:
        raise HTTPException(403, "교수 계정은 결과물을 올릴 수 없어요.")
    if team not in acc.teams:
        raise HTTPException(403, "이 팀에 올릴 수 없어요.")
    scope = rules.team_scope(team)
    if not db.query(Item).filter_by(scope=scope, kind="task", key=task, deleted=False).first():
        raise HTTPException(404, "작업을 찾을 수 없어요.")
    files = [f for f in files if f.filename]
    url = url.strip()
    if url and not url.lower().startswith(("https://", "http://")):
        raise HTTPException(400, "http 또는 https로 시작하는 공유 주소를 넣어 주세요.")
    if (not files and not url) or len(files) > MAX_FILES:
        raise HTTPException(400, f"파일(한 번에 {MAX_FILES}개까지)이나 공유 링크를 넣어 주세요.")
    old = [json.loads(i.data) for i in db.query(Item).filter_by(scope=scope, kind="file", deleted=False).all()]
    out = []
    for f in files:
        data = await f.read(MAX_FILE + 1)
        if len(data) > MAX_FILE:
            raise HTTPException(413, f"{f.filename}: 10 MB보다 큰 파일은 올릴 수 없어요. 공유 링크를 써 주세요.")
        name = os.path.basename((f.filename or "파일").replace("\\", "/"))[:120] or "파일"
        mime = (f.content_type or "application/octet-stream")[:120]
        if name.lower().endswith(".md"):
            mime = "text/markdown"
        version = 1 + sum(1 for o in old + [json.loads(x["raw"]) for x in out] if o.get("task") == task and o.get("name") == name)
        fid = "f" + uuid.uuid4().hex[:16]
        db.add(FileBlob(id=fid, mime=mime, size=len(data), data=data))
        meta = {"id": fid, "task": task, "name": name, "type": mime, "size": len(data), "description": description.strip(),
                "author": user.name, "created": int(time.time() * 1000), "version": version}
        raw = json.dumps(meta, ensure_ascii=False)
        it = Item(scope=scope, kind="file", key=fid, data=raw, author_id=user.id, rev=next_rev(db),
                  updated_at=datetime.now(timezone.utc))
        db.add(it)
        out.append({"raw": raw, "it": it})
    if url:  # 공유 링크 (파일 내용 없이 주소만)
        fid = "f" + uuid.uuid4().hex[:16]
        meta = {"id": fid, "task": task, "name": link_title.strip() or url.split("/")[2][:100], "url": url,
                "description": description.strip(), "author": user.name, "created": int(time.time() * 1000), "version": 1}
        it = Item(scope=scope, kind="file", key=fid, data=json.dumps(meta, ensure_ascii=False), author_id=user.id,
                  rev=next_rev(db), updated_at=datetime.now(timezone.utc))
        db.add(it)
        out.append({"raw": it.data, "it": it})
    db.commit()
    return {"ok": True, "items": [item_out(acc, x["it"]) for x in out]}


@app.get("/api/files/{fid}")
def download_file(fid: str, download: int = 0, user: User = Depends(auth.current_user), db: Session = Depends(get_db)):
    """파일 내려받기·미리보기. 그 팀의 기록을 볼 수 있는 사람만 받을 수 있어요."""
    acc = rules.Access(db, user)
    meta = json.loads(_file_item(db, acc, fid).data)
    if meta.get("url"):
        raise HTTPException(400, "공유 링크는 원래 주소에서 열어 주세요.")
    blob = db.get(FileBlob, fid)
    if blob is None:
        raise HTTPException(404, "파일 내용이 없어요.")
    mime = blob.mime if blob.mime in INLINE_TYPES else "application/octet-stream"
    if mime.startswith("text/"):
        mime += "; charset=utf-8"
    how = "attachment" if download or blob.mime not in INLINE_TYPES else "inline"
    return Response(blob.data, media_type=mime, headers={
        "Content-Disposition": f"{how}; filename*=UTF-8''{quote(meta.get('name') or 'file')}",
        "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
        "Cache-Control": "private, max-age=600"})


@app.delete("/api/files/{fid}")
def delete_file(fid: str, user: User = Depends(auth.current_user), db: Session = Depends(get_db)):
    """올린 사람만 지울 수 있어요."""
    acc = rules.Access(db, user)
    it = _file_item(db, acc, fid)
    if it.author_id != user.id:
        raise HTTPException(403, "올린 사람만 지울 수 있어요.")
    it.deleted, it.rev, it.updated_at = True, next_rev(db), datetime.now(timezone.utc)
    blob = db.get(FileBlob, fid)
    if blob is not None:
        db.delete(blob)
    db.commit()
    return {"ok": True, "item": item_out(acc, it)}


class PersonalIn(BaseModel):
    data: dict


@app.put("/api/personal")
def save_personal(body: PersonalIn, user: User = Depends(auth.current_user), db: Session = Depends(get_db)):
    raw = json.dumps(body.data, ensure_ascii=False)
    if len(raw) > MAX_PERSONAL:
        raise HTTPException(413, "개인 설정이 너무 커요.")
    st = db.get(UserState, user.id)
    if st is None:
        db.add(UserState(user_id=user.id, data=raw))
    else:
        st.data = raw
        st.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"ok": True}


class FinalIn(BaseModel):
    closed: bool


@app.post("/api/courses/{course_id}/final")
def set_final(course_id: str, body: FinalIn, user: User = Depends(auth.require_professor),
              db: Session = Depends(get_db)):
    """교수가 최종 동료평가를 마감(또는 되돌리기). 마감 뒤에만 팀원별 결과가 열립니다."""
    c = db.get(Course, course_id)
    if not c or c.professor_id != user.id:
        raise HTTPException(404, "수업을 찾을 수 없어요.")
    c.final_closed = body.closed
    next_rev(db)  # 다른 화면도 새로 고치도록
    db.commit()
    acc = rules.Access(db, user)
    return {"ok": True, "final": final_flags(db, acc), "evals": evals_payload(db, acc)}


class AIIn(BaseModel):
    team: str = Field(max_length=20)
    force: bool = False


_ai_last: dict[int, float] = {}


@app.post("/api/ai/summary")
def ai_summary(body: AIIn, user: User = Depends(auth.require_professor), db: Session = Depends(get_db)):
    """교수: 팀원별 기여 요약을 Claude로 만들기 (최종 평가가 끝난 팀만). 같은 기록이면 저장해 둔 요약을 돌려줍니다."""
    acc = rules.Access(db, user)
    team = acc.teams.get(body.team)
    if team is None:
        raise HTTPException(404, "팀을 찾을 수 없어요.")
    if not rules.final_closed(team.course, schedule_overrides(db, acc).get(team.course_id)):
        raise HTTPException(403, "최종 동료평가가 끝난 뒤에 만들 수 있어요.")
    if body.force and time.time() - _ai_last.get(user.id, 0) < 15:
        raise HTTPException(429, "잠시 뒤 다시 시도해 주세요.")
    _ai_last[user.id] = time.time()
    try:
        summary = ai.summarize(db, team, force=body.force)
    except ai.AIError as e:
        raise HTTPException(503, str(e))
    scope = rules.course_scope(team.course_id)
    it = db.query(Item).filter_by(scope=scope, kind="ai", key=team.id).first()
    raw = json.dumps(summary, ensure_ascii=False)
    if it is None or it.data != raw or it.deleted:
        rev = next_rev(db)
        if it is None:
            it = Item(scope=scope, kind="ai", key=team.id)
            db.add(it)
        it.data, it.deleted, it.rev, it.author_id = raw, False, rev, None
        it.updated_at = datetime.now(timezone.utc)
        db.commit()
    return {"ok": True, "summary": summary}


@app.get("/config.js", include_in_schema=False)
def config_js():
    """이 파일이 있으면 화면이 '서버 모드'로 동작합니다 (파일로 열면 없으므로 시연 모드)."""
    cfg = {"version": VERSION, "today": rules.today(),
           "termStart": {rules.CUR_TERM: rules.term_start(rules.CUR_TERM).isoformat()},
           "demoAccounts": os.environ.get("SHOW_DEMO_ACCOUNTS", "1") == "1", "ai": ai.enabled()}
    return PlainTextResponse(f"window.TF_SERVER = {json.dumps(cfg, ensure_ascii=False)};",
                             media_type="application/javascript", headers={"Cache-Control": "no-store"})


@app.exception_handler(HTTPException)
def http_error(request: Request, exc: HTTPException):
    return JSONResponse({"error": exc.detail}, status_code=exc.status_code)


# 화면 파일 (맨 마지막에 붙여야 /api 가 먼저 처리됩니다)
app.mount("/", StaticFiles(directory=WEB_DIR, html=True), name="web")
