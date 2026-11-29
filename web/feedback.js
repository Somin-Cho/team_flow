/* Team Flow · 교수님 피드백 반영 (2026.11)
   다른 스크립트보다 마지막에 불러와서, 기존 기능은 그대로 두고 화면만 바꿉니다.
   1. 대시보드: 환영 인사·플로·팀 현황 요약, 할 일/달력 균형, 과목별 달력 색
   2. 프로젝트: 팀원 확인 완료 강조, 진행 타임라인(간트형), 프로젝트명·조 이름 수정
      팀 채팅: 용도 안내, 알림 방식 선택(모든 메시지 / @멘션만 / 끄기)
   3. 동료평가: 칭찬 칭호(칭찬왕·분위기 메이커·배려왕 등) 선택
   4. 플로: 역할 없이 미션 추가, 쉬운 성장 조건, 미션 완료 때 작은 반응, LV 칸·레벨 이력 제거
   5. 설정: ON/OFF 스위치, 캐릭터 크기 */

icons.pencil = '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>';
icons.chat = '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>';
icons.calendar = '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>';

const FB_COLORS = ["#188477", "#4f78c4", "#d0862b", "#8b67c0", "#c45a7c", "#4d9a3f"];
const fbDday = (d) => Math.round((new Date(d + "T00:00:00") - new Date(TODAY + "T00:00:00")) / 864e5);
const fbMd = (d) => `${+String(d).slice(5, 7)}.${+String(d).slice(8, 10)}`;
function fbCourses() {
  return [...new Set(termProjects().filter((p) => !p.rehearsal).map((p) => p.course))];
}
function fbColor(course) {
  const i = fbCourses().indexOf(course);
  return FB_COLORS[(i < 0 ? 0 : i) % FB_COLORS.length];
}
function fbSwitch(key, on, label, sub = "", disabled = false) {
  return `<div class="tf-setrow ${disabled ? "is-off" : ""}"><div><strong>${label}</strong>${sub ? `<small>${sub}</small>` : ""}</div><button type="button" class="tf-switch" role="switch" aria-checked="${on}" aria-label="${label}" data-setting="${key}" ${disabled ? "disabled" : ""}><span></span></button></div>`;
}
function fbSeg(key, value, items, label, sub = "") {
  return `<div class="tf-setrow"><div><strong>${label}</strong>${sub ? `<small>${sub}</small>` : ""}</div><div class="tf-seg" role="group" aria-label="${label}">${items.map(([v, t]) => `<button type="button" data-setting="${key}" data-value="${v}" aria-pressed="${value === v}">${t}</button>`).join("")}</div></div>`;
}

/* =========================================================
   공통: 작은 프로젝트 선택, 팀원 확인 완료 강조
   ========================================================= */
growthPicker = function () {
  const list = state.projects.filter((p) => (p.term || CUR_TERM) === (state.term || CUR_TERM));
  return `<label class="tf-picker"><span>${ico("folder")} 보고 있는 팀플</span><select data-growth-project aria-label="팀플 선택">${list.map((p) => `<option value="${esc(p.id)}" ${p.id === project().id ? "selected" : ""}>${esc(p.course)} · ${esc(p.team)}</option>`).join("")}</select></label>`;
};
const fbBaseBadge = badge;
badge = function (s) {
  if (s === "확인 완료") return `<span class="badge done-strong">${ico("check")}팀원 확인 완료</span>`;
  if(s==="확인 대기")return '<span class="badge orange">제출 완료 · 팀원 확인 대기</span>';
  return fbBaseBadge(s);
};
tasktable = function (list) {
  if (!list.length) return '<div class="empty">아직 등록된 할 일이 없습니다. 첫 할 일을 추가해 보세요.</div>';
  return `<div class="tablewrap"><table class="tf-tasktable"><thead><tr><th>할 일</th><th>담당자</th><th>마감일</th><th>진행 상태</th></tr></thead><tbody>${list
    .map((t) => {
      const done = t.status === "확인 완료";
      return `<tr class="${done ? "row-done" : ""}"><td><button class="tasklink" data-task="${t.id}"><span class="taskicon ${done ? "checked" : ""}">${done ? "✓" : "·"}</span>${esc(t.title)}</button>${done && t.confirmedBy ? `<small class="row-done-by">${esc(t.confirmedBy)} 확인</small>` : ""}</td><td>${esc(t.owner)}</td><td class="${t.status === "지연" ? "mention" : ""}">${esc(String(t.due || "").slice(5).replace("-", "."))}</td><td>${badge(t.status)}</td></tr>`;
    })
    .join("")}</tbody></table></div>`;
};
function fbProgress(t) {
  const c = (t.checks || []).filter(Boolean).length;
  return { "확인 완료": 100, "확인 대기": 90, "진행 중": 30 + c * 15, 지연: 30 + c * 15, 예정: c * 10 }[t.status] ?? 0;
}

/* =========================================================
   1. 대시보드
   ========================================================= */
