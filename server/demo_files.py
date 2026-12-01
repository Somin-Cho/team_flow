"""예시 결과물 파일 만들기 (seed.py 가 씁니다).

팀 주제에 맞춰 문서(.md), 표(.csv), 회의록(.txt), 그림(.svg)을 만들어요.
모두 브라우저에서 바로 미리 볼 수 있는 형식이고, 한 파일이 몇 KB라 무료 DB에도 부담이 없어요.
"""
from xml.sax.saxutils import escape as xml


def hn(s: str) -> int:
    h = 7
    for ch in str(s):
        h = (h * 31 + ord(ch)) % 99991
    return h


PAINS = [
    "필요한 정보를 찾는 데 시간이 오래 걸려요",
    "같은 내용을 여러 곳에서 따로 확인해야 해요",
    "마감이나 변경 사항을 늦게 알게 돼요",
    "누구에게 물어봐야 할지 몰라요",
    "기존 방법은 휴대폰에서 쓰기 불편해요",
    "다른 학생의 경험을 참고하기 어려워요",
]
GOALS = ["시간을 아끼고 싶어요", "실수 없이 처리하고 싶어요", "친구와 쉽게 공유하고 싶어요", "한눈에 상황을 보고 싶어요"]


def _pick(lst, seed, n):
    i = hn(seed)
    return [lst[(i + k) % len(lst)] for k in range(min(n, len(lst)))]


# ---------------- 문서 ----------------
def md_problem(ctx):
    t, pains = ctx["topic"], _pick(PAINS, ctx["topic"], 3)
    body = f"""# 문제 정의서 · {t}

작성: {ctx['owner']} · {ctx['team']}

## 1. 배경
캠퍼스에서 '{t}'와 관련해 학생들이 겪는 불편을 조사했어요. 수업 전후 10분 인터뷰와 커뮤니티 글 40건을 살펴봤어요.

## 2. 핵심 문제
""" + "\n".join(f"- {p}" for p in pains) + f"""

## 3. 문제 문장 (How Might We)
> 우리는 어떻게 하면 학생들이 {t.replace(' 서비스', '')}을(를) 더 적은 시간과 걱정으로 해낼 수 있을까?

## 4. 다음 단계
- 사용자 인터뷰 5명 이상 진행
- 기존 방법(앱·게시판·카카오톡방) 비교표 작성
"""
    return "문제정의서.md", "text/markdown", body, "조사한 불편을 정리하고 문제 문장을 정했어요."


def md_questions(ctx):
    t = ctx["topic"]
    qs = [f"최근에 '{t}'와 관련해 불편했던 경험을 이야기해 주세요.", "그때 어떤 방법으로 해결했나요?",
          "가장 시간이 오래 걸린 단계는 어디였나요?", "친구나 선배에게 도움을 받은 적이 있나요?",
          "이런 기능이 있다면 써 보시겠어요? (시안 보여 주기)", "마지막으로 꼭 바뀌었으면 하는 한 가지는?"]
    body = f"# 사용자 인터뷰 질문지 · {t}\n\n작성: {ctx['owner']}\n\n대상: 재학생 1~4학년 · 1인 15분\n\n" + \
        "\n".join(f"{i + 1}. {q}" for i, q in enumerate(qs)) + "\n\n※ 녹음 전 동의를 받고, 이름은 기록하지 않아요.\n"
    return "인터뷰_질문지.md", "text/markdown", body, "인터뷰 질문 6개와 진행 방법을 정리했어요."


