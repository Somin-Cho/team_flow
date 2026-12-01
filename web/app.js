const $ = (s) => document.querySelector(s);
const icons = {
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  play: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m10 8 6 4-6 4Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  folder: '<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  task: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 10 2 2 5-5M8 17h8"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M18 15a5 5 0 0 1 3 5"/>',
  chart: '<path d="M4 3v17h17M9 15v-4M14 15V7M19 15V4"/>',
  bell: '<path d="M5 16V9a7 7 0 0 1 14 0v7l2 2H3ZM10 21h4"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  spark: '<path d="m12 3 3 6 6 3-6 3-3 6-3-6-6-3 6-3ZM20 2v4m-2-2h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6Z"/><path d="m8 12 3 3 5-6"/>',
  settings:
    '<path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
  exit: '<path d="M9 4H4v16h5M13 12h8m-4-4 4 4-4 4"/>',
  book: '<path d="M12 5C8 2 4 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 1Zm0 0v16"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
};
const ico = (n) =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n] || icons.grid}</svg>`;
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let members = ["김우진", "박세린", "조소민"];
const avatar = (name = "김우진") =>
  `<span class="avatar ${name === members[1] ? "b" : name === members[2] ? "c" : "d"}">${esc(name.slice(-2))}</span>`;
const logo = () =>
  `<span class="logo"><span class="logomark">${ico("chart")}</span>Team Flow<span style="font-size:0.5rem;letter-spacing:0;align-self:flex-start;margin-top:4px">BETA</span></span>`;
const seed = {
  role: "student",
  name: "김우진",
  projects: [
    { id: "p1", name: "팀 프로젝트 기록·동료평가 서비스", team: "1조 · Team Flow", course: "제품설계및개발", due: "2026-11-06" },
    { id: "p2", name: "캠퍼스 공간 개선 제안", team: "3조 · 공간의 발견", course: "디자인 사고", due: "2026-11-20" },
  ],
  tasks: [
    {
      id: "t1",
      project: "p1",
      title: "학생 니즈조사 설문 문항 정리",
      owner: "김우진",
      due: "2026-10-14",
      difficulty: 2,
      status: "진행 중",
      desc: "학생 설문에서 팀 프로젝트 경험과 서비스 수요를 확인할 수 있도록 문항을 정리합니다. 우려 요인과 실제 사용 포기 요인을 구분하고, 서비스 설명문을 응답자 입장에서 다듬어 주세요.",
      checks: [false, false, false],
    },
    {
      id: "t2",
      project: "p1",
      title: "교수 인터뷰 질문 검토",
      owner: "박세린",
      due: "2026-10-13",
      difficulty: 2,
      status: "확인 대기",
      desc: "평가 기준, 수업 도입 조건, 교수 재량과 최종 판단에 대한 질문을 검토합니다.",
      checks: [true, true, true],
    },
    {
      id: "t3",
      project: "p1",
      title: "벤치마킹 비교표 작성",
      owner: "조소민",
      due: "2026-10-10",
      difficulty: 3,
      status: "지연",
      desc: "국내외 팀 협업·평가 도구를 비교합니다. 과정 기록과 LMS 연동의 차이를 정리해 주세요.",
      checks: [false, false, false],
    },
    {
      id: "t4",
      project: "p1",
      title: "서비스 핵심 기능 정의",
      owner: "김우진",
      due: "2026-10-09",
      difficulty: 3,
      status: "확인 완료",
      desc: "기록·평가·코칭의 세 축을 정리합니다.",
      checks: [true, true, true],
    },
    {
      id: "t5",
      project: "p1",
      title: "사용자 여정지도 초안",
      owner: "박세린",
      due: "2026-10-16",
      difficulty: 2,
      status: "예정",
      desc: "학생과 교수의 사용 흐름을 정리합니다.",
      checks: [false, false, false],
    },
    {
      id: "t6",
      project: "p1",
      title: "발표 자료 구성",
      owner: "조소민",
      due: "2026-10-21",
      difficulty: 3,
      status: "예정",
      desc: "문제 정의, 솔루션, 검증 계획 순서로 발표 자료를 구성합니다.",
      checks: [false, false, false],
    },
    {
      id: "t7",
      project: "p2",
      title: "현장 관찰 기록 정리",
      owner: "김우진",
      due: "2026-10-17",
      difficulty: 2,
      status: "진행 중",
      desc: "캠퍼스 공간의 실제 사용 모습을 정리합니다.",
      checks: [false, false, false],
    },
  ],
  comments: {
    t1: [
      {
        name: "박세린",
        text: "@김우진 서비스 설명문에서 AI가 성적을 직접 결정하지 않는다는 점을 명확하게 넣으면 좋겠어요.",
        time: "10.12 09:40",
      },
    ],
    t3: [
      {
        name: "김우진",
        text: "@조소민 비교표 초안은 언제 확인할 수 있을까요? 진행 상황을 알려 주세요.",
        time: "10.10 10:00",
        pending: true,
      },
    ],
  },
  events: [
    { name: "박세린", text: "교수 인터뷰 질문 검토를 완료하고 상호 확인을 요청했습니다.", time: "오늘 10:20" },
    { name: "김우진", text: "서비스 핵심 기능 정의 · 팀원 확인 완료", time: "10.11 17:40" },
    { name: "조소민", text: "발표 자료 구성의 담당자로 등록되었습니다.", time: "10.10 14:15" },
  ],
  evaluation: {},
  drafts: {},
  human: {},
  coaching: false,
  reminded: false,
};
let state;
try {
  state = JSON.parse(localStorage.getItem("teamflow-missions-v2")) || structuredClone(seed);
} catch {
  state = structuredClone(seed);
}
let projectId = state.growthSelected || "p1",
  taskId = "t1",
  filter = "전체",
  evalPhase = "중간",
  evalMember = "박세린",
  reportMember = "김우진",
  loginRole = "student",
  dialog = null;
const params = new URLSearchParams(location.search);
if (params.get("embed") === "1") document.body.classList.add("embed");
function save() {
  try {
    localStorage.setItem("teamflow-missions-v2", JSON.stringify(state));
    document.getElementById("tf-save-error")?.remove();
    return true;
  } catch {
    let notice=document.getElementById("tf-save-error");if(!notice){notice=document.createElement("div");notice.id="tf-save-error";notice.setAttribute("role","alert");document.body.append(notice);} notice.textContent="저장하지 못했어요. 입력 내용은 유지되어 있어요. 저장 공간을 확인한 뒤 다시 시도해 주세요.";
    return false;
  }
}
function toast(msg) {
  $("#toast").textContent = msg;
  $("#toast").classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 3500);
}
function go(route) {
  if (location.hash === `#${route}`) render();
  else location.hash = route;
  window.scrollTo(0, 0);
}
function event(text, name = state.name) {
  state.events.unshift({ name, text, time: "방금" });
  if (name === state.name && floProfile().hungry) {
    floProfile().hungry = false;
    setTimeout(() => toast(`${floProfile().floName}${batchim(floProfile().floName) ? "이" : "가"} 배불러졌어요! 고마워요.`), 300);
  }
  save();
}
function btn(text, action, cls = "") {
  return `<button type="button" class="btn ${cls}" ${action}>${text}</button>`;
}
function badge(s) {
  return `<span class="badge ${s === "지연" ? "orange" : s === "진행 중" ? "blue" : s === "확인 완료" ? "green" : s === "확인 대기" ? "orange" : "gray"}">${s === "확인 완료" ? ico("check") : ""}${esc(s)}</span>`;
}
function project() {
  return state.projects.find((p) => p.id === projectId) || state.projects[0];
}
function tasks() {
  return state.tasks.filter((t) => t.project === project().id);
}
function progress() {
  const list = tasks();
  return list.length ? Math.round((list.filter((t) => t.status === "확인 완료").length / list.length) * 100) : 0;
}
/* ---------- 플로 성장 (점수가 아닌 행동으로 자라요) ---------- */
let floPreview = null;
function growthParts(name = state.name) {
  const ts = tasks(), ids = new Set(ts.map(t => t.id)),
    said = Object.entries(state.comments).filter(([id]) => ids.has(id)).flatMap(([, cs]) => cs).filter(c => c.name === name);
  return { done: ts.filter(t => t.owner === name && FlowGrowth.confirmed(t, members)).length,
    waiting: ts.filter(t => t.owner === name && t.status === '확인 대기').length,
    confirms: ts.filter(t => t.confirmedBy === name).length, talks: said.length,
    evals: Object.keys(floProfile(project().id, name).evaluation).length, helps: floProfile(project().id, name).helps || 0 };
}
function floLevel() { return growthStatus().level; }

function helpTask() {
  return state.tasks.find((t) => t.project === project().id && t.status === "지연" && t.owner !== state.name);
}
function nextActions(lv) {
  const c = growthStatus().checks.find(c => c.level <= Math.min(lv + 1, 4) && !c.done);
  return c ? [[c.label, `data-growth-action="${c.action}"`, 'task']] : [];
}
function floGreeting() {
  const lv = floLevel(),
    L = FLO_LEVELS[lv - 1],
    late = state.tasks.some((t) => t.owner === state.name && t.status === "지연"),
    waiting = state.tasks.filter((t) => t.owner !== state.name && t.status === "확인 대기").length,
    face = late ? "cheer" : lv >= 3 ? "happy" : "calm",
    msg = late
      ? "마감이 지난 작업의 진행 상황을 업데이트하세요."
      : waiting
        ? `팀원이 내 확인을 기다리는 작업이 있어요. 결과물을 확인하고 협력을 이어가요!`
        : "현재 지연된 작업이 없습니다.";
  const hungry = floProfile().hungry,
    text = hungry ? `최근 활동 기록이 없습니다. 작업 상태를 업데이트하세요.` : msg.replace("플로를", jo(floProfile().floName, "을", "를"));
  return `<section class="card flogreet ${hungry ? "is-hungry" : ""}"><div class="flogreet-char">${floSVG(lv, { face: floFaceNow(lv, face), size: 116, deco: wornDeco() })}</div><div><span class="eyebrow">오늘의 ${fname()}</span>${hungry ? '<span class="hungrypill">활동 확인 필요</span>' : ""}<h3>LV.${lv} ${L.name} <span class="badge green">${esc(project().team)}</span></h3><p>${text}</p><button class="textbtn" data-go="summary">${fname()} 보러 가기 ${ico("arrow")}</button></div></section>`;
}
function floAvatar(face = "happy", level = floLevel()) {
  const box = { 1: "52 52 96 96", 2: "48 36 104 104", 3: "44 30 112 112", 4: "40 22 120 120" }[level];
  return `<span class="floavatar">${floSVG(level, { face, anim: false, size: 44, label: "플로", viewBox: box })}</span>`;
}
function celebrate(from, to) {
  dialog = "levelup";
  const F = FLO_LEVELS[from - 1],
    T = FLO_LEVELS[to - 1],
    msg = growthStatus().earned < to ? "이전에 달성한 성장 단계예요. 레벨과 추억은 그대로 남아 있어요." : FlowGrowth.reasons[to] || "플로가 자랐어요!";
  modal(
    to === 1 ? "성장의 시작" : "레벨 업!",
    `<div class="levelup refined-levelup">${evolutionMarkup(from, to, wornDeco())}<div class="lvbadge lv${to}"><strong>${to === 1 ? "LET’S BEGIN" : "LEVEL UP!"}${to === 4 ? " ★" : ""}</strong><span>${from === to ? `LV.${to} ${T.name}` : `LV.${from} ${F.name} → LV.${to} ${T.name}`}</span></div><p class="levelupmsg">${msg}</p><div class="formactions">${btn("좋아요", 'data-action="close"', "secondary")}${btn("나의 플로 보기 " + ico("arrow"), 'data-action="levelup-go"')}</div></div>`,
  );
}
function checkLevel() { growthCheckLevel(); }
/* ---------- v3: 이름·배고픔·꾸미기·화면 설정 ---------- */
const EXTRA_PROJECTS = [
  { id: "p3", name: "지역 상권 데이터 분석", team: "2조 · 데이터랩", course: "경영통계", due: "2026-11-27", extra: true },
  { id: "p4", name: "신제품 마케팅 기획안", team: "5조 · 브랜드업", course: "마케팅원론", due: "2026-12-04", extra: true },
];
const UI_DEFAULT = { floName: "플로", named: false, view: "simple", side: "full", fold: {}, guideDone: false, notif: "on", deco: { on: true, worn: "" }, hungry: false, checked: {}, course: "c1", finalOpen: false, nudged: {} };
function ensureUI() {
  const u = state.ui || {};
  if (!u.moreProjects) {
    EXTRA_PROJECTS.forEach((p) => state.projects.some((x) => x.id === p.id) || state.projects.push({ ...p }));
    u.moreProjects = true;
  }
  if (!u.v4) {
    state.projects.forEach((p) => (p.term ??= "2026-2"));
    PAST_PROJECTS.forEach((p) => state.projects.some((x) => x.id === p.id) || state.projects.push({ ...p }));
    u.v4 = true;
  }
  if (!u.v41) {
    state.projects.forEach((p) => p.name === "팀 프로젝트 기여도 측정 서비스" && (p.name = "팀 프로젝트 기록·동료평가 서비스"));
    u.v41 = true;
  }
  state.term ??= "2026-2";
  state.courses ??= {};
  state.ui = { ...structuredClone(UI_DEFAULT), ...u, deco: { ...UI_DEFAULT.deco, ...(u.deco || {}) }, fold: { ...(u.fold || {}) }, checked: { ...(u.checked || {}) }, nudged: { ...(u.nudged || {}) } };
}
function batchim(w) {
  const c = String(w).charCodeAt(String(w).length - 1);
  return c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 !== 0 : false;
}
const jo = (w, a, b) => esc(w) + (batchim(w) ? a : b);
const fname = () => esc(floProfile().floName || "플로");
function floFaceNow(lv, base) {
  return floProfile().hungry ? "hungry" : base;
}
function decoUnlocked(id) { return !!floProfile().rewards[id]; }
function wornDeco() {
  const w = floProfile().deco.worn;
  if (!floProfile().deco.on || !w) return "";
  return String(w).split(",").filter(id => id && decoUnlocked(id)).join(",");
}
function hungryBubble() {
  return floProfile().hungry ? `<div class="hungrybubble">활동 확인 필요</div>` : "";
}
function hatchModal(rename = false) {
  dialog = "hatch";
  const lv = rename ? floLevel() : 1;
  modal(
    rename ? "이름 바꾸기" : "함께할 플로를 만났어요!",
    `<form id="flo-name-form" class="hatch"><div class="hatchpic ${rename ? "" : "hatching"}">${floSVG(lv, { face: "happy", size: 150, deco: rename ? wornDeco() : "" })}</div><p class="small muted" style="text-align:center">${rename ? "언제든 다시 바꿀 수 있어요." : "이번 프로젝트의 알이에요. 이름을 지어 주세요.<br>첫 역할 미션을 확인받으면 아기 용이 태어나요."}</p><div class="field"><label for="floname">이름</label><input id="floname" name="floname" maxlength="8" value="${rename ? fname() : ""}" placeholder="플로" autocomplete="off"></div><div class="formactions">${rename ? btn("취소", 'data-action="close"', "secondary") : btn("나중에 정할게요", 'data-action="name-later"', "secondary")}<button type="submit" class="btn">${rename ? "바꾸기" : "이 이름으로 함께하기"}</button></div></form>`,
  );
}
function fold(id, title, body, { extra = "", plain = false } = {}) {
  const closed = !!state.ui.fold[id];
  return `<section class="${plain ? "" : "card "}fold ${closed ? "closed" : ""}"><div class="cardhead"><h2>${title}</h2><div class="flex">${closed ? "" : extra}<button type="button" class="foldbtn" data-fold="${id}" aria-expanded="${!closed}">${closed ? "펼치기 ▾" : "접기 ▴"}</button></div></div>${closed ? "" : `<div class="foldbody">${body}</div>`}</section>`;
}
let calMonth = 9,
  calDay = null;
const pad2 = (n) => String(n).padStart(2, "0");
let calendarAllCourses=false;
function calEvents(all=true){
 const projects=termProjects().filter(p=>all||p.id===projectId),ids=new Set(projects.map(p=>p.id));
 const ev=state.tasks.filter(t=>t.due&&ids.has(t.project)).map(t=>({date:t.due,text:t.title,course:projects.find(p=>p.id===t.project)?.course,kind:t.owner===state.name?'mine':'team',done:t.status==='확인 완료',task:t.id}));
 const seen=new Set();projects.forEach(p=>{const c=COURSE_SEED.find(c=>c.name===p.course&&c.term===(state.term||CUR_TERM));if(c&&!seen.has(c.id)){seen.add(c.id);evalRounds(courseById(c.id)).forEach(r=>ev.push({date:ymd(r.due),text:r.label+' 마감',course:p.course,kind:'eval',round:r.key,targetProject:p.id,done:false}));}if(p.due)ev.push({date:p.due,text:p.team+' 프로젝트 마감',course:p.course,kind:'project',project:p.id});});return ev;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-calendar-scope]');if(!b)return;e.stopImmediatePropagation();calendarAllCourses=b.dataset.calendarScope==='all';calDay=null;render();},true);