function fbTeamStats(p) {
  const list = state.tasks.filter((t) => t.project === p.id),
    n = (s) => list.filter((t) => t.status === s).length,
    done = n("확인 완료");
  return { list, done, pct: list.length ? Math.round((done / list.length) * 100) : 0, wait: n("확인 대기"), late: n("지연"), doing: n("진행 중"), plan: n("예정") };
}
function fbNextEval() {
  const done = floProfile().evaluation;
  return evalRounds(studentCourse()).find((r) => r.status !== "closed" && !done[r.key]);
}
function fbHero() {
  const p = project(),
    lv = floLevel(),
    L = FLO_LEVELS[lv - 1],
    st = fbTeamStats(p),
    mine = st.list.filter(t => t.owner === state.name && !["확인 대기","확인 완료"].includes(t.status)),
    soon = mine.filter((t) => t.due && fbDday(t.due) >= 0 && fbDday(t.due) <= 7).length,
    waitMe = st.list.filter((t) => t.owner !== state.name && t.status === "확인 대기").length,
    ev = fbNextEval(),
    next = growthStatus().checks.find((c) => !c.done && c.level <= Math.min(lv + 1, 4)),
    d = fbDday(p.due);
  const line = [mine.length ? `내 할 일 <b>${mine.length}개</b>` : "남은 내 할 일이 없어요", soon ? `이번 주 마감 <b>${soon}개</b>` : "", waitMe ? `내가 확인해 줄 작업 <b>${waitMe}개</b>` : ""].filter(Boolean).join(" · ");
  return `<section class="tf-hero card">
    <div class="tf-hero-hi"><h1>${esc(state.name)}님,<br>안녕하세요</h1><p class="tf-hero-line">${line}</p></div>
    <button class="tf-hero-flo" data-go="summary" aria-label="나의 플로 보러 가기"><span class="tf-hero-sky" aria-hidden="true"><i class="c1"></i><i class="c2"></i><i class="sun"></i><i class="sp s1"></i><i class="sp s2"></i><i class="sp s3"></i></span><span class="tf-hero-flopic">${floSVG(lv, { size: 168, face: lv >= 2 ? "happy" : "calm", deco: wornDeco() })}</span><span class="tf-hero-flotext"><small>${fname()} · LV.${lv} ${L.name}</small><strong>${next ? esc(next.label) : "모든 단계를 달성했어요"}</strong><em>${next ? "다음 단계까지 할 일" : "함께한 기록 보기"} →</em></span></button>
    <div class="tf-hero-stats" aria-label="팀 프로젝트 핵심 현황">
      <div class="tf-kpi is-main"><span>팀 작업 확인 완료율</span><strong>${st.pct}<small>%</small></strong><small>팀원 확인 완료 ${st.done}/${st.list.length} · 대기 ${st.wait}개</small><i class="tf-bar"><b style="width:${st.pct}%"></b></i></div>
      <div class="tf-kpi"><span>최종 마감</span><strong>${d >= 0 ? "D-" + d : "마감"}</strong><small>${fbMd(p.due)} · ${esc(p.team)}</small></div>
      <div class="tf-kpi ${st.late ? "warn" : ""}"><span>지연 작업</span><strong>${st.late}<small>건</small></strong><small>${st.late ? "진행 상황 공유가 필요해요" : "지연 없이 진행 중"}</small></div>
      <div class="tf-kpi"><span>다음 동료평가</span><strong>${ev ? fbMd(ymd(ev.due)) : "—"}</strong><small>${ev ? esc(ev.label) : "모두 제출했어요"}</small></div>
    </div></section>`;
}
function fbTeamCard() {
  const p = project(),
    st = fbTeamStats(p),
    roster = growthRoster(p.id),
    total = st.list.length || 1;
  const STAT = [["확인 완료", "done", st.done], ["확인 대기", "wait", st.wait], ["진행 중", "doing", st.doing], ["지연", "late", st.late], ["예정", "plan", st.plan]];
  let acc = 0, delay = 0;
  const gap = STAT.filter((s) => s[2]).length > 1 ? 1.2 : 0;
  const segs = STAT.filter((s) => s[2])
    .map(([label, k, v]) => {
      const share = (v / total) * 100,
        len = Math.max(share - gap, 0.6),
        out = `<circle class="tf-seg" cx="64" cy="64" r="52" pathLength="100" style="stroke:var(--tf-${k});stroke-dasharray:${len.toFixed(2)} ${(100 - len).toFixed(2)};stroke-dashoffset:${(-acc).toFixed(2)};animation-delay:${(delay * 0.12).toFixed(2)}s"><title>${label} ${v}개 (${Math.round(share)}%)</title></circle>`;
      acc += share;
      delay++;
      return out;
    })
    .join("");
  const legend = STAT.map(([label, k, v]) => `<li class="${v ? "" : "zero"}"><i style="background:var(--tf-${k})"></i><span>${label}</span><b>${v}</b><em>${Math.round((v / total) * 100)}%</em></li>`).join("");
  const rows = roster
    .map((n) => {
      const ts = st.list.filter((t) => t.owner === n),
        c = (s) => ts.filter((t) => t.status === s).length,
        w = (k) => (ts.length ? (k / ts.length) * 100 : 0),
        seg = [["확인 완료", "done"], ["확인 대기", "wait"], ["진행 중", "doing"], ["지연", "late"]].map(([s, k]) => (c(s) ? `<b class="s-${k}" style="width:${w(c(s))}%" title="${s} ${c(s)}개"></b>` : "")).join("");
      return `<li><span class="tf-who">${avatar(n)}<span>${esc(n)}${n === state.name ? " <em>나</em>" : ""}</span></span><span class="tf-stack" role="img" aria-label="${esc(n)} 작업 ${ts.length}개 중 확인 완료 ${c("확인 완료")}개">${seg}</span><span class="tf-stacknum">${ts.length ? `<b>${c("확인 완료")}</b>/${ts.length}` : "—"}</span></li>`;
    })
    .join("");
  return `<section class="card tf-team"><div class="cardhead"><h2>우리 팀 전체 상황</h2><button class="textbtn" data-project="${esc(p.id)}">작업 보드 ${ico("arrow")}</button></div><p class="tf-team-name">${esc(p.name)}</p><div class="tf-donutwrap"><div class="tf-donut" role="img" aria-label="팀 작업 ${st.list.length}개 중 팀원 확인 완료 ${st.done}개, 진행률 ${st.pct}%"><svg viewBox="0 0 128 128" aria-hidden="true"><circle class="tf-donut-track" cx="64" cy="64" r="52" pathLength="100"/><g transform="rotate(-90 64 64)">${segs}</g></svg><div class="tf-donut-center"><strong>${st.pct}<small>%</small></strong><span>확인 완료</span></div></div><ul class="tf-donut-legend">${legend}</ul></div><div class="tf-members-head"><h3>팀원별 진행</h3><span>확인 완료 / 전체 작업</span></div><ul class="tf-members">${rows}</ul></section>`;
}
function fbMyProgress() {
  const mine = state.tasks.filter((t) => t.owner === state.name && termProjects().some((p) => p.id === t.project)),
    done = mine.filter((t) => t.status === "확인 완료").length,
    pct = mine.length ? Math.round((done / mine.length) * 100) : 0;
  return `<div class="tf-myprog"><div><span>내 작업 확인 완료</span><b>${done}<small> / ${mine.length}</small></b></div><i class="tf-bar"><b style="width:${pct}%"></b></i></div>`;
}
function fbMyTasks(max) {
  const list = state.tasks.filter(t=>termProjects().some(p=>p.id===t.project)).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
  const groups=[
    ['내 마감',list.filter(t=>t.owner===state.name && !['확인 대기','확인 완료'].includes(t.status))],
    ['내가 제출하고 기다리는 작업',list.filter(t=>t.owner===state.name && t.status==='확인 대기')],
    ['내가 확인할 팀원 작업',list.filter(t=>t.status==='확인 대기' && taskPeers(t).includes(state.name))]
  ];
  return `<section class="card tf-mytasks"><div class="cardhead"><h2>내 작업과 확인</h2></div>${groups.map(([title,items])=>{
    const rows=items.slice(0,max||items.length).map(t=>`<button class="tf-todo" data-task="${esc(t.id)}"><span><strong>${esc(t.title)}</strong><small>${esc(t.owner)} · ${esc(t.due||'마감 미정')}</small>${dependencyInfo(t)}</span></button>`).join('');
    return `<h3>${title} · ${items.length}개</h3><div class="tf-todolist">${rows||'<p class="small muted">해당 작업이 없어요.</p>'}</div>${max && items.length>max?'<small>자세히 보기에서 전체 목록을 확인하세요.</small>':''}`;
  }).join('')}</section>`;
}