def txt_interview(ctx):
    pains = _pick(PAINS, ctx["owner"] + ctx["topic"], 3)
    lines = [f"[인터뷰 기록 #{i + 1}] 응답자 {'ABCDE'[i]} ({2 + i % 3}학년)\n- 불편: {pains[i % len(pains)]}\n"
             f"- 지금 방법: {'카카오톡 단톡방' if i % 2 else '학교 홈페이지 게시판'}\n- 인상 깊은 말: \"{_pick(GOALS, str(i) + ctx['topic'], 1)[0]}\"\n"
             for i in range(5)]
    body = f"사용자 인터뷰 기록 · {ctx['topic']}\n진행: {ctx['owner']}\n\n" + "\n".join(lines) + \
        "\n정리: 5명 중 4명이 정보를 여러 곳에서 따로 확인한다고 답했어요.\n"
    return "인터뷰_기록.txt", "text/plain", body, "재학생 5명 인터뷰 내용을 정리했어요."


def md_features(ctx):
    t = ctx["topic"]
    feats = [("한눈에 보기", "필요한 정보를 첫 화면에 모아 보여 줘요", "필수"),
             ("알림", "변경·마감 하루 전에 알려 줘요", "필수"),
             ("공유", "링크 하나로 친구에게 보낼 수 있어요", "선택"),
             ("후기", "다른 학생의 경험을 짧게 남겨요", "선택")]
    body = f"# 핵심 기능 정의서 · {t}\n\n작성: {ctx['owner']}\n\n| 기능 | 설명 | 우선순위 |\n|---|---|---|\n" + \
        "\n".join(f"| {a} | {b} | {c} |" for a, b, c in feats) + \
        "\n\n## 이번 학기 범위\n- 필수 기능 2개를 프로토타입으로 만들고 사용성 테스트를 해요.\n"
    return "핵심기능_정의서.md", "text/markdown", body, "인터뷰 결과로 필수·선택 기능을 나눴어요."


def md_midpres(ctx):
    body = f"""# 중간 발표 구성안 · {ctx['team']}

발표: {ctx['owner']} · 7분

1. 문제 소개 (1분) – 인터뷰에서 들은 한 문장으로 시작
2. 조사 결과 (2분) – 설문 결과 차트, 페르소나
3. 해결 방향 (2분) – 핵심 기능 2개
4. 남은 일정 (1분) – 프로토타입 · 사용성 테스트
5. 질문 받기 (1분)
"""
    return "중간발표_구성안.md", "text/markdown", body, "중간 발표 순서와 시간 배분을 정리했어요."


def md_report(ctx):
    t = ctx["topic"]
    body = f"""# 최종 보고서 · {t}

{ctx['course']} · {ctx['team']}
팀원: {', '.join(ctx['members'])}

## 요약
'{t}'의 불편을 인터뷰 {5 + hn(t) % 6}명, 설문 {40 + hn(t) % 50}명으로 확인하고, 핵심 기능 2개를 프로토타입으로 만들어 사용성 테스트를 했어요.

## 1. 문제 정의
학생들은 필요한 정보를 여러 곳에서 따로 확인하느라 시간을 쓰고 있었어요.

## 2. 조사 방법
- 사용자 인터뷰, 설문, 경쟁 서비스 비교

## 3. 해결안
- 한눈에 보기 화면, 마감 알림

## 4. 사용성 테스트 결과
과제 성공률이 1차 {60 + hn(t) % 15}% → 2차 {82 + hn(t) % 12}%로 올랐어요.

## 5. 한계와 다음 단계
테스트 인원이 적어서, 다음 학기에 더 많은 학생과 확인하려고 해요.
"""
    return "최종보고서.md", "text/markdown", body, "조사부터 테스트까지 최종 보고서로 묶었어요."


def md_script(ctx):
    body = f"""# 최종 발표 대본 · {ctx['team']}

발표: {ctx['owner']}

[슬라이드 1] 안녕하세요, {ctx['team']}입니다. 저희는 '{ctx['topic']}'를 주제로 했어요.
[슬라이드 2] 인터뷰에서 가장 많이 들은 말은 "{_pick(GOALS, ctx['team'], 1)[0]}"였어요.
[슬라이드 3] 그래서 두 가지 기능에 집중했어요.
[슬라이드 4] 사용성 테스트로 과제 성공률이 올라간 것을 확인했어요.
[슬라이드 5] 들어 주셔서 감사합니다.
"""
    return "최종발표_대본.md", "text/markdown", body, "최종 발표 슬라이드별 대본을 썼어요."


