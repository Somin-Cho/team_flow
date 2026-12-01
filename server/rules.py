"""누가 무엇을 보고 바꿀 수 있는지 정하는 규칙 + 평가 일정 계산 + 동료평가 집계.

화면(JS)이 아니라 서버가 이 규칙을 지키므로, 화면을 고쳐서 주소를 직접 불러도 우회할 수 없습니다.
- 팀 채팅은 교수에게 보내지 않습니다.
- 동료평가 원문은 평가한 학생 본인만 봅니다. 교수는
  · 중간 평가: 팀 단위 상태(제출 수, 독려 필요 여부)만
  · 최종 평가: 최종 평가가 끝난 뒤(기간 종료 또는 교수가 마감)에만 팀원별 결과
- 학생은 다른 팀원의 평가 응답·임시 저장 내용을 받지 않습니다.
"""
import json
import os
from datetime import date, datetime, timedelta, timezone

from sqlalchemy.orm import Session

from .models import Course, Evaluation, Team, User

DEMO = json.loads(open(os.path.join(os.path.dirname(__file__), "demo_data.json"), encoding="utf-8").read())
TERM_START = DEMO["TERM_START"]
CUR_TERM = "2026-2"
DIM_KEYS = ["d1", "d2", "d3", "d4", "d5"]
KST = timezone(timedelta(hours=9))


# ---------------- 날짜 · 주차 · 평가 일정 ----------------
def today() -> str:
    """오늘 날짜. 기본은 실제 날짜(한국 시간). TODAY=2026-10-12 처럼 넣으면 그 날짜로 고정(시연·시험용)."""
    v = os.environ.get("TODAY", "real").strip() or "real"
    if v.lower() == "real":
        return datetime.now(KST).date().isoformat()
    return v


# 이번 학기 시작일은 '예시 데이터를 만든 날'에 맞춰 옮겨 둡니다 (seed.py 가 정하고 DB counters 에 저장).
# 그래서 언제 발표해도 수업 3개가 '초기 · 진행 중 · 완료' 단계로 보여요.
TERM_SHIFT = {"days": 0}


def load_term_shift(db) -> None:
    from .models import Counter
    c = db.get(Counter, "term_shift")
    TERM_SHIFT["days"] = int(c.value) if c else 0


def term_start(term: str) -> date:
    d = date.fromisoformat(TERM_START.get(term, TERM_START[CUR_TERM]))
    return d + timedelta(days=TERM_SHIFT["days"]) if term == CUR_TERM else d


def now_week(term: str) -> int:
    return (date.fromisoformat(today()) - term_start(term)).days // 7 + 1


def schedule(course: Course, override: dict | None = None) -> dict:
    """과목 일정. 교수가 '일정 설정'에서 바꾼 값(override)이 있으면 그 값을 씁니다."""
    s = {"start": course.start, "end": course.end, "mid": [course.mid_from, course.mid_to],
         "fin": [course.fin_from, course.fin_to], "extraOn": course.extra_on,
         "extraWeeks": json.loads(course.extra_weeks or "[]")}
    for k in ("start", "end", "mid", "fin", "extraOn", "extraWeeks"):
        if override and k in override:
            s[k] = override[k]
    return s


def rounds(course: Course, override: dict | None = None) -> dict:
    """평가 회차별 상태: before(예정) · open(진행 중) · closed(마감)"""
    s, w = schedule(course, override), now_week(course.term)
    out = {}
    lst = [("중간", s["mid"]), ("최종", s["fin"])]
    if s["extraOn"]:
        lst += [(f"추가{i + 1}", [x, x]) for i, x in enumerate(sorted(s["extraWeeks"]))]
    for key, (a, b) in lst:
        out[key] = "before" if w < a else "closed" if w > b else "open"
    if course.ended:
        out = {k: "closed" for k in out}
    return out


def final_closed(course: Course, override: dict | None = None) -> bool:
    return course.final_closed or rounds(course, override).get("최종") == "closed"


# ---------------- 범위(scope) ----------------
def team_scope(team_id: str) -> str:
    return f"team:{team_id}"


def course_scope(course_id: str) -> str:
    return f"course:{course_id}"


def note_scope(course_id: str, student_name: str) -> str:
    return f"note:{course_id}:{student_name}"


def my_teams(db: Session, user: User) -> list[Team]:
    if user.role == "professor":
        return [t for c in db.query(Course).filter_by(professor_id=user.id).all() for t in c.teams]
    return [m.team for m in user.memberships]


