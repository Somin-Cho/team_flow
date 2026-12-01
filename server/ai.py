"""기여 리포트 AI 요약 (Claude API).

흐름
1) 팀 기록을 모읍니다: 작업(제목·상태·기한·결과 근거), 작업 댓글, 지연 기록, 최종 동료평가(영역별 평균·서술).
   - 팀 채팅과 쪽지는 보내지 않습니다.
2) 이름을 '학생A·학생B…'로 바꿔서 보냅니다 (Claude에는 실명이 가지 않음).
3) Claude에게 "주어진 기록만으로, 문장마다 근거 작업을 달아" 팀원별 3~4줄 요약을 받습니다.
4) 돌아온 문장의 근거가 실제 기록에 있는지 서버가 검사하고, 근거 없는 문장은 버립니다.
5) 이름을 되돌려 저장합니다. 같은 기록이면 다시 부르지 않고 저장해 둔 요약을 씁니다.

API 키는 환경변수 ANTHROPIC_API_KEY 에만 넣습니다 (코드·깃허브에 넣지 않기).
"""
import hashlib
import json
import os
import re
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from . import rules
from .models import Item, Team

MODEL_WANTED = os.environ.get("AI_MODEL", "").strip()  # 비워 두면 이 키로 쓸 수 있는 모델 중에서 자동 선택
FALLBACK = "claude-sonnet-5-5"
_model: str | None = None
AREAS = ["과업 기여", "소통·협력", "일정 관리", "결과물 품질", "지식·역량"]
PEER = "peer_eval"
PROMPT_VERSION = "v3-files"  # 지시문을 바꾸면 이 값을 바꿔서 저장된 요약을 새로 만들게 합니다


def enabled() -> bool:
    return bool(os.environ.get("ANTHROPIC_API_KEY", "").strip())


class AIError(Exception):
    pass


def _clip(s, n=240) -> str:
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    return s if len(s) <= n else s[: n - 1] + "…"


def collect(db: Session, team: Team) -> tuple[dict, dict, dict]:
    """(Claude에 보낼 익명 기록, 별칭→실명, 작업id→제목)"""
    names = [m.user.name for m in team.members]
    alias = {n: f"학생{'ABCDEFGHIJ'[i]}" for i, n in enumerate(names)}

    def anon(text) -> str:
        t = _clip(text)
        for n in sorted(names, key=len, reverse=True):
            t = t.replace(n, alias[n])
        return t

    rows = db.query(Item).filter(Item.scope == rules.team_scope(team.id), Item.deleted.is_(False),
                                 Item.kind.in_(["task", "comment", "deadline", "file"])).order_by(Item.rev).all()
    tasks, comments, late, files = [], {}, set(), {}
    titles = {}
    for it in rows:
        d = json.loads(it.data)
        if it.kind == "task":
            titles[d.get("id")] = d.get("title", "")
            tasks.append({
                "id": d.get("id"), "title": anon(d.get("title")), "owner": alias.get(d.get("owner"), "다른 사람"),
                "status": d.get("status"), "due": d.get("due"), "submittedAt": d.get("completedAt"),
                "confirmedBy": alias.get(d.get("confirmedBy")), "result": anon(d.get("evidence")),
                "desc": anon(d.get("desc"))[:160],
            })
        elif it.kind == "comment":
            comments.setdefault(d.get("task"), []).append(
                {"by": alias.get(d.get("name"), "다른 사람"), "text": anon(d.get("text"))})
        elif it.kind == "deadline":
            late.add(d.get("id"))
        elif it.kind == "file":
            titles[d.get("id")] = "첨부 " + str(d.get("name", ""))
            files.setdefault(d.get("task"), []).append(
                {"id": d.get("id"), "name": anon(d.get("name")), "by": alias.get(d.get("author"), "다른 사람"),
                 "description": anon(d.get("description"))[:120]})
    for t in tasks:
        t["comments"] = comments.get(t["id"], [])[-8:]
        t["lateRecord"] = t["id"] in late
        t["files"] = files.get(t["id"], [])[-4:]

    raters = rules.raters_of(db, team, "최종")
    peer = {}
    for n in names:
        got = [(r, d) for r, d in raters.items() if r != n and n in d["r"]]
        if not got:
            continue
        avgs = []
        for i in range(5):
            vals = [d["r"][n][i] for _, d in got if isinstance(d["r"][n][i], (int, float))]
            avgs.append(round(sum(vals) / len(vals), 1) if vals else None)
        peer[alias[n]] = {
            "raters": len(got),
            "areaAverages": dict(zip(AREAS, avgs)),
            "writtenFeedback": [anon(d["fb"].get(n, "")) for _, d in got if d["fb"].get(n)],
        }
    data = {"members": [alias[n] for n in names], "tasks": tasks, "finalPeerEvaluation": peer}
    return data, {v: k for k, v in alias.items()}, titles