def txt_minutes(ctx):
    m = ctx["members"]
    body = f"""킥오프 회의록 · {ctx['team']}
일시: {ctx['date']} 18:00 (학생회관 3층)
참석: {', '.join(m)}

1. 팀 규칙
 - 회의는 매주 목요일 18시, 못 오면 전날까지 단톡방에 알리기
 - 맡은 일은 Team Flow 작업 보드에 등록하고, 끝나면 결과물을 올려 확인받기
2. 역할(임시)
 - {m[0]}: 일정·회의 진행
 - {m[1] if len(m) > 1 else m[0]}: 자료 조사
 - {m[2] if len(m) > 2 else m[0]}: 디자인·발표
3. 다음 할 일
 - 주제 후보 3개씩 찾아오기 (다음 회의 전까지)
"""
    return "킥오프_회의록.txt", "text/plain", body, "첫 회의에서 정한 팀 규칙과 임시 역할이에요."


def md_topics(ctx):
    body = f"# 주제 후보 조사 · {ctx['team']}\n\n작성: {ctx['owner']}\n\n" + \
        f"1. {ctx['topic']} – 관련 불편 글이 커뮤니티에 많음\n2. 캠퍼스 분실물 찾기 – 기존 게시판이 불편함\n3. 스터디룸 노쇼 줄이기 – 예약 후 미사용 문제\n\n" + \
        "→ 다음 회의에서 투표로 1개 고르기 (진행 중)\n"
    return "주제_후보_조사.md", "text/markdown", body, "주제 후보 3개를 찾아 정리하고 있어요."


# ---------------- 표 ----------------
def csv_survey(ctx):
    t = ctx["topic"]
    h = hn(t)
    rows = [("문항", "매우 그렇다", "그렇다", "보통", "아니다"),
            ("지금 방법이 불편하다", 18 + h % 7, 15 + h % 5, 6, 3),
            ("정보를 여러 곳에서 확인한다", 21 + h % 4, 12, 7 + h % 3, 2),
            ("새 서비스를 써 볼 의향이 있다", 14 + h % 6, 19, 8, 3 + h % 2),
            ("알림 기능이 필요하다", 20, 13 + h % 4, 5, 2)]
    body = "\n".join(",".join(str(x) for x in r) for r in rows) + "\n"
    return "설문_결과_요약.csv", "text/csv", body, f"재학생 설문 응답을 문항별로 집계했어요. ({sum(rows[1][1:])}명)"


def csv_compare(ctx):
    rows = [("비교 항목", "학교 홈페이지", "카카오톡 단톡방", "기존 앱 A", "우리 서비스(안)"),
            ("정보 찾기", "어려움", "보통", "쉬움", "쉬움"), ("알림", "없음", "많음(놓치기 쉬움)", "있음", "필요한 것만"),
            ("휴대폰 사용", "불편", "편함", "편함", "편함"), ("최신 정보", "늦음", "빠름", "보통", "빠름"),
            ("후기 공유", "없음", "흩어짐", "있음", "있음")]
    return "경쟁서비스_비교표.csv", "text/csv", "\n".join(",".join(r) for r in rows) + "\n", "기존 방법 3가지와 우리 안을 5개 항목으로 비교했어요."


def csv_usability(ctx):
    h = hn(ctx["team"])
    rows = [("참가자", "과제1 성공", "과제2 성공", "걸린 시간(초)", "한 줄 의견")]
    notes = ["메뉴 이름이 바로 이해됐어요", "알림 설정 위치를 못 찾았어요", "첫 화면이 깔끔해요", "버튼이 조금 작아요", "친구에게 공유하고 싶어요"]
    for i in range(5):
        rows.append((f"P{i + 1}", "O" if (h + i) % 4 else "X", "O" if (h + i) % 3 else "X", str(40 + (h * (i + 3)) % 50), notes[i]))
    return "사용성테스트_결과.csv", "text/csv", "\n".join(",".join(r) for r in rows) + "\n", "참가자 5명의 과제 성공 여부와 의견을 기록했어요."


