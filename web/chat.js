/* Team Flow 팀 채팅 (학생 전용)
   - 조원끼리 카톡처럼 쓰는 채팅방입니다. 교수 화면에는 메뉴가 없고, 기여 리포트와 AI 분석에도 쓰이지 않습니다.
   - 실시간 모드: 같은 폴더의 chat_server.py(파이썬)를 켜 두면 여러 기기·브라우저가 같은 방에서 대화합니다.
   - 시연 모드: 서버가 없으면 이 브라우저에만 저장되고, 1조 방에서는 팀원 답장이 자동으로 만들어집니다. */
const CHAT_DEFAULT_SERVER = "ws://127.0.0.1:8765";
const chatParams = new URLSearchParams(location.search);
const CHAT_SERVER = chatParams.get("chat") || CHAT_DEFAULT_SERVER;
let chatRoom = null,
  chatSock = null,
  chatSockRoom = null,
  chatLive = false,
  chatTyping = null,
  chatRetry = null;
const chatLiveMsgs = {};

routeNames.chat = "팀 채팅";

const CHAT_SEED = {
  p1: [
    ["박세린", "2026-10-12T21:03", "내일 회의 몇 시가 좋아요?"],
    ["조소민", "2026-10-12T21:05", "저는 4시 이후면 다 돼요!"],
    ["김우진", "2026-10-12T21:06", "4시 반 어때요? 도서관 스터디룸 잡아 볼게요"],
    ["박세린", "2026-10-12T21:06", "좋아요!"],
    ["조소민", "2026-10-12T21:10", "아 그리고 비교표 조금 늦어질 것 같아요 ㅠ\n내일까지 꼭 올릴게요"],
    ["박세린", "2026-10-12T21:11", "넵 괜찮아요 화이팅"],
  ],
};
const CHAT_MEMBERS = { p1: members };

function chatRooms() {
  return termProjects().filter((p) => !p.ended);
}
function chatStore() {
  state.chat ??= {};
  if (window.TF_SERVER) return state.chat; // 서버 모드: 예시 대화 없이 실제 대화만
  for (const [id, list] of Object.entries(CHAT_SEED))
    if (!state.chat[id]) state.chat[id] = list.map(([name, at, text], i) => ({ id: `seed-${id}-${i}`, name, at, text }));
  return state.chat;
}
function chatMessages(room) {
  return chatLive && chatSockRoom === room ? chatLiveMsgs[room] || [] : chatStore()[room] || [];
}
const chatTime = (at) => {
  const d = new Date(at);
  if (isNaN(d)) return "";
  const h = d.getHours(), m = String(d.getMinutes()).padStart(2, "0");
  return `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${m}`;
};
const chatDay = (at) => {
  const d = new Date(at);
  return isNaN(d) ? "" : `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${"일월화수목금토"[d.getDay()]}요일`;
};

function chatListHTML(room) {
  const list = chatMessages(room);
  if (!list.length) return `<div class="chat-empty">아직 대화가 없어요. 첫 메시지를 보내 보세요.</div>`;
  let html = "", prevDay = "", prev = null;
  list.forEach((m) => {
    const day = chatDay(m.at);
    if (day && day !== prevDay) {
      html += `<div class="chat-day"><span>${esc(day)}</span></div>`;
      prevDay = day;
      prev = null;
    }
    const mine = m.name === state.name,
      cont = prev && prev.name === m.name && chatTime(prev.at) === chatTime(m.at);
    html += `<div class="chat-row ${mine ? "mine" : ""} ${cont ? "cont" : ""}">${!mine && !cont ? avatar(m.name) : '<span class="chat-avspace"></span>'}<div class="chat-col">${!mine && !cont ? `<span class="chat-name">${esc(m.name)}</span>` : ""}<div class="chat-line"><p class="chat-bubble">${esc(m.text).replace(/\n/g, "<br>")}</p><time>${chatTime(m.at)}</time></div></div></div>`;
    prev = m;
  });
  if (chatTyping && chatTyping.room === room) html += `<div class="chat-row">${avatar(chatTyping.name)}<div class="chat-col"><span class="chat-name">${esc(chatTyping.name)}</span><div class="chat-line"><p class="chat-bubble chat-typing" aria-label="입력 중"><i></i><i></i><i></i></p></div></div></div>`;
  return html;
}