SYSTEM = """당신은 대학 팀 프로젝트의 '기여 리포트'를 돕는 요약가입니다. 교수가 학기 말에 읽습니다.

반드시 지킬 것
- 주어진 JSON 기록에 있는 사실만 씁니다. 기록에 없는 활동·숫자·감정·의도는 쓰지 않습니다.
- 점수를 매기거나, 순위를 정하거나, 성적·등급·우열을 판단하지 않습니다. "기여도가 높다/낮다" 같은 평가도 하지 않습니다.
- 팀원마다 2~4문장. 한 문장에 사실 하나. "~했어요." 같은 부드러운 해요체로 씁니다.
- 각 문장의 evidence 에 근거가 된 작업 id(tasks[].id)를 적습니다. 올린 결과물 파일을 근거로 쓰면 파일 id(tasks[].files[].id)도 함께 적습니다.
  동료평가 서술·평균을 근거로 쓴 문장은 "peer_eval" 을 적습니다.
- 결과물 파일이 있으면 "인터뷰 기록 파일을 올리고 팀원 확인을 받았어요."처럼 무엇을 남겼는지 구체적으로 씁니다.
- 지연·미확인 같은 아쉬운 기록도 사실대로 담담하게 씁니다 (비난 표현 금지).
- 이름은 주어진 별칭(학생A, 학생B …) 그대로 씁니다.
- 기록이 거의 없는 팀원은 "기록으로 확인되는 활동이 적어요." 처럼 그 사실만 씁니다.

자연스러운 한국어로
- 교수가 소리 내어 읽어도 어색하지 않은 문장으로 씁니다. 번역투·나열식("~작업이 확인 완료 상태예요")은 피합니다.
  좋은 예: "서비스 핵심 기능 정의를 맡아 팀원 확인까지 받았어요." / "벤치마킹 비교표는 기한을 넘겨 지연 중이에요."
- 상태값은 풀어서 씁니다: 확인 완료 → 팀원 확인을 받았어요, 확인 대기 → 제출하고 팀원 확인을 기다리고 있어요,
  진행 중 → 진행하고 있어요, 예정 → 아직 시작 전이에요, 지연 → 기한을 넘겼어요.
- 날짜는 "12월 1일"처럼 씁니다 (2026-12-01 같은 표기 금지). 꼭 필요할 때만 넣습니다.
- 문장마다 "동료평가 서술에는…"으로 시작하지 말고, 동료평가 내용은 한 문장으로 묶어 "팀원들은 ~라고 평가했어요."처럼 씁니다.
- 별칭(학생A 등) 뒤 조사는 신경 쓰지 않아도 됩니다. 서버가 실제 이름에 맞게 고칩니다."""

TOOL = {
    "name": "write_report_summary",
    "description": "팀원별 기여 요약을 제출합니다.",
    "input_schema": {
        "type": "object",
        "properties": {
            "members": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "member": {"type": "string", "description": "별칭 (예: 학생A)"},
                        "lines": {
                            "type": "array",
                            "items": {
                                "type": "object",
                                "properties": {
                                    "text": {"type": "string"},
                                    "evidence": {"type": "array", "items": {"type": "string"}},
                                },
                                "required": ["text", "evidence"],
                            },
                        },
                    },
                    "required": ["member", "lines"],
                },
            }
        },
        "required": ["members"],
    },
}


def client():
    try:
        import anthropic
    except ImportError as e:  # pragma: no cover
        raise AIError("anthropic 패키지가 설치되지 않았어요.") from e
    return anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"], timeout=120, max_retries=1)


def available_models(cl) -> list[str]:
    """이 API 키로 쓸 수 있는 모델 목록 (최신순)."""
    try:
        return [m.id for m in cl.models.list(limit=100).data]
    except Exception as e:
        print(f"[Team Flow] 모델 목록을 받지 못했어요: {type(e).__name__} {str(e)[:200]}", flush=True)
        return []