/* ---------- 달력: 과목 선택 + 과목별 색 ---------- */
function fbCalSelected() {
  const all = fbCourses();
  state.ui.calCourses = (state.ui.calCourses || all).filter((c) => all.includes(c));
  if (!state.ui.calCoursesInit) {
    state.ui.calCourses = all.slice();
    state.ui.calCoursesInit = true;
  }
  return state.ui.calCourses;
}
const fbBaseCalEvents = calEvents;
calEvents = function (all = true) {
  const ev = fbBaseCalEvents(true);
  if (all !== "selected") return ev;
  const sel = fbCalSelected();
  return ev.filter((e) => sel.includes(e.course));
};
calendarCard = function () {
  const y = 2026,
    m = calMonth,
    first = new Date(y, m, 1).getDay(),
    days = new Date(y, m + 1, 0).getDate(),
    ev = calEvents("selected"),
    key = (d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    sel = fbCalSelected(),
    kindName = { mine: "내 작업", team: "팀원 작업", eval: "동료평가", project: "프로젝트 마감" };
  let cells = "";
  for (let i = 0; i < first; i++) cells += "<span></span>";
  for (let d = 1; d <= days; d++) {
    const k = key(d),
      day = ev.filter((e) => e.date === k),
      cols = [...new Set(day.map((e) => fbColor(e.course)))].slice(0, 3);
    cells += `<button type="button" class="calday ${k === TODAY ? "today" : ""} ${calDay === k ? "sel" : ""} ${day.length ? "has" : ""}" data-calday="${k}" title="${day.map((e) => esc(e.text)).join(" · ")}"><span>${d}</span><i>${cols.map((c) => `<b class="dot" style="background:${c}"></b>`).join("")}</i></button>`;
  }
  const list = (calDay ? ev.filter((e) => e.date === calDay) : ev.filter((e) => e.date >= TODAY && !e.done).sort((a, b) => (a.date < b.date ? -1 : 1)))
    .slice(0, calDay ? 20 : 6)
    .map((e) => {
      const dd = fbDday(e.date);
      return `<button type="button" class="calitem tf-calitem" ${e.task ? `data-task="${e.task}"` : e.project ? `data-project="${e.project}"` : `data-evalround="${e.round}" data-calendar-project="${e.targetProject}"`}><i style="background:${fbColor(e.course)}"></i><span class="calitemtext"><strong>${esc(e.text)}</strong><small>${fbMd(e.date)} · ${esc(e.course || "")} · ${kindName[e.kind] || ""}</small></span>${dd >= 0 && !e.done ? `<span class="badge ${dd <= 3 ? "orange" : "gray"}">${dd === 0 ? "오늘" : "D-" + dd}</span>` : ""}</button>`;
    })
    .join("");
  const chips = fbCourses()
    .map((c) => `<button type="button" class="tf-coursechip" data-calcourse="${esc(c)}" aria-pressed="${sel.includes(c)}" style="--c:${fbColor(c)}"><i></i>${esc(c)}</button>`)
    .join("");
  return `<div class="tf-coursechips" role="group" aria-label="달력에 표시할 과목">${chips}</div><div class="calwrap stacked"><div class="cal"><div class="calhead"><button type="button" data-action="cal-prev" aria-label="이전 달" ${m <= 8 ? "disabled" : ""}>‹</button><strong>${y}년 ${m + 1}월</strong><button type="button" data-action="cal-next" aria-label="다음 달" ${m >= 11 ? "disabled" : ""}>›</button></div><div class="calgrid">${["일", "월", "화", "수", "목", "금", "토"].map((w) => `<em>${w}</em>`).join("")}${cells}</div></div><div class="callist"><div class="flex between"><h3>${calDay ? `${+calDay.slice(5, 7)}월 ${+calDay.slice(8)}일` : "다가오는 일정"}</h3>${calDay ? '<button type="button" class="textbtn" data-calday="">전체 보기</button>' : ""}</div>${list || `<p class="small muted">${sel.length ? "이 날은 일정이 없어요." : "위에서 볼 과목을 골라 주세요."}</p>`}</div></div>`;
};
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest("[data-calcourse]");
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const c = b.dataset.calcourse,
      sel = fbCalSelected();
    state.ui.calCourses = sel.includes(c) ? sel.filter((x) => x !== c) : [...sel, c];
    save();
    render();
  },
  true,
);
function fbCalendarCard() {
  return `<section class="card tf-cal"><div class="cardhead"><h2>일정</h2><span class="small muted">과목을 눌러 켜고 끌 수 있어요</span></div>${calendarCard()}</section>`;
}
function fbUpcoming(n = 3) {
  const today = "2026-10-12",
    ev = calEvents(true).filter((e) => e.date >= today && !e.done).sort((x, y) => (x.date < y.date ? -1 : 1)).slice(0, n);
  const rows = ev.map((e) => {
    const d = fbDday(e.date);
    return `<div class="tf-todo tf-up"><i style="background:${fbColor(e.course)}"></i><span><strong>${esc(e.text)}</strong><small>${Number(e.date.slice(5, 7))}.${Number(e.date.slice(8))} · ${esc(e.course || "")}</small></span><em class="${d <= 3 ? "soon" : ""}">${d === 0 ? "오늘" : "D-" + d}</em></div>`;
  }).join("") || '<p class="muted small">다가오는 일정이 없어요.</p>';
  return `<section class="card tf-mytasks"><div class="cardhead"><h2>다가오는 일정</h2></div><div class="tf-todolist">${rows}</div></section>`;
}
let dashEditing = false;
const DASH_W = {
  tasks: { title: "내 할 일", span: "half", modes: ["simple", "full"] },
  upcoming: { title: "다가오는 일정", span: "half", modes: ["simple"] },
  team: { title: "우리 팀 전체 상황", span: "half", modes: ["full"] },
  calendar: { title: "일정", span: "full", modes: ["full"] },
  projects: { title: "진행 중인 프로젝트", span: "full", modes: ["full"] },
  activity: { title: "최근 팀 활동", span: "full", modes: ["full"] },
};
const DASH_IDS = Object.keys(DASH_W);
function dashLayout() {
  const L = state.ui.dashLayout || {};
  return { order: L.order || [], hidden: L.hidden || [], spans: L.spans || {} };
}
function dashSorted(mode) {
  const L = dashLayout(),
    rank = (id) => { const k = L.order.indexOf(id); return k < 0 ? 1000 + DASH_IDS.indexOf(id) : k; };
  return DASH_IDS.filter((id) => DASH_W[id].modes.includes(mode)).sort((x, y) => rank(x) - rank(y));
}
function dashWidget(id) {
  if (id === "tasks") return fbMyTasks(state.ui.view === "simple" ? 3 : undefined);
  if (id === "upcoming") return fbUpcoming(3);
  if (id === "team") return fbTeamCard();
  if (id === "calendar") return fbCalendarCard();
  if (id === "projects") return `<section class="card"><div class="cardhead"><h2>진행 중인 프로젝트 <span class="muted small">${termProjects().length}</span></h2><button class="textbtn" data-go="projects">전체 보기 ${ico("arrow")}</button></div><div class="dashprojects2">${termProjects().slice(0, 2).map(projectcard).join("")}</div></section>`;
  return `<section class="card"><div class="cardhead"><h2>최근 팀 활동</h2></div>${activities(4)}</section>`;
}
dashboard = function () {
  if ((state.term || CUR_TERM) !== CUR_TERM) return pastTerm();
  const mode = state.ui.view === "simple" ? "simple" : "full",
    L = dashLayout(),
    all = dashSorted(mode),
    vis = all.filter((id) => !L.hidden.includes(id)),
    hid = all.filter((id) => L.hidden.includes(id)),
    spanOf = (id) => L.spans[id] || DASH_W[id].span;
  const date = new Date().toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" });
  const tools = dashEditing
    ? `<span class="tf-edithint">카드를 끌어서 옮기거나, <b>−</b>로 숨길 수 있어요</span><button type="button" class="tf-editbtn" data-dash="reset">기본 배치</button><button type="button" class="tf-editbtn primary" data-dash="done">완료</button>`
    : `${viewToggle()}<button type="button" class="tf-editbtn" data-dash="edit" aria-label="대시보드 레이아웃 편집"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/><circle cx="5" cy="3.5" r="1.8" fill="#fff" stroke="currentColor" stroke-width="1.4"/><circle cx="11" cy="8" r="1.8" fill="#fff" stroke="currentColor" stroke-width="1.4"/><circle cx="6.5" cy="12.5" r="1.8" fill="#fff" stroke="currentColor" stroke-width="1.4"/></svg>편집</button>`;
  const top = `<div class="tf-dashtop"><div class="tf-dashtop-l"><span class="tf-date">${date}</span>${growthPicker()}</div><div class="tf-dashtop-r">${tools}</div></div>`;
  const ctl = (id, i) => `<button type="button" class="tf-wc minus" data-dash="hide" data-w="${id}" aria-label="${DASH_W[id].title} 카드 숨기기">−</button><div class="tf-wc-group"><button type="button" class="tf-wc" data-dash="left" data-w="${id}" aria-label="${DASH_W[id].title} 앞으로" ${i === 0 ? "disabled" : ""}>‹</button><button type="button" class="tf-wc" data-dash="right" data-w="${id}" aria-label="${DASH_W[id].title} 뒤로" ${i === vis.length - 1 ? "disabled" : ""}>›</button><button type="button" class="tf-wc" data-dash="wide" data-w="${id}" aria-label="${DASH_W[id].title} 너비 바꾸기" title="${spanOf(id) === "full" ? "반 너비로" : "전체 너비로"}">${spanOf(id) === "full" ? "⇥" : "⇔"}</button></div>`;
  const grid = vis.map((id, i) => `<div class="tf-widget ${spanOf(id) === "full" ? "full" : ""} ${dashEditing ? "editing" : ""}" data-widget="${id}" ${dashEditing ? 'draggable="true"' : ""}>${dashEditing ? ctl(id, i) : ""}${dashWidget(id)}</div>`).join("");
  const tray = dashEditing && hid.length ? `<div class="tf-tray"><strong>숨긴 카드</strong>${hid.map((id) => `<button type="button" data-dash="show" data-w="${id}"><b>＋</b> ${DASH_W[id].title}</button>`).join("")}</div>` : "";
  const foot = dashEditing ? "" : mode === "simple" ? `<div class="morebar">${btn("자세히 보기 ▾", 'data-action="view-full"', "secondary small")}<span class="small muted">팀 진행 상황 · 달력 · 프로젝트 · 최근 팀 활동</span></div>` : `<div class="morebar">${btn("간단히 보기 ▴", 'data-action="view-simple"', "secondary small")}</div>`;
  return top + fbHero() + `<div class="tf-widgets">${grid}</div>${tray}` + foot;
};