def my_courses(db: Session, user: User) -> list[Course]:
    if user.role == "professor":
        return db.query(Course).filter_by(professor_id=user.id).order_by(Course.term.desc(), Course.id).all()
    seen, out = set(), []
    for m in user.memberships:
        if m.team.course_id not in seen:
            seen.add(m.team.course_id)
            out.append(m.team.course)
    return out


class Access:
    """한 사용자가 읽을 수 있는 범위를 미리 계산해 둡니다."""

    def __init__(self, db: Session, user: User):
        self.user = user
        self.prof = user.role == "professor"
        self.teams = {t.id: t for t in my_teams(db, user)}
        self.courses = {c.id: c for c in my_courses(db, user)}
        self.team_members = {tid: [m.user.name for m in t.members] for tid, t in self.teams.items()}

    def scopes(self) -> list[str]:
        out = [team_scope(t) for t in self.teams]
        out += [course_scope(c) for c in self.courses]
        if self.prof:
            out += [f"note:{c}:{n}" for c in self.courses for t in self.courses[c].teams
                    for n in [m.user.name for m in t.members]]
        else:
            out += [note_scope(c, self.user.name) for c in self.courses]
        return list(dict.fromkeys(out))

    def can_read(self, scope: str, kind: str) -> bool:
        if scope.startswith("team:"):
            if scope[5:] not in self.teams:
                return False
            return not (self.prof and kind == "chat")  # 팀 채팅은 교수에게 보내지 않음
        if scope.startswith("course:"):
            if scope[7:] not in self.courses:
                return False
            return self.prof or kind == "course"  # 교수 검토 의견은 교수만
        if scope.startswith("note:"):
            _, cid, name = scope.split(":", 2)
            return cid in self.courses and (self.prof or name == self.user.name)
        return False


# ---------------- 읽을 때 가리기 ----------------
PUBLIC_PROFILE = {"name", "role", "agreedAt", "missionIds", "level", "floSeen", "floName", "named",
                  "deco", "rewards", "helps", "helpedTasks", "hungry"}


def sanitize(acc: Access, kind: str, key: str, data: dict) -> dict:
    """성장 기록(gprofile)은 본인 것이 아니면 평가 응답·임시 저장을 빼고 보냅니다."""
    if kind == "gprofile" and data.get("name") != acc.user.name:
        return {k: v for k, v in data.items() if k in PUBLIC_PROFILE}
    return data


# ---------------- 쓸 때 검사 ----------------
CONFIRMED = "확인 완료"


def check_write(acc: Access, scope: str, kind: str, key: str, new: dict | None, old: dict | None) -> str | None:
    """문제가 없으면 None, 있으면 이유(한국어)를 돌려줍니다."""
    me = acc.user.name
    if scope.startswith("team:"):
        tid = scope[5:]
        if tid not in acc.teams:
            return "이 팀의 기록을 바꿀 수 없어요."
        if acc.prof:
            return "교수 계정은 팀 기록을 바꿀 수 없어요."
        if kind not in ("task", "comment", "event", "deadline", "gprofile", "gteam", "chat"):
            return "알 수 없는 기록이에요."
        if kind == "gprofile" and key != f"{tid}:{me}":
            return "다른 팀원의 성장 기록은 바꿀 수 없어요."
        if kind == "chat" and old is None and new is not None and new.get("name") != me:
            return "다른 사람 이름으로 채팅을 보낼 수 없어요."
        if kind == "comment" and old is None and new is not None and new.get("name") not in (me, None):
            return "다른 사람 이름으로 댓글을 남길 수 없어요."
        if kind == "task":
            if new is None:  # 삭제
                return None if old is None or old.get("owner") == me else "본인 작업만 삭제할 수 있어요."
            if old and old.get("owner") != me and new.get("owner") != old.get("owner"):
                return "다른 팀원 작업의 담당자를 바꿀 수 없어요."
            if new.get("owner") not in acc.team_members.get(tid, []):
                return "담당자는 이 팀의 팀원이어야 해요."
            became = new.get("status") == CONFIRMED and (old or {}).get("status") != CONFIRMED
            if became and new.get("owner") != me and new.get("confirmedBy") not in (None, me):
                return "확인 기록은 확인한 본인 이름으로만 남길 수 있어요."
            if became and new.get("owner") == me and new.get("confirmedBy") == me:
                return "본인 작업은 스스로 확인할 수 없어요."
            if became and new.get("owner") == me:
                return "본인 작업은 팀원이 확인해야 해요."
        return None
    if scope.startswith("course:"):
        cid = scope[7:]
        if cid not in acc.courses or not acc.prof:
            return "교수만 바꿀 수 있어요."
        if kind not in ("course", "review"):
            return "알 수 없는 기록이에요."
        return None
    if scope.startswith("note:"):
        _, cid, name = scope.split(":", 2)
        if cid not in acc.courses or not (acc.prof or name == me):
            return "이 쪽지함에 쓸 수 없어요."
        if kind != "note":
            return "알 수 없는 기록이에요."
        if new is None:
            return "쪽지는 지울 수 없어요."
        mine = "prof" if acc.prof else "student"
        if old is None and new.get("from") != mine:
            return "보내는 사람이 맞지 않아요."
        if old is not None:  # 받은 사람은 '읽음'만 바꿀 수 있음
            changed = {k for k in set(old) | set(new) if old.get(k) != new.get(k)}
            if old.get("from") != mine and changed - {"read"}:
                return "받은 쪽지는 읽음 표시만 바꿀 수 있어요."
        return None
    return "알 수 없는 범위예요."