function calendarCard(stacked = false) {
  const y = 2026,
    m = calMonth,
    first = new Date(y, m, 1).getDay(),
    days = new Date(y, m + 1, 0).getDate(),
    today = "2026-10-12",
    ev = calEvents(calendarAllCourses),
    key = (d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;
  let cells = "";
  for (let i = 0; i < first; i++) cells += "<span></span>";
  for (let d = 1; d <= days; d++) {
    const k = key(d),
      mine = ev.filter((e) => e.date === k),
      kinds = mine.length ? ["mine"] : [];
    cells += `<button type="button" class="calday ${k === today ? "today" : ""} ${calDay === k ? "sel" : ""} ${mine.length ? "has" : ""}" data-calday="${k}" title="${mine.map((e) => esc(e.text)).join(" · ")}"><span>${d}</span><i>${kinds.map((c) => `<b class="dot ${c}"></b>`).join("")}</i></button>`;
  }
  const list = (calDay ? ev.filter((e) => e.date === calDay) : ev.filter((e) => e.date >= today && !e.done).sort((a, b) => (a.date < b.date ? -1 : 1)))
    .map((e) => {
      const [, mm, dd] = e.date.split("-"),
        dday = Math.round((new Date(e.date) - new Date(today)) / 86400000);
      return `<button type="button" class="calitem" ${e.task ? `data-task="${e.task}"` : e.project ? `data-project="${e.project}"` : `data-evalround="${e.round}" data-calendar-project="${e.targetProject}"`}><span class="datebox">${["", "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][+mm]}<strong>${dd}</strong></span><span class="calitemtext"><strong>${esc(e.text)}</strong><small><b class="dot mine"></b>작업${calendarAllCourses ? " · " + esc(e.course || "") : ""}${e.done ? (e.kind === "eval" ? " · 제출 완료" : " · 확인 완료") : ""}</small></span>${dday >= 0 && !e.done ? `<span class="badge ${dday <= 3 ? "orange" : "gray"}">${dday === 0 ? "오늘" : "D-" + dday}</span>` : ""}</button>`;
    })
    .join("");
  return `<div class="calendar-scope segmented"><button type="button" data-calendar-scope="current" class="${!calendarAllCourses?"on":""}">현재 과목</button><button type="button" data-calendar-scope="all" class="${calendarAllCourses?"on":""}">전체 과목</button></div><div class="calwrap ${stacked ? "stacked" : ""}"><div class="cal"><div class="calhead"><button type="button" data-action="cal-prev" aria-label="이전 달" ${m <= 8 ? "disabled" : ""}>‹</button><strong>${y}년 ${m + 1}월</strong><button type="button" data-action="cal-next" aria-label="다음 달" ${m >= 11 ? "disabled" : ""}>›</button></div><div class="calgrid">${["일", "월", "화", "수", "목", "금", "토"].map((w) => `<em>${w}</em>`).join("")}${cells}</div><div class="callegend"><span><b class="dot mine"></b>작업</span></div></div><div class="callist"><div class="flex between"><h3>${calDay ? `${+calDay.slice(5, 7)}월 ${+calDay.slice(8)}일` : "다가오는 일정"}</h3>${calDay ? '<button type="button" class="textbtn" data-calday="">전체 보기</button>' : ""}</div>${list || '<p class="small muted">이 날은 일정이 없어요.</p>'}</div></div>`;
}
function viewToggle() {
  const v = state.ui.view;
  return `<div class="segmented" role="group" aria-label="화면 보기 방식"><button type="button" class="${v === "simple" ? "on" : ""}" data-action="view-simple">간단히</button><button type="button" class="${v === "full" ? "on" : ""}" data-action="view-full">자세히</button></div>`;
}
function guideCard() {
  if (state.ui.guideDone) return "";
  return `<section class="card guide"><div class="cardhead"><h2>Team Flow는 이렇게 써요</h2><button type="button" class="textbtn" data-action="guide-done">알겠어요 ✕</button></div><ol class="guidesteps"><li><span>1</span><div><strong>맡은 일을 하고 "완료"</strong><small>할 일에 진행 상황을 한 줄 남겨요</small></div></li><li><span>2</span><div><strong>팀원이 확인해요</strong><small>서로의 결과를 확인하면 기록이 돼요</small></div></li><li><span>3</span><div><strong>${jo(floProfile().floName, "이", "가")} 자라요</strong><small>점수 대신 단계로만 보여줘요</small></div></li></ol></section>`;
}
function todoCard() {
  const lv = floLevel(),
    next = nextActions(lv),
    late = state.tasks.filter((t) => t.owner === state.name && t.status === "지연").length;
  return `<section class="card todo"><span class="eyebrow">지금 할 일</span>${next.length ? `<button class="nextaction big" ${next[0][1]}>${ico(next[0][2])}<span>${next[0][0]}</span>${ico("arrow")}</button>` : '<p class="small muted">남은 할 일이 없습니다.</p>'}${next.length > 1 ? `<p class="small muted" style="margin-top:10px">이것 말고도 ${next.length - 1}가지가 더 있어요 · <button class="textbtn" data-go="summary">모두 보기</button></p>` : ""}${late ? `<p class="small" style="margin-top:8px;color:#b4632a">마감이 지난 내 작업 ${late}건 · 진행 상황 한 줄이면 충분해요</p>` : ""}</section>`;
}
function pendingCount() {
  return state.tasks.filter((t) => (t.owner === state.name && t.status === "지연") || (t.owner !== state.name && t.status === "확인 대기")).length;
}
function updateBadge() {
  try {
    if (!("setAppBadge" in navigator)) return;
    const n = state.role === "student" && state.ui.notif !== "off" ? pendingCount() : 0;
    (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
  } catch {}
}
function activity() {
  const mine = state.events.filter((e) => e.name === state.name);
  const rows = mine
    .map((e) => {
      const key = e.time + "|" + e.text,
        c = state.ui.checked[key];
      return `<div class="actrow"><div class="actdot">${ico(String(e.text).startsWith("[오프라인]") ? "users" : "check")}</div><div class="acttext"><p>${esc(e.text)}</p><small>${esc(e.time)}${String(e.text).startsWith("[오프라인]") ? " · 직접 추가 · 팀원 확인 대기" : " · AI가 작업 기록에서 정리"}</small></div><div class="actbtns">${
        c === "ok"
          ? '<span class="badge green">맞아요</span>'
          : c === "no"
            ? '<span class="badge orange">고쳐 달라고 했어요</span>'
            : `<button class="badge gray" data-check="ok" data-key="${encodeURIComponent(key)}">맞아요</button><button class="badge gray" data-check="no" data-key="${encodeURIComponent(key)}">아니에요</button>`
      }</div></div>`;
    })
    .join("");
  return (
    head("내 활동", "점수 없이, 내가 함께한 행동만 모아 봐요.", btn(ico("plus") + " 오프라인에서 했어요", 'data-action="offline"', "secondary")) +
    `<section class="card"><div class="cardhead"><h2>AI가 정리한 내 활동</h2><span class="badge gray">${mine.length}건</span></div>${rows || '<p class="small muted">아직 기록된 활동이 없어요. 작은 진행 상황 하나부터 남겨 볼까요?</p>'}</section>`
  );
}
/* ---------- v4: 학기 · My Class · 평가 일정 · 동료평가 개편 ---------- */
const CUR_TERM = "2026-2",
  TODAY = (window.TF_SERVER && window.TF_SERVER.today) || "2026-10-12", // 서버 모드: 서버가 정한 오늘
  TERM_START = { "2025-1": "2025-03-03", "2025-2": "2025-09-01", "2026-1": "2026-03-02", "2026-2": "2026-08-31" };
if (window.TF_SERVER && window.TF_SERVER.termStart) Object.assign(TERM_START, window.TF_SERVER.termStart); // 서버 모드: 서버가 정한 이번 학기 시작일
const termLabel = (t = state.term || CUR_TERM) => `${t.slice(0, 4)}학년도 ${t.slice(5)}학기`;
function weekDate(term, w, add = 0) {
  const d = new Date(`${TERM_START[term] || TERM_START[CUR_TERM]}T00:00:00`);
  d.setDate(d.getDate() + 7 * (w - 1) + add);
  return d;
}
const ymd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const mdot = (d) => `${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
const weekRange = (term, a, b = a) => `${mdot(weekDate(term, a))}–${mdot(weekDate(term, b, 4))}`;
const wk = (a, b = a) => (a === b ? `${a}주차` : `${a}~${b}주차`);
const nowWeek = (term) => Math.floor((new Date(`${TODAY}T00:00:00`) - new Date(`${TERM_START[term] || TERM_START[CUR_TERM]}T00:00:00`)) / 864e5 / 7) + 1;
const avg = (a) => { const valid = a.filter(v => typeof v === "number" && Number.isFinite(v)); return valid.length ? valid.reduce((s,v)=>s+v,0)/valid.length : NaN; };
const sd = (a) => (a.length > 1 ? Math.sqrt(avg(a.map((v) => (v - avg(a)) ** 2))) : 0);
const f1 = (v) => Number.isFinite(v) ? (Math.round(v * 10) / 10).toFixed(1) : "—";
function hashN(s) {
  let h = 7;
  for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return h;
}
const RSTAT = { before: "예정", open: "진행 중", closed: "마감" };
const PAST_PROJECTS = [{ id: "p5", name: "교내 분리수거 개선 아이디어", team: "1조 · 리사이클", course: "창의공학설계", due: "2026-06-12", term: "2026-1", ended: true }];
/* 교수 이교수가 맡은 과목 (시연 데이터). 일정 값은 교수가 바꿀 수 있어요 → state.courses */
const COURSE_SEED = [
  {
    id: "c1",
    name: "제품설계및개발",
    term: "2026-2",
    start: 2,
    end: 10,
    mid: [7, 7],
    fin: [10, 10],
    extraOn: true,
    extraWeeks: [4, 9],
    teams: [
      { id: "p1", name: "1조 · Team Flow", topic: "팀 프로젝트 기록·동료평가 서비스", members: ["김우진", "박세린", "조소민"], live: true },
      { id: "c1t2", name: "2조 · 캠퍼스잇", topic: "학식 대기 줄 알림 서비스", members: ["강다은", "윤지호", "서예린"], base: [4.3, 4.0, 4.2], midIn: 3, feel: ["good", "good", "good"] },
      { id: "c1t3", name: "3조 · 한걸음", topic: "걸음 수 기부 캠페인 앱", members: ["이하늘", "정민재", "한도윤", "오서연"], base: [4.4, 4.1, 2.1, 4.0], midIn: 4, feel: ["some", "some", "good", "good"], flat: "오서연", quickWorry: true },
      { id: "c1t4", name: "4조 · 모아", topic: "동아리 회비 정산 도구", members: ["임채원", "신우현", "배수아"], base: [4.0, 3.8, 4.1], midIn: 2, feel: ["good", "good", "good"] },
    ],
  },
  {
    id: "c2",
    name: "디자인 사고",
    term: "2026-2",
    start: 9,
    end: 15,
    mid: [11, 12],
    fin: [15, 15],
    extraOn: false,
    extraWeeks: [],
    teams: [
      { id: "c2t1", name: "1조 · 오늘의 동선", topic: "도서관 좌석 찾기 개선", members: ["문가은", "장태오", "유다인"], base: [4.1, 3.9, 4.2], midIn: 0, feel: ["good", "good", "good"] },
      { id: "c2t2", name: "2조 · 소리모아", topic: "강의실 소음 지도", members: ["백승현", "홍지민", "남궁별"], base: [3.6, 4.3, 4.0], midIn: 0, feel: ["good", "some", "good"] },
      { id: "c2t3", name: "3조 · 공간의 발견", topic: "캠퍼스 공간 개선 제안", members: ["김우진", "최하람", "송유나"], base: [4.2, 3.4, 4.0], midIn: 0, feel: ["good", "good", "good"] },
    ],
  },
  {
    id: "c0",
    name: "창의공학설계",
    term: "2026-1",
    ended: true,
    start: 3,
    end: 15,
    mid: [8, 8],
    fin: [15, 15],
    extraOn: true,
    extraWeeks: [5, 11],
    teams: [
      { id: "c0t1", name: "1조 · 리사이클", topic: "교내 분리수거 개선 아이디어", members: ["김우진", "정해솔", "권나래"], base: [4.3, 4.1, 3.9], midIn: 3, feel: ["good", "good", "good"] },
      { id: "c0t2", name: "2조 · 빛길", topic: "야간 귀갓길 조명 지도", members: ["조윤호", "박채린", "이로운"], base: [4.0, 2.4, 4.2], midIn: 3, feel: ["some", "hard", "some"], quickWorry: true },
    ],
  },
];
function courseById(id) {
  const c = COURSE_SEED.find((x) => x.id === id) || COURSE_SEED[0];
  return { ...c, ...((state.courses || {})[c.id] || {}) };
}
const termCourses = (t = state.term || CUR_TERM) => COURSE_SEED.filter((c) => c.term === t).map((c) => courseById(c.id));
const curCourse = () => courseById(state.ui?.course || "c1");
const studentCourse = () => growthCourse();
const termProjects = (t = state.term || CUR_TERM) => state.projects.filter((p) => (p.term || CUR_TERM) === t);
const courseEnded = (c) => !!c.ended || nowWeek(c.term) > 16;
function evalRounds(c) {
  const list = [
    { key: "중간", label: "중간 동료평가", short: "중간", type: "deep", from: c.mid[0], to: c.mid[1] },
    { key: "최종", label: "최종 동료평가", short: "최종", type: "deep", from: c.fin[0], to: c.fin[1] },
  ];
  if (c.extraOn)
    [...c.extraWeeks]
      .sort((a, b) => a - b)
      .forEach((w, i) => list.push({ key: `추가${i + 1}`, label: `추가 동료평가 ${i + 1}회차`, short: `추가 ${i + 1}회차`, type: "quick", from: w, to: w }));
  const now = nowWeek(c.term);
  return list
    .sort((a, b) => a.from - b.from)
    .map((r) => ({ ...r, status: now < r.from ? "before" : now > r.to ? "closed" : "open", dates: weekRange(c.term, r.from, r.to), due: weekDate(c.term, r.to, 4) }));
}
function timeline(c, compact = false) {
  const rounds = evalRounds(c),
    now = nowWeek(c.term);
  let cells = "";
  for (let w = 1; w <= 16; w++) {
    const r = rounds.find((x) => w >= x.from && w <= x.to),
      kind = r ? (r.key === "중간" ? "mid" : r.key === "최종" ? "fin" : "extra") : "",
      on = w >= c.start && w <= c.end;
    cells += `<span class="tlw ${on ? "on" : ""} ${kind} ${w === now ? "now" : ""}" title="${w}주차 · ${weekRange(c.term, w)}${r ? " · " + r.label : on ? " · 조별과제" : ""}"><i>${w}</i></span>`;
  }
  return `<div class="tl ${compact ? "compact" : ""}"><div class="tlweeks">${cells}</div>${
    compact
      ? ""
      : `<div class="tllegend"><span><b class="sw on"></b>조별과제 기간</span><span><b class="sw mid"></b>중간 (함께 돌아보기)</span>${c.extraOn ? '<span><b class="sw extra"></b>추가 (가볍게 체크)</span>' : ""}<span><b class="sw fin"></b>최종 (함께 돌아보기)</span>${now >= 1 && now <= 16 ? '<span><b class="sw now"></b>이번 주</span>' : ""}</div>`
  }</div>`;
}
/* ---------- 동료평가 문항 (CATME 방식 참고: 행동 기준 5단계) ---------- */
const DIMS = [
  ["d1", "작업 기여", "맡은 일을 해내고 팀 작업에 참여했나요?", ["맡은 일을 거의 하지 않았어요", "맡은 만큼 해냈어요", "맡은 것 이상으로 앞장섰어요"]],
  ["d2", "소통과 협력", "팀원의 의견을 듣고 요청에 응답했나요?", ["연락이 잘 닿지 않았어요", "필요할 때 응답했어요", "먼저 의견을 나누고 도왔어요"]],
  ["d3", "일정 관리", "약속한 기한과 진행 상황을 챙겼나요?", ["기한을 자주 놓쳤어요", "대체로 기한을 지켰어요", "기한을 지키고 팀 일정도 챙겼어요"]],
  ["d4", "결과물 품질", "결과물의 완성도를 높이려 노력했나요?", ["확인 없이 넘기는 일이 많았어요", "기본 기준은 맞췄어요", "꼼꼼히 다듬어 완성도를 높였어요"]],
  ["d5", "역량 발휘", "필요한 지식과 기술로 팀을 도왔나요?", ["배우거나 나서려 하지 않았어요", "할 수 있는 만큼 활용했어요", "아는 것을 나누고 팀을 이끌었어요"]],
];
const TEAMFEEL = [
  ['very-well','매우 잘됨'], ['well','잘됨'], ['neutral','보통'],
  ['difficult','어려움'], ['very-difficult','매우 어려움']
];
function teamPareto(values) {
  const counts=TEAMFEEL.map(([key,label])=>({label,count:values.filter(v=>v===key).length})).sort((a,b)=>b.count-a.count);
  const total=counts.reduce((sum,row)=>sum+row.count,0);
  let running=0;
  const rows=counts.map(({label,count})=>{
    running+=count;
    return '<tr><td>'+label+'</td><td>'+count+'</td><td>'+(total?(100*running/total).toFixed(1)+'%':'—')+'</td></tr>';
  }).join('');
  return '<section class="card"><h2>팀 협업 상태 응답 분포</h2><p>5단계 응답 '+total+'건'+(values.length>total?' · 이전 문항 응답 '+(values.length-total)+'건':'')+'</p><table><thead><tr><th>협업 상태</th><th>응답 수</th><th>누적 비율</th></tr></thead><tbody>'+rows+'</tbody></table></section>';
}
const QUICK = [
  ["good", "잘 함께하고 있어요"],
  ["ok", "보통이에요"],
  ["worry", "조금 걱정돼요"],
];
const DEMO_FB = {
  hi: ["자료 조사를 꼼꼼히 하고 결과를 빨리 공유해 줬어요.", "회의 때 의견을 정리해 줘서 진행이 빨랐어요.", "맡은 부분 외에도 팀원 작업을 도와줬어요."],
  mid: ["맡은 부분은 기한 안에 해냈어요.", "필요할 때 응답해 줬어요.", "역할을 무난하게 해냈어요."],
  lo: ["연락이 늦어 일정이 자주 밀렸어요.", "회의 참여가 적어서 아쉬웠어요.", "맡은 작업 진행 상황을 알기 어려웠어요."],
};
/* 1조(실제 시연 팀)의 다른 팀원 응답 · 학생 본인의 응답은 실제 제출값을 씀 */
const LIVE_DEMO = {
  중간: {
    박세린: { r: { 김우진: [4, 5, 4, 4, 4], 조소민: [2, 2, 1, 3, 2] }, fb: { 김우진: "설문 문항을 기한 안에 정리해 줬어요.", 조소민: "비교표 진행 상황을 알기 어려웠어요." }, feel: "some", secs: 420 },
    조소민: { r: { 김우진: [4, 4, 4, 4, 4], 박세린: [4, 4, 4, 4, 4] }, fb: { 김우진: "좋았어요", 박세린: "좋았어요" }, feel: "good", secs: 45 },
  },
  최종: {
    박세린: { r: { 김우진: [5, 4, 5, 4, 4], 조소민: [2, 3, 2, 3, 3] }, fb: { 김우진: "회의 진행을 맡아 일정이 밀리지 않게 챙겨 줬어요.", 조소민: "비교표가 늦어 다른 작업이 밀렸지만, 발표 자료는 열심히 만들었어요." }, feel: "some", secs: 510 },
    조소민: { r: { 김우진: [4, 4, 4, 4, 4], 박세린: [4, 4, 4, 4, 4] }, fb: { 김우진: "좋았어요", 박세린: "좋았어요" }, feel: "good", secs: 38 },
  },
  self: { r: { 박세린: [5, 5, 4, 5, 4], 조소민: [2, 2, 2, 3, 3] }, fb: { 박세린: "인터뷰 질문을 꼼꼼히 검토하고 요청에 빠르게 답해 줬어요.", 조소민: "마감을 자주 놓쳤지만 발표 준비에는 적극적이었어요." }, feel: "some", secs: 380 },
};
const toDims = (v) => DIMS.map(([k], i) => v[k] === "na" ? null : Number(v[k] ?? [v.work, v.cooperate, v.reliable, v.peer, v.peer][i]) || null);
const finalDone = (c) => evalRounds(c).find((r) => r.key === "최종").status === "closed" || (window.TF_SERVER ? !!(window.TF_FINAL || {})[c.id] : !!state.ui.finalOpen); // 서버 모드: 서버가 정한 마감 여부
function teamResult(c, team, key) {
  const ms = team.members,
    out = { members: ms, raters: {}, total: ms.length };
  const R = evalRounds(c).find((r) => r.key === key);
  if (team.live) {
    Object.entries(LIVE_DEMO[key] || {}).forEach(([rater, d]) => (out.raters[rater] = d));
    const mine = floProfile(team.id, state.name).evaluation[key];
    if (mine?.responses && !mine.quick) {
      const r = {},
        fb = {};
      Object.entries(mine.responses).forEach(([n, v]) => {
        if (n === "_team" || !ms.includes(n) || n === state.name) return;
        r[n] = toDims(v);
        fb[n] = (v.feedback || "") + (v.improvement ? "\n개선점: " + v.improvement : "");
      });
      out.raters[state.name] = { r, fb, feel: mine.team || "good", secs: mine.secs ?? 300 };
    } else if (key === "최종" && finalDone(c)) out.raters[ms[0]] = LIVE_DEMO.self;
    return out;
  }
  const n = key === "최종" ? (finalDone(c) ? ms.length : 0) : R.status === "closed" ? ms.length : R.status === "before" ? 0 : team.midIn;
  ms.slice(0, n).forEach((rater, ri) => {
    const r = {},
      fb = {};
    ms.forEach((ratee, ei) => {
      if (ratee === rater) return;
      const b = team.base[ei];
      r[ratee] = rater === team.flat ? [4, 4, 4, 4, 4] : DIMS.map((_, di) => Math.max(1, Math.min(5, Math.round(b + ((hashN(rater + ratee + di + key) % 5) - 2) * 0.35))));
      fb[ratee] = rater === team.flat ? "좋았어요" : DEMO_FB[b >= 3.9 ? "hi" : b >= 3 ? "mid" : "lo"][hashN(ratee + rater) % 3];
    });
    out.raters[rater] = { r, fb, feel: team.feel?.[ri] || "good", secs: rater === team.flat ? 40 : 240 + (hashN(rater) % 300) };
  });
  return out;
}
function memberStats(res, name) {
  const got = Object.entries(res.raters)
    .filter(([r, d]) => r !== name && d.r[name])
    .map(([r, d]) => ({ rater: r, s: d.r[name], fb: d.fb?.[name] || "" }));
  const given = res.raters[name],
    all = given ? Object.values(given.r) : [];
  return {
    got,
    dims: DIMS.map((_, i) => avg(got.map((g) => g.s[i]))),
    overall: avg(got.map((g) => avg(g.s))),
    spread: sd(got.map((g) => avg(g.s))),
    given: !!given,
    flat: all.length > 0 && new Set(all.flat()).size === 1,
    shortFb: given ? Object.values(given.fb || {}).filter((t) => String(t || "").length < 10).length : 0,
    secs: given ? given.secs : null,
  };
}
function midState(c, team) {
  const R = evalRounds(c).find((x) => x.key === "중간");
  if (R.status === "before") return { label: `${wk(R.from, R.to)} 예정`, cls: "gray", flagged: false, pending: true };
  const res = teamResult(c, team, "중간"),
    n = Object.keys(res.raters).length;
  if (n < res.total) return { label: `집계 중 · ${n}/${res.total} 제출`, cls: "blue", flagged: false, n, total: res.total };
  const avgs = res.members.map((m) => memberStats(res, m).overall),
    feels = Object.values(res.raters).map((d) => d.feel),
    flagged = Math.min(...avgs) <= 2.5 || Math.max(...avgs) - Math.min(...avgs) >= 1.5 || feels.some(f=>["very-difficult","hard"].includes(f)) || feels.filter(f=>["difficult","very-difficult","some","hard","role","schedule","communication","quality"].includes(f)).length >= Math.ceil(res.total / 2);
  return { label: flagged ? "독려 필요" : "원활", cls: flagged ? "orange" : "green", flagged, n, total: res.total, feels };
}
function quickState(c, t) {
  if (!c.extraOn) return '<span class="small muted">운영 안 함</span>';
  const qs = evalRounds(c).filter((r) => r.type === "quick"),
    closed = qs.filter((r) => r.status === "closed");
  if (!closed.length) return `<span class="badge gray">${qs.length}회 예정</span>`;
  return `<span class="badge ${t.quickWorry ? "orange" : "green"}">${closed.at(-1).short.replace("추가 ", "")} · ${t.quickWorry ? "걱정 응답 있음" : "원활"}</span>`;
}
function recordOf(team, name) {
  if (team.live) {
    const ts = state.tasks.filter((t) => t.project === "p1" && t.owner === name);
    return { done: ts.filter((t) => t.status === "확인 완료").length, late: ts.filter((t) => t.status === "지연").length, all: ts.length };
  }
  const b = team.base[team.members.indexOf(name)] || 3;
  return { done: Math.max(0, Math.round(b) - 1), late: b < 3 ? 2 : 0, all: Math.max(2, Math.round(b)) };
}
function reliability(team, st, name) {
  const items = [],
    rec = recordOf(team, name),
    mismatch = (st.overall >= 3.8 && rec.late >= 2) || (st.overall <= 2.6 && rec.late === 0 && rec.done >= 2);
  items.push(
    st.got.length < 2
      ? ["ok", "받은 평가", `${st.got.length}명이 평가했어요`]
      : st.spread <= 0.7
        ? ["ok", "평가자 간 일치", `팀원들의 평가가 비슷해요 (차이 ${f1(st.spread)})`]
        : ["warn", "평가자 간 일치", `팀원마다 평가 차이가 커요 (차이 ${f1(st.spread)})`],
  );
  items.push([mismatch ? "warn" : "ok", "작업 기록과 비교", `확인 완료 ${rec.done}건 · 지연 ${rec.late}건 · ${mismatch ? "평가와 기록이 달라 확인이 필요해요" : "평가와 기록이 같은 방향이에요"}`]);
  if (!st.given) items.push(["warn", "이 학생이 한 평가", "아직 제출하지 않았어요"]);
  else {
    const p = [];
    if (st.flat) p.push("모든 팀원에게 같은 점수만 줬어요");
    if (st.secs != null && st.secs < 90) p.push(`응답 시간이 짧아요 (${st.secs}초)`);
    if (st.shortFb) p.push(`근거가 짧은 평가 ${st.shortFb}건`);
    items.push([p.length ? "warn" : "ok", "이 학생이 한 평가", p.length ? p.join(" · ") : `성실하게 응답했어요 (약 ${Math.max(1, Math.round((st.secs || 60) / 60))}분)`]);
  }
  const w = items.filter((i) => i[0] === "warn").length;
  return { items, level: w === 0 ? ["높음", "green"] : w === 1 ? ["보통", "gray"] : ["확인 필요", "orange"] };
}
function disclosureCard() {
  const rows = [
    ["문제가 생긴 팀", "O", "O"],
    ["학생 이름", "X", "O"],
    ["학생별 평가 점수", "X", "O"],
    ["알림", "문제 팀만", "최종 결과"],
  ];
  return `<section class="card"><h2>교수님께 보이는 정보</h2><div class="tablewrap"><table class="disclose"><thead><tr><th></th><th>중간 · 추가</th><th>최종 (끝난 뒤)</th></tr></thead><tbody>${rows.map(([a, b, d]) => `<tr><td>${a}</td><td class="${b === "X" ? "no" : "yes"}">${b}</td><td class="yes">${d}</td></tr>`).join("")}</tbody></table></div></section>`;
}
const teamShort = (t) => t.name.split(" · ")[0];
function alertCard(t) {
  return `<section class="callout amber alertcard"><strong>⚠️ ${esc(teamShort(t))}에서 팀원 간 참여 불균형이 감지되었습니다.</strong>원활한 조별과제 진행을 위해 해당 팀의 활동을 확인하고 독려해 주세요.<div class="flex wrap" style="margin-top:10px">${state.ui.nudged[t.id] ? `<span class="badge green">${ico("check")} 팀에 독려 메시지를 보냈어요</span>` : btn("팀에 독려 메시지 보내기", `data-nudge="${t.id}"`, "small")}<span class="small muted">학생 이름과 점수는 최종 평가가 끝나기 전까지 보이지 않아요.</span></div></section>`;
}
function profNotices() {
  const c = curCourse();
  return c.teams.filter((t) => midState(c, t).flagged);
}
/* ---------- 학기 선택 ---------- */
let termPick = null;
function termPage() {
  const pick = termPick || state.term || CUR_TERM,
    prof = (state.role || loginRole) === "professor",
    [y, s] = pick.split("-");
  const list = prof
    ? termCourses(pick).map((c) => `<li>${ico("book")}<span><strong>${esc(c.name)}</strong><small>${c.teams.length}개 팀 · 조별과제 ${wk(c.start, c.end)}</small></span></li>`)
    : termProjects(pick).map((p) => `<li>${ico("folder")}<span><strong>${esc(p.course)}</strong><small>${esc(p.team)}</small></span></li>`);
  return `<main class="termpage"><section class="termbox"><button data-go="landing" class="termlogo">${logo()}</button><span class="eyebrow">STEP 2 · 학기 선택</span><h1>어느 학기를 볼까요?</h1><div class="termpick"><div><label>연도</label><div class="segmented">${["2025", "2026"].map((v) => `<button type="button" class="${v === y ? "on" : ""}" data-termpick="${v}-${s}">${v}년</button>`).join("")}</div></div><div><label>학기</label><div class="segmented">${["1", "2"].map((v) => `<button type="button" class="${v === s ? "on" : ""}" data-termpick="${y}-${v}">${v}학기</button>`).join("")}</div></div></div><div class="termlist"><h3>${termLabel(pick)} ${pick === CUR_TERM ? '<span class="badge green">이번 학기</span>' : pick < CUR_TERM ? '<span class="badge gray">지난 학기</span>' : ""}</h3>${list.length ? `<ul>${list.join("")}</ul>` : `<p class="small muted">${prof ? "이 학기에 맡은 수업이 없어요." : "이 학기에 참여한 팀플이 없어요."}</p>`}</div>${btn((prof ? "My Class로 가기 " : "대시보드로 가기 ") + ico("arrow"), 'data-action="term-go"', "termgo")}<button class="textbtn" data-go="login" style="margin-top:14px">${ico("back")} 로그인으로 돌아가기</button></section></main>`;
}
/* ---------- 교수: My Class ---------- */
function courseStatus(c) {
  const n = nowWeek(c.term);
  if (courseEnded(c)) return ["종료된 수업", "gray"];
  if (n < 1) return ["학기 시작 전", "gray"];
  if (n < c.start) return [`${c.start}주차부터 조별과제`, "blue"];
  if (n <= c.start + 1) return [`조별과제 시작 · 팀 ${n - c.start + 1}주차`, "blue"];
  if (n <= c.end) return [`조별과제 진행 중 · ${n}주차`, "green"];
  return ["조별과제 끝남 · 최종 평가 완료", "gray"];
}
function myclass() {
  const list = termCourses();
  const cards = list
    .map((c) => {
      const [st, cls] = courseStatus(c),
        q = c.extraOn ? `${c.extraWeeks.length}회 · ${[...c.extraWeeks].sort((a, b) => a - b).join(", ")}주차` : "안 함";
      return `<article class="card coursecard"><div class="flex between wrap"><span class="badge ${cls}">${st}</span><span class="small muted">${c.teams.length}개 팀 · ${c.teams.reduce((s, t) => s + t.members.length, 0)}명</span></div><h3>${esc(c.name)}</h3>${timeline(c, true)}<dl class="courseinfo"><div><dt>조별과제</dt><dd>${wk(c.start, c.end)}</dd></div><div><dt>중간 평가</dt><dd>${wk(c.mid[0], c.mid[1])}</dd></div><div><dt>최종 평가</dt><dd>${wk(c.fin[0], c.fin[1])}</dd></div><div><dt>추가 평가</dt><dd>${q}</dd></div></dl><div class="flex wrap">${btn("수업 대시보드 " + ico("arrow"), `data-course="${c.id}" data-to="professor"`, "small")}${btn(ico("settings") + " 일정 설정", `data-course="${c.id}" data-to="coursesettings"`, "secondary small")}</div></article>`;
    })
    .join("");
  return (
    head("My Class", `${termLabel()} · 담당 이교수`, btn(ico("book") + " 학기 바꾸기", 'data-action="term-menu"', "secondary")) +
    (list.length ? `<div class="coursegrid">${cards}</div>` : `<section class="card"><div class="empty">이 학기에 맡은 수업이 없어요.</div></section>`) +
    `<section class="callout blue" style="margin-top:22px"><strong>과목별 일정 설정</strong>설정한 일정은 달력과 평가 화면에 반영됩니다.</section>`
  );
}
/* ---------- 교수: 조별과제 · 동료평가 일정 설정 ---------- */
function readCourseForm(form) {
  const d = Object.fromEntries(new FormData(form)),
    n = (k) => Number(d[k]),
    count = n("extraCount") || 1;
  return {
    start: n("start"),
    end: n("end"),
    mid: [n("midA"), n("midB")],
    fin: [n("finA"), n("finB")],
    extraOn: d.extraOn === "on",
    extraWeeks: d.extraOn === "on" ? [1, 2, 3, 4].slice(0, count).map((i) => n("x" + i)).sort((a, b) => a - b) : [],
  };
}
function validateCourse(s) {
  if (s.start >= s.end) return "조별과제 종료 주차는 시작 주차보다 뒤여야 해요.";
  if (s.mid[0] > s.mid[1]) return "중간 동료평가의 끝 주차가 시작 주차보다 앞에 있어요.";
  if (s.fin[0] > s.fin[1]) return "최종 동료평가의 끝 주차가 시작 주차보다 앞에 있어요.";
  if (s.mid[0] < s.start || s.mid[1] > s.end) return `중간 동료평가는 조별과제 기간(${wk(s.start, s.end)}) 안에 있어야 해요.`;
  if (s.fin[0] < s.start || s.fin[1] > s.end + 1) return `최종 동료평가는 조별과제 기간(${wk(s.start, s.end)}) 안이나 끝난 바로 다음 주여야 해요.`;
  if (s.fin[0] <= s.mid[1]) return "최종 동료평가는 중간 동료평가가 끝난 뒤에 해야 해요.";
  if (s.extraOn) {
    if (new Set(s.extraWeeks).size !== s.extraWeeks.length) return "추가 동료평가 주차가 겹쳐요.";
    if (s.extraWeeks.some((w) => w < s.start || w > s.end)) return "추가 동료평가는 조별과제 기간 안에 있어야 해요.";
    if (s.extraWeeks.some((w) => (w >= s.mid[0] && w <= s.mid[1]) || (w >= s.fin[0] && w <= s.fin[1]))) return "추가 동료평가가 중간·최종 평가 주차와 겹쳐요.";
  }
  return "";
}
function coursesettings() {
  const c = curCourse(),
    locked = courseEnded(c),
    opts = (sel) => Array.from({ length: 16 }, (_, i) => i + 1).map((w) => `<option value="${w}" ${w === sel ? "selected" : ""}>${w}주차</option>`).join(""),
    sel = (name, v, label) => `<div class="field"><label for="cs-${name}">${label}</label><select id="cs-${name}" name="${name}">${opts(v)}</select></div>`,
    cnt = Math.max(1, c.extraWeeks.length || 1),
    xw = [...c.extraWeeks].sort((a, b) => a - b);
  return (
    `<button class="textbtn" data-go="myclass" style="margin-bottom:18px">${ico("back")} My Class</button>` +
    head("조별과제 · 동료평가 일정", `${esc(c.name)} · ${termLabel(c.term)}`, locked ? '<span class="badge gray">종료된 수업 · 보기만 가능</span>' : "") +
    `<div class="twocol"><section class="card"><form id="course-form"><fieldset ${locked ? "disabled" : ""}><div class="setgroup"><h3>조별과제 진행 기간</h3><div class="setrow">${sel("start", c.start, "시작")}${sel("end", c.end, "종료")}</div></div><div class="setgroup"><h3>중간 동료평가 <span class="tabtag deep">함께 돌아보기</span></h3><div class="setrow">${sel("midA", c.mid[0], "시작")}${sel("midB", c.mid[1], "끝")}</div></div><div class="setgroup"><h3>최종 동료평가 <span class="tabtag deep">함께 돌아보기</span></h3><div class="setrow">${sel("finA", c.fin[0], "시작")}${sel("finB", c.fin[1], "끝")}</div></div><div class="setgroup"><h3>추가 동료평가 <span class="tabtag quick">가볍게 체크</span></h3><label class="switchrow"><input type="checkbox" name="extraOn" ${c.extraOn ? "checked" : ""}> 추가 동료평가 하기</label><div class="setrow extrarow" ${c.extraOn ? "" : "hidden"}><div class="field"><label for="cs-extraCount">횟수</label><select id="cs-extraCount" name="extraCount">${[1, 2, 3, 4].map((n) => `<option value="${n}" ${n === cnt ? "selected" : ""}>${n}회</option>`).join("")}</select></div>${[1, 2, 3, 4].map((i) => `<div class="field xw" data-xi="${i}" ${i > cnt ? "hidden" : ""}><label for="cs-x${i}">${i}회차</label><select id="cs-x${i}" name="x${i}">${opts(xw[i - 1] || Math.min(16, c.start + i * 2))}</select></div>`).join("")}</div></div></fieldset><p class="formerror" id="course-error" role="alert"></p><div class="formactions">${btn("취소", 'data-go="myclass"', "secondary")}${locked ? "" : `<button class="btn">일정 저장 ${ico("check")}</button>`}</div></form></section><div class="stack"><section class="callout blue"><strong>학생 화면에는 이렇게 반영돼요</strong>· 달력에 평가 마감일이 표시돼요<br>· 동료평가 화면에 회차별 탭이 생겨요<br>· 평가 주차 월요일에 알림이 가요</section></div></div>`
  );
}
function coursePreview(s) {
  const c = { ...curCourse(), ...s },
    rounds = evalRounds(c);
  return `${timeline(c)}<ul class="previewlist">${rounds.map((r) => `<li><span class="tabtag ${r.type}">${r.type === "deep" ? "함께 돌아보기" : "가볍게 체크"}</span><strong>${r.label}</strong><span class="small muted">${wk(r.from, r.to)} · ${r.dates}</span></li>`).join("")}</ul>`;
}
/* ---------- 학생: 지난 학기 ---------- */
function pastTerm() {
  const ps = termProjects();
  return (
    head(termLabel(), state.term < CUR_TERM ? "끝난 학기의 팀플이에요. 기록은 읽기만 할 수 있어요." : "아직 시작하지 않은 학기예요.", btn("이번 학기로 돌아가기", 'data-action="term-current"', "secondary")) +
    (ps.length
      ? `<div class="threecol">${ps.map((p) => `<article class="projectcard"><div class="flex between"><span class="badge gray">${esc(p.course)}</span><span class="muted small">종료</span></div><h3>${esc(p.name)}</h3><p class="small muted">${esc(p.team)}</p><div class="projectmeta"><span>${ico("clock")} ${esc(p.due.slice(5).replace("-", "."))} 마감</span></div><p class="small muted" style="margin-top:12px">이 프로젝트의 기록은 보관돼 있어요.</p></article>`).join("")}</div>`
      : `<section class="card"><div class="empty">이 학기에는 참여한 팀플이 없어요.</div></section>`)
  );
}
/* ---------- v5.1: 화면 이동 연출 (메뉴를 옮길 때만) ---------- */
let lastRoute = null;
function pageEnter() {
  FlowMotion.page(document.querySelector('main.content'));
}
/* ---------- v5: 순간 연출 ---------- */
const reduceMotion = () => document.documentElement.dataset.motion === "reduced";
function momentCard(html, { anim = "nod", where = "bottom", ms = 4500, level } = {}) {
  document.querySelectorAll(".mmcard").forEach((n) => n.remove());
  const k = document.createElement("div");
  k.className = `mmcard ${where}`;
  k.setAttribute("role", "status");
  k.innerHTML = `<div class="fl ${anim}">${floSVG(level || floLevel(), { face: "happy", size: 78 })}</div><div class="mmbody">${html}</div><button type="button" class="mmclose" data-action="moment-close" aria-label="닫기">×</button>`;
  document.body.appendChild(k);
  setTimeout(() => {
    k.classList.add("out");
    setTimeout(() => k.remove(), 400);
  }, ms);
}
function confetti() {
  if (reduceMotion()) return;
  const cols = ["#187c70", "#d7edb6", "#f0c98a", "#8fbfe3", "#e9a64a", "#62bd9c"],
    w = innerWidth;
  for (let i = 0; i < 40; i++) {
    const c = document.createElement("div");
    c.className = "mmconf";
    Object.assign(c.style, { left: w * 0.45 + Math.random() * w * 0.5 + "px", top: 10 + Math.random() * 60 + "px", background: cols[i % 6], animationDelay: Math.random() * 0.5 + "s", width: 6 + Math.random() * 6 + "px" });
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 2600);
  }
}
/* ---------- 앱처럼 설치 (PWA) ---------- */
let deferredInstall = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstall = e;
});
window.addEventListener("appinstalled", () => toast("홈 화면에 Team Flow를 추가했어요!"));
function installGuide(reason = "") {
  const ios = isIOS(),
    fileMode = location.protocol === "file:";
  modal(
    "휴대폰에 앱처럼 설치하기",
    `<p class="small muted" style="margin-bottom:16px">${reason === "push" ? "아이폰은 홈 화면에 설치한 Team Flow에서만 알림을 받을 수 있어요." : "주소를 매번 입력하지 않고, 홈 화면 아이콘으로 바로 들어올 수 있어요."}</p>${fileMode ? `<div class="callout amber" style="margin-bottom:14px"><strong>지금은 설치할 수 없어요</strong>파일을 직접 연 상태예요. 인터넷 주소(https)로 배포한 뒤 휴대폰에서 열면 설치할 수 있어요.</div>` : ""}<div class="installsteps"><section class="${ios ? "mine" : ""}"><h3>아이폰 (Safari)</h3><ol><li>Safari로 Team Flow 주소를 열어요</li><li>아래쪽 <strong>공유 버튼</strong>(네모에 화살표)을 눌러요</li><li><strong>홈 화면에 추가</strong> → <strong>추가</strong>를 눌러요</li></ol></section><section class="${!ios ? "mine" : ""}"><h3>안드로이드 (Chrome)</h3><ol><li>Chrome으로 Team Flow 주소를 열어요</li><li>오른쪽 위 <strong>⋮ 메뉴</strong>를 눌러요</li><li><strong>앱 설치</strong> 또는 <strong>홈 화면에 추가</strong>를 눌러요</li></ol></section></div><div class="formactions">${btn("확인", 'data-action="close"')}</div>`,
  );
}
function installApp() {
  if (isStandalone()) {
    toast("이미 앱으로 설치되어 있어요.");
    return;
  }
  if (deferredInstall) {
    deferredInstall.prompt();
    deferredInstall.userChoice.finally(() => (deferredInstall = null));
    return;
  }
  installGuide();
}
async function pushTest() {
  if (isIOS() && !isStandalone()) {
    installGuide("push");
    return;
  }
  if (!("Notification" in window)) {
    toast("이 브라우저는 알림을 지원하지 않아요. 홈 화면에 설치한 뒤 다시 시도해 주세요.");
    return;
  }
  let perm = Notification.permission;
  if (perm === "default") perm = await Notification.requestPermission();
  if (perm !== "granted") {
    toast("알림이 꺼져 있어요. 휴대폰 설정에서 Team Flow 알림을 허용해 주세요.");
    return;
  }
  const opts = {
    body: "이번 주 차근차근 해내고 있어요! 여유가 되면 팀에 도움이 필요한 작업이 하나 있어요.",
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    tag: "teamflow-demo",
    data: { url: "./#notifications" },
  };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) await reg.showNotification("작업 알림", opts);
    else new Notification("작업 알림", opts);
    toast("시연 알림을 보냈어요. 실제 서비스에서는 하루 1번 이하로만 보내요.");
  } catch {
    toast("이 환경에서는 알림을 띄울 수 없어요. 홈 화면에 설치한 뒤 다시 시도해 주세요.");
  }
}
function floNudge() {
  if (state.role !== "student" || state.ui.notif === "off" || !floProfile().named) return;
  if (state.ui.notif === "important" && !pendingCount() && !floProfile().hungry) return;
  try {
    if (sessionStorage.getItem("tf-nudge")) return;
    sessionStorage.setItem("tf-nudge", "1");
  } catch {}
  setTimeout(() => {
    if (location.hash !== "#dashboard" || $("#overlay .modal")) return;
    const lv = floLevel(),
      el = document.createElement("div");
    el.className = "flonudge";
    el.setAttribute("role", "status");
    el.innerHTML = `${floAvatar(floProfile().hungry ? "hungry" : "happy", lv)}<div><strong>${jo(floProfile().floName, "이", "가")} ${floProfile().hungry ? "배고파해요" : "응원해요"}</strong><p>${floProfile().hungry ? "작업 기록을 업데이트하세요." : `역할 미션을 완료하면 ${jo(floProfile().floName, "이", "가")} 자라요. 미션 현황을 확인하세요.`}</p><div class="flex">${btn("알림 보기", 'data-go="notifications"', "small")}${btn("닫기", 'data-action="nudge-close"', "secondary small")}</div></div>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 9000);
  }, 1400);
}
/* 교수: 수업 대시보드 · 최종 리포트 · 일정 설정에서도 '학생 전체'처럼 과목을 바로 바꿀 수 있게 */
function courseSwitchChips() {
  const courses = termCourses(),
    cur = curCourse();
  if (courses.length < 2) return "";
  return `<div class="memberselect teamselect rs-courses" role="group" aria-label="과목 바꾸기">${courses.map((x) => `<button type="button" data-course-switch="${x.id}" class="${cur && x.id === cur.id ? "active" : ""}" aria-pressed="${cur && x.id === cur.id}">${esc(x.name)}</button>`).join("")}</div>`;
}
function withCourseSwitch(page) {
  return () => {
    const html = page(),
      chips = courseSwitchChips(),
      start = html.indexOf('<div class="pagehead">');
    if (!chips || start < 0) return chips + html;
    // pagehead 블록이 끝나는 곳(여는·닫는 div 수가 같아지는 곳) 바로 뒤에 넣어요
    const re = /<div\b|<\/div>/g;
    re.lastIndex = start;
    let depth = 0, m;
    while ((m = re.exec(html))) {
      depth += m[0] === "</div>" ? -1 : 1;
      if (depth === 0) return html.slice(0, re.lastIndex) + chips + html.slice(re.lastIndex);
    }
    return chips + html;
  };
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-course-switch]");
  if (!b) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (state.ui.course === b.dataset.courseSwitch) return;
  state.ui.course = b.dataset.courseSwitch;
  const c = curCourse();
  if (c && !c.teams.some((t) => t.id === reportTeam)) reportTeam = c.teams[0]?.id;
  save();
  render();
  scrollTo(0, 0);
}, true);
function head(title, sub, action = "") {
  return `<div class="pagehead"><div><h1>${title}</h1><p>${sub}</p></div>${action}</div>`;
}
function stat(label, num, note, icon = "chart") {
  return `<div class="stat"><div class="statlabel">${label}${ico(icon)}</div><div class="statnum">${num}</div>${note ? `<div class="statnote">${note}</div>` : ""}</div>`;
}
function activities(limit = 3) {
  return state.events
    .slice(0, limit)
    .map(
      (e) =>
        `<div class="activity">${avatar(e.name)}<div><p><strong>${esc(e.name)}</strong> ${esc(e.text)}</p><small>${esc(e.time)}</small></div></div>`,
    )
    .join("");
}
function tasktable(list) {
  return list.length
    ? `<div class="tablewrap"><table><thead><tr><th>할 일</th><th>담당자</th><th>마감일</th><th>진행 상태</th></tr></thead><tbody>${list.map((t) => `<tr><td><button class="tasklink" data-task="${t.id}"><span class="taskicon ${t.status === "확인 완료" ? "checked" : ""}">${t.status === "확인 완료" ? "✓" : "·"}</span>${esc(t.title)}</button></td><td>${esc(t.owner)}</td><td class="${t.status === "지연" ? "mention" : ""}">${esc(t.due.slice(5).replace("-", "."))}</td><td>${badge(t.status)}</td></tr>`).join("")}</tbody></table></div>`
    : '<div class="empty">아직 등록된 할 일이 없습니다. 첫 할 일을 추가해 보세요.</div>';
}
function projectcard(p) {
  const list = state.tasks.filter((t) => t.project === p.id),
    n = list.filter((t) => t.status === "확인 완료").length,
    pct = list.length ? Math.round((n / list.length) * 100) : 0;
  return `<article class="projectcard"><div class="flex between"><span class="badge green">${esc(p.course)}</span><span class="muted small">D-${Math.ceil((new Date(p.due) - new Date("2026-10-12")) / 86400000)}</span></div><h3><button class="tasklink" data-project="${p.id}">${esc(p.name)}</button></h3><p class="small muted">${esc(p.team)}</p><div class="projectmeta"><span>${ico("task")} ${list.length}개 작업</span><span>${ico("clock")} ${esc(p.due.slice(5).replace("-", "."))} 마감</span></div><div class="project-confirm-count"><span>상호 확인 완료</span><strong>${n} / ${list.length}개 작업</strong></div><div class="projectfoot"><div class="avatars">${members.map(avatar).join("")}</div><button class="textbtn" data-project="${p.id}">프로젝트 열기 ${ico("arrow")}</button></div></article>`;
}
function coach() {
  return `<div class="coach"><div class="flex between"><span class="eyebrow">${ico("spark")} AI COACH</span><span class="badge green">나에게만 안내</span></div><h3>${floProfile().coaching ? "개선 계획이 기록됐어요" : "작은 응답이 협업의 시작이에요"}</h3><p>${floProfile().coaching ? "오늘 할 일의 진행 상황을 공유하기로 했어요. 기록이 부족한 부분은 팀원에게 확인을 요청해 보세요." : "진행 중인 작업에서 받은 멘션 1건이 기다리고 있어요. 지금 진행 상황을 남겨 팀원이 다음 일을 이어갈 수 있게 도와주세요."}</p>${btn("코칭 자세히 보기 " + ico("arrow"), 'data-action="coaching"', "secondary small")}</div>`;
}
function landingStage() {
  const wave = (c, o) => `<svg class="lwave ${o}" viewBox="0 0 1200 130" preserveAspectRatio="none" aria-hidden="true"><path fill="${c}" d="M0 40 Q75 10 150 40 T300 40 T450 40 T600 40 T750 40 T900 40 T1050 40 T1200 40 V130 H0Z"/></svg>`;
  return `<div class="lstage-wrap"><div class="lstage" role="img" aria-label="역할 미션을 기다리는 플로의 알"><div class="lsun"></div><div class="llv">LV.1 알<small>역할 미션으로 함께 성장</small></div><div class="lflo">${`<div data-l="1" class="on">${floSVG(1, { size: 240 })}</div>`}</div><div class="lspark"></div>${wave("#8fcdb3", "b")}${wave("#62bd9c", "")}<div class="lcap">역할을 해내고, 함께 협력하며 플로가 자라요</div></div><div class="previewfloat lfloat"><strong>${ico("shield")} 미션 달성에 따른 레벨</strong>미션 완료 상태를 단계별로 표시합니다.</div></div>`;
}
let landingTimers = [];
function startLanding() {
  landingTimers.forEach(clearTimeout);
  landingTimers = [];
  document.querySelector('.lfloat')?.classList.add('on');
}
function landing() {
  return `<div class="landing"><nav class="landingnav"><button data-go="landing" aria-label="Team Flow 홈">${logo()}</button><div class="links">${TextSettings.button()}<button data-action="about">서비스 소개</button>${btn("시작하기 " + ico("arrow"), 'data-go="login"', "dark")}</div></nav><main><section class="hero"><div><div class="eyebrow">TEAM PROJECT</div><h1>팀 프로젝트의<br><em>작업과 기여</em>를 기록합니다.</h1><p>작업 기록을 기반으로 기여를 확인합니다.<br>할 일부터 팀원의 확인, 동료평가까지.<br>Team Flow에서 작업 수행과 동료평가를<br>관리합니다.</p><div class="herobuttons">${btn("시작하기 " + ico("arrow"), 'data-go="login"')}</div><p style="font-size:0.6875rem">설치 없이 브라우저에서 · 대학 LMS와 연결할 수 있는 웹 서비스</p></div>${landingStage()}</section><div class="landingstrip"><span>${ico("book")} 대학 수업에 맞춘 프로젝트 공간</span><span>${ico("shield")} 과정 기록 + 동료평가</span><span><strong>AI 기록 정리</strong>와 개인 코칭</span><span>학생과 교수, 각자에게 필요한 화면</span></div><section id="about" class="features"><div class="eyebrow" style="margin-bottom:24px">THREE PILLARS OF TEAM FLOW</div><div class="threecol"><article class="card"><div class="number">01 / 기록</div><h3>맡은 일과 과정을 남겨요</h3><p>담당자·마감·완료 여부를 정하고, 작업별 코멘트와 멘션으로 논의합니다. 완료한 일은 다른 팀원의 확인을 거칩니다.</p></article><article class="card"><div class="number">02 / 평가</div><h3>인상보다 근거를 함께 봐요</h3><p>중간·최종 동료평가는 깊게, 추가 평가는 짧게 진행합니다. 교수는 과목마다 조별과제 기간과 평가 일정을 정합니다.</p></article><article class="card"><div class="number">03 / 코칭</div><h3>늦기 전에 다음 행동을 찾아요</h3><p>마감 지연과 멘션 미응답을 본인에게 먼저 알려줍니다. 중간 평가에서 어려움이 보이면 교수에게는 팀 단위로만 알립니다.</p></article></div></section></main><footer class="landingstrip"><span>Team Flow · 제품설계및개발 프로젝트</span><span>기록으로 함께 성장하는 팀 프로젝트</span></footer></div>`;
}
function login() { return authPage(); }

