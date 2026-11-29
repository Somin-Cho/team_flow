/* Team Flow · 쪽지 (2026-11-24)
   - 학생 ↔ 교수가 주고받는 1:1 쪽지. 학생은 과목마다 담당 교수님과 대화방이 하나씩 있어요.
   - 교수는 학생 한 명, 여러 명, 팀 전체, 수업 전체에게 보낼 수 있고, 답장은 학생마다 따로 와요.
   - 팀 채팅(학생끼리)과는 별개예요. 쪽지는 보낸 사람과 받는 사람만 보고, 기여 리포트·동료평가에 쓰이지 않아요.
   - 시연 데이터는 이 브라우저(state.notes)에만 저장돼요. '학생 화면으로 전환'으로 양쪽을 확인할 수 있어요. */

icons.mail = '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>';
icons.search = '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>';
icons.send = '<path d="M21 3 10 14"/><path d="M21 3 14.5 21l-4.5-7-7-4.5z"/>';

const NOTE_PROF = "이교수";
const NOTE_SEED = [
  ["c1", "김우진", "student", "2026-10-08T10:12", "교수님, 중간 발표 순서를 3조와 바꿀 수 있을까요? 팀원 한 명이 그날 오전에 실습이 있어서요.", true],
  ["c1", "김우진", "prof", "2026-10-08T13:40", "네, 3조와 바꿔 두었어요. 발표 자료는 전날까지 올려 주세요.", true],
  ["c2", "김우진", "prof", "2026-10-09T09:30", "현장 관찰 사진은 파일 대신 링크로 첨부해 주세요. 용량이 커서 열리지 않는 경우가 있었어요.", true],
  ["c1", "이하늘", "prof", "2026-10-10T11:00", "3조 여러분, 이번 주 금요일까지 역할 분담과 남은 일정을 한 번 더 정리해서 작업 보드에 올려 주세요. 어려운 점이 있으면 쪽지로 편하게 알려 주세요.", false, "3조 전체"],
  ["c1", "정민재", "prof", "2026-10-10T11:00", "3조 여러분, 이번 주 금요일까지 역할 분담과 남은 일정을 한 번 더 정리해서 작업 보드에 올려 주세요. 어려운 점이 있으면 쪽지로 편하게 알려 주세요.", false, "3조 전체"],
  ["c1", "한도윤", "prof", "2026-10-10T11:00", "3조 여러분, 이번 주 금요일까지 역할 분담과 남은 일정을 한 번 더 정리해서 작업 보드에 올려 주세요. 어려운 점이 있으면 쪽지로 편하게 알려 주세요.", true, "3조 전체"],
  ["c1", "오서연", "prof", "2026-10-10T11:00", "3조 여러분, 이번 주 금요일까지 역할 분담과 남은 일정을 한 번 더 정리해서 작업 보드에 올려 주세요. 어려운 점이 있으면 쪽지로 편하게 알려 주세요.", false, "3조 전체"],
  ["c1", "한도윤", "student", "2026-10-10T19:25", "교수님, 제가 맡은 데이터 정리가 늦어지고 있어서 팀원들과 다시 나누기로 했습니다.", true],
  ["c1", "한도윤", "prof", "2026-10-10T20:02", "알려 줘서 고마워요. 나눈 결과를 작업 보드에 남겨 두면 나중에 기여 리포트에도 정확히 반영돼요.", false],
  ["c1", "김우진", "prof", "2026-10-11T16:05", "중간 발표 자료 잘 봤어요. 설문 결과를 근거로 든 부분이 좋았습니다. 다음 주에는 사용자 인터뷰 계획도 공유해 주세요.", false],
  ["c1", "조소민", "student", "2026-10-11T21:40", "교수님, 비교표 작업이 늦어져서 팀원들과 일정을 다시 맞췄습니다. 수정한 계획을 작업 보드에 올려 두었어요.", false],
  ["c1", "박세린", "student", "2026-10-12T09:12", "인터뷰 대상자 모집 공지를 수업 게시판에 올려도 될까요?", false],
];