def pick_model(cl, refresh: bool = False) -> str:
    """AI_MODEL 이 있으면 그것을, 없으면 이 키로 쓸 수 있는 모델 중 Sonnet → Opus → Haiku 순으로 가장 최신 것을 고릅니다."""
    global _model
    if _model and not refresh:
        return _model
    if MODEL_WANTED and not refresh:
        _model = MODEL_WANTED
        return _model
    ids = available_models(cl)
    _model = next((i for fam in ("sonnet", "opus", "haiku") for i in ids if fam in i), ids[0] if ids else FALLBACK)
    print(f"[Team Flow] AI 모델: {_model} (쓸 수 있는 모델: {', '.join(ids[:8]) or '목록 없음'})", flush=True)
    return _model


def call_claude(data: dict, cl=None, model: str | None = None) -> dict:
    cl = cl or client()
    model = model or pick_model(cl)
    try:
        # 최신 모델 중에는 '도구 강제 호출(tool_choice)'을 지원하지 않는 모델이 있어, JSON 글로 받아서 직접 읽습니다.
        msg = cl.messages.create(
            model=model, max_tokens=6000, system=SYSTEM + "\n\n" + FORMAT,
            messages=[{"role": "user", "content": "아래 팀 기록으로 팀원별 요약을 써 주세요. JSON만 출력하세요.\n\n" +
                       json.dumps(data, ensure_ascii=False)}],
        )
    except Exception as e:  # SDK 버전마다 오류 이름이 달라서, 상태 코드와 문구로 원인을 알려 줍니다
        if getattr(e, "status_code", None) == 404 and not MODEL_WANTED:
            new = pick_model(cl, refresh=True)  # 모델이 바뀌었으면 목록에서 다시 골라 한 번 더
            if new != model:
                return call_claude(data, cl, new)
        raise AIError(explain(e, model)) from e
    text = "".join(getattr(b, "text", "") for b in msg.content if getattr(b, "type", "") == "text")
    out = parse_json(text)
    if not isinstance(out, dict) or not isinstance(out.get("members"), list):
        print(f"[Team Flow] AI 응답을 읽지 못했어요: {text[:300]!r}", flush=True)
        raise AIError("AI 응답 형식이 맞지 않아요. 새로 고치면 다시 시도해요.")
    return out


FORMAT = """출력 형식: 아래 모양의 JSON 하나만 출력합니다. 설명·코드블록 표시 없이 JSON만.
{"members": [{"member": "학생A", "lines": [{"text": "문장", "evidence": ["작업id 또는 peer_eval"]}]}]}"""


def parse_json(text: str):
    t = text.strip()
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", t)
    a, b = t.find("{"), t.rfind("}")
    if a < 0 or b <= a:
        return None
    try:
        return json.loads(t[a:b + 1])
    except ValueError:
        return None


def explain(e: Exception, model: str = "") -> str:
    """Claude API 오류를 사람이 알아볼 수 있는 원인으로 바꾸고, Render 로그에도 남깁니다 (키는 남기지 않음)."""
    code = getattr(e, "status_code", None)
    raw = str(getattr(e, "message", "") or e)
    low = raw.lower()
    print(f"[Team Flow] AI 오류: {type(e).__name__} {code or ''} {raw[:300]}", flush=True)
    if code == 401 or "authentication" in low or "x-api-key" in low:
        return "AI 키가 올바르지 않아요. Render 의 ANTHROPIC_API_KEY 값을 다시 확인해 주세요"
    if "credit" in low or "billing" in low or code == 402:
        return "Claude 계정의 크레딧이 부족해요. platform.claude.com → Billing 에서 충전해 주세요"
    if "spend limit" in low or "limit" in low and code == 400:
        return "Claude 계정의 사용 한도에 걸렸어요. platform.claude.com → Limits 를 확인해 주세요"
    if code == 404 or "not_found_error" in low:
        if MODEL_WANTED:
            return f"AI 모델({model})을 찾을 수 없어요. Render 의 AI_MODEL 을 지우면 쓸 수 있는 모델을 자동으로 골라요"
        return f"이 키로 쓸 수 있는 AI 모델을 찾지 못했어요 ({model}). Render 로그의 '쓸 수 있는 모델' 줄을 보내 주세요"
    if code == 403:
        return "이 키로는 Claude API 를 쓸 권한이 없어요. Console 의 키·조직 설정을 확인해 주세요"
    if code == 429:
        return "AI 요청이 잠시 많아요. 1분 뒤 새로 고쳐 주세요"
    if code in (500, 502, 503, 529) or "overloaded" in low:
        return "Claude 서버가 잠시 바빠요. 잠시 뒤 새로 고쳐 주세요"
    if "timeout" in low or "connection" in low:
        return "Claude 서버에 연결하지 못했어요. 잠시 뒤 새로 고쳐 주세요"
    return f"AI 요약을 받지 못했어요 ({type(e).__name__} {code or ''})".strip()