const routeNames = {
  calendarlink: "캘린더 연동",
  dashboard: "대시보드",
  projects: "내 프로젝트",
  project: "팀 프로젝트",
  task: "작업 상세",
  evaluation: "동료평가",
  summary: "나의 플로",
  activity: "내 활동",
  professor: "수업 대시보드",
  report: "최종 리포트",
  myclass: "My Class",
  coursesettings: "일정 설정",
  term: "학기 선택",
  notifications: "알림",
  students: "학생 전체",
  messages: "쪽지",
};
const TERMS = ["2026-2", "2026-1", "2025-2", "2025-1"];
function termPill(prof) {
  const cur = state.term || CUR_TERM;
  const items = TERMS.map((t) => {
    const n = prof ? termCourses(t).length : termProjects(t).length,
      note = t === CUR_TERM ? "이번 학기" : t < CUR_TERM ? "지난 학기" : "";
    return `<button type="button" role="menuitemradio" aria-checked="${t === cur}" class="${t === cur ? "cur" : ""}" data-termset="${t}">${termLabel(t)}<small>${note ? note + " · " : ""}${n ? `${prof ? "수업" : "팀플"} ${n}개` : prof ? "수업 없음" : "팀플 없음"}${t === cur ? " ✓" : ""}</small></button>`;
  }).join("");
  return `<div class="termpill"><button type="button" class="termbtn" data-action="term-menu" aria-haspopup="menu" aria-expanded="false">${ico("book")}<span>${cur.replace("-", "-")}학기</span><i>▾</i></button><div class="termmenu" role="menu"><h4>학기 바꾸기</h4>${items}<p>고른 학기는 기억해 둬요. 다음에 로그인하면 이 학기로 바로 들어와요.</p></div></div>`;
}
let navEditing = false;
function navKey() { return state.role === "professor" ? "prof" : "stu"; }
function navEntries(nav, active, route, prof, profNotif) {
  const notif = prof ? profNotif : 4 + (state.ui.nudgeMsg?.p1 ? 1 : 0) + (state.ui.schedNotice ? 1 : 0);
  const list = nav.map(([r, i, t]) => ({ id: r, go: r, icon: i, title: t, on: active === r, count: r === "evaluation" ? 1 : null }));
  if (!prof && typeof chatIcon === "function") list.splice(Math.max(0, list.findIndex((x) => x.id === "projects") + 1), 0, { id: "chat", go: "chat", iconHtml: chatIcon(), title: "팀 채팅", on: route === "chat" });
  list.push({ id: "notifications", go: "notifications", icon: "bell", title: "알림", on: route === "notifications", count: notif });
  list.push({ id: "install", action: "install", icon: "download", title: "앱 설치", cls: "nav-install" });
  const saved = state.ui.navOrder?.[navKey()] || [],
    rank = (id) => { const k = saved.indexOf(id); return k < 0 ? 1000 + list.findIndex((x) => x.id === id) : k; };
  return list.sort((x, y) => rank(x.id) - rank(y.id));
}
function navHtml(nav, active, route, prof, profNotif) {
  const list = navEntries(nav, active, route, prof, profNotif);
  if (navEditing)
    return list
      .map((n, k) => `<div class="navitem navedit ${n.cls || ""}" draggable="true" data-navid="${n.id}"><span class="navgrip" aria-hidden="true">⠿</span>${n.iconHtml || ico(n.icon)}<span class="navtext">${n.title}</span><span class="navmove"><button type="button" data-navmove="up" data-navid="${n.id}" aria-label="${n.title} 위로 이동" ${k === 0 ? "disabled" : ""}>▲</button><button type="button" data-navmove="down" data-navid="${n.id}" aria-label="${n.title} 아래로 이동" ${k === list.length - 1 ? "disabled" : ""}>▼</button></span></div>`)
      .join("");
  return list
    .map((n) => `<button class="navitem ${n.on ? "active" : ""} ${n.cls || ""}" ${n.go ? `data-go="${n.go}"` : `data-action="${n.action}"`} data-navid="${n.id}" title="${n.title}">${n.iconHtml || ico(n.icon)}<span class="navtext">${n.title}</span>${n.count != null ? `${n.id === "notifications" ? " " : ""}<span class="navcount">${n.count}</span>` : ""}</button>`)
    .join("");
}
function navTools() {
  return navEditing ? '<span class="navtools"><button type="button" data-navtool="reset">기본 순서</button></span>' : "";
}
function shell(content, route) {
  const prof = state.role === "professor";
  const nav = prof
    ? [
        ["myclass", "book", "My Class"],
        ["professor", "grid", "수업 대시보드"],
        ["report", "chart", "최종 리포트"],
        ["coursesettings", "settings", "일정 설정"],
      ]
    : [
        ["dashboard", "grid", "대시보드"],
        ["projects", "folder", "내 프로젝트"],
        ["evaluation", "users", "동료평가"],
        ["summary", "chart", "나의 플로"],
        ["activity", "task", "내 활동"],
      ];
  nav.push(["calendarlink", "calendar", "캘린더 연동"]);
  const active = route === "project" || route === "task" ? "projects" : route,
    pc = prof ? curCourse() : null,
    profNotif = prof ? profNotices().length + 2 : 0,
    classList = prof
      ? termCourses().map((c) => `<button class="navitem ${["professor", "report", "coursesettings", "students"].includes(route) && pc.id === c.id ? "active" : ""}" data-course="${c.id}" data-to="professor" title="${esc(c.name)}">${ico("book")}<span class="navtext">${esc(c.name)}<small>${c.teams.length}개 팀</small></span></button>`).join("")
      : termProjects().map((p) => `<button class="navitem ${(route === "project" || route === "task") && projectId === p.id ? "active" : ""}" ${p.ended ? 'data-action="term-ended"' : `data-project="${p.id}"`} title="${esc(p.team)} · ${esc(p.course)}">${ico("folder")}<span class="navtext">${esc(p.team)}<small>${esc(p.course)}</small></span></button>`).join("");
  return `<aside class="sidebar"><button data-go="${prof ? "myclass" : "dashboard"}">${logo()}</button><div class="workspace"><div class="flex">${ico("book")} ${termLabel()}</div><button type="button" class="termchange" data-action="term-menu">학기 바꾸기</button></div><div class="navlabel navlabel-row"><span>WORKSPACE</span>${navTools()}</div><nav>${navHtml(nav, active, route, prof, profNotif)}</nav><div class="navlabel navlabel-row" style="margin-top:28px"><span>MY CLASS</span><button type="button" class="classfold" data-class-compact aria-pressed="${state.ui.classCompact ? "true" : "false"}" aria-label="${state.ui.classCompact ? "MY CLASS 펼치기" : "MY CLASS 접기"}" title="${state.ui.classCompact ? "펼치기" : "접기"}"><i></i></button></div><div class="classlist ${state.ui.classCompact ? "compact" : ""}">${classList || '<p class="classempty">이 학기 수업이 없어요</p>'}</div><div class="sidebottom"><div class="sidetools"><button type="button" class="navitem sidetoggle" data-action="side-toggle" title="${state.ui.side === "mini" ? "메뉴 펼치기" : "메뉴 접기"}">${state.ui.side === "mini" ? "»" : "«"}<span class="navtext">메뉴 접기</span></button><button type="button" class="navitem sideorder ${navEditing ? "on" : ""}" data-navtool="${navEditing ? "done" : "edit"}" title="워크스페이스 메뉴 순서 바꾸기"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 2v12M5 2 2.5 4.6M5 2l2.5 2.6M11 14V2M11 14l-2.5-2.6M11 14l2.5-2.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg><span class="navtext">${navEditing ? "순서 완료" : "순서 편집"}</span></button></div><div class="sidecallout"><strong>${ico("shield")} 기억 대신, 기록으로.</strong>기록은 동료평가의 근거가 되고<br>최종 평가는 사람이 판단합니다.</div><div class="sideprofile flex">${avatar(prof ? "이교수" : state.name)}<div><strong style="font-size:0.75rem;color:#e2eeea">${prof ? "이교수" : esc(state.name)}</strong><div style="font-size:0.625rem;color:#8ca6aa">${prof ? "담당 교수" : "학생 · " + esc(floProfile().role || "역할 미정")}</div></div><button style="margin-left:auto" data-go="landing" data-tf-logout="1" title="로그아웃" aria-label="로그아웃">${ico("exit")}</button></div></div></aside><div class="sideresizer" data-side-resize role="separator" aria-orientation="vertical" aria-label="사이드바 크기 조절 (드래그하거나 꾹 눌러 접기·펼치기)" title="드래그로 크기 조절 · 꾹 눌러 접기/펼치기"></div><div class="main"><header class="topbar"><div class="breadcrumb"><button class="reading-button app-back" data-app-back aria-label="이전 화면으로">← 뒤로</button><button class="mobilemenu" data-action="menu" aria-label="메뉴 열기">${ico("menu")}</button>${termPill(prof)}<span>${prof ? (route === "myclass" ? termLabel() : esc(pc.name)) : esc(project().course)}</span><span>/</span><strong>${routeNames[route] || "대시보드"}</strong></div><div class="topactions">${TextSettings.button()}<button class="role-switch" data-action="switch-role">${prof ? "학생" : "교수"} 화면으로 전환</button><button class="bell" data-go="notifications" aria-label="알림 확인">${ico("bell")}</button></div></header><main class="content">${content}<footer class="footnote"><span>Team Flow · 프로젝트의 과정을 기여의 근거로</span><span>예시 데이터 · 2026.10.12 기준</span></footer></main></div><nav class="bottomnav" aria-label="하단 메뉴">${(prof
    ? [
        ["myclass", "book", "My Class"],
        ["professor", "grid", "수업"],
        ["report", "chart", "리포트"],
        ["notifications", "bell", "알림"],
      ]
    : [
        ["dashboard", "grid", "홈"],
        ["projects", "folder", "프로젝트"],
        ["evaluation", "users", "동료평가"],
        ["summary", "chart", "나의 플로"],
        ["notifications", "bell", "알림"],
      ]
  )
    .map(([r, i, t]) => `<button class="${active === r || (r === "notifications" && route === r) ? "active" : ""}" data-go="${r}">${ico(i)}<span>${t}</span></button>`)
    .join("")}</nav>`;
}
function floCoachCard() {
  const lv = floLevel(),
    L = FLO_LEVELS[lv - 1],
    late = state.tasks.some((t) => t.owner === state.name && t.status === "지연"),
    waiting = state.tasks.filter((t) => t.owner !== state.name && t.status === "확인 대기").length,
    hungry = floProfile().hungry,
    msg = hungry
      ? `최근 활동 기록이 없습니다. 작업 상태를 업데이트하세요.`
      : late
        ? "마감이 지난 작업의 진행 상황을 업데이트하세요."
        : waiting
          ? `팀원이 내 확인을 기다리는 작업이 있어요. 결과물을 확인하고 협력을 이어가요!`
          : "현재 지연된 작업이 없습니다.",
    coachMsg = floProfile().coaching ? "오늘 할 일의 진행 상황을 공유하기로 했어요. 기록이 부족한 부분은 팀원에게 확인을 요청해 보세요." : "받은 멘션 1건이 기다리고 있어요. 진행 상황을 한 줄 남기면 팀원이 다음 일을 이어갈 수 있어요.";
  return `<section class="card flocoach ${hungry ? "is-hungry" : ""}"><div class="fctop"><div class="fcpic">${floSVG(lv, { face: floFaceNow(lv, late ? "cheer" : "happy"), size: 100, deco: wornDeco() })}</div><div><span class="eyebrow">오늘의 ${fname()}</span>${hungry ? '<span class="hungrypill">활동 확인 필요</span>' : ""}<h3>LV.${lv} ${L.name} <span class="badge green">${esc(project().team)}</span></h3><p>${msg}</p></div></div><div class="fccoach"><b>${ico("spark")} AI 코치 · 나에게만</b>${coachMsg}<div class="fcact"><button class="textbtn" data-go="summary">${fname()} 보러 가기 ${ico("arrow")}</button><button class="textbtn" data-action="coaching">코칭 자세히 ${ico("arrow")}</button></div></div></section>`;
}
let tfFocus = 'tasks';
function focusWorkspace() {
 const tasks=state.tasks.filter(t=>t.owner===state.name&&t.status!=='확인 완료');
 const compactTasks=tasks.map(t=>`<button class="tf-task" data-task="${esc(t.id)}"><span>${esc(t.title)}</span><small>${esc(t.due||'기한 없음')} · ${esc(t.status)}</small></button>`).join('')||'<p class="muted">남은 할 일이 없습니다.</p>';
 return `<div class="tf-workspace ${tfFocus==='calendar'?'calendar-main':''}"><section class="card tf-tasks" data-focus-panel="tasks"><div class="cardhead"><h2>내 할 일 <span class="tf-count">${tasks.length}</span></h2><button class="textbtn" data-tf-focus="tasks" aria-label="할 일을 메인으로 보기">${tfFocus==='tasks'?'기본 화면':'크게 보기 ↗'}</button></div><p class="tf-caption">담당한 작업과 마감일을 확인하세요.</p><div class="tf-tasklist">${compactTasks}</div><div class="tf-taskfooter">${btn('작업 보드 보기','data-project="p1"','secondary')}</div></section><section class="card tf-calendar" data-focus-panel="calendar"><div class="cardhead"><h2>일정</h2><button class="textbtn" data-tf-focus="${tfFocus==='calendar'?'tasks':'calendar'}">${tfFocus==='calendar'?'할 일로 돌아가기':'크게 보기 ↗'}</button></div>${calendarCard(true)}</section></div>`;
}
document.addEventListener('click',e=>{
 const toggle=e.target.closest('[data-tf-focus]');
 const panel=e.target.closest('[data-focus-panel]');
 if(toggle){e.stopImmediatePropagation();tfFocus=toggle.dataset.tfFocus;render();return;}
 if(panel&&panel.dataset.focusPanel!==tfFocus){
  // Preserve the first click's date/task action; update layout without replacing its target.
  tfFocus=panel.dataset.focusPanel;
  panel.closest('.tf-workspace').classList.toggle('calendar-main',tfFocus==='calendar');
  queueMicrotask(()=>{if(document.querySelector('.tf-workspace'))render();});
 }
},true);
window.addEventListener('hashchange',()=>{tfFocus='tasks';if(location.hash==='#dashboard')render();});