let noteCur = null, // { course, student }
  noteFilter = "all",
  noteMobileThread = false,
  noteDraft = {};

function notesEnsure() {
  if (Array.isArray(state.notes)) return state.notes;
  state.notes = NOTE_SEED.map(([course, student, from, at, text, read, group], i) => ({ id: "seed" + i, course, student, from, at, text, read, group: group || "" }));
  return state.notes;
}
const noteMe = () => (state.role === "professor" ? "prof" : "student");
const noteTermIds = () => termCourses().map((c) => c.id);
function noteStudentCourses() {
  return termCourses().filter((c) => c.teams.some((t) => t.members.includes(state.name)));
}
function noteVisible() {
  const ids = noteTermIds();
  return notesEnsure().filter((n) => ids.includes(n.course) && (state.role === "professor" || n.student === state.name));
}
function noteUnread() {
  const me = noteMe();
  return noteVisible().filter((n) => n.from !== me && !n.read).length;
}
const noteTeamOf = (courseId, name) => courseById(courseId).teams.find((t) => t.members.includes(name));
function noteTime(at) {
  const [d, t] = at.split("T");
  return `${d === TODAY ? "오늘" : `${Number(d.slice(5, 7))}.${Number(d.slice(8, 10))}`} ${t.slice(0, 5)}`;
}
function noteNow() {
  const n = new Date();
  return `${TODAY}T${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}:${String(n.getSeconds()).padStart(2, "0")}`;
}

/* 대화방 목록: 교수 = (과목, 학생)마다, 학생 = 내 과목마다 */
function noteThreads() {
  const all = noteVisible();
  let list;
  if (state.role === "professor") {
    const map = new Map();
    all.forEach((n) => {
      const k = n.course + "|" + n.student;
      if (!map.has(k)) map.set(k, { course: n.course, student: n.student, notes: [] });
      map.get(k).notes.push(n);
    });
    if (noteCur && !map.has(noteCur.course + "|" + noteCur.student)) map.set(noteCur.course + "|" + noteCur.student, { course: noteCur.course, student: noteCur.student, notes: [] });
    list = [...map.values()];
  } else list = noteStudentCourses().map((c) => ({ course: c.id, student: state.name, notes: all.filter((n) => n.course === c.id) }));
  list.forEach((t) => {
    t.notes.sort((a, b) => a.at.localeCompare(b.at));
    t.last = t.notes.at(-1);
    t.unread = t.notes.filter((n) => n.from !== noteMe() && !n.read).length;
  });
  return list.sort((a, b) => (b.last?.at || "").localeCompare(a.last?.at || "") || a.student.localeCompare(b.student, "ko"));
}

/* ---------- 화면 ---------- */
function noteThreadItem(t) {
  const prof = state.role === "professor",
    c = courseById(t.course),
    team = noteTeamOf(t.course, t.student),
    on = noteCur && noteCur.course === t.course && noteCur.student === t.student;
  const title = prof ? t.student : NOTE_PROF + "님",
    sub = prof ? `${team ? teamShort(team) : ""} · ${c.name}` : c.name,
    preview = t.last ? `${t.last.from === noteMe() ? "나: " : ""}${t.last.text}` : "아직 주고받은 쪽지가 없어요.";
  return `<button type="button" class="nt-item ${on ? "on" : ""} ${t.unread ? "unread" : ""}" data-note-thread="${t.course}|${esc(t.student)}" aria-current="${on}">
    <span class="nt-ava" aria-hidden="true">${esc((prof ? t.student : NOTE_PROF).slice(-2))}</span>
    <span class="nt-itemtext"><span class="nt-itemtop"><strong>${esc(title)}</strong>${t.last ? `<time>${noteTime(t.last.at)}</time>` : ""}</span><small>${esc(sub)}</small><span class="nt-preview">${esc(preview)}</span></span>
    ${t.unread ? `<span class="nt-dot" aria-label="안 읽은 쪽지 ${t.unread}개">${t.unread}</span>` : ""}
  </button>`;
}