# ---------------- 동료평가 ----------------
def to_dims(v: dict) -> list:
    out = []
    for k in DIM_KEYS:
        x = v.get(k)
        if x == "na" or x in (None, ""):
            out.append(None)
            continue
        try:
            n = float(x)
            out.append(n if 1 <= n <= 5 else None)
        except (TypeError, ValueError):
            out.append(None)
    return out


def _avg(xs):
    xs = [x for x in xs if isinstance(x, (int, float))]
    return sum(xs) / len(xs) if xs else None


def raters_of(db: Session, team: Team, phase: str) -> dict:
    """화면의 teamResult 형식: {평가자: {r: {팀원: [5영역]}, fb: {팀원: 근거}, feel, secs}}"""
    names = {m.user_id: m.user.name for m in team.members}
    out = {}
    for e in db.query(Evaluation).filter_by(team_id=team.id, phase=phase).all():
        if e.rater_id not in names:
            continue
        d = json.loads(e.data)
        if d.get("quick"):
            continue
        rater, r, fb = names[e.rater_id], {}, {}
        for ratee, v in (d.get("responses") or {}).items():
            if ratee == rater or ratee not in names.values() or not isinstance(v, dict):
                continue
            r[ratee] = to_dims(v)
            fb[ratee] = (v.get("feedback") or "") + ("\n개선점: " + v["improvement"] if v.get("improvement") else "")
        out[rater] = {"r": r, "fb": fb, "feel": d.get("team") or "good", "secs": d.get("secs") or 300}
    return out


HARD = {"very-difficult", "hard"}
SOMEWHAT = {"difficult", "very-difficult", "some", "hard", "role", "schedule", "communication", "quality"}


def mid_info(db: Session, course: Course, team: Team, override: dict | None) -> dict:
    """중간 평가: 교수에게는 팀 단위 상태만 보냅니다."""
    st = rounds(course, override).get("중간", "before")
    total = len(team.members)
    if st == "before":
        return {"status": st, "total": total}
    raters = raters_of(db, team, "중간")
    n = len(raters)
    info = {"status": st, "n": n, "total": total, "flagged": False}
    if n >= total and total:
        members = [m.user.name for m in team.members]
        avgs = []
        for m in members:
            got = [_avg(d["r"][m]) for r, d in raters.items() if r != m and m in d["r"]]
            a = _avg(got)
            if a is not None:
                avgs.append(a)
        feels = [d["feel"] for d in raters.values()]
        info["flagged"] = bool(avgs) and (min(avgs) <= 2.5 or max(avgs) - min(avgs) >= 1.5) \
            or any(f in HARD for f in feels) \
            or sum(f in SOMEWHAT for f in feels) >= -(-total // 2)
    return info


def prof_evals(db: Session, acc: Access, overrides: dict) -> dict:
    """교수 화면용 평가 정보 (팀별)."""
    out = {}
    for cid, c in acc.courses.items():
        ov = overrides.get(cid)
        closed = final_closed(c, ov)
        for t in c.teams:
            fin_raters = raters_of(db, t, "최종") if closed else None
            out[t.id] = {
                "course": cid,
                "mid": mid_info(db, c, t, ov),
                "finalClosed": closed,
                "finalCount": len(raters_of(db, t, "최종")),
                "final": fin_raters,
            }
    return out
