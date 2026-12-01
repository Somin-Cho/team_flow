"""계정·수업·팀 만들기 (+ 발표용 예시 기록).

사용법 (teamflow-service 폴더에서):
    python -m server.seed                 # 비어 있을 때만 만들기 (비밀번호: DEMO_PASSWORD, 기본 1234)
    python -m server.seed --reset         # 전부 지우고 다시 만들기
    python -m server.seed --reset --random   # 사람마다 무작위 비밀번호 → accounts.csv (첫 로그인 때 변경)
    python -m server.seed --reset --empty    # 예시 기록 없이 계정·수업·팀만

예시 데이터는 실제 학사력(2026-2학기 = 2026년 8월 31일 개강)과 실제 오늘 날짜에 맞춰 만들어요.
12월 첫째 주(14주차) 기준으로
  · 제품설계및개발 (2~10주차)   → 팀플 완료 (최종 평가까지 끝남, 리포트·AI 요약 가능)
  · 디자인 사고   (6~15주차)    → 팀플 진행 중 (중간 평가 끝, 작업이 진행 중)
  · UX 리서치 방법론 (14~16주차) → 팀플 초기 (이번 주에 팀이 막 만들어짐)
  · 창의공학설계 (지난 학기)    → 끝난 수업
으로 보여요. 팀마다 작업·결과물 파일·댓글·동료평가·플로(용) 성장 기록이 함께 들어가요.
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

from . import rules
from .auth import hash_password
from .db import ROOT, Base, SessionLocal, engine
from .demo_files import make as make_file
from .models import Counter, Course, Evaluation, FileBlob, Item, Team, TeamMember, User
from .rules import CUR_TERM, DEMO, TERM_START, course_scope, note_scope, rounds, team_scope, today

PROFESSOR = ("prof01", "이교수")
DEMO_VERSION = 20261203  # 예시 데이터 판. 바꾸면 다음 배포 때 DB를 지우고 새로 만들어요 (AUTO_RESEED=1 일 때).
KST = timezone(timedelta(hours=9))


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
    return (rules.term_start(term) + timedelta(days=7 * (w - 1) + 4)).isoformat()


def day_of_week(term: str, w: int, wd: int) -> date:
    return rules.term_start(term) + timedelta(days=7 * (w - 1) + wd)


def iso(d: date, hh: int = 10, mm: int = 0) -> str:
    return datetime(d.year, d.month, d.day, hh, mm, tzinfo=KST).isoformat()


def mdhm(d: date, hh: int = 10, mm: int = 0) -> str:
    return f"{d.month}.{d.day:02d} {hh:02d}:{mm:02d}"


def ms(d: date, hh: int = 10, mm: int = 0) -> int:
    return int(datetime(d.year, d.month, d.day, hh, mm, tzinfo=KST).timestamp() * 1000)


class Writer:
    def __init__(self, db):
        self.db = db
        self.rev = 0

    def item(self, scope, kind, key, data, author=None):
        self.rev += 1
        self.db.add(Item(scope=scope, kind=kind, key=key, data=json.dumps(data, ensure_ascii=False),
                         author_id=author.id if author else None, rev=self.rev))


# ---------------- 시작 ----------------
def ensure_seed(demo: bool = True) -> list:
    """서버가 켜질 때: 비어 있으면 만들고, 예시 데이터 판이 바뀌었으면(AUTO_RESEED=1) 지우고 다시 만들어요."""
    Base.metadata.create_all(engine)
    db = SessionLocal()
    try:
        has_users = db.query(User).count() > 0
        ver = db.get(Counter, "demo_version")
        same = bool(ver) and ver.value == DEMO_VERSION
        rules.load_term_shift(db)
    finally:
        db.close()
    if has_users and (same or os.environ.get("AUTO_RESEED", "1") != "1"):
        return []
    return seed(reset=has_users, demo=demo, quiet=True)


def seed(reset: bool = False, random_pw: bool = False, demo: bool = True, quiet: bool = False):
    if reset:
        Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    db = SessionLocal()
    try:
        if db.query(User).count():
            if not quiet:
                print("이미 계정이 있어요. 다시 만들려면 --reset 을 붙이세요.")
            rules.load_term_shift(db)
            return []
        db.add(Counter(name="demo_version", value=DEMO_VERSION))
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

        for c in DEMO["COURSE_SEED"]:
            course = Course(id=c["id"], name=c["name"], term=c["term"], professor_id=prof.id,
                            start=c["start"], end=c["end"], mid_from=c["mid"][0], mid_to=c["mid"][1],
                            fin_from=c["fin"][0], fin_to=c["fin"][1], extra_on=bool(c.get("extraOn")),
                            extra_weeks=json.dumps(c.get("extraWeeks", [])), ended=bool(c.get("ended")))
            db.add(course)
            for i, t in enumerate(c["teams"]):
                db.add(Team(id=t["id"], course_id=c["id"], name=t["name"], topic=t["topic"], order=i,
                            due=fri_of_week(c["term"], c["end"])))
                for j, m in enumerate(t["members"]):
                    db.add(TeamMember(team_id=t["id"], user_id=users[m].id, order=j))
        db.flush()
        w = Writer(db)
        if demo:
            Demo(db, w, users, prof).run()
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


# ---------------- 예전 예시 기록의 날짜 옮기기 ----------------
SEED_DAY = date(2026, 10, 12)  # 프로토타입 예시 기록의 기준 날짜 (= 원래 학기 7주차)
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
    """프로토타입 예시 기록의 날짜를 옮긴 학기에 맞춰 옮깁니다 (주차는 그대로)."""
    days = rules.TERM_SHIFT["days"]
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


# ---------------- 예시 작업 목록 ----------------
# (제목, 결과물 파일 종류, 설명)
CATALOG = [
    ("주제 조사와 문제 정의", "md_problem", "팀 주제와 관련된 불편을 조사하고 문제 문장을 정해요."),
    ("인터뷰 질문지 작성", "md_questions", "사용자 인터뷰에서 물어볼 질문과 진행 방법을 정리해요."),
    ("사용자 인터뷰 진행·기록", "txt_interview", "재학생 5명을 인터뷰하고 내용을 기록해요."),
    ("설문 결과 정리", "csv_survey", "설문 응답을 문항별로 집계하고 차트로 그려요."),
    ("경쟁 서비스 비교표", "csv_compare", "기존 방법과 비슷한 서비스를 항목별로 비교해요."),
    ("페르소나 작성", "svg_persona", "인터뷰 결과로 대표 사용자를 만들어요."),
    ("사용자 여정지도", "svg_journey", "사용자가 겪는 단계와 감정 변화를 그려요."),
    ("핵심 기능 정의", "md_features", "조사 결과로 꼭 필요한 기능을 정해요."),
    ("와이어프레임 제작", "svg_wireframe", "주요 화면 3개의 배치를 그려요."),
    ("사용성 테스트 진행", "csv_usability", "프로토타입으로 5명에게 과제를 시키고 결과를 기록해요."),
    ("중간 발표 자료 구성", "md_midpres", "중간 발표 순서와 내용을 정리해요."),
    ("최종 보고서 작성", "md_report", "조사부터 테스트까지 최종 보고서로 묶어요."),
    ("최종 발표 대본", "md_script", "최종 발표 슬라이드별 대본을 써요."),
]
# 1조 Team Flow(프로토타입 시연 팀) 작업은 원래 제목을 살리고 결과물을 붙여요.
P1_FILES = {"t1": "md_questions", "t2": "txt_interview", "t3": "csv_compare", "t4": "md_features",
            "t5": "svg_journey", "t6": "md_script"}
P1_EXTRA = [("김우진", "최종 보고서 작성", "md_report"), ("박세린", "와이어프레임 제작", "svg_wireframe"),
            ("조소민", "중간 발표 자료 구성", "md_midpres")]
P1_WEEKS = {"t4": 3, "t1": 4, "t2": 4, "t3": 5, "t5": 6, "t6": 9}
EARLY = [("킥오프 회의록·팀 규칙 정리", "txt_minutes", "첫 회의에서 정한 규칙과 임시 역할을 정리해요."),
         ("주제 후보 조사", "md_topics", "주제 후보 3개를 찾아 장단점을 정리해요."),
         ("수업 자료·참고 문헌 정리", None, "수업에서 다룬 리서치 방법을 팀 노트로 정리해요."),
         ("인터뷰 대상자 모집 공지", None, "인터뷰에 참여할 재학생을 모집하는 글을 써요."),
         ("리서치 계획서 초안", None, "리서치 질문과 방법, 일정을 정해요."),
         ("관련 서비스 사례 찾기", None, "비슷한 서비스 사례를 3개 이상 찾아요.")]
# 선행 작업: 앞 작업의 결과가 있어야 시작할 수 있는 작업끼리 연결해요 (작업 제목 → 선행 작업 제목)
DEPS = {"인터뷰 질문지 작성": "주제 조사와 문제 정의", "사용자 인터뷰 진행·기록": "인터뷰 질문지 작성",
        "설문 결과 정리": "주제 조사와 문제 정의", "페르소나 작성": "사용자 인터뷰 진행·기록",
        "사용자 여정지도": "페르소나 작성", "핵심 기능 정의": "사용자 여정지도", "와이어프레임 제작": "핵심 기능 정의",
        "사용성 테스트 진행": "와이어프레임 제작", "중간 발표 자료 구성": "경쟁 서비스 비교표",
        "최종 보고서 작성": "사용성 테스트 진행", "최종 발표 대본": "최종 보고서 작성",
        # 초기 수업
        "주제 후보 조사": "킥오프 회의록·팀 규칙 정리", "리서치 계획서 초안": "주제 후보 조사",
        "인터뷰 대상자 모집 공지": "리서치 계획서 초안", "관련 서비스 사례 찾기": "주제 후보 조사"}
# 1조 Team Flow: 비교표(t3)가 늦어 중간 발표 자료가 밀린 흐름이 보이도록
P1_DEPS = {"t1": "t4", "t2": "t1", "t5": "t2", "t6": "t5", "p1-x2": "t3", "p1-x1": "t4", "p1-x0": "t5"}


def link_deps(tasks: list) -> None:
    by_title = {t["title"]: t["id"] for t in tasks}
    ids = {t["id"] for t in tasks}
    for t in tasks:
        dep = P1_DEPS.get(t["id"]) if t["project"] == "p1" else by_title.get(DEPS.get(t["title"], ""))
        if dep and dep in ids and dep != t["id"]:
            t["dependsOn"] = dep


ROLES = ["일정·회의 진행", "자료 조사", "디자인", "발표", "기획", "기록·정리"]
FLO_NAMES = ["뭉게", "파랑이", "새싹", "물방울", "콩떡", "해님", "도담", "구름", "별이", "포근"]
PRAISE = {"d1": ("hat", "praise"), "d2": ("scarf", "mood"), "d3": ("star", "snack"), "d4": ("belt", "care"), "d5": ("staff", "fixer")}
REWARD_REASON = {
    "hat": "동료들이 팀 과업 기여와 칭찬왕 칭호를 인정해 결실의 월계관을 받았어요.",
    "scarf": "동료들이 소통·협력과 분위기 메이커 칭호를 인정해 이음빛 망토를 받았어요.",
    "star": "동료들이 일정 관리와 간식 요정 칭호를 인정해 약속지기 가방을 받았어요.",
    "belt": "동료들이 품질 책임감과 배려왕 칭호를 인정해 책임의 황금 벨트를 받았어요.",
    "staff": "동료들이 지식·역량과 든든한 해결사 칭호를 인정해 지혜의 별빛 지팡이를 받았어요.",
    "cloud": "동료들이 전 영역 고른 기여와 웃음 담당 칭호를 인정해 동행의 근두운을 받았어요.",
}
LEVEL_REASON = {2: "첫 미션을 끝내고 팀원에게 확인받아서 아기 용으로 부화했어요!",
                3: "중간 동료평가를 내고 팀원 작업을 확인해 줘서 어린 용으로 자랐어요!",
                4: "내 미션을 모두 확인받고, 최종 결과물과 최종 동료평가까지 마쳐서 물결 용이 됐어요!"}
CONFIRM_WORDS = ["바로 쓸 수 있게 정리돼 있어요.", "출처까지 적혀 있어서 좋아요.", "회의 때 같이 보면 좋겠어요.",
                 "꼼꼼하게 정리해 줘서 고마워요.", "요청한 내용이 다 들어 있어요."]


class Demo:
    """팀마다 단계(완료·진행 중·초기)에 맞는 예시 기록을 만듭니다."""

    def __init__(self, db, w: Writer, users: dict, prof: User):
        self.db, self.w, self.users, self.prof = db, w, users, prof
        self.today = date.fromisoformat(today())
        self.tasks: dict[str, list] = {}      # 팀 → 작업
        self.evals: dict[tuple, dict] = {}    # (팀, 평가자, 회차) → 제출 내용
        self.nfile = 0
        self.late: set[str] = set()           # 지연 기록이 있는 작업

    # ---- 공통 ----
    def stage(self, c: dict) -> str:
        if c.get("ended"):
            return "done"
        st = rounds(self.db.get(Course, c["id"]))
        if st.get("최종") == "closed":
            return "done"
        return "early" if rules.now_week(c["term"]) <= c["start"] + 1 else "mid"

    def add_file(self, team: dict, course: dict, task: dict, kind: str, when: date, **kw) -> dict:
        ctx = {"topic": team["topic"], "team": team["name"], "owner": task["owner"], "members": team["members"],
               "course": course["name"], "date": f"{when.month}월 {when.day}일"}
        name, mime, data, desc = make_file(kind, ctx, **kw)
        self.nfile += 1
        fid = f"f{self.nfile:03d}{uid()[:6]}"
        self.db.add(FileBlob(id=fid, mime=mime, size=len(data), data=data))
        meta = {"id": fid, "task": task["id"], "name": name, "type": mime, "size": len(data), "description": desc,
                "author": task["owner"], "created": ms(when, 16, 20 + self.nfile % 30), "version": kw.get("version", 1)}
        self.w.item(team_scope(team["id"]), "file", fid, meta, self.users[task["owner"]])
        return meta

    def others(self, team, name):
        return [m for m in team["members"] if m != name]

    def finish(self, team, course, task, kind, done_day: date, late: bool, confirmer: str | None, waiting=False):
        """작업을 '확인 완료'(또는 '확인 대기')로 만들고 결과물·댓글·활동을 붙여요."""
        files = []
        if kind:
            if kind == "svg_wireframe":
                files.append(self.add_file(team, course, task, kind, done_day - timedelta(days=3), version=1))
                files.append(self.add_file(team, course, task, kind, done_day, version=2))
            else:
                files.append(self.add_file(team, course, task, kind, done_day))
                if kind == "csv_survey":
                    files.append(self.add_file(team, course, task, "svg_survey_chart", done_day))
        task["completedAt"] = iso(done_day, 15, 10)
        task["checks"] = [True, True, True]
        task["explicitCheck"] = True
        task["evidence"] = "\n".join([files[-1]["description"] if files else "결과를 팀 노트에 정리했어요."] +
                                     [f"{f['name']} · 첨부파일" for f in files])
        pid = team["id"]
        ev = lambda text, by, d, hh: self.w.item(team_scope(pid), "event", uid(),
                                                 {"_id": uid(), "name": by, "text": text, "time": mdhm(d, hh, 5), "project": pid}, self.users[by])
        if files:
            ev(f"{task['title']} · 결과물 {len(files)}개 등록", task["owner"], done_day, 15)
        if waiting:
            task["status"] = "확인 대기"
            return
        cday = done_day + timedelta(days=1)
        task.update(status="확인 완료", confirmedBy=confirmer, confirmedAt=iso(cday, 11, 30))
        word = CONFIRM_WORDS[hash_n(task["id"]) % len(CONFIRM_WORDS)]
        what = files[0]["name"] if files else "결과"
        cid = uid()
        self.w.item(team_scope(pid), "comment", cid,
                    {"_id": cid, "task": task["id"], "name": confirmer, "time": mdhm(cday, 11, 30),
                     "text": f"[상호 확인] {what} 확인했어요. {word}"}, self.users[confirmer])
        ev(f"{task['title']} · {confirmer} 확인 완료", confirmer, cday, 11)

    def late_record(self, team, task):
        self.late.add(task["id"])
        rid = uid()
        self.w.item(team_scope(team["id"]), "deadline", rid,
                    {"_id": rid, "id": task["id"], "due": task["due"], "title": task["title"], "owner": task["owner"],
                     "project": team["id"], "recipients": team["members"], "recorded": iso(date.fromisoformat(task["due"]) + timedelta(days=1), 9)},
                    self.users[task["owner"]])

    def save_tasks(self, team, tasks):
        link_deps(tasks)
        self.tasks[team["id"]] = tasks
        for t in tasks:
            self.w.item(team_scope(team["id"]), "task", t["id"], t, self.users[t["owner"]])

    def comment(self, team, task, name, text, d: date, hh=20, pending=False):
        cid = uid()
        data = {"_id": cid, "task": task["id"], "name": name, "time": mdhm(d, hh, 10), "text": text}
        if pending:
            data["pending"] = True
        self.w.item(team_scope(team["id"]), "comment", cid, data, self.users[name])

    # ---- 단계별 작업 ----
    def build_done(self, c, team):
        """팀플이 끝난 팀: 거의 모든 작업이 확인 완료 + 결과물. 기여가 낮은 팀원은 지연 기록."""
        term, ms_ = c["term"], team["members"]
        base = dict(zip(ms_, team.get("base") or [4] * len(ms_)))
        if team["id"] == "p1":
            src = {t["id"]: t for t in DEMO["seed"]["tasks"] if t["project"] == "p1"}
            plan = [(src[k]["title"], P1_FILES[k], src[k]["desc"], src[k]["owner"], k, P1_WEEKS[k], src[k].get("difficulty", 2)) for k in P1_WEEKS]
            plan += [(title, kind, next(d for t, _, d in CATALOG if t == title), owner, f"p1-x{i}", 7 + i, 2)
                     for i, (owner, title, kind) in enumerate(P1_EXTRA)]
        else:
            n = min(len(CATALOG), 3 * len(ms_) + 1)
            span = c["end"] - c["start"] - 1
            plan = [(CATALOG[i][0], CATALOG[i][1], CATALOG[i][2], ms_[i % len(ms_)], f"{team['id']}-t{i + 1}",
                     c["start"] + 1 + round(i * span / max(1, n - 1)), 2) for i in range(n)]
        tasks, late_done = [], set()
        for title, kind, desc, owner, tid, wk, diff in plan:
            t = {"id": tid, "project": team["id"], "title": title, "owner": owner, "due": fri_of_week(term, wk),
                 "difficulty": diff, "status": "진행 중", "desc": desc, "checks": [False, False, False]}
            tasks.append((t, kind))
        for name in ms_:
            mine = [x for x in tasks if x[0]["owner"] == name]
            b = base.get(name, 4)
            for i, (t, kind) in enumerate(mine):
                due = date.fromisoformat(t["due"])
                is_flat = name == team.get("flat")
                if (b < 3 or (team["id"] == "p1" and t["id"] == "t3")) and i == 0:
                    self.finish(team, c, t, kind, due + timedelta(days=3), True, self.confirmer(team, t))
                    self.late_record(team, t)
                    late_done.add(t["id"])
                elif b < 2.5 and i == len(mine) - 1:
                    t["status"] = "지연"
                    self.late_record(team, t)
                else:
                    self.finish(team, c, t, None if is_flat and i else kind, due - timedelta(days=1 + hash_n(t["id"]) % 2), False, self.confirmer(team, t))
        tasks = [t for t, _ in tasks]
        self.save_tasks(team, tasks)
        # 늦은 작업에는 팀원이 진행 상황을 물은 댓글이 남아 있어요.
        for t in tasks:
            if t["id"] in late_done:
                asker = self.confirmer(team, t)
                d = date.fromisoformat(t["due"]) + timedelta(days=1)
                self.comment(team, t, asker, f"@{t['owner']} {t['title']} 진행 상황을 알려 줄 수 있어요? 다음 작업이 이걸 기다리고 있어요.", d, 10)
                self.comment(team, t, t["owner"], f"@{asker} 늦어져서 미안해요. 내일까지 올릴게요.", d, 22)
        # 팀 최종 결과물
        rep = next((t for t in tasks if t["title"] in ("최종 보고서 작성", "최종 발표 대본")), tasks[-1])
        end = date.fromisoformat(fri_of_week(term, c["end"]))
        self.w.item(team_scope(team["id"]), "gteam", team["id"],
                    {"finalArtifact": {"title": f"{team['name']} 최종 보고서·발표 자료", "proof": "최종보고서.md · 최종발표_대본.md 를 작업 보드에 올렸어요.",
                                       "by": rep["owner"], "at": iso(end - timedelta(days=1), 18)},
                     "closedAt": iso(end + timedelta(days=3), 9)}, self.users[rep["owner"]])

    def build_mid(self, c, team):
        """진행 중인 팀: 지난 작업은 확인 완료, 최근 작업은 확인 대기, 앞으로의 작업은 진행 중·예정."""
        term, ms_ = c["term"], team["members"]
        base = dict(zip(ms_, team.get("base") or [4] * len(ms_)))
        n = 3 * len(ms_)
        weeks = [c["start"] + 1 + round(i * (c["end"] - 1 - c["start"]) / max(1, n - 1)) for i in range(n)]
        tasks = []
        for i in range(n):
            title, kind, desc = CATALOG[i]
            t = {"id": f"{team['id']}-t{i + 1}", "project": team["id"], "title": title, "owner": ms_[i % len(ms_)],
                 "due": fri_of_week(term, weeks[i]), "difficulty": 2, "status": "예정", "desc": desc, "checks": [False, False, False]}
            tasks.append((t, kind))
        past = [x for x in tasks if date.fromisoformat(x[0]["due"]) < self.today]
        latest = past[-1][0]["id"] if past else None
        late_given = set()
        for t, kind in tasks:
            due = date.fromisoformat(t["due"])
            b = base.get(t["owner"], 4)
            if due < self.today:
                if b < 3.5 and t["owner"] not in late_given and t["id"] != latest:
                    late_given.add(t["owner"])
                    t["status"] = "지연"
                    self.late_record(team, t)
                elif t["id"] == latest:
                    self.finish(team, c, t, kind, min(due, self.today - timedelta(days=1)), False, None, waiting=True)
                else:
                    self.finish(team, c, t, kind, due - timedelta(days=1), False, self.confirmer(team, t))
            elif (due - self.today).days <= 7:
                t["status"] = "진행 중"
                t["checks"] = [True, False, False]
        tasks = [t for t, _ in tasks]
        if team["id"] == "c2t3":  # 프로토타입 학생 화면의 '현장 관찰 기록 정리'
            t7 = dict(next(t for t in DEMO["seed"]["tasks"] if t["id"] == "t7"), project="c2t3")
            t7["due"] = (self.today + timedelta(days=3)).isoformat()
            tasks.append(t7)
        self.save_tasks(team, tasks)
        for t in tasks:
            if t["status"] == "지연":
                asker = self.confirmer(team, t)
                self.comment(team, t, asker, f"@{t['owner']} {t['title']} 어디까지 됐는지 알려 줄 수 있어요?",
                             date.fromisoformat(t["due"]) + timedelta(days=1), 10, pending=True)
        self.w.item(team_scope(team["id"]), "gteam", team["id"], {"finalArtifact": None, "closedAt": None}, None)

    def build_early(self, c, team):
        """막 시작한 팀: 킥오프 회의록 하나가 확인을 기다리고, 나머지는 진행 중·예정."""
        term, ms_ = c["term"], team["members"]
        tasks = []
        kick_day = max(day_of_week(term, c["start"], 0), self.today - timedelta(days=1))
        for i, (title, kind, desc) in enumerate(EARLY[: 2 * len(ms_)]):
            owner = ms_[i % len(ms_)]
            wk = c["start"] if i < len(ms_) else c["start"] + 1
            t = {"id": f"{team['id']}-t{i + 1}", "project": team["id"], "title": title, "owner": owner,
                 "due": fri_of_week(term, wk) if i else kick_day.isoformat(), "difficulty": 1 if i == 0 else 2,
                 "status": "예정", "desc": desc, "checks": [False, False, False]}
            if i == 0:
                self.finish(team, c, t, kind, kick_day, False, None, waiting=True)
            elif i < len(ms_):
                t["status"] = "진행 중"
                t["checks"] = [True, False, False]
            tasks.append(t)
        self.save_tasks(team, tasks)

    def confirmer(self, team, task):
        o = self.others(team, task["owner"])
        return o[hash_n(task["id"]) % len(o)]

    # ---- 동료평가 ----
    def feedback(self, team, ratee, b, rater, phase):
        mine = [t["title"] for t in self.tasks.get(team["id"], []) if t["owner"] == ratee]
        task = mine[hash_n(rater + phase) % len(mine)] if mine else "맡은 작업"
        tier = "hi" if b >= 3.9 else "mid" if b >= 3 else "lo"
        lead = {"hi": f"{task} 결과물을 꼼꼼하게 정리해서 팀이 바로 쓸 수 있었어요.",
                "mid": f"{task}를 맡아 기한 안에 마쳤어요.",
                "lo": f"{task}가 늦어져서 다음 작업이 밀렸어요."}[tier]
        return lead + " " + DEMO["DEMO_FB"][tier][hash_n(ratee + rater) % 3]

    def evaluations(self, c, team):
        course = self.db.get(Course, c["id"])
        st = rounds(course)
        ms_ = team["members"]
        for phase in ("중간", "최종"):
            if st.get(phase) != "closed" and not (phase == "최종" and c.get("ended")):
                continue  # 끝나지 않은 평가는 비워 둠 (진행 중 수업의 최종 평가, 초기 수업의 모든 평가)
            if team.get("live"):
                for rater, d in DEMO["LIVE_DEMO"].get(phase, {}).items():
                    self.add_eval(team, rater, phase, d["r"], d["fb"], d.get("feel"), d.get("secs"))
                if phase == "최종":
                    d = DEMO["LIVE_DEMO"]["self"]
                    self.add_eval(team, ms_[0], phase, d["r"], d["fb"], d.get("feel"), d.get("secs"))
                else:
                    self.add_eval(team, ms_[0], phase, {"박세린": [5, 4, 4, 5, 4], "조소민": [3, 2, 2, 3, 3]},
                                  {"박세린": "교수 인터뷰 질문을 꼼꼼히 검토해 줬어요.", "조소민": "비교표 진행 상황을 자주 물어봐야 했어요."}, "some", 360)
                continue
            for ri, rater in enumerate(ms_):
                r, fb = {}, {}
                for ei, ratee in enumerate(ms_):
                    if ratee == rater:
                        continue
                    b = team["base"][ei] if ei < len(team.get("base", [])) else 4
                    if rater == team.get("flat"):
                        r[ratee], fb[ratee] = [4, 4, 4, 4, 4], "좋았어요"
                    else:
                        r[ratee] = [max(1, min(5, js_round(b + ((hash_n(f"{rater}{ratee}{di}{phase}") % 5) - 2) * 0.35)))
                                    for di in range(5)]
                        fb[ratee] = self.feedback(team, ratee, b, rater, phase)
                feel = (team.get("feel") or [])[ri] if ri < len(team.get("feel") or []) else "good"
                secs = 40 if rater == team.get("flat") else 240 + hash_n(rater) % 300
                self.add_eval(team, rater, phase, r, fb, feel, secs)

    def add_eval(self, team, rater, phase, r: dict, fb: dict, feel, secs):
        responses = {}
        for ratee, dims in r.items():
            v = {f"d{i + 1}": x for i, x in enumerate(dims)}
            v["feedback"] = fb.get(ratee, "")
            responses[ratee] = v
        # 칭찬 아이템: 5점을 준 영역 + 모든 영역 4점 이상이면 '웃음 담당'
        for ratee, v in responses.items():
            top = sorted((k for k in PRAISE if v[k] == 5), key=lambda k: hash_n(rater + ratee + k))[:2]
            picks = [PRAISE[k][1] for k in sorted(top)]
            if all(v[k] >= 4 for k in PRAISE) and sum(v[k] for k in PRAISE) >= 23:
                picks.append("smile")
            v["praise"] = ",".join(picks)
        # 팀 협업 상태(5단계): 예전 표기(good/some/hard)를 지금 화면의 5단계 값으로 바꿔 저장
        feel = {"good": "very-well" if hash_n(rater + phase) % 3 == 0 else "well", "some": "difficult", "hard": "very-difficult"}.get(feel or "good", feel)
        data = {"responses": responses, "team": feel, "secs": secs or 300, "time": "기간 안에 제출"}
        self.evals[(team["id"], rater, phase)] = data
        self.db.add(Evaluation(team_id=team["id"], rater_id=self.users[rater].id, phase=phase,
                               data=json.dumps(data, ensure_ascii=False), submitted_at=datetime.now(timezone.utc)))

    # ---- 플로(용) 성장 기록 ----
    def profiles(self, c, team, stage):
        ms_ = team["members"]
        tasks = self.tasks.get(team["id"], [])
        needed = 2 if len(ms_) >= 4 else 1
        start = day_of_week(c["term"], c["start"], 1)
        end = date.fromisoformat(fri_of_week(c["term"], c["end"]))
        for i, name in enumerate(ms_):
            mine = [t for t in tasks if t["owner"] == name]
            done = [t for t in mine if t["status"] == "확인 완료"]
            peer_ok = any(t["confirmedBy"] == name for t in tasks if t.get("confirmedBy"))
            has_mid = (team["id"], name, "중간") in self.evals
            rewards = {}
            late = any(t["id"] in self.late for t in mine)
            if stage == "done":
                level = 4 if mine and all(t["status"] == "확인 완료" for t in mine) else 3  # 화면의 성장 계산과 같게 (팝업 없이)
                for rid, praise in [*PRAISE.values(), ("cloud", "smile")]:
                    cnt = sum(1 for r in ms_ if r != name and praise in
                              str(((self.evals.get((team["id"], r, "최종")) or {}).get("responses", {}).get(name) or {}).get("praise", "")).split(","))
                    if cnt >= needed:
                        rewards[rid] = {"at": iso(end + timedelta(days=3), 9), "reason": REWARD_REASON[rid], "count": cnt}
            elif stage == "mid":
                level = 3 if (done and peer_ok and has_mid) else 2 if done else 1
            else:
                level = 1
            worn = [k for k in ("hat", "scarf", "star", "belt", "staff", "cloud") if k in rewards][:2]
            own_eval = {ph: dict(self.evals[(team["id"], name, ph)], count=len(ms_) - 1)
                        for ph in ("중간", "최종") if (team["id"], name, ph) in self.evals}
            named = stage != "early" or (team["id"] == "c3t1" and i == 1)
            p = {"name": name, "role": ROLES[(i + hash_n(team["id"])) % len(ROLES)] if stage != "early" else "",
                 "agreedAt": iso(start, 20) if (stage != "early" or team["id"] == "c3t1") else None,
                 "missionIds": [t["id"] for t in mine] if (stage != "early" or team["id"] == "c3t1") else [],
                 "level": level, "floSeen": level,
                 "floName": FLO_NAMES[hash_n(name + team["id"]) % len(FLO_NAMES)] if named else "플로", "named": named,
                 "hungry": False, "deco": {"on": True, "worn": ",".join(worn)}, "evaluation": own_eval, "drafts": {},
                 "helps": hash_n(name) % 3 if stage != "early" else 0, "helpedTasks": [], "coaching": False,
                 "rewards": rewards,
                 "history": [{"level": l, "at": iso(start + timedelta(days=7 * l), 12), "reason": LEVEL_REASON[l]} for l in range(2, level + 1)]}
            self.w.item(team_scope(team["id"]), "gprofile", f"{team['id']}:{name}", p, self.users[name])

    # ---- 채팅 · 쪽지 ----
    def chats(self):
        chats = [list(x) for x in DEMO["CHAT_SEED"].get("p1", [])]
        chats.append(["박세린", "2026-10-12T21:14", "@김우진 회의 전에 설문 문항 초안 한 번만 공유해 줄 수 있어요?"])
        for i, (name, at, text) in enumerate(chats):
            mid = f"seed-p1-{i}"
            self.w.item(team_scope("p1"), "chat", mid, {"id": mid, "name": name, "at": shift_dates(at), "text": text}, self.users.get(name))
        y, t = self.today - timedelta(days=1), self.today
        more = {
            "c2t3": [("최하람", y, "21:02", "사용성 테스트 참가자 2명 더 구했어요!"), ("송유나", y, "21:05", "좋아요. 저는 금요일 오후에 진행할 수 있어요."),
                     ("김우진", y, "21:11", "현장 관찰 기록은 목요일까지 올릴게요.")],
            "c3t1": [("김우진", y, "19:40", "킥오프 회의록 올렸어요. 확인 부탁해요!"), ("박세린", y, "19:52", "넵 오늘 안에 볼게요."),
                     ("조소민", t, "09:15", "주제 후보는 저도 하나 더 찾아볼게요.")],
        }
        for room, lst in more.items():
            for i, (name, d, hm, text) in enumerate(lst):
                mid = f"seed-{room}-{i}"
                self.w.item(team_scope(room), "chat", mid, {"id": mid, "name": name, "at": f"{d.isoformat()}T{hm}", "text": text}, self.users[name])
        for i, (course, student, frm, at, text, read, *group) in enumerate(DEMO["NOTE_SEED"]):
            nid = f"seed{i}"
            self.w.item(note_scope(course, student), "note", nid,
                        {"id": nid, "course": course, "student": student, "from": frm, "at": shift_dates(at), "text": text,
                         "read": read, "group": group[0] if group else ""}, self.prof if frm == "prof" else self.users.get(student))

    def run(self):
        for c in DEMO["COURSE_SEED"]:
            stage = self.stage(c)
            for team in c["teams"]:
                {"done": self.build_done, "mid": self.build_mid, "early": self.build_early}[stage](c, team)
                self.evaluations(c, team)
                self.profiles(c, team, stage)
        self.chats()


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Team Flow 계정·예시 기록 만들기")
    ap.add_argument("--reset", action="store_true", help="기존 데이터를 지우고 다시 만들기")
    ap.add_argument("--random", action="store_true", help="무작위 비밀번호로 만들고 accounts.csv 저장")
    ap.add_argument("--empty", action="store_true", help="예시 기록 없이 계정·수업·팀만 만들기")
    a = ap.parse_args()
    seed(reset=a.reset, random_pw=a.random, demo=not a.empty)