function noteThreadView(t) {
  if (!t)
    return `<div class="nt-blank">${ico("mail")}<p>${state.role === "professor" ? "왼쪽에서 대화를 고르거나 <b>새 쪽지</b>를 보내 보세요." : "이번 학기 수업이 없어요."}</p></div>`;
  const prof = state.role === "professor",
    c = courseById(t.course),
    team = noteTeamOf(t.course, t.student),
    me = noteMe();
  const headHtml = prof
    ? `<div><h2>${esc(t.student)}</h2><p class="small muted">${typeof studentNo === "function" ? studentNo(t.student) + " · " : ""}${team ? esc(team.name) : ""} · ${esc(c.name)}</p></div><button type="button" class="textbtn" data-note-roster="${t.course}">${ico("users")} 학생 전체에서 보기</button>`
    : `<div><h2>${NOTE_PROF}님</h2><p class="small muted">${esc(c.name)} 담당</p></div>`;
  let lastDay = "";
  const msgs = t.notes
    .map((n) => {
      const day = n.at.slice(0, 10),
        sep = day !== lastDay ? `<div class="nt-day"><span>${day === TODAY ? "오늘" : `${Number(day.slice(5, 7))}월 ${Number(day.slice(8, 10))}일`}</span></div>` : "";
      lastDay = day;
      const mine = n.from === me,
        who = n.from === "prof" ? NOTE_PROF + "님" : n.student;
      return `${sep}<article class="nt-msg ${mine ? "mine" : ""}"><header><strong>${esc(mine ? "나" : who)}</strong>${n.group ? `<span class="nt-group">${esc(n.group)}에게 보낸 쪽지</span>` : ""}<time>${noteTime(n.at)}</time></header><p>${esc(n.text)}</p></article>`;
    })
    .join("");
  const key = t.course + "|" + t.student;
  return `<div class="nt-threadhead"><button type="button" class="nt-back textbtn" data-note-back>← 목록</button>${headHtml}</div>
    <div class="nt-msgs" role="log" aria-label="주고받은 쪽지">${msgs || `<p class="nt-empty">${prof ? `${esc(t.student)} 학생에게 첫 쪽지를 보내 보세요.` : "궁금한 점이나 알릴 일이 있으면 교수님께 쪽지를 보내 보세요."}</p>`}</div>
    <form class="nt-form" id="note-reply" data-key="${esc(key)}"><label for="note-reply-text" class="sr-only">쪽지 내용</label><textarea id="note-reply-text" name="text" rows="3" maxlength="1000" required placeholder="${prof ? `${esc(t.student)} 학생에게 쪽지 쓰기` : "교수님께 쪽지 쓰기"} (Ctrl+Enter로 보내기)">${esc(noteDraft[key] || "")}</textarea><button class="btn">${ico("send")} 보내기</button></form>`;
}