/* =========================================================
   2. 프로젝트 · 간트형 진행 타임라인 · 정보 수정
   ========================================================= */
function fbGantt(p) {
  const list = state.tasks.filter((t) => t.project === p.id && t.due).sort((a, b) => (a.due < b.due ? -1 : 1));
  if (!list.length) return "";
  const c = studentCourse(),
    startD = weekDate(c.term || CUR_TERM, c.start || 6),
    pEndMs = new Date((p.due || list[list.length - 1].due) + "T00:00:00").getTime(),
    maxTaskMs = Math.max(pEndMs, ...list.map((t) => new Date(t.due + "T00:00:00").getTime())),
    endD = new Date(maxTaskMs),
    t0 = startD.getTime(),
    span = Math.max(1, endD - t0),
    pos = (d) => Math.max(0, Math.min(100, ((d - t0) / span) * 100)),
    today = pos(new Date(TODAY + "T00:00:00").getTime());
  const weeks = [];
  const totalWeeks = Math.ceil(span / (7 * 864e5));
  const stepDays = totalWeeks > 10 ? 14 : 7;
  for (let d = new Date(startD); d <= endD; d.setDate(d.getDate() + stepDays)) {
    const x = pos(d.getTime());
    if (weeks.length && x - weeks[weeks.length - 1][0] < 7) continue;
    weeks.push([x, `${d.getMonth() + 1}.${d.getDate()}`]);
  }
  const rows = list
    .map((t) => {
      const due = new Date(t.due + "T00:00:00").getTime(),
        st = t.start ? new Date(t.start + "T00:00:00").getTime() : due - ((t.difficulty || 2) * 4 + 2) * 864e5;
      let a = pos(st),
        b = pos(due);
      if (b - a < 3) {
        if (b >= 3) a = b - 3;
        else b = Math.min(100, a + 3);
      }
      const pr = fbProgress(t),
        cls = { "확인 완료": "g-done", "확인 대기": "g-wait", 지연: "g-late", "진행 중": "g-doing" }[t.status] || "g-plan",
        lblText = t.status === "확인 완료" ? "✓ 완료" : pr + "%",
        lblHtml = b > 86
          ? `<em class="is-left" style="right:${(100 - a).toFixed(2)}%">${lblText}</em>`
          : `<em style="left:${b.toFixed(2)}%">${lblText}</em>`;
      return `<li class="${cls}"><button class="tf-glabel" data-task="${esc(t.id)}"><strong>${esc(t.title)}</strong><small>${esc(t.owner)}</small></button><div class="tf-gtrack"><span class="tf-gbar" style="left:${a.toFixed(2)}%;width:${(b - a).toFixed(2)}%"><b style="width:${pr}%"></b></span>${lblHtml}</div></li>`;
    })
    .join("");
  return `<section class="card tf-gantt"><div class="cardhead"><h2>진행 타임라인</h2><div class="tf-legend"><span><i class="s-done"></i>팀원 확인 완료</span><span><i class="s-wait"></i>확인 대기</span><span><i class="s-doing"></i>진행 중</span><span><i class="s-late"></i>지연</span></div></div><div class="tf-gaxis"><span></span><div>${weeks.map(([x, l]) => `<i${x > 94 ? ' class="is-end"' : ""} style="left:${x.toFixed(2)}%">${l}</i>`).join("")}</div></div><ul class="tf-glist" style="--today:${today.toFixed(2)}%">${rows}</ul><p class="tf-gnote">막대 길이는 시작부터 마감까지, 색이 찬 길이는 진행도예요. 시작일이 없는 작업은 난이도로 기간을 어림했어요.</p></section>`;
}
function fbProgressCard(p) {
  const st = fbTeamStats(p);
  const recent = st.list.filter((t) => t.status === "확인 완료");
  return `<section class="card tf-progress"><div class="cardhead"><h2>팀 진행 현황</h2><span class="badge ${st.pct === 100 ? "green" : "gray"}">${st.pct === 100 ? "모두 완료" : "진행 중"}</span></div><div class="tf-donebig"><span class="tf-donecheck">${ico("check")}</span><div><strong>${st.done}<small> / ${st.list.length}개</small></strong><span>팀원 확인 완료</span></div><em>${st.pct}%</em></div><div class="tf-segbar" aria-hidden="true">${st.list.map((t) => `<i class="${t.status === "확인 완료" ? "s-done" : t.status === "확인 대기" ? "s-wait" : t.status === "지연" ? "s-late" : t.status === "진행 중" ? "s-doing" : ""}"></i>`).join("")}</div><div class="tf-kvs"><div><span>확인 대기</span><strong>${st.wait}건</strong></div><div><span>진행 중</span><strong>${st.doing}건</strong></div><div><span>지연</span><strong class="${st.late ? "warn" : ""}">${st.late}건</strong></div></div>${recent.length ? `<div class="tf-donelist"><span>끝낸 작업</span>${recent.slice(0, 3).map((t) => `<button data-task="${esc(t.id)}">✓ ${esc(t.title)}</button>`).join("")}</div>` : ""}</section>`;
}
const fbBaseProjectPage = projectPage;
projectPage = function () {
  const p = project();
  let html = fbBaseProjectPage();
  html = html.replace(/<section class="card"><div class="cardhead"><h2>팀 진행 현황<\/h2>[\s\S]*?<\/section>/, fbProgressCard(p));
  html = html.replace('<section class="card"><div class="cardhead"><h2>과정 기록 타임라인', fbGantt(p) + '<section class="card"><div class="cardhead"><h2>과정 기록 타임라인');
  html = html.replace('<button type="button" class="btn secondary" data-action="invite">', `<span class="tf-headbtns">${btn(ico("pencil") + " 정보 수정", `data-edit-project="${esc(p.id)}"`, "secondary")}<button type="button" class="btn secondary" data-action="invite">`).replace(/(data-action="invite">[\s\S]*?<\/button>)/, "$1</span>");
  return html;
};
function fbEditProject(id) {
  const p = state.projects.find((x) => x.id === id);
  if (!p) return;
  dialog = "edit-project";
  modal(
    "프로젝트 정보 수정",
    `<form id="project-edit-form" data-id="${esc(p.id)}"><div class="field"><label for="pe-name">프로젝트명</label><input id="pe-name" name="name" required maxlength="60" value="${esc(p.name)}"></div><div class="field"><label for="pe-team">조 이름</label><input id="pe-team" name="team" required maxlength="40" value="${esc(p.team)}" placeholder="예: 1조 · Team Flow"></div><div class="field"><label for="pe-due">최종 마감일</label><input id="pe-due" name="due" type="date" value="${esc(p.due || "")}"></div><p class="small muted">과목명(${esc(p.course)})은 LMS 수업 정보라 여기서 바꿀 수 없어요. 바꾼 이름은 팀원 모두에게 같이 보여요.</p><div class="formactions">${btn("취소", 'data-action="close"', "secondary")}<button class="btn">저장</button></div></form>`,
  );
}
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest("[data-edit-project]");
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    fbEditProject(b.dataset.editProject);
  },
  true,
);
document.addEventListener(
  "submit",
  (e) => {
    const f = e.target;
    if (f.id !== "project-edit-form") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const p = state.projects.find((x) => x.id === f.dataset.id),
      d = Object.fromEntries(new FormData(f));
    if (!p || !d.name.trim() || !d.team.trim()) return toast("프로젝트명과 조 이름을 입력해 주세요.");
    p.name = d.name.trim();
    p.team = d.team.trim();
    if (d.due) p.due = d.due;
    save();
    close();
    render();
    toast("프로젝트 정보를 바꿨어요.");
  },
  true,
);
const fbBaseProjectcard = projectcard;
projectcard = function (p) {
  return fbBaseProjectcard(p).replace('<div class="projectfoot">', `<div class="projectfoot"><button class="textbtn tf-cardedit" data-edit-project="${esc(p.id)}">${ico("pencil")} 수정</button>`);
};
/* 사이드바 MY CLASS: 항목마다 연필 버튼 */
const fbBaseShell = shell;
shell = function (content, route) {
  let html = fbBaseShell(content, route);
  if (state.role !== "student") return html;
  html = html.replace(/<div class="classlist([^"]*)">([\s\S]*?)<\/div><div class="sidebottom">/, (m, cls, inner) => {
    const wrapped = inner.replace(/(<button class="navitem[^"]*" data-project="([^"]+)"[\s\S]*?<\/button>)/g, (all, b, id) => `<div class="classrow">${b}<button class="classedit" data-edit-project="${id}" aria-label="프로젝트명·조 이름 수정" title="프로젝트명·조 이름 수정">${ico("pencil")}</button></div>`);
    return `<div class="classlist${cls}">${wrapped}</div><div class="sidebottom">`;
  });
  return html;
};