# ---------------- 그림 (SVG) ----------------
SVG_HEAD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" font-family="Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, sans-serif">'


def _svg(inner: str) -> str:
    return SVG_HEAD + '<rect width="800" height="480" fill="#f7f8f5"/>' + inner + "</svg>"


def svg_persona(ctx):
    names = ["지민", "서준", "하린", "도윤"]
    nm = names[hn(ctx["team"]) % len(names)]
    pains = _pick(PAINS, ctx["team"], 2)
    goal = _pick(GOALS, ctx["team"], 1)[0]
    inner = (f'<text x="40" y="56" font-size="26" font-weight="700" fill="#16313a">페르소나 · {xml(ctx["topic"])}</text>'
             '<rect x="40" y="84" width="220" height="356" rx="16" fill="#dfeee8"/><circle cx="150" cy="170" r="54" fill="#9cc9b8"/>'
             f'<text x="150" y="268" font-size="24" font-weight="700" text-anchor="middle" fill="#16313a">{nm} (21)</text>'
             '<text x="150" y="300" font-size="17" text-anchor="middle" fill="#3f5a60">3학년 · 통학생</text>'
             '<rect x="290" y="84" width="470" height="110" rx="14" fill="#fff" stroke="#cfdcd6"/>'
             '<text x="312" y="118" font-size="18" font-weight="700" fill="#1f7a63">목표</text>'
             f'<text x="312" y="152" font-size="18" fill="#16313a">{xml(goal)}</text>'
             '<rect x="290" y="210" width="470" height="150" rx="14" fill="#fff" stroke="#cfdcd6"/>'
             '<text x="312" y="244" font-size="18" font-weight="700" fill="#b4532a">불편한 점</text>'
             + "".join(f'<text x="312" y="{280 + i * 34}" font-size="18" fill="#16313a">· {xml(p)}</text>' for i, p in enumerate(pains)) +
             f'<text x="290" y="404" font-size="15" fill="#5d6f74">작성: {xml(ctx["owner"])} · 인터뷰 5명을 바탕으로 만든 가상 인물</text>')
    return "페르소나.svg", "image/svg+xml", _svg(inner), "인터뷰 결과를 대표 사용자 한 명으로 정리했어요."


def svg_journey(ctx):
    steps = ["알게 됨", "찾아봄", "비교함", "결정함", "공유함"]
    h = hn(ctx["topic"])
    ys = [200 - ((h >> i) % 5) * 22 + (60 if i == 2 else 0) for i in range(5)]
    pts = " ".join(f"{110 + i * 145},{y}" for i, y in enumerate(ys))
    inner = (f'<text x="40" y="56" font-size="26" font-weight="700" fill="#16313a">사용자 여정지도 · {xml(ctx["topic"])}</text>'
             + "".join(f'<rect x="{40 + i * 145}" y="90" width="135" height="44" rx="10" fill="#1f7a63"/>'
                       f'<text x="{107 + i * 145}" y="119" font-size="18" font-weight="700" text-anchor="middle" fill="#fff">{s}</text>' for i, s in enumerate(steps))
             + '<line x1="40" y1="240" x2="760" y2="240" stroke="#cfdcd6" stroke-dasharray="6 6"/>'
             f'<polyline points="{pts}" fill="none" stroke="#e08a3c" stroke-width="4"/>'
             + "".join(f'<circle cx="{110 + i * 145}" cy="{y}" r="9" fill="#e08a3c"/>' for i, y in enumerate(ys))
             + '<text x="40" y="170" font-size="14" fill="#5d6f74">좋음</text><text x="40" y="330" font-size="14" fill="#5d6f74">불편</text>'
             '<rect x="330" y="350" width="290" height="70" rx="12" fill="#fff" stroke="#e08a3c"/>'
             '<text x="345" y="380" font-size="16" font-weight="700" fill="#b4532a">가장 힘든 순간: 비교함</text>'
             '<text x="345" y="406" font-size="15" fill="#16313a">정보가 흩어져 있어 여러 번 확인해요</text>'
             f'<text x="40" y="455" font-size="15" fill="#5d6f74">작성: {xml(ctx["owner"])}</text>')
    return "사용자_여정지도.svg", "image/svg+xml", _svg(inner), "5단계 여정과 감정 변화를 그렸어요."


