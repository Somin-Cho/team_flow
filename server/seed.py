"""계정·수업·팀 만들기 (+ 발표용 예시 기록).

사용법 (teamflow-service 폴더에서):
    python -m server.seed                 # 비어 있을 때만 만들기 (비밀번호: DEMO_PASSWORD, 기본 1234)
    python -m server.seed --reset         # 전부 지우고 다시 만들기
    python -m server.seed --reset --random   # 사람마다 무작위 비밀번호 → accounts.csv (첫 로그인 때 변경)
    python -m server.seed --reset --empty    # 예시 기록 없이 계정·수업·팀만

예시 기록(작업·댓글·채팅·쪽지·동료평가)은 프로토타입과 같은 내용이라, 발표 때 화면이 비어 보이지 않습니다.
"""
import argparse
import csv
import json
import math
import os
import re
import secrets
import uuid
from datetime import date, datetime, timedelta, timezone

from .auth import hash_password
from .db import ROOT, Base, SessionLocal, engine
from .models import Counter, Course, Evaluation, Item, Team, TeamMember, User
from .rules import DEMO, TERM_START, course_scope, note_scope, rounds, team_scope, today

PROFESSOR = ("prof01", "이교수")
PROJECT_ALIAS = {"p2": "c2t3"}  # 프로토타입 학생 화면의 p2 = 디자인 사고 3조


def hash_n(s: str) -> int:
    h = 7
    for ch in str(s):
        h = (h * 31 + ord(ch)) % 9973
    return h


def js_round(x: float) -> int:
    return math.floor(x + 0.5)


def student_names() -> list[str]:
    out = []
    for c in DEMO["COURSE_SEED"]:
        for t in c["teams"]:
            for m in t["members"]:
                if m not in out:
                    out.append(m)
    return out


def fri_of_week(term: str, w: int) -> str:
    d = date.fromisoformat(TERM_START[term]) + timedelta(days=7 * (w - 1) + 4)
    return d.isoformat()


class Writer:
    def __init__(self, db):
        self.db = db
        self.rev = 0

    def item(self, scope, kind, key, data, author=None):
        data = shift_dates(data) if scope != "team:c0t1" and scope != "team:c0t2" else data
        self.rev += 1
        self.db.add(Item(scope=scope, kind=kind, key=key, data=json.dumps(data, ensure_ascii=False),
                         author_id=author.id if author else None, rev=self.rev))


def seed(reset: bool = False, random_pw: bool = False, demo: bool = True, quiet: bool = False):
    if reset:
        Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    db = SessionLocal()
    try:
        if db.query(User).count():
            if not quiet:
                print("이미 계정이 있어요. 다시 만들려면 --reset 을 붙이세요.")
            return []
        demo_pw = os.environ.get("DEMO_PASSWORD", "1234")
        rows = []

        def make(login_id, name, role):
            pw = secrets.token_urlsafe(6) if random_pw else demo_pw
            u = User(login_id=login_id, name=name, role=role, pw_hash=hash_password(pw), must_change_pw=random_pw)
            db.add(u)
            rows.append((login_id, name, role, pw))
            return u

        prof = make(*PROFESSOR, "professor")
        users = {n: make(f"stu{i:02d}", n, "student") for i, n in enumerate(student_names(), 1)}
        db.flush()

        due_of = {p["id"]: p["due"] for p in DEMO["seed"]["projects"]}
        for c in DEMO["COURSE_SEED"]:
            course = Course(id=c["id"], name=c["name"], term=c["term"], professor_id=prof.id,
                            start=c["start"], end=c["end"], mid_from=c["mid"][0], mid_to=c["mid"][1],
                            fin_from=c["fin"][0], fin_to=c["fin"][1], extra_on=bool(c.get("extraOn")),
                            extra_weeks=json.dumps(c.get("extraWeeks", [])), ended=bool(c.get("ended")))
            db.add(course)
            for i, t in enumerate(c["teams"]):
                pid = next((k for k, v in PROJECT_ALIAS.items() if v == t["id"]), t["id"])
                due = due_of.get(pid) or fri_of_week(c["term"], c["end"])
                db.add(Team(id=t["id"], course_id=c["id"], name=t["name"], topic=t["topic"], order=i,
                            due=shift_dates(due) if demo and not c.get("ended") else due))
                for j, m in enumerate(t["members"]):
                    db.add(TeamMember(team_id=t["id"], user_id=users[m].id, order=j))
        db.flush()
        w = Writer(db)
        if demo:
            demo_records(db, w, users, prof)
        db.add(Counter(name="rev", value=w.rev))
        db.commit()
    finally:
        db.close()

    if random_pw:
        path = ROOT / "accounts.csv"
        with path.open("w", newline="", encoding="utf-8-sig") as f:
            wr = csv.writer(f)
            wr.writerow(["아이디", "이름", "역할", "처음 비밀번호"])
            wr.writerows(rows)
        if not quiet:
            print(f"계정 {len(rows)}개를 만들었어요. 아이디와 비밀번호: {path}")
    elif not quiet:
        print(f"계정 {len(rows)}개를 만들었어요. 모든 계정 비밀번호: DEMO_PASSWORD (기본 1234)")
        for login_id, name, role, _ in rows:
            print(f"  {login_id:7s} {name} ({'교수' if role == 'professor' else '학생'})")
    return rows