/* ---------- 팀 채팅: 용도 안내 + 알림 방식 ---------- */
if (CHAT_SEED.p1 && !CHAT_SEED.p1.some((m) => m[2].includes("@김우진"))) CHAT_SEED.p1.push(["박세린", "2026-10-12T21:14", "@김우진 회의 전에 설문 문항 초안 한 번만 공유해 줄 수 있어요?"]);
const fbBaseChatList = chatListHTML;
chatListHTML = function (room) {
  const names = growthRoster(room).concat(members);
  return fbBaseChatList(room).replace(/@([가-힣A-Za-z]{2,10})/g, (m, n) => (names.includes(n) ? `<b class="chat-mention ${n === state.name ? "me" : ""}">@${n}</b>` : m));
};
const fbBaseChatPage = chatPage;
chatPage = function () {
  const v = state.ui.chatNotif || "mention";
  const guide = `<section class="tf-chatguide"><div class="tf-chatuse"><strong>${ico("chat")} 팀 채팅은 이런 대화에 써요</strong><div class="tf-tags"><span>회의 시간 정하기</span><span>자료 위치 알려 주기</span><span>가벼운 질문·응원</span></div></div><div class="tf-chatnot"><strong>${ico("task")} 이런 내용은 작업 코멘트에</strong><p>작업 결과, 피드백, 확인 요청은 작업 화면 코멘트에 남겨야 기여 기록으로 남아요. 채팅 내용은 기여 리포트와 AI 분석에 쓰지 않아요.</p></div><div class="tf-chatnotif"><strong>${ico("bell")} 채팅 알림</strong><div class="tf-seg" role="group" aria-label="채팅 알림">${[["all", "모든 메시지"], ["mention", "@나를 부를 때만"], ["off", "끄기"]].map(([k, t]) => `<button type="button" data-setting="chatNotif" data-value="${k}" aria-pressed="${v === k}">${t}</button>`).join("")}</div><small>${{ all: "새 메시지가 올 때마다 알려 드려요.", mention: `@${esc(state.name)}처럼 나를 부른 메시지만 알려 드려요.`, off: "앱을 열었을 때만 확인해요." }[v]}</small></div></section>`;
  return fbBaseChatPage().replace(/(<\/div>)(<div class="memberselect teamselect">)/, `$1${guide}$2`).replace("우리 팀끼리만 쓰는 대화방이에요.", "일정·자료 위치처럼 빠르게 나눌 이야기를 하는 방이에요.");
};