def svg_wireframe(ctx, version=1):
    labels = ["첫 화면", "목록", "상세"] if version == 1 else ["첫 화면 (수정)", "목록 + 필터", "상세 + 알림"]
    inner = f'<text x="40" y="52" font-size="26" font-weight="700" fill="#16313a">와이어프레임 v{version} · {xml(ctx["topic"])}</text>'
    for i, lb in enumerate(labels):
        x = 60 + i * 245
        inner += (f'<rect x="{x}" y="80" width="200" height="360" rx="22" fill="#fff" stroke="#16313a" stroke-width="2"/>'
                  f'<rect x="{x + 16}" y="104" width="168" height="34" rx="8" fill="#dfeee8"/>'
                  f'<rect x="{x + 16}" y="152" width="168" height="90" rx="8" fill="#eef1ef"/>'
                  f'<rect x="{x + 16}" y="254" width="168" height="26" rx="6" fill="#eef1ef"/>'
                  f'<rect x="{x + 16}" y="290" width="120" height="26" rx="6" fill="#eef1ef"/>'
                  f'<rect x="{x + 16}" y="380" width="168" height="40" rx="10" fill="{"#1f7a63" if version > 1 else "#9aa8ad"}"/>'
                  f'<text x="{x + 100}" y="466" font-size="17" text-anchor="middle" fill="#16313a">{lb}</text>')
    name = f"와이어프레임_v{version}.svg"
    desc = "주요 화면 3개의 배치를 그렸어요." if version == 1 else "사용성 테스트 의견을 반영해 버튼과 알림 위치를 고쳤어요."
    return name, "image/svg+xml", _svg(inner), desc


def svg_survey_chart(ctx):
    h = hn(ctx["topic"])
    vals = [("불편하다", 33 + h % 12), ("여러 곳 확인", 33 + h % 7), ("써 볼 의향", 33 + h % 8), ("알림 필요", 33 + h % 4)]
    inner = f'<text x="40" y="56" font-size="26" font-weight="700" fill="#16313a">설문 결과 · \'그렇다\' 이상 응답 수</text>'
    for i, (k, v) in enumerate(vals):
        y = 100 + i * 82
        inner += (f'<text x="40" y="{y + 32}" font-size="18" fill="#16313a">{k}</text>'
                  f'<rect x="190" y="{y + 8}" width="{v * 11}" height="36" rx="6" fill="#1f7a63"/>'
                  f'<text x="{200 + v * 11}" y="{y + 33}" font-size="18" font-weight="700" fill="#16313a">{v}명</text>')
    return "설문_응답_차트.svg", "image/svg+xml", _svg(inner), "설문 결과를 막대그래프로 그렸어요."


GEN = {f.__name__: f for f in (md_problem, md_questions, txt_interview, md_features, md_midpres, md_report, md_script,
                               txt_minutes, md_topics, csv_survey, csv_compare, csv_usability, svg_persona, svg_journey,
                               svg_wireframe, svg_survey_chart)}


def make(kind: str, ctx: dict, **kw) -> tuple[str, str, bytes, str]:
    name, mime, text, desc = GEN[kind](ctx, **kw)
    return name, mime, text.encode("utf-8"), desc