# 조사 짝: (받침 있을 때, 받침 없을 때). 긴 것부터 맞춰 봅니다.
PARTICLES = [("으로부터", "로부터"), ("으로서", "로서"), ("으로써", "로써"), ("이에요", "예요"), ("이었어요", "였어요"), ("이랑", "랑"), ("으로", "로"), ("이나", "나"),
             ("이며", "며"), ("이고", "고"), ("이가", "가"), ("이", "가"), ("은", "는"), ("을", "를"), ("과", "와")]
_P_ALL = sorted({x for pair in PARTICLES for x in pair}, key=len, reverse=True)


def _jong(name: str) -> int:
    """이름 마지막 글자의 받침 번호 (0 = 받침 없음, 8 = ㄹ)."""
    c = ord(name[-1]) if name else 0
    return (c - 0xAC00) % 28 if 0xAC00 <= c <= 0xD7A3 else 0


def with_particle(name: str, particle: str) -> str:
    """'박세린' + '가' → '박세린이', '김우진' + '는' → '김우진은'처럼 받침에 맞춰 조사를 고칩니다."""
    for cons, vow in PARTICLES:
        if particle in (cons, vow):
            if cons == "이가":  # 모델이 '학생A이가'처럼 쓴 경우
                cons, vow = "이", "가"
            j = _jong(name)
            if cons.startswith("으로"):
                return name + (vow if j in (0, 8) else cons)
            return name + (cons if j else vow)
    return name + particle


def restore_names(text: str, real: dict) -> str:
    """별칭(학생A …)을 실명으로 되돌리면서 바로 뒤 조사도 실명에 맞게 고칩니다."""
    for alias, name in sorted(real.items(), key=lambda kv: len(kv[0]), reverse=True):
        pat = re.compile(re.escape(alias) + "(" + "|".join(map(re.escape, _P_ALL)) + r")?(?=[\s.,!?·)'\"”’]|$)")
        text = pat.sub(lambda m: with_particle(name, m.group(1) or ""), text)
        text = text.replace(alias, name)  # 조사 없이 붙은 경우 (예: '학생A의')
    return text


def verify(out: dict, data: dict, real: dict, titles: dict) -> dict:
    """근거 검사: 근거가 실제 기록에 없거나 비어 있는 문장은 버립니다. 별칭은 실명으로 되돌립니다."""
    task_ids = {t["id"] for t in data["tasks"]} | {f["id"] for t in data["tasks"] for f in t.get("files", [])}
    result = {}
    for m in out.get("members", []):
        name = real.get(str(m.get("member", "")).strip())
        if not name:
            continue
        keep = []
        has_peer = m.get("member") in data["finalPeerEvaluation"]
        for line in (m.get("lines") or [])[:4]:
            ev = [e for e in line.get("evidence") or [] if e in task_ids or (e == PEER and has_peer)]
            text = str(line.get("text", "")).strip()
            if not ev or not text:
                continue
            text = restore_names(text, real)
            keep.append({"text": _clip(text, 200),
                         "evidence": [("동료평가" if e == PEER else titles.get(e, e)) for e in ev]})
        if keep:
            result[name] = keep
    return result


def summarize(db: Session, team: Team, force: bool = False) -> dict:
    if not enabled():
        raise AIError("AI 키가 설정되지 않아 기록 기반 문장으로 보여 드려요.")
    data, real, titles = collect(db, team)
    cl = client()
    model = pick_model(cl)
    h = hashlib.sha256((model + PROMPT_VERSION + json.dumps(data, ensure_ascii=False, sort_keys=True)).encode()).hexdigest()[:16]
    scope = rules.course_scope(team.course_id)
    cached = db.query(Item).filter_by(scope=scope, kind="ai", key=team.id).first()
    if cached and not cached.deleted and not force:
        c = json.loads(cached.data)
        if c.get("hash") == h:
            return c
    members = verify(call_claude(data, cl, model), data, real, titles)
    if not members:
        print("[Team Flow] AI 응답에 근거가 확인되는 문장이 없어 버렸어요.", flush=True)
        raise AIError("근거가 확인되는 요약을 만들지 못했어요. 기록 기반 문장으로 보여 드려요.")
    return {"hash": h, "model": _model or model, "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "members": members}