SEED_DAY = date(2026, 10, 12)  # 프로토타입 예시 기록의 기준 날짜
DATE_KEYS = {"due", "at", "completedAt", "confirmedAt", "time"}


def _shift_one(v: str, days: int) -> str:
    m = re.match(r"^(\d{4}-\d{2}-\d{2})(.*)$", v)
    if m:
        return (date.fromisoformat(m.group(1)) + timedelta(days=days)).isoformat() + m.group(2)
    m = re.match(r"^(\d{1,2})\.(\d{1,2})( .*)?$", v)  # "10.12 09:40"
    if m:
        d = date(SEED_DAY.year, int(m.group(1)), int(m.group(2))) + timedelta(days=days)
        return f"{d.month}.{d.day:02d}{m.group(3) or ''}"
    return v


def shift_dates(obj):
    """예시 기록의 날짜를 '오늘' 기준으로 옮깁니다 (2026-10-12 → 오늘). 오래된 지연 작업처럼 보이지 않게."""
    days = (date.fromisoformat(today()) - SEED_DAY).days
    if not days:
        return obj
    if isinstance(obj, str):
        return _shift_one(obj, days)
    if isinstance(obj, dict):
        return {k: (_shift_one(v, days) if k in DATE_KEYS and isinstance(v, str) else shift_dates(v) if isinstance(v, (dict, list)) else v)
                for k, v in obj.items()}
    if isinstance(obj, list):
        return [shift_dates(x) if isinstance(x, (dict, list)) else x for x in obj]
    return obj


def uid() -> str:
    return uuid.uuid4().hex[:12]