/* =========================================================
   3. 동료평가: 칭찬 칭호
   ========================================================= */
const PRAISE = [
  ["praise", "칭찬왕", "팀원을 자주 칭찬하고 힘을 줘요", "hat"],
  ["mood", "분위기 메이커", "가라앉은 분위기를 밝게 바꿔요", "scarf"],
  ["care", "배려왕", "다른 팀원의 상황을 먼저 챙겨요", "belt"],
  ["snack", "간식 요정", "모임과 간식을 알뜰히 챙겨요", "star"],
  ["smile", "웃음 담당", "팀원을 웃게 하고 활력을 줘요", "cloud"],
  ["fixer", "든든한 해결사", "막힌 일을 같이 풀어 줘요", "staff"],
];
const praiseName = (id) => PRAISE.find((x) => x[0] === id)?.[1] || id;
const fbBaseDeepForm = deepForm;
deepForm = function (draft) {
  const html = fbBaseDeepForm(draft);
  if (evalPhase !== "최종") return html;
  const cur = (draft[evalMember] || {}).praise || "",
    chosen = cur ? cur.split(",") : [];
  const block = `<div class="tf-praise"><h3>${esc(evalMember)}님에게 어울리는 칭찬 <span class="muted">(선택 · 3개까지)</span></h3><p class="small muted">점수와 상관없이 고마웠던 모습을 골라 주세요. 기말(최종) 평가에서 선택하면 연결된 플로 아이템이 바로 지급돼요.</p><input type="hidden" name="praise" value="${esc(cur)}"><div class="tf-praisechips">${PRAISE.map(([id, t, d, itemId]) => {
    const rw = FlowGrowth.rewards.find((x) => x.id === itemId);
    return `<button type="button" data-praise="${id}" aria-pressed="${chosen.includes(id)}" title="${d}"><div class="tf-praisechip-top">${typeof rewardArt === "function" ? rewardArt(itemId, 32) : ""}<div><strong>${t}</strong>${rw ? `<span class="tf-praise-link">${rw.name}</span>` : ""}</div></div></button>`;
  }).join("")}</div></div>`;
  return html.replace('<div class="teamq">', block + '<div class="teamq">');
};
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest("[data-praise]");
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const input = document.querySelector('#eval-form [name="praise"]');
    if (!input) return;
    let list = input.value ? input.value.split(",") : [];
    const id = b.dataset.praise;
    if (list.includes(id)) list = list.filter((x) => x !== id);
    else if (list.length >= 3) return toast("칭찬은 3개까지 고를 수 있어요.");
    else list.push(id);
    input.value = list.join(",");
    document.querySelectorAll("[data-praise]").forEach((n) => n.setAttribute("aria-pressed", list.includes(n.dataset.praise)));
    captureDraft();
  },
  true,
);
const fbBaseSummaryList = catmeSummary;
catmeSummary = function (responses) {
  const extra = members
    .filter((n) => n !== state.name && responses[n]?.praise)
    .map((n) => `<li><strong>${esc(n)}</strong> ${responses[n].praise.split(",").map((id) => `<span class="tf-praisetag">${praiseName(id)}</span>`).join("")}</li>`)
    .join("");
  return fbBaseSummaryList(responses) + (extra ? `<div class="tf-praisesum"><h3>내가 고른 칭찬</h3><ul>${extra}</ul></div>` : "");
};
function praiseFor(name = state.name, pid = project().id) {
  const counts = {};
  growthRoster(pid)
    .filter((n) => n !== name)
    .forEach((rev) => {
      const ev = FlowGrowth.profile(state, pid, rev).evaluation || {};
      Object.values(ev).forEach((sub) => {
        String(sub?.responses?.[name]?.praise || "")
          .split(",")
          .filter(Boolean)
          .forEach((id) => (counts[id] = (counts[id] || 0) + 1));
      });
    });
  return counts;
}
function fbPraiseCard() {
  const c = praiseFor(),
    got = PRAISE.filter(([id]) => c[id]);
  return `<section class="card tf-praisecard"><div class="cardhead"><h2>동료가 붙여 준 칭찬</h2><span class="badge ${got.length ? "green" : "gray"}">${got.length ? got.length + "가지" : "아직 없어요"}</span></div><p class="small muted">동료평가에서 팀원들이 골라 준 칭찬이 모여요. 누가 골랐는지는 보이지 않아요.</p><div class="tf-praisegrid">${PRAISE.map(([id, t, d]) => `<div class="tf-praiseitem ${c[id] ? "got" : ""}"><strong>${t}</strong><small>${c[id] ? `팀원 ${c[id]}명이 골랐어요` : d}</small></div>`).join("")}</div></section>`;
}