function chatPage() {
  const rooms = chatRooms();
  if (!rooms.length) return head("팀 채팅", "이번 학기에 참여 중인 팀이 없어요.");
  if (!rooms.some((r) => r.id === chatRoom)) chatRoom = rooms[0].id;
  const room = rooms.find((r) => r.id === chatRoom),
    mem = CHAT_MEMBERS[room.id];
  return (
    head("팀 채팅", "우리 팀끼리만 쓰는 대화방이에요.") +
    `<div class="memberselect teamselect">${rooms.map((r) => `<button data-chatroom="${r.id}" class="${r.id === room.id ? "active" : ""}">${esc(r.team)}</button>`).join("")}</div>` +
    `<section class="card chat-card">
      <div class="chat-head"><div><h2>${esc(room.team)}</h2><p class="small muted">${esc(room.name)}${mem ? ` · ${mem.map(esc).join(", ")}` : ""}</p></div>
        <span class="chat-status ${chatLive && chatSockRoom === room.id ? "on" : ""}" id="chat-status">${window.TF_SERVER ? "팀원과 공유 중" : chatLive && chatSockRoom === room.id ? "실시간 연결됨" : "이 브라우저에만 저장"}</span></div>
      
      <div class="chat-list" id="chat-list" aria-live="polite">${chatListHTML(room.id)}</div>
      <form id="chat-form" class="chat-form"><label for="chat-input" class="sr-only">메시지</label><textarea id="chat-input" name="text" rows="1" maxlength="2000" placeholder="메시지 입력 · Enter로 보내기, Shift+Enter로 줄바꿈"></textarea><button class="btn" type="submit">보내기</button></form>
    </section>`
  );
}

function chatRefresh() {
  const el = document.getElementById("chat-list");
  if (!el) return;
  el.innerHTML = chatListHTML(chatRoom);
  el.scrollTop = el.scrollHeight;
  const st = document.getElementById("chat-status");
  if (st) {
    const on = chatLive && chatSockRoom === chatRoom;
    st.classList.toggle("on", on);
    st.textContent = window.TF_SERVER ? "팀원과 공유 중" : on ? "실시간 연결됨" : "이 브라우저에만 저장";
    if (window.TF_SERVER) st.classList.add("on");
  }
}

/* ---------- 실시간 서버 연결 (chat_server.py) ---------- */
function chatConnect(room) {
  if (window.TF_SERVER) return; // 서버 모드: Team Flow 서버로 주고받음 (server.js)
  if (chatSock && chatSockRoom === room && chatSock.readyState <= 1) return;
  chatDisconnect();
  if (!("WebSocket" in window)) return;
  let ws;
  try {
    ws = new WebSocket(`${CHAT_SERVER}/?room=${encodeURIComponent(room)}&name=${encodeURIComponent(state.name)}`);
  } catch {
    return;
  }
  chatSock = ws;
  chatSockRoom = room;
  ws.onmessage = (e) => {
    let d;
    try { d = JSON.parse(e.data); } catch { return; }
    if (d.type === "history") { chatLive = true; chatLiveMsgs[room] = d.messages || []; }
    if (d.type === "msg") (chatLiveMsgs[room] ??= []).push(d.message);
    chatRefresh();
  };
  ws.onclose = () => {
    if (chatSock !== ws) return;
    chatLive = false;
    chatSock = null;
    chatRefresh();
    clearTimeout(chatRetry);
    if (location.hash === "#chat") chatRetry = setTimeout(() => chatConnect(room), 5000);
  };
  ws.onerror = () => {};
}
function chatDisconnect() {
  clearTimeout(chatRetry);
  if (chatSock) { const s = chatSock; chatSock = null; try { s.close(); } catch {} }
  chatLive = false;
}