function messagesPage() {
  const prof = state.role === "professor";
  let threads = noteThreads();
  if (noteCur && !threads.some((t) => t.course === noteCur.course && t.student === noteCur.student)) noteCur = null;
  if (!noteCur && threads[0]) noteCur = { course: threads[0].course, student: threads[0].student };
  const listOnly = !noteMobileThread && matchMedia("(max-width: 760px)").matches; // 휴대폰에서 목록만 보일 때는 읽음 처리하지 않음
  if (noteCur && !listOnly) {
    const me = noteMe();
    let changed = false;
    noteVisible().forEach((n) => {
      if (n.course === noteCur.course && n.student === noteCur.student && n.from !== me && !n.read) (n.read = true), (changed = true);
    });
    if (changed) (save(), (threads = noteThreads()));
  }
  const unread = threads.reduce((s, t) => s + t.unread, 0);
  const shown = noteFilter === "unread" ? threads.filter((t) => t.unread || (noteCur && t.course === noteCur.course && t.student === noteCur.student)) : threads;
  const cur = threads.find((t) => noteCur && t.course === noteCur.course && t.student === noteCur.student);
  const filters = prof
    ? `<div class="nt-filter" role="group" aria-label="목록 보기"><button type="button" data-note-filter="all" aria-pressed="${noteFilter === "all"}">전체</button><button type="button" data-note-filter="unread" aria-pressed="${noteFilter === "unread"}">안 읽음${unread ? ` ${unread}` : ""}</button></div>`
    : "";
  return (
    head(
      "쪽지",
      prof ? `학생과 1:1로 주고받는 쪽지 · 안 읽은 쪽지 ${unread}개` : `교수님과 1:1로 주고받는 쪽지 · 안 읽은 쪽지 ${unread}개`,
      prof ? btn(ico("plus") + " 새 쪽지", "data-note-new") : "",
    ) +
    `<section class="card nt-card ${noteMobileThread ? "show-thread" : ""}"><aside class="nt-list" aria-label="대화 목록">${filters}<div class="nt-items">${shown.map(noteThreadItem).join("") || `<p class="nt-empty">${noteFilter === "unread" ? "안 읽은 쪽지가 없어요." : "아직 주고받은 쪽지가 없어요."}</p>`}</div></aside><div class="nt-thread">${noteThreadView(cur)}</div></section>` +
    `<p class="small muted nt-privacy">${ico("lock")} 쪽지는 보낸 사람과 받는 사람만 볼 수 있어요. ${prof ? "여러 명에게 보내도 답장은 학생마다 따로 와요. " : "팀원들은 내 쪽지를 볼 수 없어요. "}쪽지 내용은 기여 리포트와 동료평가에 쓰이지 않아요.</p>`
  );
}

/* ---------- 새 쪽지 (교수) ---------- */
let noteComposeCourse = "c1",
  noteComposeSel = new Set(),
  noteComposeDone = null;