function dashboard() {
  if ((state.term || CUR_TERM) !== CUR_TERM) return pastTerm();
  const my = state.tasks.filter((t) => t.owner === state.name),
    waiting = state.tasks.filter((t) => t.status === "확인 대기").length,
    top = head(`${esc(state.name)}님의 대시보드`, state.ui.view === "simple" ? "할 일과 일정" : "할 일, 일정, 팀 활동을 확인합니다.", viewToggle());
  if (state.ui.view === "simple") {
    return (
      top + growthPicker() + focusWorkspace() +
      "" +
      `<div class="tf-support"></div><div class="morebar">${btn("자세히 보기 ▾", 'data-action="view-full"', "secondary")}<span class="small muted">프로젝트·팀 활동 보기</span></div>`
    );
  }
  return (
    top + growthPicker() + focusWorkspace() +
    "" +
    `<section class="welcome"><div><span class="eyebrow">THIS WEEK'S FOCUS</span><h2 style="margin-top:7px">중간 동료평가</h2><p>작업 기록을 기준으로 평가하세요.</p></div>${btn("동료평가 참여하기 " + ico("arrow"), 'data-go="evaluation"', "dark")}</section><div class="stats">${stat("나의 할 일", my.filter((t) => t.status !== "확인 완료").length + " <small>건</small>", "", "task")}${stat("확인 대기", waiting + " <small>건</small>", "", "check")}${stat("활동 기록", state.events.length + " <small>건</small>", "", "chart")}${stat("동료평가", Object.keys(floProfile().evaluation).length + ` <small>/ ${evalRounds(studentCourse()).length}회</small>`, "", "users")}</div><div class="tf-support"></div><div class="dashrow r4">${fold("projects", `진행 중인 프로젝트 <span class="muted small">${termProjects().length}</span>`, `<div class="dashprojects2">${termProjects().slice(0, 2).map(projectcard).join("")}</div>`, { extra: `<button class="textbtn" data-go="projects">전체 보기 ${ico("arrow")}</button>` })}${fold("recent", "최근 팀 활동", activities(3) + `<button class="textbtn moreact" data-project="p1">팀 활동 모두 보기 ${ico("arrow")}</button>`, { extra: '<span class="badge gray">최근 3개</span>' })}</div><div class="morebar">${btn("간단히 보기 ▴", 'data-action="view-simple"', "secondary")}</div>`
  );
}
function projectsPage() {
  if ((state.term || CUR_TERM) !== CUR_TERM) return pastTerm();
  return (
    head(
      "내 프로젝트",
      "수업별 프로젝트와 작업을 관리합니다.",
      btn(ico("plus") + " 팀 만들기", 'data-action="create-team"'),
    ) +
    `<div class="flex" style="margin-bottom:24px">${btn("초대 코드로 참여", 'data-action="join-team"', "secondary")}<span class="small muted">LMS에서 받은 수업 링크나 팀 초대 코드로 입장할 수 있어요.</span></div><div class="threecol">${termProjects().map(projectcard).join("")}</div>`
  );
}
function projectPage() {
  const p = project();
  return `<div class="pagehead"><div class="projecthero" style="margin-bottom:0"><div class="projectbadge">${ico("folder")}</div><div><span class="eyebrow">${esc(p.course)} / TEAM PROJECT</span><h1 style="margin-top:5px">${esc(p.name)}</h1><div class="memberline"><span class="small muted">${esc(p.team)}</span><div class="avatars">${members.map(avatar).join("")}</div><span class="small muted">${esc(p.due)} 마감</span></div></div></div>${btn(ico("users") + " 팀원 초대", 'data-action="invite"', "secondary")}</div><div class="journey"><div>01<strong>팀·역할 설정</strong></div><div class="current">02<strong>작업과 과정 기록</strong></div><div>03<strong>중간 동료평가</strong></div><div>04<strong>최종 평가·리포트</strong></div></div><div class="tabbar"><button class="active">작업 보드</button><button data-go="evaluation">동료평가</button><button data-go="summary">나의 플로</button><button data-action="members">팀원</button></div><div class="twocol"><div class="stack"><section class="card"><div class="cardhead"><div><h2>우리 팀의 할 일</h2></div>${btn(ico("plus") + " 할 일 추가", 'data-action="create-task"', "small")}</div><div class="flex between wrap" style="margin-bottom:14px"><div class="flex wrap">${["전체", "나의 할 일", "확인 대기", "지연"].map((f) => `<button class="badge ${filter === f ? "green" : "gray"}" data-filter="${f}">${f}</button>`).join("")}</div><span class="small muted">${tasks().length}개 작업</span></div>${tasktable(tasks().filter((t) => filter === "전체" || (filter === "나의 할 일" && t.owner === state.name) || t.status === filter))}</section><section class="card"><div class="cardhead"><h2>과정 기록 타임라인</h2><span class="small muted">최근 활동</span></div>${activities(5)}</section></div><div class="stack"><section class="card"><div class="cardhead"><h2>팀 진행 현황</h2><span class="badge green">진행 중</span></div><div class="flex between"><strong style="font-size:1.9375rem">${progress()}<small style="font-size:0.875rem">%</small></strong><span class="small muted">상호 확인 완료</span></div><div class="progress" style="margin:14px 0 22px"><span style="width:${progress()}%"></span></div><div class="flex between small"><span class="muted">전체 작업</span><strong>${tasks().length}건</strong></div><div class="flex between small" style="margin-top:10px"><span class="muted">확인 대기</span><strong>${tasks().filter((t) => t.status === "확인 대기").length}건</strong></div><div class="flex between small" style="margin-top:10px"><span class="muted">지연</span><strong style="color:var(--amber)">${tasks().filter((t) => t.status === "지연").length}건</strong></div></section>${coach()}</div></div>`;
}
function taskPeers(t) { return [...new Set(growthRoster(t.project))].filter(n=>n!==t.owner); }
function registerTaskCheck(t, viewer, now=new Date().toISOString()) {
  const peers=taskPeers(t);
  if (!peers.includes(viewer) || t.status!=='확인 대기') return false;
  t.peerChecks = [{name:viewer, at:now}];
  Object.assign(t,{status:'확인 완료',confirmedAt:now,confirmedBy:viewer,explicitCheck:true});
  return true;
}
function attendancePanel(t) {
  let detail='담당자가 작업을 제출하면 팀원이 확인할 수 있어요.';
  if(t.status==='확인 대기') detail='제출 완료 · 팀원 확인 대기. 팀원 한 명이 확인 의견을 남기면 완료됩니다.';
  if(t.status==='확인 완료') detail=['팀원 확인 완료',t.confirmedBy,t.confirmationDemo && '시연',t.confirmedAt && new Date(t.confirmedAt).toLocaleString('ko-KR')].filter(Boolean).join(' · ');
  const canCheck=state.role==='student' && taskPeers(t).includes(state.name) && t.status==='확인 대기';
  return `<section class="card"><h2>작업 확인</h2><p>${esc(detail)}</p>${canCheck ? `<button class="btn" data-iv-confirm-one="${esc(t.id)}">작업 확인하기</button>` : ''}</section>`;
}
function dependencyOptions(pid,id,selected) {
  const candidates=state.tasks.filter(t=>t.project===pid);
  function allowed(t) {
    const seen=new Set([id]);
    while(t){if(seen.has(t.id))return false;seen.add(t.id);t=candidates.find(x=>x.id===t.dependsOn);}
    return true;
  }
  return '<option value="">없음 · 독립 작업</option>'+candidates.filter(allowed).map(t=>`<option value="${esc(t.id)}" ${selected===t.id?'selected':''}>${esc(t.title)}</option>`).join('');
}
function dependencyInfo(t) {
  const prev=state.tasks.find(x=>x.project===t.project && x.id===t.dependsOn);
  return prev ? `<small>선행 작업 · ${esc(prev.title)} · ${esc(prev.owner)} · ${prev.status==='확인 완료'?'팀원 확인 완료':esc(prev.status)}</small>` : '';
}
function taskPage() {
  const t = state.tasks.find((t) => t.id === taskId) || state.tasks[0],
    comments = state.comments[t.id] || [],
    own = t.owner === state.name;
  return (
    `<button class="textbtn" data-go="project" style="margin-bottom:18px">${ico("back")} 작업 보드로</button>` +
    head(esc(t.title), `${esc(project().team)} · 작업 #${esc(t.growthMission ? "역할 미션" : project().rehearsal ? "연습 작업" : t.id.slice(1))}`) +
    `<div class="twocol"><div class="stack"><section class="card taskbody"><div class="cardhead"><h2>작업 정보</h2><button class="textbtn" data-action="edit-task">수정</button></div><div class="taskmeta"><div><label>마감일</label>${esc(t.due)}</div><div><label>담당자</label><span class="flex">${avatar(t.owner)} ${esc(t.owner)}</span></div></div>${dependencyInfo(t)}<h3>작업 설명</h3><p>${esc(t.desc)}</p><div class="formactions">${own && ["진행 중", "지연", "예정"].includes(t.status) ? btn("작업 제출 " + ico("check"), 'data-action="complete"') : badge(t.status)}</div></section><section class="card"><div class="cardhead"><h2>작업 코멘트 <span class="small muted">${comments.length}</span></h2><span class="small muted">작업에 연결된 논의</span></div>${comments.map((c) => `<div class="comment">${avatar(c.name)}<div><div class="flex"><strong class="small">${esc(c.name)}</strong><small>${esc(c.time)}</small>${c.pending ? '<span class="badge orange">48시간 미응답</span>' : ""}</div><p style="margin-top:6px">${esc(c.text)}</p></div></div>`).join("")}<form id="comment-form" style="margin-top:20px"><label class="small muted" for="comment-text">@이름으로 팀원에게 응답을 요청할 수 있어요.</label><textarea class="commentinput" id="comment-text" name="text" placeholder="진행 상황이나 의견을 남겨 주세요. 예: @박세린 초안을 확인해 주세요." maxlength="1000" required style="margin-top:8px"></textarea><div class="formactions" style="margin-top:10px"><button class="btn small">코멘트 남기기 ${ico("arrow")}</button></div></form></section></div><div class="stack">${attendancePanel(t)}<section class="card"><h2>작업의 기록</h2><div class="activity"><span class="taskicon">+</span><div><p>담당자·마감 등록</p><small>프로젝트 시작 시</small></div></div><div class="activity"><span class="taskicon">↗</span><div><p>${t.status === "확인 완료" ? "완료 및 팀원 확인 기록" : t.status === "확인 대기" ? "제출 완료 · 팀원 확인 대기" : "담당자 진행 상황 기록"}</p><small>프로젝트 과정에 반영</small></div></div><div class="activity"><span class="taskicon">≡</span><div><p>작업 코멘트 ${comments.length}건</p><small>멘션과 응답 기록 포함</small></div></div></section><section class="callout blue"><strong>이 기록은 어디에 쓰이나요?</strong>팀원이 동료평가를 할 때 떠올릴 수 있는 근거가 돼요. 최종 동료평가가 끝나면 교수님이 평가 결과를 확인할 때 함께 봐요. 기록으로 점수를 따로 계산하지는 않아요.</section></div></div>`
  );
}
const evalStartAt = {};
function evaluation() {
  const c = studentCourse(),
    rounds = evalRounds(c);
  if (!rounds.some((r) => r.key === evalPhase)) evalPhase = (rounds.find((r) => r.status === "open") || rounds[0]).key;
  const R = { ...rounds.find((r) => r.key === evalPhase), ...(evalPhase === "최종" && floTeam().closedAt ? {status: "closed"} : {}) },
    done = floProfile().evaluation[R.key],
    draft = floProfile().drafts[R.key] || {};
  const tabs = rounds
    .map(
      (r) =>
        `<button data-phase="${r.key}" class="${r.key === evalPhase ? "active" : ""}">${r.short}<span class="tabtag ${r.type}">${r.type === "deep" ? "함께 돌아보기" : "가볍게 체크"}</span>${floProfile().evaluation[r.key] ? " ✓" : r.status === "closed" ? '<span class="tabclosed">미참여</span>' : ""}</button>`,
    )
    .join("");
  const scope =
    R.key === "최종"
      ? `<strong>${ico("shield")} 최종 평가 결과는 평가가 모두 끝난 뒤 교수님께 팀원별로 전달돼요.</strong>내가 쓴 평가가 누구 것인지는 팀원에게 보이지 않아요.`
      : `<strong>${ico("shield")} 이 평가는 교수님께 팀 단위로만 전달돼요.</strong>누가 어떤 점수를 주고받았는지는 공개되지 않아요. 필요 시 교수가 팀 단위로 안내합니다.`;
  let body;
  if (done) {
    const ppl = members.filter((n) => n !== state.name);
    body = `<div class="mmthanks"><div class="fl">${floSVG(floLevel(), { face: "happy", size: 120 })}</div><h3>${R.label} 완료! 수고했어요</h3><p>함께한 팀원 ${ppl.length}명을 돌아봤어요 · ${esc(done.time)}</p><ul>${ppl.map((n) => `<li>${avatar(n)} ${esc(n)} ✓</li>`).join("")}</ul><div class="grow">✦ 평가 제출을 기록했어요. 최종 평가는 성장 미션에 반영돼요</div><br></div><div class="formactions center">${floTeam().closedAt && R.key === "최종" ? "" : btn("다시 작성하기", 'data-action="reopen-eval"', "secondary")}${btn("나의 플로 보기", 'data-go="summary"')}</div>`;
  }
  else if (R.status === "closed") body = `<div class="callout blue"><strong>참여하지 않고 마감된 평가예요.</strong>${R.dates}에 진행됐어요. 다음 일정은 위 탭에서 확인하세요.</div>`;
  else {
    evalStartAt[R.key] ??= Date.now();
    body = R.type === "deep" ? deepForm(draft) : quickForm(draft);
  }
  const side =
    R.type === "deep"
      ? `<section class="card"><h2>이 팀원의 과정 기록</h2><p class="small muted" style="margin-top:6px">${esc(evalMember)} · ${esc(project().team)}</p>${tasktable(state.tasks.filter((t) => t.project === project().id && t.owner === evalMember))}</section>`
      : `<section class="card"><h2>가볍게 체크는 이렇게 쓰여요</h2></section>`;
  return (
    head("동료평가", "중간·최종은 깊게, 추가 평가는 짧게. 점수보다 구체적인 행동이 중요해요.", `<span class="badge ${done ? "green" : R.status === "closed" ? "gray" : "orange"}">${done ? "제출 완료" : R.status === "closed" ? "미참여 · 마감" : "작성 중"}</span>`) +
    growthPicker() + `<p class="small muted evalcourse">${ico("book")} ${esc(project().course)} · ${esc(project().team)}</p><div class="tabbar evaltabs">${tabs}</div><div class="twocol${R.type === "deep" && !done && R.status !== "closed" ? " evalpage" : ""}"><section class="card"><div class="cardhead"><div><span class="eyebrow">${R.type === "deep" ? "팀원마다 자세히" : "한 번에 가볍게"}</span><h2 style="margin-top:7px">${R.label} <span class="tabtag ${R.type}">${R.type === "deep" ? "함께 돌아보기" : "가볍게 체크 · 1분"}</span></h2><p class="small muted">${wk(R.from, R.to)} · ${R.dates} · ${{ open: "지금 진행 중", before: "예정", closed: "마감됐어요" }[R.status]}</p></div>${ico("users")}</div>${body}</section><div class="stack">${side}${scopeCard()}</div></div>`
  );
}
function scopeCard() {
  return `<section class="card"><h2>평가 결과는 어디까지 보이나요?</h2><div class="kv"><span>중간 · 추가 평가</span><strong>팀 단위로만</strong></div><div class="kv"><span>최종 평가</span><strong>평가가 끝난 뒤 팀원별로</strong></div><div class="kv"><span>팀원끼리</span><strong>서로의 점수는 안 보여요</strong></div></section>`;
}
function deepForm(draft) {
  const others = members.filter((n) => n !== state.name);
  if (!others.includes(evalMember)) evalMember = others[0];
  const cur = draft[evalMember] || {};
  const sel = others.map((n) => `<button type="button" data-evalmember="${n}" class="${n === evalMember ? "active" : ""}">${avatar(n)} ${n}${draft[n]?.d1 ? " ✓" : ""}</button>`).join("");
  const rows = DIMS.map(
    ([id, title, desc, an]) =>
      `<div class="evaluationrow deep"><div><h3>${title}</h3><p>${desc}</p></div><div class="rating" role="radiogroup" aria-label="${title}">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="${id}" value="${n}" aria-label="${n}점" ${Number(cur[id]) === n ? "checked" : ""} required><span>${n}</span></label>`).join("")}</div><div class="anchors"><span><b>1</b>${an[0]}</span><span><b>3</b>${an[1]}</span><span><b>5</b>${an[2]}</span></div></div>`,
  ).join("");
  const feel = TEAMFEEL.map(([v, t]) => `<label class="pill ${v}"><input type="radio" name="teamfeel" value="${v}" ${draft._team === v ? "checked" : ""}><span>${t}</span></label>`).join("");
  return `<div class="memberselect">${sel}</div><form id="eval-form"><div class="flex">${avatar(evalMember)}<div><h3>${esc(evalMember)}님을 돌아보고 있어요</h3></div></div>${rows}<div class="field" style="margin-top:22px"><label for="feedback">이렇게 고른 이유 (구체적인 행동)</label><textarea id="feedback" name="feedback" required maxlength="1000" placeholder="예: 인터뷰 질문을 기한 안에 정리하고 팀원 의견을 반영했어요.">${esc(cur.feedback || "")}</textarea></div><div class="teamq"><h3>우리 팀 협업은 지금 어떤가요?</h3><div class="pills">${feel}</div></div><div class="formactions"><button class="btn secondary" name="save-member">이 팀원 저장하고 다음</button><button class="btn" name="submit-all">전체 제출 ${ico("arrow")}</button></div></form>`;
}
function quickForm(draft) {
  const others = members.filter((n) => n !== state.name);
  const rows = others
    .map((n) => `<div class="quickrow">${avatar(n)}<strong>${esc(n)}</strong><div class="pills" role="radiogroup" aria-label="${esc(n)}">${QUICK.map(([v, t]) => `<label class="pill ${v}"><input type="radio" name="q_${esc(n)}" value="${v}" ${draft[n] === v ? "checked" : ""} required><span>${t}</span></label>`).join("")}</div></div>`)
    .join("");
  return `<form id="quick-form">${rows}<div class="teamq"><h3>우리 팀 협업은 지금 어떤가요?</h3><div class="pills">${TEAMFEEL.map(([v, t]) => `<label class="pill ${v}"><input type="radio" name="teamfeel" value="${v}" ${draft._team === v ? "checked" : ""} required><span>${t}</span></label>`).join("")}</div></div><div class="field" style="margin-top:16px"><label for="qnote">한 줄 남기기 <span class="muted">(선택)</span></label><input id="qnote" name="note" maxlength="100" placeholder="예: 요즘 일정이 겹쳐서 회의 시간을 다시 정하면 좋겠어요." value="${esc(draft.note || "")}"></div><div class="formactions"><button class="btn">제출하기 ${ico("arrow")}</button></div></form>`;
}
function summary() { return growthSummary(); }
function dexCard(lv) {
  const items = FLO_LEVELS.map((l) => {
    const st = l.n <= lv ? "open" : l.n === lv + 1 ? "next" : "hidden";
    return `<div class="dexitem ${st}"><div class="dexpic">${l.n <= lv ? floSVG(l.n, { face: "happy", anim: false, size: 86 }) : '<span class="secret-dragon" aria-label="아직 만나지 못한 모습">?</span>'}</div><strong>${st === "hidden" ? "???" : `LV.${l.n} ${l.name}`}</strong><small>${st === "open" ? (l.n === lv ? "지금 모습" : "만났어요") : st === "next" ? "곧 만나요" : "이런 행동을 하면 만날 수 있어요"}</small></div>`;
  }).join("");
  return `<section class="card"><div class="cardhead"><h2>${fname()} 도감</h2><span class="badge gray">${lv} / 4 만남</span></div><div class="dexgrid">${items}</div></section>`;
}
function decoCard() { return growthRewards(); }
function professor() {
  const c = curCourse(),
    rounds = evalRounds(c),
    now = nowWeek(c.term),
    ended = courseEnded(c),
    fin = rounds.find((r) => r.key === "최종"),
    fdone = finalDone(c),
    states = c.teams.map((t) => ({ t, mid: midState(c, t) })),
    flagged = states.filter((s) => s.mid.flagged),
    midFull = states.filter((s) => s.mid.n != null && s.mid.n === s.mid.total).length;
  const rows = states
    .map(
      ({ t, mid }) =>
        `<tr><td><strong>${esc(t.name)}</strong><br><span class="small muted">${esc(t.topic)} · ${t.members.length}명</span></td><td><span class="badge ${mid.cls}">${mid.flagged ? "⚠️ " : ""}${mid.label}</span>${mid.n != null && mid.n === mid.total ? `<br><small class="muted">${mid.total}/${mid.total} 제출</small>` : ""}</td><td>${quickState(c, t)}</td><td>${fdone ? '<span class="badge green">완료 · 결과 공개</span>' : `<span class="badge gray">${wk(fin.from, fin.to)} 예정</span>`}</td><td><button class="textbtn" data-reportteam="${t.id}">${fdone ? "리포트" : "팀 요약"} ${ico("arrow")}</button></td></tr>`,
    )
    .join("");
  return (
    head(
      esc(c.name),
      `${termLabel(c.term)} · 담당 이교수 · 조별과제 ${wk(c.start, c.end)}${ended ? " · 종료된 수업" : now >= 1 && now <= 16 ? ` · 지금 ${now}주차` : ""}`,
      `<div class="flex wrap">${btn(ico("settings") + " 일정 설정", 'data-go="coursesettings"', "secondary")}${btn(ico("users") + " 수업 초대 링크", 'data-action="class-invite"', "secondary")}</div>`,
    ) +
    `<section class="card" style="margin-bottom:22px"><div class="cardhead"><h2>조별과제 · 동료평가 일정</h2><button class="textbtn" data-go="coursesettings">바꾸기 ${ico("arrow")}</button></div>${timeline(c)}<div class="roundchips">${rounds.map((r) => `<span class="roundchip ${r.status}"><strong>${r.label}</strong><small>${wk(r.from, r.to)} · ${r.dates} · ${RSTAT[r.status]}</small></span>`).join("")}</div></section>` +
    `<div class="stats">${stat("참여 팀", c.teams.length + " <small>팀</small>", "이 수업의 조", "folder")}${stat("참여 학생", c.teams.reduce((s, t) => s + t.members.length, 0) + " <small>명</small>", "수강 명단 기준 · 예시", "users")}${stat("중간 평가 제출", midFull + ` <small>/ ${c.teams.length}팀</small>`, "팀원 모두 제출한 팀", "chart")}${stat("독려가 필요한 팀", flagged.length + " <small>팀</small>", "중간 평가", "shield")}</div>` +
    flagged.map(({ t }) => alertCard(t)).join("") +
    `<section class="card" style="margin-bottom:22px"><div class="cardhead"><h2>팀별 동료평가 현황</h2></div><div class="tablewrap"><table class="teamtable"><thead><tr><th>팀</th><th>중간 (함께 돌아보기)</th><th>추가 (가볍게 체크)</th><th>최종 (함께 돌아보기)</th><th></th></tr></thead><tbody>${rows}</tbody></table></div><p class="small muted" style="margin-top:12px">감지 기준: 팀원 사이 평가 차이가 크거나, "협업이 어렵다"는 응답이 많을 때. 기준은 정해지면 바꿀 수 있어요.</p></section><div>${disclosureCard()}</div>`
  );
}
let reportTeam = "p1";
function report() {
  const c = curCourse(),
    team = c.teams.find((t) => t.id === reportTeam) || c.teams[0];
  reportTeam = team.id;
  if (!team.members.includes(reportMember)) reportMember = team.members[0];
  const fdone = finalDone(c),
    fin = evalRounds(c).find((r) => r.key === "최종"),
    finClosed = fin.status === "closed",
    mid = midState(c, team);
  const chips = `<div class="memberselect teamselect">${c.teams.map((t) => `<button data-reportteam="${t.id}" class="${t.id === team.id ? "active" : ""}">${esc(teamShort(t))}${midState(c, t).flagged ? " ⚠️" : ""}</button>`).join("")}</div>`;
  const top = head("최종 요약 리포트", `${esc(c.name)} · ${esc(team.name)}`, fdone ? btn(ico("download") + " 인쇄 / PDF", 'data-action="print"', "secondary") : "") + chips;
  if (!fdone) {
    const feels = mid.feels ? teamPareto(mid.feels) : "아직 집계 전이에요";
    return (
      top +
      `<div class="twocol"><div class="stack"><section class="card lockcard"><div class="lockicon">${ico("shield")}</div><h2>팀원별 결과는 최종 동료평가가 끝난 뒤 열려요</h2><p class="small muted">최종 동료평가(${wk(fin.from, fin.to)} · ${fin.dates})가 끝나면 팀원별 평가 결과와 신뢰성 정보가 이 화면에 공개돼요. 그 전에는 학생이 미리 낙인찍히지 않도록 이름과 점수를 보여주지 않아요.</p></section><section class="card"><div class="cardhead"><h2>지금 볼 수 있는 정보</h2></div><div class="kv"><span>중간 동료평가</span><span class="badge ${mid.cls}">${mid.flagged ? "⚠️ " : ""}${mid.label}</span></div>${feels}<div class="kv"><span>추가 동료평가</span>${quickState(c, team)}</div>${mid.flagged ? `<div class="kv"><span>독려</span>${state.ui.nudged[team.id] ? '<span class="badge green">보냈어요</span>' : btn("팀에 독려 메시지 보내기", `data-nudge="${team.id}"`, "small")}</div>` : ""}</section></div><div class="stack">${disclosureCard()}${fin.status === "open" ? `<section class="card"><div class="cardhead"><h2>최종 동료평가 마감</h2></div><p class="small muted">최종 평가 기간이 끝나면 자동으로 마감돼요. 모든 팀이 제출했다면 지금 마감해서 팀원별 결과를 열 수 있어요.</p><div class="formactions" style="justify-content:flex-start">${btn("지금 마감하기", 'data-action="final-open"', "secondary small")}</div></section>` : ""}</div></div>`
    );
  }
  const res = teamResult(c, team, "최종"),
    S = Object.fromEntries(team.members.map((m) => [m, memberStats(res, m)])),
    teamAvg = avg(team.members.map((m) => S[m].overall)),
    low = team.members.filter((m) => S[m].overall <= teamAvg - 0.8 || S[m].overall < 2.8),
    st = S[reportMember],
    rel = reliability(team, st, reportMember),
    human = state.human[reportMember];
  const table = team.members
    .map((m) => {
      const s = S[m],
        d = s.overall - teamAvg,
        r = reliability(team, s, m).level;
      return `<tr class="${m === reportMember ? "selrow" : ""}"><td><button class="tasklink flex" data-reportmember="${m}">${avatar(m)}<strong>${esc(m)}</strong></button></td>${s.dims.map((v) => `<td>${f1(v)}</td>`).join("")}<td><strong>${f1(s.overall)}</strong></td><td class="diff ${d <= -0.8 ? "neg" : d >= 0.3 ? "pos" : ""}">${d >= 0 ? "+" : "−"}${f1(Math.abs(d))}</td><td><span class="badge ${r[1]}">${r[0]}</span></td></tr>`;
    })
    .join("");
  const bars = DIMS.map(([, t], i) => `<div class="metricbar"><label>${t}</label><div class="progress"><span style="width:${Number.isFinite(st.dims[i]) ? (st.dims[i] / 5) * 100 : 0}%"></span></div><strong>${f1(st.dims[i])}</strong><small>/ 5</small></div>`).join("");
  const fbs = st.got.map((g, i) => `<p><b>팀원 ${"ABCDE"[i]}</b> ${esc(g.fb || "(근거 없음)")}</p>`).join("");
  const rec = team.live ? tasktable(state.tasks.filter((t) => t.project === "p1" && t.owner === reportMember)) : (() => { const r = recordOf(team, reportMember); return `<p class="small muted">맡은 작업 ${r.all}건 · 확인 완료 ${r.done}건 · 지연 ${r.late}건</p>`; })();
  return (
    top +
    `<div class="callout blue" style="margin-bottom:20px"><strong>최종 동료평가가 끝나 팀원별 결과가 공개됐어요.</strong>샘플 결과 · 점수는 유효한 동료평가 응답의 평균(1~5점)이에요. 판단할 정보 없음은 제외하며, 유효 응답이 없으면 —로 표시합니다. Team Flow는 성적을 따로 계산하지 않아요. 최종 성적은 교수님이 판단해요.</div>` +
    `<section class="callout ${low.length ? "amber" : ""}" style="margin-bottom:22px"><strong>${low.length ? `⚠️ 팀 안에 참여 불균형이 있었어요` : `${ico("check")} 큰 문제 없이 마무리된 팀이에요`}</strong>${low.length ? low.map((m) => `${esc(m)} 학생의 평가가 팀 평균보다 ${f1(teamAvg - S[m].overall)}점 낮아요.`).join("<br>") : "팀원들의 평가가 고르게 나왔어요."}${mid.n != null && mid.n === mid.total ? `<br><span class="small muted">중간 평가: ${mid.label}${state.ui.nudged[team.id] ? " · 독려 메시지 보냄" : ""}</span>` : ""}</section>` +
    `<section class="card" style="margin-bottom:22px"><div class="cardhead"><h2>팀원별 평가 결과</h2><span class="badge gray">팀 평균 ${f1(teamAvg)}</span></div><div class="tablewrap"><table class="resulttable"><thead><tr><th>팀원</th>${DIMS.map(([, t]) => `<th>${t}</th>`).join("")}<th>종합</th><th>팀 평균 대비</th><th>신뢰성</th></tr></thead><tbody>${table}</tbody></table></div></section>` +
    `<div class="memberselect">${team.members.map((n) => `<button data-reportmember="${n}" class="${n === reportMember ? "active" : ""}">${avatar(n)} ${esc(n)} 상세</button>`).join("")}</div>` +
    `<div class="twocol"><div class="stack"><section class="card"><div class="cardhead"><h2>${esc(reportMember)} · 받은 평가</h2><span class="badge gray">종합 ${f1(st.overall)} / 5</span></div>${bars}<h3 style="margin:22px 0 4px">팀원들이 쓴 이유</h3><div class="fblist">${fbs || '<p class="small muted">받은 평가가 없어요.</p>'}</div><h3 style="margin:22px 0 10px">작업 기록</h3>${rec}</section><section class="card"><h2>교수님의 최종 판단</h2><form id="human-form"><div class="formgrid"><div class="field"><label for="human-status">검토 상태</label><select id="human-status" name="status"><option ${human?.status === "검토 중" ? "selected" : ""}>검토 중</option><option ${human?.status === "추가 근거 요청" ? "selected" : ""}>추가 근거 요청</option><option ${human?.status === "검토 완료" ? "selected" : ""}>검토 완료</option></select></div><div class="field"><label for="human-note">판단 근거 / 보정 의견</label><textarea id="human-note" name="note" required placeholder="추가로 확인한 발표 기여, 외부 작업, 면담 내용 등을 기록하세요.">${esc(human?.note || "")}</textarea></div></div><div class="formactions"><button class="btn">검토 의견 저장 ${ico("check")}</button></div>${human ? `<p class="small muted" style="margin-top:12px">최근 저장 · ${esc(human.status)}</p>` : ""}</form></section></div><div class="stack"><section class="card"><div class="cardhead"><h2>신뢰성 정보</h2><span class="badge ${rel.level[1]}">${rel.level[0]}</span></div><ul class="rel">${rel.items.map(([k, t, d]) => `<li class="${k}"><span class="mark">${k === "ok" ? "✓" : "!"}</span><div><strong>${t}</strong><small>${d}</small></div></li>`).join("")}</ul></section><section class="card"><h2>따로 기록해 두는 데이터</h2><div class="kv"><span>응답 완료</span><strong>${Object.keys(res.raters).length} / ${res.total}명</strong></div><div class="kv"><span>응답에 걸린 시간</span><strong>${st.secs != null ? (st.secs < 60 ? st.secs + "초" : Math.round(st.secs / 60) + "분") : "—"}</strong></div><div class="kv"><span>문항별 점수 분포</span><strong>${st.got.length ? `${Math.min(...st.got.flatMap((g) => g.s).filter(Number.isFinite))}~${Math.max(...st.got.flatMap((g) => g.s).filter(Number.isFinite))}점` : "—"}</strong></div><div class="kv"><span>근거 작성</span><strong>${st.got.filter((g) => String(g.fb).length >= 10).length} / ${st.got.length}건</strong></div><div class="kv"><span>작업 기록 스냅샷</span><strong>${(() => { const r = recordOf(team, reportMember); return `완료 ${r.done} · 지연 ${r.late}`; })()}</strong></div></section></div></div>`
  );
}
function notifications() {
  const prof = state.role === "professor",
    lv = floLevel(),
    h = helpTask(),
    helped = h && (floProfile().helpedTasks || []).includes(h.id);
  const floCards = prof
    ? ""
    : `<section class="card flonotices"><div class="cardhead"><div><h2>${fname()}의 알림</h2></div><span class="badge green">나에게만 안내</span></div><div class="notification flonotice">${floAvatar("happy", lv)}<div><h3>팀 지원 요청</h3><p>지원이 필요한 팀 작업이 1건 있습니다.</p>${
        h
          ? helped
            ? `<p class="helpdone">${ico("check")} 함께하기로 했어요. 고마워요!</p><button class="textbtn" data-task="${h.id}">‘${esc(h.title)}’ 보러 가기 ${ico("arrow")}</button>`
            : state.helpDeclined
              ? ``
              : `<p class="helptask">${ico("task")} 도움이 필요한 작업 · ${esc(h.title)}</p><div class="flex wrap">${btn("도와줄게요", 'data-action="help-yes"', "small")}${btn("오늘은 어려워요", 'data-action="help-no"', "secondary small")}</div>`
          : '<p class="small muted">지금은 도움이 필요한 작업이 없어요.</p>'
      }</div><span class="badge green" style="margin-left:auto">칭찬</span></div><div class="notification flonotice">${ico("bell")}<div><h3>휴대폰으로 알림 받기</h3><div class="flex wrap">${btn(ico("download") + " 앱 설치 방법", 'data-action="install"', "secondary small")}</div></div></div></section>`;
  const n = state.ui.notif,
    notifSet = prof
      ? ""
      : `<section class="card notifset"><div class="cardhead"><div><h2>알림 받는 방식</h2></div></div><div class="notifopts">${[
          ["on", "켜기", "칭찬·응원·마감 알림을 모두 받아요"],
          ["important", "중요한 것만", "마감이 지났거나 확인이 필요할 때만"],
          ["off", "끄기", "앱을 열었을 때만 확인해요"],
        ]
          .map(([v, t, d]) => `<button type="button" class="notifopt ${n === v ? "on" : ""}" data-notif="${v}" aria-pressed="${n === v}"><strong>${t}</strong></button>`)
          .join("")}</div></section>`;
  if (prof) {
    const c = curCourse(),
      rounds = evalRounds(c),
      mid = rounds.find((r) => r.key === "중간"),
      next = rounds.find((r) => r.status === "before"),
      states = c.teams.map((t) => midState(c, t)),
      full = states.filter((m) => m.n != null && m.n === m.total).length;
    return (
      head("알림", `${esc(c.name)} · 도움이 필요한 팀과 다가오는 평가를 알려드려요.`) +
      profNotices().map(alertCard).join("") +
      `<section class="card"><div class="notification">${ico("users")}<div><h3>${mid.label} ${RSTAT[mid.status]}</h3><p>${wk(mid.from, mid.to)} · ${mid.dates} · 팀원 모두 제출한 팀 ${full} / ${c.teams.length}팀</p><button class="textbtn" data-go="professor">팀별 현황 보기 ${ico("arrow")}</button></div><span class="badge ${mid.status === "open" ? "orange" : "gray"}" style="margin-left:auto">중간</span></div>${next ? `<div class="notification">${ico("clock")}<div><h3>다음 평가 · ${next.label}</h3><p>${wk(next.from, next.to)} · ${next.dates} · ${next.type === "quick" ? "가볍게 체크" : next.key === "최종" ? "끝나면 최종 리포트가 열려요" : "함께 돌아보기"}</p><button class="textbtn" data-go="coursesettings">일정 확인 ${ico("arrow")}</button></div><span class="badge gray" style="margin-left:auto">예정</span></div>` : ""}<div class="notification">${ico("chart")}<div><h3>최종 리포트</h3><p>${finalDone(c) ? "최종 동료평가가 끝나 팀원별 결과를 볼 수 있어요." : "최종 동료평가가 끝나면 팀원별 평가 결과와 신뢰성 정보가 열려요."}</p><button class="textbtn" data-go="report">리포트 보기 ${ico("arrow")}</button></div></div></section>`
    );
  }
  const myTeam = "p1",
    nmsg = state.ui.nudgeMsg?.[myTeam],
    sc = studentCourse(),
    studentTop =
      (nmsg ? `<section class="card notice-prof"><div class="notification">${ico("users")}<div><h3>교수님이 우리 팀에 팀 안내를 보냈어요</h3><p class="profmsg">“${esc(nmsg)}”</p><button class="textbtn" data-project="p1">팀 공간 열기 ${ico("arrow")}</button></div><span class="badge green" style="margin-left:auto">교수님</span></div></section>` : "") +
      (state.ui.schedNotice ? `<section class="card notice-prof"><div class="notification">${ico("clock")}<div><h3>동료평가 일정이 바뀌었어요</h3><p>${esc(sc.name)} · 조별과제 ${wk(sc.start, sc.end)}</p><ul class="schedlist">${evalRounds(sc).map((r) => `<li><span class="tabtag ${r.type}">${r.type === "deep" ? "함께 돌아보기" : "가볍게 체크"}</span>${r.label} · ${wk(r.from, r.to)} (${r.dates})</li>`).join("")}</ul><div class="flex wrap">${btn("확인했어요", 'data-action="sched-ok"', "small")}<button class="textbtn" data-go="evaluation">동료평가 보기 ${ico("arrow")}</button></div></div><span class="badge orange" style="margin-left:auto">일정 변경</span></div></section>` : "");
  const er = evalRounds(studentCourse()).find((r) => r.status === "open" && !floProfile().evaluation[r.key]) || evalRounds(studentCourse()).find((r) => r.status === "before" && !floProfile().evaluation[r.key]);
  return (
    head("알림", "마감과 요청을 놓치지 않도록, 다음 행동을 안내해요.") +
    studentTop +
    notifSet +
    floCards +
    `<section class="card" style="margin-top:${prof ? 0 : 22}px"><div class="notification">${ico("users")}<div><h3>${er ? `${er.label}${er.status === "open" ? "가 열렸어요" : " 예정이에요"}` : "참여할 동료평가를 모두 마쳤어요"}</h3><p>${er ? `${+mdot(er.due).slice(0, 2)}월 ${+mdot(er.due).slice(3)}일까지 · ${er.type === "quick" ? "1분이면 끝나는 가벼운 체크예요." : "팀원의 기여를 돌아봐 주세요."}` : "다음 평가가 열리면 알려드릴게요."}</p>${er ? `<button class="textbtn" data-evalround="${er.key}">동료평가 작성 ${ico("arrow")}</button>` : ""}</div><span class="badge green" style="margin-left:auto">평가</span></div><div class="notification">${ico("check")}<div><h3>팀원이 작업 확인을 기다려요</h3><p>박세린님의 교수 인터뷰 질문 검토가 완료되었어요.</p><button class="textbtn" data-task="t2">작업 확인하기 ${ico("arrow")}</button></div><span class="badge orange" style="margin-left:auto">확인 대기</span></div><div class="notification">${ico("bell")}<div><h3>멘션에 응답이 필요해요</h3><p>벤치마킹 비교표의 요청이 48시간 동안 응답되지 않았어요. 해당 학생에게 먼저 안내되는 알림의 예시입니다.</p><button class="textbtn" data-task="t3">작업 논의 확인 ${ico("arrow")}</button></div><span class="badge orange" style="margin-left:auto">미응답</span></div></section>`
  );
}
function render() {
  FlowMotion.prepare();
  ensureUI();
  growthEnsure();

  const route = location.hash.slice(1) || "landing";
  document.body.classList.toggle("sidemini", state.ui.side === "mini");
  if (state.ui.side !== "mini" && state.ui.sideWidth) document.documentElement.style.setProperty("--side-width", state.ui.sideWidth + "px");
  else document.documentElement.style.removeProperty("--side-width");
  const pages = {
    landing,
    login,
    dashboard,
    calendarlink: calendarLinkPage,
    projects: projectsPage,
    project: projectPage,
    task: taskPage,
    evaluation,
    summary,
    professor: withCourseSwitch(() => professor()),
    report: withCourseSwitch(() => report()),
    myclass,
    coursesettings: withCourseSwitch(() => coursesettings()),
    term: termPage,
    notifications,
    activity,
    students: () => (typeof rosterPage === "function" ? rosterPage() : myclass()),
    messages: () => (typeof messagesPage === "function" ? messagesPage() : state.role === "professor" ? myclass() : dashboard()),
  };
  const solo = ["landing", "login", "term"].includes(route),
    profOnly = ["professor", "report", "myclass", "coursesettings", "students"];
  if (!solo && state.role === "student" && profOnly.includes(route)) return void (location.hash = "dashboard");
  if (!solo && state.role === "professor" && !profOnly.includes(route) && route !== "notifications" && route !== "calendarlink" && route !== "messages") return void (location.hash = "myclass");
  $("#app").innerHTML = solo ? pages[route]() : shell((pages[route] || dashboard)(), route);
  document.title = `${routeNames[route] || "함께한 과정, 작업과 기여"} · Team Flow`;
  document.querySelector(".flonudge")?.remove();
  if (route === "landing") startLanding();
  else landingTimers.forEach(clearTimeout);
  if (route !== lastRoute) pageEnter();
  lastRoute = route;
  if (!solo) {
    if (state.role === "student" && !floProfile().named && !$("#overlay .modal")) {
      if (floProfile().floSeen == null) floProfile().floSeen = floLevel();
      hatchModal(false);
    } else {
      checkLevel();
      if (route === "dashboard") floNudge();
    }
  }
  updateBadge();
  renderPresentation();
  TextSettings.mount();
  FlowMotion.after();
}
function modal(title, body) {
  $("#overlay").innerHTML =
    `<div class="modalback"><section class="modal" role="dialog" aria-modal="true" aria-label="${title}"><div class="modalhead"><h2>${title}</h2><button class="close" data-action="close" aria-label="닫기">×</button></div>${body}</section></div>`;
  FlowMotion.dialog();
  setTimeout(() => $("#overlay input, #overlay textarea, #overlay .close")?.focus(), 0);
}
function close() {
  if (dialog === "hatch" && !floProfile().named) {
    floProfile().named = true;
    save();
  }
  const wasReading = dialog === 'reading';
  FlowMotion.dismiss();
  dialog = null;
  if (wasReading) TextSettings.restoreFocus();
}
function taskForm(edit = false) {
  dialog = edit ? "edit-task" : "create-task";
  const t = edit ? state.tasks.find((t) => t.id === taskId) : {};
  modal(
    edit ? "작업 정보 수정" : "새로운 할 일",
    `<form id="task-form" class="formgrid"><div class="field"><label for="task-title">할 일</label><input id="task-title" name="title" required maxlength="80" value="${esc(t.title || "")}" placeholder="예: 학생 인터뷰 결과 정리"></div><div class="field"><label for="task-owner">담당자</label><select id="task-owner" name="owner">${[...new Set([...members, state.name])].map((n) => `<option ${t.owner === n ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></div><div class="field"><label for="task-due">마감일</label><input id="task-due" name="due" type="date" value="${t.due || "2026-10-16"}" required></div><div class="field"><label for="depends-on">먼저 끝나야 하는 작업 (선택)</label><select id="depends-on" name="dependsOn">${dependencyOptions(project().id,t.id,t.dependsOn)}</select></div><div class="field"><label for="task-desc">작업 설명</label><textarea id="task-desc" name="desc" required maxlength="1000" placeholder="완료 기준과 결과물을 구체적으로 남겨 주세요.">${esc(t.desc || "")}</textarea></div><div class="formactions">${btn("취소", 'data-action="close"', "secondary")}<button class="btn">${edit ? "변경 저장" : "할 일 등록"}</button></div></form>`,
  );
}
function invite(isClass = false) {
  modal(
    isClass ? "수업 초대 링크" : "팀원 초대",
    `<p class="small muted" style="margin-bottom:20px">${isClass ? "수업 링크로 입장한 학생이 팀을 만들거나 참여합니다." : "초대 코드를 받은 팀원은 수업 내 팀 공간에 참여할 수 있습니다."}</p><div class="callout"><strong>시연용 초대 코드</strong><div style="font-size:1.75rem;font-weight:700;letter-spacing:5px;margin:12px 0">${isClass ? "CLASS26" : "FLOW26"}</div><p>실제 외부 초대는 발송되지 않습니다.</p></div><div class="formactions">${btn("코드 복사", 'data-action="copy-invite"', "secondary")}${btn("참여 화면 체험", 'data-action="join-team"')}</div>`,
  );
}
function modalAction(action) {
  if (action === "coaching") {
    modal(
      "AI 개인 코칭",
      `<div class="callout"><strong>${ico("spark")} 지금 필요한 다음 행동</strong>받은 멘션에 진행 상황을 공유하고, 마감이 어려우면 팀원과 일정을 다시 합의해 보세요.</div><div class="journey"><div class="current">01<strong>멘션 확인</strong></div><div>02<strong>진행 상황 공유</strong></div><div>03<strong>마감 재합의</strong></div></div><p class="small muted">AI는 작업 기록을 보고 본인에게만 다음 행동을 안내해요. 점수를 매기거나 교수님께 따로 알리지 않아요.</p><div class="formactions">${btn("진행 상황을 공유할게요", 'data-action="accept-coaching"')}</div>`,
    );
    return true;
  }
  if (action === "members") {
    modal(
      "1조 · Team Flow 팀원",
      members
        .map(
          (n, i) =>
            `<div class="schedule">${avatar(n)}<div><h3>${n}</h3><p>${i ? "팀원" : "팀장"} · 제품설계및개발</p></div><span class="badge green" style="margin-left:auto">참여 중</span></div>`,
        )
        .join("") + `<div class="formactions">${btn("팀원 초대", 'data-action="invite"')}</div>`,
    );
    return true;
  }
  if (action === "create-team") {
    modal(
      "팀 만들기",
      `<form id="team-form" class="formgrid"><div class="field"><label for="team-name">팀 이름</label><input name="team" id="team-name" placeholder="예: 2조 · 함께" required maxlength="40"></div><div class="field"><label for="project-name">프로젝트 이름</label><input name="name" id="project-name" required placeholder="프로젝트 주제를 입력하세요" maxlength="80"></div><div class="field"><label for="project-due">프로젝트 마감일</label><input name="due" id="project-due" type="date" required value="2026-11-06"></div><div class="formactions"><button class="btn">팀 공간 만들기 ${ico("arrow")}</button></div></form>`,
    );
    return true;
  }
  if (action === "join-team") {
    modal(
      "초대 코드로 팀 참여",
      `<form id="join-form"><div class="field"><label for="invite-code">시연용 초대 코드</label><input id="invite-code" name="code" placeholder="FLOW26" required maxlength="20"></div><p class="small muted" style="margin-top:10px">체험 코드: FLOW26 · 실제 수강 명단 연결 전입니다.</p><div class="formactions"><button class="btn">팀에 참여하기 ${ico("arrow")}</button></div></form>`,
    );
    return true;
  }
  if (action === "appeal") {
    modal(
      "기록 검토 요청",
      `<form id="appeal-form"><div class="field"><label for="appeal-note">빠진 기록 또는 추가 기여</label><textarea id="appeal-note" name="note" required maxlength="1000" placeholder="어떤 작업을 언제 수행했는지, 확인 가능한 근거를 함께 적어 주세요."></textarea></div><div class="formactions"><button class="btn">검토 요청 기록</button></div></form>`,
    );
    return true;
  }
  return false;
}
document.addEventListener("click", (e) => {
  if (!e.target.closest(".termpill")) document.querySelectorAll(".termpill.open").forEach((n) => n.classList.remove("open"));
  const el = e.target.closest("button,[data-go]");
  if (!el) return;
  if (el.dataset.go) {
    go(el.dataset.go);
    return;
  }
  if (el.dataset.task) {
    taskId = el.dataset.task;
    projectId = state.tasks.find((t) => t.id === taskId).project;
    state.growthSelected = projectId; save();
    go("task");
    return;
  }
  if (el.dataset.project) {
    projectId = el.dataset.project;
    filter = "전체";
    go("project");
    return;
  }
  if (el.dataset.course) {
    state.ui.course = el.dataset.course;
    if (reportTeam && !curCourse().teams.some((t) => t.id === reportTeam)) reportTeam = curCourse().teams[0].id;
    save();
    $(".sidebar")?.classList.remove("mobileopen");
    go(el.dataset.to || "professor");
    return;
  }
  if (el.dataset.reportteam) {
    reportTeam = el.dataset.reportteam;
    if (location.hash === "#report") render();
    else go("report");
    return;
  }
  if (el.dataset.termset) {
    state.term = el.dataset.termset;
    state.termChosen = true;
    if (state.role === "professor") {
      const list = termCourses();
      if (list.length && !list.some((c) => c.id === state.ui.course)) state.ui.course = list[0].id;
    }
    save();
    const r = location.hash.slice(1);
    if (state.role === "professor" && r !== "myclass") go("myclass");
    else if (state.role === "student" && !["dashboard", "projects"].includes(r)) go("dashboard");
    else render();
    toast(`${termLabel()}로 바꿨어요.`);
    return;
  }
  if (el.dataset.termpick) {
    termPick = el.dataset.termpick;
    render();
    return;
  }
  if (el.dataset.calendarProject) { projectId = el.dataset.calendarProject; state.growthSelected = projectId; growthEnsure(); }
  if (el.dataset.evalround) {
    captureDraft();
    evalPhase = el.dataset.evalround;
    go("evaluation");
    return;
  }
  if (el.dataset.nudge) {
    const t = curCourse().teams.find((x) => x.id === el.dataset.nudge);
    if (!t) return;
    dialog = "nudge";
    modal(
      `${teamShort(t)}에 독려 메시지 보내기`,
      `<form id="nudge-form"><input type="hidden" name="team" value="${t.id}"><div class="field"><label for="nudge-text">메시지</label><textarea id="nudge-text" name="text" rows="5" maxlength="400" required>${esc(teamShort(t))} 팀은 이번 주 안에 역할 분담과 남은 일정을 점검해 주세요.</textarea></div><div class="formactions">${btn("취소", 'data-action="close"', "secondary")}<button class="btn">보내기 ${ico("arrow")}</button></div></form>`,
    );
    return;
  }
  if (el.dataset.filter) {
    filter = el.dataset.filter;
    render();
    return;
  }
  if (el.dataset.role) {
    loginRole = el.dataset.role;
    render();
    return;
  }
  if (el.dataset.phase) {
    captureDraft();
    evalPhase = el.dataset.phase;
    render();
    return;
  }
  if (el.dataset.evalmember) {
    captureDraft();
    evalMember = el.dataset.evalmember;
    render();
    return;
  }
  if (el.dataset.flopreview !== undefined) {
    floPreview = null;
    toast('다음 모습은 성장 후 만날 수 있어요.');
    return;
  }
  if (el.dataset.reportmember) {
    reportMember = el.dataset.reportmember;
    render();
    return;
  }
  if (el.dataset.fold) {
    state.ui.fold[el.dataset.fold] = !state.ui.fold[el.dataset.fold];
    save();
    render();
    return;
  }
  if (el.dataset.calday !== undefined) {
    calDay = el.dataset.calday && el.dataset.calday !== calDay ? el.dataset.calday : null;
    render();
    return;
  }
  if (el.dataset.check) {
    state.ui.checked[decodeURIComponent(el.dataset.key)] = el.dataset.check;
    save();
    render();
    toast(el.dataset.check === "ok" ? "확인했어요. 고마워요!" : "AI가 다시 살펴보고, 필요하면 팀원에게 확인을 요청할게요.");
    return;
  }
  if (el.dataset.notif) {
    state.ui.notif = el.dataset.notif;
    save();
    render();
    toast({ on: "알림을 켰어요.", important: "중요한 알림만 받아요.", off: "알림을 껐어요. 앱을 열면 플로가 알려 줄게요." }[state.ui.notif]);
    return;
  }
  if (el.dataset.deco) {
    const raw = el.dataset.deco, isOff = raw.startsWith("off:");
    const id = isOff ? raw.slice(4) : raw;
    if (id !== "none" && !decoUnlocked(id)) return;
    if (floLevel() === 1) return toast('부화한 뒤 아이템을 착용할 수 있어요.');
    const rect = el.closest('.growth-reward')?.querySelector('.growth-reward-art')?.getBoundingClientRect();
    let cur = String(floProfile().deco.worn || "").split(",").filter(Boolean);
    if (id === "none") cur = [];
    else if (isOff) cur = cur.filter(x => x !== id);
    else if (!cur.includes(id)) cur.push(id);
    floProfile().deco.worn = cur.join(",");
    save();
    render();
    FlowMotion.equip(id === "none" || isOff ? "none" : id, rect);
    toast(id === 'none' || isOff ? '아이템을 벗었어요.' : FLO_DECOS.find(r => r.id === id).name + ' 착용 완료');
    return;
  }
  const a = el.dataset.action;
  if (!a) return;
  if (a === "term-menu") {
    $(".sidebar")?.classList.remove("mobileopen");
    const pill = $(".termpill");
    if (pill) {
      const open = !pill.classList.contains("open");
      pill.classList.toggle("open", open);
      pill.querySelector(".termbtn").setAttribute("aria-expanded", open);
      if (open) window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return;
  }
  if (a === "term-go") {
    const prof = (state.role || loginRole) === "professor";
    state.term = termPick || state.term || CUR_TERM;
    state.termChosen = true;
    state.termCur = CUR_TERM;
    termPick = null;
    if (prof) {
      const list = termCourses();
      if (list.length && !list.some((c) => c.id === state.ui.course)) state.ui.course = list[0].id;
    }
    save();
    go(prof ? "myclass" : "dashboard");
    return;
  }
  if (a === "sched-ok") {
    state.ui.schedNotice = false;
    save();
    render();
    return;
  }
  if (a === "term-current") {
    state.term = CUR_TERM;
    save();
    go("dashboard");
    return;
  }
  if (a === "term-ended") {
    toast("끝난 학기의 프로젝트예요. 목록만 볼 수 있어요.");
    return;
  }
  if (a === "final-open" || a === "final-close") {
    state.ui.finalOpen = a === "final-open";
    save();
    render();
    toast(state.ui.finalOpen ? "시연: 최종 동료평가가 끝난 상태로 바꿨어요." : "시연: 최종 평가 전 상태로 돌아왔어요.");
    return;
  }
  if (a === "view-simple" || a === "view-full") {
    state.ui.view = a === "view-simple" ? "simple" : "full";
    save();
    render();
    return;
  }
  if (a === "cal-prev" || a === "cal-next") {
    calMonth = Math.min(11, Math.max(8, calMonth + (a === "cal-next" ? 1 : -1)));
    calDay = null;
    render();
    return;
  }
  if (a === "side-toggle") {
    state.ui.side = state.ui.side === "mini" ? "full" : "mini";
    save();
    render();
    return;
  }
  if (a === "guide-done") {
    state.ui.guideDone = true;
    save();
    render();
    return;
  }
  if (a === "rename") {
    hatchModal(true);
    return;
  }
  if (a === "name-later") {
    floProfile().named = true;
    save();
    close();
    toast(`일단 ‘플로’라고 부를게요. 나의 플로에서 언제든 바꿀 수 있어요.`);
    render();
    return;
  }
  if (a === "deco-toggle") {
    floProfile().deco.on = !floProfile().deco.on;
    save();
    render();
    return;
  }
  if (a === "hungry-demo") {
    floProfile().hungry = !floProfile().hungry;
    save();
    render();
    return;
  }
  if (a === "offline") {
    dialog = "offline";
    modal(
      "오프라인에서 했어요",
      `<form id="offline-form"><div class="field"><label for="offtext">무엇을 했나요?</label><textarea id="offtext" name="text" rows="3" maxlength="120" placeholder="예: 도서관에서 교수 인터뷰 질문 3개 정리" required></textarea></div><div class="formactions">${btn("취소", 'data-action="close"', "secondary")}<button type="submit" class="btn">남기기</button></div></form>`,
    );
    return;
  }
  if (modalAction(a)) return;
  if (a === "install") {
    installApp();
    return;
  }
  if (a === "push-test") {
    pushTest();
    return;
  }
  if (a === "nudge-close") {
    el.closest(".flonudge")?.remove();
    return;
  }
  if (a === "levelup-go") {
    close();
    floPreview = null;
    go("summary");
    return;
  }
  if (a === "levelup-demo") {
    const lv = floPreview || floLevel();
    celebrate(Math.max(1, lv - 1), Math.max(2, lv));
    return;
  }
  if (a === "help-yes") {
    const h = helpTask();
    if (!h) return;
    floProfile().helps = (floProfile().helps || 0) + 1;
    floProfile().helpedTasks = [...(floProfile().helpedTasks || []), h.id];
    event(`${h.title} · 도움 제안에 함께하기로 했어요`);
    render();
    toast("고마워요! 선의는 돌고 돌아 다시 돌아와요.");
    return;
  }
  if (a === "help-no") {
    state.helpDeclined = true;
    save();
    render();
    toast("괜찮아요! 오늘은 쉬어가요.");
    return;
  }
  if (a === "about") {
    $("#about").scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (a === "close") {
    close();
    return;
  }
  if (a === "moment-close") {
    el.closest(".mmcard")?.remove();
    return;
  }
  if (a === "student-entry" || a === "professor-entry") {
    loginRole = a === "student-entry" ? "student" : "professor";
    go("login");
    return;
  }
  if (a === "switch-role") {
    state.role = state.role === "student" ? "professor" : "student";
    save();
    go(state.role === "student" ? "dashboard" : "myclass");
    return;
  }
  if (a === "menu") {
    $(".sidebar").classList.toggle("mobileopen");
    return;
  }
  if (a === "create-task" || a === "edit-task") {
    if (a === "edit-task" && state.tasks.find(t => t.id === taskId)?.growthMission) { toast("합의한 성장 미션은 담당자와 기한을 유지해요. 변경 사항은 작업 코멘트로 기록해 주세요."); return; }
    taskForm(a === "edit-task");
    return;
  }
  if (a === "invite" || a === "class-invite") {
    invite(a === "class-invite");
    return;
  }
  if (a === "copy-invite") {
    const code = $("#overlay .callout div").textContent.trim();
    navigator.clipboard
      ?.writeText(code)
      .then(() => toast("초대 코드가 복사됐어요."))
      .catch(() => toast("초대 코드를 직접 선택해서 복사해 주세요."));
    return;
  }
  if (a === "complete") {
    if (el.dataset.busy) return;
    el.dataset.busy = "1";
    el.classList.add("sentbtn");
    el.innerHTML = "✓ 확인 요청을 보냈어요";
    const t = state.tasks.find((t) => t.id === taskId),
      others = members.filter((n) => n !== t.owner);
    setTimeout(() => {
      t.status = "확인 대기";
      t.completedAt = new Date().toISOString();
      event(`${t.title} 완료 · 상호 확인 요청`);
      render();
      $(".formactions .badge")?.classList.add("mmflash");
      momentCard(
        `<strong>완료 기록을 남겼어요!</strong><p>‘${esc(t.title)}’<br>팀원이 확인하면 ${jo(floProfile().floName, "이", "가")} 쑥 자라요.</p><span class="who">${others.map(avatar).join("")} ${others.map((n) => esc(n.slice(-2))).join("·")}님께 확인 요청</span>`,
        { anim: "nod", where: "bottom", ms: 7000 },
      );
    }, reduceMotion() ? 0 : 650);
    return;
  }
  if (a === "demo-confirm") {
    const t = state.tasks.find((t) => t.id === taskId);
    if (!t) return;
    const by = members.find((n) => n !== t.owner && n !== state.name) || members[1];
    t.status = "확인 완료";
    state.comments[t.id] ??= [];
    state.comments[t.id].push({ name: by, text: "[상호 확인] 구성이 깔끔해요!", time: "방금" });
    event(`${t.title} · ${by}의 상호 확인 완료`, by);
    $(".mmcard")?.remove();
    render();
    confetti();
    momentCard(`<strong>${esc(by)}님이 확인했어요!</strong><p>‘${esc(t.title)}’가<br>팀 기록으로 남았어요.</p><span class="who">${avatar(by)} “구성이 깔끔해요!”</span>`, { anim: "jump", where: "top", ms: 5000, level: Math.max(3, floLevel()) });
    return;
  }
  if (a === "confirm-task") {
    modal(
      "작업 결과 상호 확인",
      `<form id="confirm-form"><div class="callout"><strong>${esc(state.tasks.find((t) => t.id === taskId).title)}</strong>담당자가 공유한 작업이 완료 기준을 충족했는지 확인해 주세요.</div><label class="flex small" style="margin-top:20px"><input type="checkbox" required> 결과물과 작업 내용을 확인했습니다.</label><div class="field" style="margin-top:18px"><label for="confirm-note">확인 의견</label><textarea id="confirm-note" name="note" required placeholder="확인한 내용을 적어 주세요."></textarea></div><div class="formactions"><button class="btn">상호 확인 완료</button></div></form>`,
    );
    return;
  }
  if (a === "remind") {
    state.reminded = true;
    event("멘션 미응답에 대한 리마인드 시연 기록");
    render();
    toast("시연용 리마인드를 기록했어요. 외부 알림은 발송되지 않습니다.");
    return;
  }
  if (a === "accept-coaching") {
    floProfile().coaching = true;
    event("AI 코칭을 확인하고 진행 상황 공유 계획을 기록했습니다.");
    close();
    taskId = "t1";
    go("task");
    toast("개선 계획을 기록했어요. 작업에 진행 상황을 남겨 주세요.");
    return;
  }
  if (a === "reopen-eval") {
    if (floTeam().closedAt && evalPhase === "최종") return toast("마감된 최종 평가는 수정할 수 없어요.");
    delete floProfile().evaluation[evalPhase];
    save();
    render();
    return;
  }
  if (a === "print") {
    window.print();
    return;
  }
  if (a === "embed") {
    window.open(`${location.pathname}?embed=1#dashboard`, "_blank", "noopener");
    return;
  }
  if (a === "export") {
    const lines = [
        "Team Flow · 내 활동 기록",
        `이름: ${state.name}`,
        `프로젝트: ${project().name} · 역할: ${floProfile().role || "미정"}`,
        ...growthStatus().checks.map(c => `${c.done ? "완료" : "진행 전"} | ${c.label}`),
        `플로 단계: LV.${floLevel()} ${FLO_LEVELS[floLevel() - 1].name} · ${project().team} · 성적이 아닙니다.`,
        ...tasks().filter((t) => t.owner === state.name).map((t) => `${t.title} | ${t.due} | ${t.status}`),
      ],
      url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" })),
      link = document.createElement("a");
    link.href = url;
    link.download = "TeamFlow-내활동기록.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("내 활동 기록을 내려받았어요.");
    return;
  }
  if (a === "reset") {
    modal(
      "체험 데이터 초기화",
      `<div class="formactions">${btn("취소", 'data-action="close"', "secondary")}${btn("초기화하기", 'data-action="reset-confirm"')}</div>`,
    );
    return;
  }
  if (a === "reset-confirm") {
    state = structuredClone(seed);
    floPreview = null;
    termPick = null;
    reportTeam = "p1";
    evalPhase = "중간";
    projectId = "p1";
    taskId = "t1";
    save();
    close();
    go("landing");
    toast("처음 예시 데이터로 돌아왔어요.");
    return;
  }
});
function captureDraft() {
  const form = $("#eval-form");
  if (!form) return;
  const data = Object.fromEntries(new FormData(form));
  floProfile().drafts[evalPhase] ??= {};
  if (data.teamfeel) floProfile().drafts[evalPhase]._team = data.teamfeel;
  delete data.teamfeel;
  if (Object.values(data).some(Boolean)) floProfile().drafts[evalPhase][evalMember] = data;
  save();
}
document.addEventListener("change", (e) => {
  const cf = e.target.closest?.("#course-form");
  if (cf) {
    const s = readCourseForm(cf),
      count = Number(cf.extraCount?.value || 1);
    cf.querySelector(".extrarow").hidden = !s.extraOn;
    cf.querySelectorAll(".xw").forEach((n) => (n.hidden = Number(n.dataset.xi) > count));
    if ($("#tlpreview")) $("#tlpreview").innerHTML = coursePreview(s);
    $("#course-error").textContent = validateCourse(s);
    return;
  }
  if (e.target.dataset.check !== undefined) {
    const t = state.tasks.find((t) => t.id === taskId);
    t.checks[Number(e.target.dataset.check)] = e.target.checked;
    save();
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target,
    data = Object.fromEntries(new FormData(form));
  if (form.id === "flo-name-form") {
    const was = floProfile().named;
    floProfile().floName = (data.floname || "").trim().slice(0, 8) || "플로";
    floProfile().named = true;
    save();
    close();
    render();
    toast(was ? `이제 ‘${floProfile().floName}’${batchim(floProfile().floName) ? "이라고" : "라고"} 부를게요.` : `반가워요, ${floProfile().floName}! 함께 자라요.`);
    return;
  }
  if (form.id === "offline-form") {
    const t = (data.text || "").trim();
    if (!t) return;
    event(`[오프라인] ${t}`);
    close();
    render();
    toast("남겼어요. 팀원에게 확인을 요청했어요.");
    return;
  }
  if (form.id === "task-form") {
    const edit = dialog === "edit-task";
    if (edit) {
      Object.assign(
        state.tasks.find((t) => t.id === taskId),
        data,
        
      );
    } else {
      state.tasks.push({
        ...data,
        difficulty: 2,
        id: "t" + Date.now(),
        project: project().id,
        status: "예정",
        checks: [false, false, false],
      });
    }
    event(`${data.title} · ${edit ? "작업 정보 수정" : "담당자와 마감 등록"}`);
    close();
    render();
    toast(edit ? "작업 정보를 저장했어요." : "새 할 일을 등록했어요.");
    return;
  }
  if (form.id === "team-form") {
    projectId = "p" + Date.now();
    state.projects.push({ ...data, id: projectId, course: "제품설계및개발" });
    event(`${data.team} · 팀 프로젝트 생성`);
    close();
    filter = "전체";
    go("project");
    toast("팀 공간을 만들었어요. 팀원을 초대해 보세요.");
    return;
  }
  if (form.id === "join-form") {
    if (!["FLOW26", "CLASS26"].includes(data.code.trim().toUpperCase())) {
      toast("시연용 코드 FLOW26을 입력해 주세요.");
      return;
    }
    projectId = "p1";
    close();
    go("project");
    toast("1조 팀 공간에 참여했어요.");
    return;
  }
  if (form.id === "comment-form") {
    const t = state.tasks.find((t) => t.id === taskId);
    state.comments[t.id] ??= [];
    state.comments[t.id].forEach((c) => (c.pending = false));
    state.comments[t.id].push({ name: state.name, text: data.text.trim(), time: "방금" });
    event(`${t.title} · 작업 코멘트와 응답 기록`);
    render();
    toast("작업에 코멘트를 남겼어요.");
    return;
  }
  if (form.id === "confirm-form") {
    const t = state.tasks.find((t) => t.id === taskId);
    t.status = "확인 완료";
    state.comments[t.id] ??= [];
    state.comments[t.id].push({ name: state.name, text: "[상호 확인] " + data.note, time: "방금" });
    event(`${t.title} · ${state.name}의 상호 확인 완료`);
    close();
    render();
    momentCard(`<strong>${esc(t.owner)}님의 작업을 확인했어요</strong><p>‘${esc(t.title)}’가 팀 기록으로 남았어요.<br>고마움이 ${esc(t.owner)}님께 전달돼요.</p>`, { anim: "nod", where: "bottom", ms: 4500 });
    return;
  }
  if (form.id === "eval-form") {
    if (floTeam().closedAt && evalPhase === "최종") return toast("마감된 최종 평가는 수정할 수 없어요.");
    captureDraft();
    const draft = floProfile().drafts[evalPhase],
      others = members.filter((n) => n !== state.name),
      R = evalRounds(studentCourse()).find((r) => r.key === evalPhase);
    if (e.submitter?.name === "save-member") {
      const next = others.find((n) => !draft[n]?.d1);
      if (next) evalMember = next;
      render();
      toast("이 팀원의 평가를 저장했어요.");
      return;
    }
    const missing = others.find((n) => !draft[n] || [...DIMS.map((d) => d[0]), "feedback"].some((k) => !draft[n][k]));
    if (missing) {
      evalMember = missing;
      render();
      toast(`${missing}님의 평가를 모두 작성해 주세요.`);
      return;
    }
    if (!draft._team) {
      toast("마지막으로 '우리 팀 협업' 질문에 답해 주세요.");
      $(".teamq")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    floProfile().evaluation[evalPhase] = { time: TODAY.replace(/-/g, ".") + " 제출", count: others.length, responses: structuredClone(draft), team: draft._team, secs: Math.round((Date.now() - (evalStartAt[evalPhase] || Date.now())) / 1000) };
    event(`${R ? R.label : evalPhase} 제출`);
    render();
    $(".mmthanks")?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
    return;
  }
  if (form.id === "quick-form") {
    const others = members.filter((n) => n !== state.name),
      resp = {},
      R = evalRounds(studentCourse()).find((r) => r.key === evalPhase);
    others.forEach((n) => (resp[n] = data["q_" + n]));
    if (others.some((n) => !resp[n]) || !data.teamfeel) {
      toast("모든 팀원과 팀 질문에 하나씩 골라 주세요.");
      return;
    }
    floProfile().evaluation[evalPhase] = { time: TODAY.replace(/-/g, ".") + " 제출", count: others.length, responses: resp, team: data.teamfeel, note: (data.note || "").trim(), quick: true, secs: Math.round((Date.now() - (evalStartAt[evalPhase] || Date.now())) / 1000) };
    event(`${R ? R.label : "추가 동료평가"} 제출 (가볍게 체크)`);
    render();
    $(".mmthanks")?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
    return;
  }
  if (form.id === "course-form") {
    const c = curCourse(),
      s = readCourseForm(form),
      err = validateCourse(s);
    if (err) {
      $("#course-error").textContent = err;
      toast(err);
      return;
    }
    state.courses[c.id] = s;
    if (c.id === "c1") state.ui.schedNotice = true;
    save();
    render();
    toast(`${c.name} 일정을 저장했어요. 학생 달력과 동료평가 화면에 바로 반영돼요.`);
    return;
  }
  if (form.id === "nudge-form") {
    const t = curCourse().teams.find((x) => x.id === data.team);
    state.ui.nudged[data.team] = true;
    state.ui.nudgeMsg = { ...(state.ui.nudgeMsg || {}), [data.team]: (data.text || "").trim() };
    save();
    close();
    render();
    toast(`${t ? teamShort(t) : "팀"} 전체에 독려 메시지를 보냈어요.`);
    return;
  }
  if (form.id === "human-form") {
    state.human[reportMember] = data;
    event(`${reportMember} · 교수 검토 의견 기록`, "이교수");
    render();
    toast("교수의 검토 의견을 저장했어요.");
    return;
  }
  if (form.id === "appeal-form") {
    state.appeals ??= [];
    state.appeals.push({ name: state.name, note: data.note });
    event("추가 기여에 대한 기록 검토 요청");
    close();
    toast("검토 요청을 기록했어요.");
    return;
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") close();
  if (e.key === "Tab" && $("#overlay .modal")) {
    const focusable = [...$("#overlay").querySelectorAll("button,input,select,textarea,a")].filter((n) => !n.disabled),
      first = focusable[0],
      last = focusable.at(-1);
    if (e.shiftKey && document.activeElement === first) {
      last.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === last) {
      first.focus();
      e.preventDefault();
    }
  }
});
window.addEventListener("hashchange", render);
render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