def demo_records(db, w: Writer, users: dict, prof: User):
    """프로토타입의 예시 기록을 실제 DB 기록으로 넣습니다."""
    s = DEMO["seed"]
    pid = lambda p: PROJECT_ALIAS.get(p, p)
    task_project = {}
    for t in s["tasks"]:
        t = dict(t, project=pid(t["project"]))
        task_project[t["id"]] = t["project"]
        w.item(team_scope(t["project"]), "task", t["id"], t, users.get(t["owner"]))
    for tid, lst in s["comments"].items():
        for c in lst:
            cid = uid()
            w.item(team_scope(task_project[tid]), "comment", cid, dict(c, _id=cid, task=tid), users.get(c["name"]))
    for e in s["events"]:
        eid = uid()
        w.item(team_scope("p1"), "event", eid, dict(e, _id=eid, project="p1"), users.get(e["name"]))
    chats = [list(x) for x in DEMO["CHAT_SEED"].get("p1", [])]
    chats.append(["박세린", "2026-10-12T21:14", "@김우진 회의 전에 설문 문항 초안 한 번만 공유해 줄 수 있어요?"])
    for i, (name, at, text) in enumerate(chats):
        mid = f"seed-p1-{i}"
        w.item(team_scope("p1"), "chat", mid, {"id": mid, "name": name, "at": at, "text": text}, users.get(name))
    for i, (course, student, frm, at, text, read, *group) in enumerate(DEMO["NOTE_SEED"]):
        nid = f"seed{i}"
        w.item(note_scope(course, student), "note", nid,
               {"id": nid, "course": course, "student": student, "from": frm, "at": at, "text": text,
                "read": read, "group": group[0] if group else ""}, prof if frm == "prof" else users.get(student))

    # 다른 팀: 팀원별 작업 기록 (교수 화면의 작업 완료·지연 표시용)
    for c in DEMO["COURSE_SEED"]:
        for t in c["teams"]:
            if t.get("live") or t["id"] == "c2t3":
                continue
            for ei, name in enumerate(t["members"]):
                b = t["base"][ei] if ei < len(t.get("base", [])) else 3.5
                total, done, late = max(2, js_round(b)), max(0, js_round(b) - 1), (2 if b < 3 else 0)
                for k in range(total):
                    status = "확인 완료" if k < done else "지연" if k < done + late else "진행 중"
                    other = t["members"][(ei + 1) % len(t["members"])]
                    tid = f"{t['id']}-{ei}-{k}"
                    task = {"id": tid, "project": t["id"], "title": f"{name} 담당 작업 {k + 1}", "owner": name,
                            "due": fri_of_week(c["term"], min(c["end"], c["start"] + 1 + k)), "difficulty": 2,
                            "status": status, "desc": "예시 작업", "checks": [status == "확인 완료"] * 3}
                    if status == "확인 완료":
                        task.update(confirmedBy=other, confirmedAt="2026-10-01T09:00:00Z", explicitCheck=True,
                                    completedAt="2026-10-01T08:00:00Z")
                    w.item(team_scope(t["id"]), "task", tid, task, users[name])

    # 동료평가 제출 (프로토타입의 예시 결과와 같은 값)
    teams = {t.id: t for t in db.query(Team).all()}
    for c in DEMO["COURSE_SEED"]:
        course = db.get(Course, c["id"])
        st = rounds(course)
        for t in c["teams"]:
            team = teams[t["id"]]
            for phase in ("중간", "최종"):
                if st.get(phase) == "before":
                    continue  # 아직 시작하지 않은 평가는 비워 둠
                if t.get("live"):
                    for rater, d in DEMO["LIVE_DEMO"].get(phase, {}).items():
                        add_eval(db, team, users[rater], phase, d["r"], d["fb"], d.get("feel"), d.get("secs"))
                    if phase == "최종":
                        d = DEMO["LIVE_DEMO"]["self"]
                        add_eval(db, team, users[t["members"][0]], phase, d["r"], d["fb"], d.get("feel"), d.get("secs"))
                    continue
                ms = t["members"]
                n = len(ms) if (phase == "최종" or st.get(phase) == "closed") else t.get("midIn", 0)
                for ri, rater in enumerate(ms[:n]):
                    r, fb = {}, {}
                    for ei, ratee in enumerate(ms):
                        if ratee == rater:
                            continue
                        b = t["base"][ei]
                        if rater == t.get("flat"):
                            r[ratee], fb[ratee] = [4, 4, 4, 4, 4], "좋았어요"
                        else:
                            r[ratee] = [max(1, min(5, js_round(b + ((hash_n(f"{rater}{ratee}{di}{phase}") % 5) - 2) * 0.35)))
                                        for di in range(5)]
                            tier = "hi" if b >= 3.9 else "mid" if b >= 3 else "lo"
                            fb[ratee] = DEMO["DEMO_FB"][tier][hash_n(ratee + rater) % 3]
                    feel = (t.get("feel") or [])[ri] if ri < len(t.get("feel") or []) else "good"
                    secs = 40 if rater == t.get("flat") else 240 + hash_n(rater) % 300
                    add_eval(db, team, users[rater], phase, r, fb, feel, secs)


def add_eval(db, team, rater: User, phase, r: dict, fb: dict, feel, secs):
    responses = {}
    for ratee, dims in r.items():
        v = {f"d{i + 1}": x for i, x in enumerate(dims)}
        v["feedback"] = fb.get(ratee, "")
        responses[ratee] = v
    db.add(Evaluation(team_id=team.id, rater_id=rater.id, phase=phase,
                      data=json.dumps({"responses": responses, "team": feel or "good", "secs": secs or 300,
                                       "time": "예시 제출"}, ensure_ascii=False),
                      submitted_at=datetime.now(timezone.utc)))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Team Flow 계정·예시 기록 만들기")
    ap.add_argument("--reset", action="store_true", help="기존 데이터를 지우고 다시 만들기")
    ap.add_argument("--random", action="store_true", help="무작위 비밀번호로 만들고 accounts.csv 저장")
    ap.add_argument("--empty", action="store_true", help="예시 기록 없이 계정·수업·팀만 만들기")
    a = ap.parse_args()
    seed(reset=a.reset, random_pw=a.random, demo=not a.empty)