/* =========================================================
   4. 나의 플로
   ========================================================= */
function fbEggCracks() {
  try {
    const p = floProfile(),
      s = growthStatus();
    if (s.level > 1) return 0;
    return Math.min(3, (p.agreedAt ? 1 : 0) + s.missions.filter((t) => FlowGrowth.evidence(t)).length);
  } catch {
    return 0;
  }
}
const fbBaseFloSVG = floSVG;
floSVG = function (level = 2, opts = {}) {
  let s = fbBaseFloSVG(level, opts);
  if (level !== 1) return s;
  const n = opts.cracks ?? fbEggCracks();
  if (!n) return s;
  const cracks = ['<path d="M130 94 l-9 10 7 9 -8 11" />', '<path d="M66 150 l11 -6 3 9 11 -4" />', '<path d="M106 168 l-6 -10 9 -6 -5 -10" />'].slice(0, n).join("");
  return s.replace('stroke="#c5b99a" stroke-width="2.5"/>', `stroke="#c5b99a" stroke-width="2.5"/><g class="egg-cracks" fill="none" stroke="#b9ab86" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${cracks}</g>`);
};
/* 미션을 하나 마칠 때마다 플로가 작게 반응해요 (레벨업 전에도) */
let fbReact = null;
const fbBaseEvent = event;
event = function (text, name = state.name) {
  fbBaseEvent(text, name);
  const t = String(text);
  if (/결과 근거 등록/.test(t)) fbReact = "evidence";
  else if (/ 확인( \(시연\))?$/.test(t)) fbReact = "confirm";
  else if (/^(미션 추가|내 미션 정하기)/.test(t)) fbReact = "plan";
  else if (/결과물 피드백|최종 결과물 등록/.test(t)) fbReact = "help";
};
function fbShowReact() {
  if (!fbReact || state.role !== "student") return;
  const kind = fbReact;
  fbReact = null;
  const lv = floLevel(),
    egg = lv === 1,
    cracks = fbEggCracks();
  const msg = {
    plan: egg ? ["미션이 생겼어요!", "알이 살짝 움직였어요. 첫 결과물을 남기면 금이 더 가요."] : ["새 미션을 정했어요!", `${fname()}가 기대하고 있어요.`],
    evidence: egg ? ["알에 금이 조금 더 갔어요!", cracks >= 2 ? "팀원이 확인해 주면 곧 깨어나요." : "결과를 남겼어요. 팀원 확인을 기다려요."] : ["결과를 남겼어요!", `${fname()}가 꼬리를 흔들어요. 팀원 확인만 남았어요.`],
    confirm: ["미션 하나 완료!", `${fname()}가 기뻐하고 있어요.`],
    help: ["팀을 도왔어요!", `${fname()}가 고마워해요.`],
  }[kind];
  setTimeout(() => {
    if (document.querySelector("#overlay .modal")) return;
    momentCard(`<strong>${msg[0]}</strong><p>${msg[1]}</p>`, { anim: reduceMotion() ? "nod" : "jump", ms: 4200, level: lv });
    document.querySelectorAll(".flochar, .tf-hero-flopic").forEach((n) => {
      n.classList.remove("flo-happy-hop");
      void n.offsetWidth;
      n.classList.add("flo-happy-hop");
    });
  }, 500);
}