/* ---------- 보내기 ---------- */
const CHAT_REPLY = [
  [/회의|몇 시|시간|언제/, ["좋아요, 그 시간 괜찮아요!", "저도 그때 돼요"]],
  [/올렸|업로드|파일|자료/, ["확인해 볼게요!", "오 고마워요 바로 볼게요"]],
  [/고마|감사/, ["ㅎㅎ 별말씀을요", "우리 팀 최고"]],
  [/\?|어때/, ["음 저는 좋아요", "괜찮은 것 같아요!"]],
];
function chatSend(text) {
  text = text.trim().slice(0, 2000);
  if (!text) return;
  if (chatLive && chatSock && chatSock.readyState === 1 && chatSockRoom === chatRoom) {
    chatSock.send(JSON.stringify({ type: "msg", text }));
    return;
  }
  const list = (chatStore()[chatRoom] ??= []);
  list.push({ id: "m" + Date.now(), name: state.name, at: new Date().toISOString(), text });
  save();
  chatRefresh();
  if (window.TF_SERVER) return; // 서버 모드: 자동 답장 없음
  const mates = (CHAT_MEMBERS[chatRoom] || []).filter((n) => n !== state.name);
  if (!mates.length) return;
  const room = chatRoom,
    who = mates[Math.floor(Math.random() * mates.length)],
    pool = (CHAT_REPLY.find(([re]) => re.test(text)) || [null, ["넵!", "좋아요 ㅎㅎ", "확인했어요!"]])[1],
    reply = pool[Math.floor(Math.random() * pool.length)];
  setTimeout(() => { chatTyping = { room, name: who }; chatRefresh(); }, 600);
  setTimeout(() => {
    chatTyping = null;
    (chatStore()[room] ??= []).push({ id: "r" + Date.now(), name: who, at: new Date().toISOString(), text: reply });
    save();
    chatRefresh();
  }, 1900);
}

/* ---------- 화면 연결 ---------- */
const chatBaseShell = shell;
shell = function (content, route) {
  let html = chatBaseShell(content, route);
  if (state.role !== "student") return html;
  html = html.replace(/(<button class="[^"]*" data-go="projects">[\s\S]*?<\/button>)(?![\s\S]*data-go="projects")/, `$1<button class="${route === "chat" ? "active" : ""}" data-go="chat">${chatIcon()}<span>채팅</span></button>`);
  return html;
};
function chatIcon() {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
}

function chatRender() {
  if (location.hash !== "#chat") { chatDisconnect(); return; }
  if (state.role !== "student") { location.hash = "myclass"; return; }
  $("#app").innerHTML = shell(chatPage(), "chat");
  document.title = "팀 채팅 · Team Flow";
  TextSettings.mount();
  chatConnect(chatRoom);
  const el = document.getElementById("chat-list");
  if (el) el.scrollTop = el.scrollHeight;
}
const chatBaseRender = render;
render = function () {
  if (location.hash === "#chat") return chatRender();
  chatDisconnect();
  return chatBaseRender();
};
window.addEventListener("hashchange", () => { if (location.hash === "#chat") chatRender(); else chatDisconnect(); });

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-chatroom]");
  if (!b) return;
  chatRoom = b.dataset.chatroom;
  chatDisconnect();
  chatRender();
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "chat-form") return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const input = e.target.querySelector("#chat-input");
  chatSend(input.value);
  input.value = "";
  input.style.height = "";
  input.focus();
}, true);
document.addEventListener("keydown", (e) => {
  if (e.target.id !== "chat-input" || e.key !== "Enter" || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  e.target.form.requestSubmit();
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "chat-input") return;
  e.target.style.height = "";
  e.target.style.height = Math.max(44, Math.min(e.target.scrollHeight, 140)) + "px";
});
if (location.hash === "#chat") chatRender();