function noteRecipsHtml() {
  const c = courseById(noteComposeCourse),
    all = c.teams.flatMap((t) => t.members),
    allOn = all.length && all.every((n) => noteComposeSel.has(n));
  return `<label class="nt-all"><input type="checkbox" data-note-pickall ${allOn ? "checked" : ""}> <strong>수업 전체</strong> <span class="muted">${all.length}명</span></label>
    ${c.teams
      .map((t) => {
        const on = t.members.every((n) => noteComposeSel.has(n)),
          some = !on && t.members.some((n) => noteComposeSel.has(n));
        return `<div class="nt-team"><label class="nt-teamhead"><input type="checkbox" data-note-pickteam="${t.id}" ${on ? "checked" : ""} ${some ? 'data-mixed="1"' : ""}> <strong>${esc(t.name)}</strong> <span class="muted">팀 전체</span></label><div class="nt-names">${t.members
          .map((n) => `<label><input type="checkbox" data-note-pick="${esc(n)}" ${noteComposeSel.has(n) ? "checked" : ""}> ${esc(n)}</label>`)
          .join("")}</div></div>`;
      })
      .join("")}`;
}
function noteComposeBody() {
  const courses = termCourses();
  return `<form id="note-compose" class="nt-compose">
    <div class="field"><label for="note-course">과목</label><select id="note-course" data-note-course>${courses.map((c) => `<option value="${c.id}" ${c.id === noteComposeCourse ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
    <fieldset class="nt-recips"><legend>받는 사람 <b data-note-count>${noteComposeSel.size}명</b></legend><div data-note-recips>${noteRecipsHtml()}</div></fieldset>
    <div class="field"><label for="note-text">내용</label><textarea id="note-text" name="text" rows="5" maxlength="1000" required placeholder="예) 이번 주 금요일까지 남은 일정을 작업 보드에 정리해 주세요."></textarea></div>
    <p class="small muted">여러 명에게 보내도 답장은 학생마다 따로 교수님께만 와요. 학생에게는 함께 받은 사람의 이름이 보이지 않아요 (팀·수업 전체로 보낸 경우에는 그렇게 표시돼요).</p>
    <p class="nt-err small" role="alert"></p>
    <div class="flex between"><button type="button" class="btn secondary" data-action="close">취소</button><button class="btn">${ico("send")} 보내기</button></div>
  </form>`;
}
function noteCompose(courseId, names = [], onDone = null) {
  noteComposeCourse = courseId || curCourse().id;
  noteComposeSel = new Set(names);
  noteComposeDone = onDone;
  modal("새 쪽지", noteComposeBody());
  setTimeout(() => document.querySelector(names.length ? "#note-text" : "#note-course")?.focus(), 30);
  noteSyncMixed();
}
function noteSyncMixed() {
  document.querySelectorAll("[data-note-pickteam]").forEach((x) => (x.indeterminate = x.dataset.mixed === "1"));
  const cnt = document.querySelector("[data-note-count]");
  if (cnt) cnt.textContent = noteComposeSel.size + "명";
}
function noteRefreshRecips() {
  const box = document.querySelector("[data-note-recips]");
  if (box) box.innerHTML = noteRecipsHtml();
  noteSyncMixed();
}
function noteGroupLabel(courseId, names) {
  if (names.length < 2) return "";
  const c = courseById(courseId),
    all = c.teams.flatMap((t) => t.members);
  if (all.every((n) => names.includes(n))) return "수업 전체";
  const t = c.teams.find((x) => x.members.length === names.length && x.members.every((n) => names.includes(n)));
  return t ? `${teamShort(t)} 전체` : `${names.length}명`;
}
function noteSend(courseId, names, text, from) {
  const at = noteNow(),
    group = from === "prof" ? noteGroupLabel(courseId, names) : "";
  names.forEach((student, i) => notesEnsure().push({ id: `n${Date.now().toString(36)}${i}${Math.random().toString(36).slice(2, 6)}`, course: courseId, student, from, at, text, read: false, group }));
  save();
}
function noteOpenThread(courseId, student) {
  noteCur = { course: courseId, student };
  noteFilter = "all";
  noteMobileThread = true;
  if (location.hash === "#messages") render();
  else go("messages");
}

/* ---------- 이벤트 ---------- */
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-note-thread],[data-note-filter],[data-note-new],[data-note-back],[data-note-roster]");
  if (!t) return;
  if (t.dataset.noteThread) {
    const [course, ...rest] = t.dataset.noteThread.split("|");
    noteCur = { course, student: rest.join("|") };
    noteMobileThread = true;
    render();
    document.querySelector("#note-reply-text")?.focus({ preventScroll: true });
  } else if (t.dataset.noteFilter) {
    noteFilter = t.dataset.noteFilter;
    render();
  } else if (t.hasAttribute("data-note-new")) noteCompose(noteCur?.course || curCourse().id, []);
  else if (t.hasAttribute("data-note-back")) {
    noteMobileThread = false;
    render();
  } else if (t.dataset.noteRoster) {
    state.ui.course = t.dataset.noteRoster;
    save();
    go("students");
  }
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (!t.closest?.("#note-compose")) return;
  if (t.matches("[data-note-course]")) {
    noteComposeCourse = t.value;
    noteComposeSel.clear();
    noteRefreshRecips();
    return;
  }
  const c = courseById(noteComposeCourse);
  if (t.matches("[data-note-pick]")) t.checked ? noteComposeSel.add(t.dataset.notePick) : noteComposeSel.delete(t.dataset.notePick);
  else if (t.matches("[data-note-pickteam]")) c.teams.find((x) => x.id === t.dataset.notePickteam).members.forEach((n) => (t.checked ? noteComposeSel.add(n) : noteComposeSel.delete(n)));
  else if (t.matches("[data-note-pickall]")) c.teams.flatMap((x) => x.members).forEach((n) => (t.checked ? noteComposeSel.add(n) : noteComposeSel.delete(n)));
  else return;
  const focusSel = t.dataset.notePick ? `[data-note-pick="${CSS.escape(t.dataset.notePick)}"]` : t.dataset.notePickteam ? `[data-note-pickteam="${t.dataset.notePickteam}"]` : "[data-note-pickall]";
  noteRefreshRecips();
  document.querySelector(focusSel)?.focus();
});
document.addEventListener("input", (e) => {
  const f = e.target.closest?.("#note-reply");
  if (f) noteDraft[f.dataset.key] = e.target.value;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.isComposing && e.target.closest?.("#note-reply,#note-compose")) {
    e.preventDefault();
    e.target.closest("form").requestSubmit();
  }
});
window.addEventListener(
  "submit",
  (e) => {
    const f = e.target;
    if (f.id !== "note-reply" && f.id !== "note-compose") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const text = (f.elements.text.value || "").trim();
    if (!text) return f.elements.text.focus();
    if (f.id === "note-reply") {
      const [course, ...rest] = f.dataset.key.split("|");
      noteSend(course, [rest.join("|")], text, noteMe());
      delete noteDraft[f.dataset.key];
      render();
      document.querySelector("#note-reply-text")?.focus({ preventScroll: true });
      toast(state.role === "professor" ? "쪽지를 보냈어요." : "교수님께 쪽지를 보냈어요.");
      return;
    }
    const names = [...noteComposeSel];
    if (!names.length) {
      f.querySelector(".nt-err").textContent = "받는 사람을 한 명 이상 골라 주세요.";
      return f.querySelector("[data-note-pickall]")?.focus();
    }
    noteSend(noteComposeCourse, names, text, "prof");
    const done = noteComposeDone;
    noteComposeDone = null;
    close();
    if (names.length === 1 || location.hash === "#messages") {
      noteCur = { course: noteComposeCourse, student: names[0] };
      noteMobileThread = names.length === 1;
    }
    if (done) done();
    else render();
    toast(names.length === 1 ? `${names[0]} 학생에게 쪽지를 보냈어요.` : `${noteGroupLabel(noteComposeCourse, names)}에게 쪽지를 보냈어요. 답장은 학생마다 따로 와요.`);
  },
  true,
);

/* 새 쪽지가 그려지면 맨 아래(최근)로 스크롤 */
new MutationObserver(() => {
  const el = document.querySelector(".nt-msgs:not([data-scrolled])");
  if (el) {
    el.dataset.scrolled = "1";
    el.scrollTop = el.scrollHeight;
  }
}).observe(document.getElementById("app"), { childList: true, subtree: true });

/* ---------- 메뉴 · 상단바 연결 ---------- */
const ntBaseNavEntries = navEntries;
navEntries = function (nav, active, route, prof, profNotif) {
  nav = nav.slice();
  if (prof && !nav.some((x) => x[0] === "students")) {
    const i = nav.findIndex((x) => x[0] === "professor");
    nav.splice(i < 0 ? nav.length : i + 1, 0, ["students", "users", "학생 전체"]);
  }
  if (!nav.some((x) => x[0] === "messages")) {
    const i = nav.findIndex((x) => x[0] === "calendarlink");
    nav.splice(i < 0 ? nav.length : i, 0, ["messages", "mail", "쪽지"]);
  }
  const list = ntBaseNavEntries(nav, active, route, prof, profNotif),
    m = list.find((x) => x.id === "messages"),
    n = noteUnread();
  if (m && n) m.count = n;
  return list;
};
const ntBaseShell = shell;
shell = function (content, route) {
  const n = noteUnread();
  return ntBaseShell(content, route).replace(
    '<button class="bell" data-go="notifications"',
    `<button class="nt-topbtn ${route === "messages" ? "on" : ""}" data-go="messages" aria-label="쪽지${n ? `, 안 읽은 쪽지 ${n}개` : ""}" title="쪽지">${ico("mail")}${n ? `<span class="nt-topcount">${n > 9 ? "9+" : n}</span>` : ""}</button><button class="bell" data-go="notifications"`,
  );
};