growthPlanCard = function () {
  const p = floProfile(),
    s = growthStatus();
  const list = s.missions.length
    ? `<div class="growth-tasklist">${s.missions.map((t) => `<button data-task="${esc(t.id)}"><span><strong>${esc(t.title)}</strong><small>${esc(t.due)}까지 · ${FlowGrowth.confirmed(t, growthRoster()) ? "팀원 확인 완료" : FlowGrowth.evidence(t) ? "팀원 확인을 기다려요" : "결과를 남겨 주세요"}</small></span>${badge(t.status)}</button>`).join("")}</div>`
    : '<p class="small muted">아직 정한 미션이 없어요. 이번 팀플에서 끝낼 결과물 하나부터 적어 보세요.</p>';
  return `<section class="card tf-missions"><div class="cardhead"><div><h2>내 미션</h2></div><span class="badge gray">${p.role ? "역할 · " + esc(p.role) : "역할 자유"}</span></div>${list}<div class="formactions">${btn(p.agreedAt ? ico("plus") + " 미션 추가" : "미션 정하기", 'data-growth-action="plan"', p.agreedAt ? "secondary small" : "small")}</div><p class="tf-hint">결과 남기기 → 팀원 확인 → 미션 완료. 역할이 바뀌어도 어떤 미션이든 추가할 수 있어요.</p></section>`;
};
growthSummary = function () {
  const p = floProfile(),
    s = growthStatus(),
    lv = s.level,
    L = FLO_LEVELS[lv - 1],
    target = Math.min(lv + 1, 4),
    next = s.checks.filter((c) => c.level === target || (c.level < target && !c.done)),
    left = next.filter((c) => !c.done).length,
    actionLabels = { plan: "미션 정하기", mission: "내 미션 보기", "mid-evaluation": "중간평가 쓰기", "peer-confirm": "팀원 작업 보기", final: "결과물 올리기", evaluation: "최종평가 쓰기" },
    cracks = fbEggCracks();
  const nextCard = `<section class="card growth-missions tf-next"><h2>${lv === 4 ? "모든 단계를 달성했어요" : `LV.${lv + 1} ${FLO_LEVELS[lv].name}${batchim(FLO_LEVELS[lv].name) ? "이" : "가"} 되려면`}</h2>${lv < 4 ? `<p class="tf-next-sub">${left ? `아래 ${left}가지만 하면 돼요.` : "조건을 모두 채웠어요!"}</p>` : ""}<div class="growth-checks">${next
    .map(
      (c) =>
        `<div class="growth-check ${c.done ? "complete" : ""}"><span class="growth-checkmark">${c.done ? "✓" : "○"}</span><div><strong>${c.label}</strong>${c.count ? `<small>${c.count}</small>` : ""}</div>${!c.done ? `<button class="textbtn" data-growth-action="${c.action}">${actionLabels[c.action]} →</button>` : ""}</div>`,
    )
    .join("")}</div>${lv === 1 ? `<div class="tf-eggmeter"><span>알의 상태</span><div>${[0, 1, 2].map((i) => `<i class="${i < cracks ? "on" : ""}"></i>`).join("")}</div><small>${["아직 조용해요", "살짝 금이 갔어요", "금이 더 커졌어요", "곧 깨어날 것 같아요"][cracks]}</small></div>` : ""}</section>`;
  const hs = typeof floHeroState === "function" ? floHeroState(lv, wornDeco()) : { active: false, lv, deco: wornDeco(), streak: false, evolve: false, from: lv };
  const hL = FLO_LEVELS[hs.lv - 1];
  return (
    head("나의 플로", "", `<div class="final-head-actions">${btn("성장 기준 보기", "data-growth-guide", "secondary small")}${btn("이력 내려받기", 'data-action="export"', "secondary small")}</div>`) +
    `<div class="tf-flotop">${growthPicker()}</div>` +
    (project().rehearsal ? '<div class="growth-demo-note">발표 연습 공간 · 이 공간의 미션과 동료 응답은 시연 데이터예요.</div>' : "") +
    `<div class="growth-layout"><div class="stack"><section class="card flocard growth-hero"><div class="cardhead"><div><span class="eyebrow">${esc(project().team)}${p.role ? " · " + esc(p.role) : ""}</span><h2 class="floname">${fname()} <button class="renamebtn" data-action="rename" aria-label="이름 바꾸기">✎</button></h2></div><span class="growth-level">LV.${hs.lv}<small>${hL.name}</small></span></div><div class="scenewrap ${hs.lv > 1 && String(hs.deco || "").split(",").filter(Boolean).length === FlowGrowth.rewards.length ? "is-fullset" : ""}">${hungryBubble()}${hs.evolve ? `${evolutionMarkup(hs.from, hs.lv, hs.deco)}${typeof floEvolveSpeech === "function" ? floEvolveSpeech(hs.lv) : ""}<div class="presentation-caption transient"><span>LV.${hs.lv}</span><strong>${hL.name}</strong></div>` : floScene(hs.lv, { face: hs.lv >= 2 ? "happy" : "calm", size: hs.deco ? 275 : 250, deco: hs.deco })}</div><div class="tf-hero-foot"><button class="textbtn tf-replay" data-growth-action="replay">성장 연출 다시 보기 ${ico("arrow")}</button></div>${typeof inlineDemoBar === "function" ? inlineDemoBar() : ""}</section>${growthRewards()}</div><div class="stack">${nextCard}${growthPlanCard()}${growthReviewTools()}</div></div>`
  );
};
/* 성장 기준 안내도 쉬운 말로 */
growthGuide = function () {
  modal(
    "플로는 언제 자라나요?",
    `<ol class="level-guide">${[
      ["알", "미션 1개를 정하면 알이 움직여요.", "역할은 정하지 않아도 돼요. 결과를 남길 때마다 알에 금이 가요."],
      ["아기 용", "미션 1개를 끝내고 팀원에게 확인받으면 태어나요.", "결과를 짧게 남기고, 다른 팀원 1명이 확인해 주면 돼요."],
      ["어린 용", "중간 동료평가를 내고, 팀원 작업을 1개 확인해 주면 자라요.", ""],
      ["물결 용", "내 미션을 모두 확인받고, 최종 결과물과 최종 동료평가까지 마치면 완성이에요.", ""],
    ]
      .map(([name, title, detail], i) => `<li><span>LV.${i + 1}</span><div><h3>${name}</h3><p>${title}${detail ? "<br>" + detail : ""}</p></div></li>`)
      .join("")}</ol><div class="callout"><strong>레벨은 성적이 아니에요</strong><p>‘완료’ 버튼만 누르면 인정되지 않고, 팀원이 확인해야 해요. 댓글 수나 평가 점수는 레벨에 더해지지 않아요.</p></div><div class="formactions"><button class="btn" data-action="close">알겠어요</button></div>`,
  );
};
const fbBaseHatch = hatchModal;
hatchModal = function (rename = false) {
  fbBaseHatch(rename);
  const p = document.querySelector("#flo-name-form .small.muted");
  if (p && !rename) p.innerHTML = "이번 프로젝트의 알이에요. 이름을 지어 주세요.<br>미션을 하나 끝내고 팀원에게 확인받으면 아기 용이 태어나요.";
};

/* =========================================================
   5. 설정: ON/OFF 스위치
   ========================================================= */
const fbBaseNotifications = notifications;
notifications = function () {
  let html = fbBaseNotifications();
  if (state.role === "professor") return html;
  const n = state.ui.notif || "on",
    chat = state.ui.chatNotif || "mention";
  const set = `<section class="card tf-settings tf-notifset"><div class="cardhead"><h2>알림 설정</h2></div>${fbSwitch("notif", n !== "off", "알림 받기", n === "off" ? "앱을 열었을 때만 확인해요" : "마감·확인 요청·칭찬을 알려 드려요")}${fbSwitch("important", n === "important", "중요한 알림만", "마감이 지났거나 확인이 필요할 때만", n === "off")}${fbSeg("chatNotif", chat, [["all", "모든 메시지"], ["mention", "@멘션만"], ["off", "끄기"]], "팀 채팅 알림")}</section>`;
  return html.replace(/<section class="card notifset">[\s\S]*?<\/section>/, set);
};
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest("[data-setting]");
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const k = b.dataset.setting,
      on = b.getAttribute("aria-checked") === "true";
    if (k === "notif") state.ui.notif = on ? "off" : "on";
    if (k === "important") state.ui.notif = on ? "on" : "important";
    if (k === "chatNotif") state.ui.chatNotif = b.dataset.value;
    save();
    if (location.hash === "#chat" && typeof chatRender === "function") chatRender();
    else render();
  },
  true,
);

/* ---------- 렌더 후 처리 ---------- */
const fbBaseRender = render;
render = function () {
  const r = fbBaseRender.apply(this, arguments);
  fbShowReact();
  return r;
};
render();
