/* 작업 연결 (선행 작업) 상태 표시 + 프로젝트의 '팀 결과물' 모아 보기
   - 작업에 선행 작업(dependsOn)이 있으면 작업 보드와 작업 상세에 연결 상태를 보여 줘요.
     ✓ 선행 완료 · ⏳ 선행 작업을 기다리는 중 · ! 선행 작업보다 먼저 진행됨
   - 내 작업이 끝나지 않았는데 다른 작업이 이 작업을 기다리면 '후속 작업 N개가 기다려요'를 보여 줘요.
   - 프로젝트 화면에는 팀원이 올린 결과물을 한곳에 모아 보여 줘요 (눌러서 바로 보기). */
const DEP_DONE = "확인 완료";
function depPrev(t) { return t && t.dependsOn ? state.tasks.find((x) => x.project === t.project && x.id === t.dependsOn) : null; }
function depNext(t) { return state.tasks.filter((x) => x.project === t.project && x.dependsOn === t.id); }
function depState(t) {
  const p = depPrev(t);
  if (!p) return null;
  if (p.status === DEP_DONE) return { p, cls: "ok", icon: "✓", label: "선행 완료" };
  if (["확인 대기", DEP_DONE].includes(t.status)) return { p, cls: "warn", icon: "!", label: "선행 작업보다 먼저 진행됨" };
  return { p, cls: "wait", icon: "⏳", label: "선행 작업 기다리는 중" };
}
function depWaiting(t) { return t.status === DEP_DONE ? [] : depNext(t).filter((x) => x.status !== DEP_DONE); }
function depChips(t) {
  const s = depState(t),
    w = depWaiting(t),
    out = [];
  if (s) out.push(`<span class="dep-chip ${s.cls}" title="선행 작업: ${esc(s.p.title)} · ${esc(s.p.owner)} · ${esc(s.p.status)}">${s.icon} ${s.label} · ${esc(s.p.title)}${s.cls === "ok" ? "" : ` <em>${esc(s.p.status)}</em>`}</span>`);
  if (w.length) out.push(`<span class="dep-chip next" title="${w.map((x) => esc(x.title)).join(", ")}">→ 후속 작업 ${w.length}개가 기다려요</span>`);
  return out.length ? `<div class="dep-line">${out.join("")}</div>` : "";
}
function depPanel(t) {
  const p = depPrev(t),
    next = depNext(t);
  if (!p && !next.length) return "";
  const s = depState(t);
  const row = (x, role) => `<div class="dep-row"><span class="dep-role">${role}</span><button class="tasklink" data-task="${esc(x.id)}">${esc(x.title)}</button><span class="small muted">${esc(x.owner)} · ${esc(x.due.slice(5).replace("-", "."))} 마감</span>${badge(x.status)}</div>`;
  const msg = s
    ? s.cls === "ok"
      ? `선행 작업 '${esc(s.p.title)}'이(가) 팀원 확인까지 끝나서 바로 이어서 진행할 수 있어요.`
      : s.cls === "wait"
        ? `선행 작업 '${esc(s.p.title)}'이(가) 아직 '${esc(s.p.status)}' 상태예요. 필요하면 ${esc(s.p.owner)}님에게 진행 상황을 물어보세요.`
        : `선행 작업 '${esc(s.p.title)}'이(가) 끝나기 전에 이 작업을 먼저 제출했어요.`
    : "";
  return `<section class="card dep-card"><div class="cardhead"><h2>작업 연결</h2>${s ? `<span class="dep-chip ${s.cls}">${s.icon} ${s.label}</span>` : ""}</div>${msg ? `<p class="small muted" style="margin-bottom:12px">${msg}</p>` : ""}${p ? row(p, "선행 작업") : ""}<div class="dep-arrow">↓</div><div class="dep-row dep-self"><span class="dep-role">이 작업</span><strong>${esc(t.title)}</strong>${badge(t.status)}</div>${next.length ? `<div class="dep-arrow">↓</div>` + next.map((x) => row(x, "후속 작업")).join("") : ""}</section>`;
}

/* 작업 보드: 제목 아래에 연결 상태 */
const depBaseTable = tasktable;
tasktable = function (list) {
  let html = depBaseTable(list);
  for (const t of list) {
    const chips = depChips(t);
    if (!chips) continue;
    const at = html.indexOf(`data-task="${t.id}"`);
    if (at < 0) continue;
    const end = html.indexOf("</button>", at);
    if (end < 0) continue;
    html = html.slice(0, end + 9) + chips + html.slice(end + 9);
  }
  return html;
};

/* 작업 상세: 결과물 위에 '작업 연결' 카드 */
const depBaseTask = taskPage;
taskPage = function () {
  const html = depBaseTask(),
    t = state.tasks.find((x) => x.id === taskId);
  const panel = t ? depPanel(t) : "";
  if (!panel) return html;
  const anchor = html.indexOf('<section class="card result-card">');
  return anchor >= 0 ? html.slice(0, anchor) + panel + html.slice(anchor) : html + panel;
};

/* 프로젝트: 팀 결과물 모아 보기 */
function teamFilesCard(pid) {
  const tasks = state.tasks.filter((t) => t.project === pid),
    byId = Object.fromEntries(tasks.map((t) => [t.id, t])),
    files = (typeof resultFiles !== "undefined" ? resultFiles : []).filter((f) => byId[f.task]).sort((a, b) => b.created - a.created);
  const rows = files
    .map((f) => {
      const t = byId[f.task];
      const open = f.url ? `<a class="rp-file" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">↗ ${esc(f.name)}</a>` : `<button type="button" class="rp-file" data-result-preview="${esc(f.id)}">📎 ${esc(f.name)}</button>`;
      return `<tr><td>${open}${f.version > 1 ? ` <span class="badge gray">v${f.version}</span>` : ""}</td><td><button class="tasklink" data-task="${esc(t.id)}">${esc(t.title)}</button></td><td>${esc(f.author)}</td><td>${esc(new Date(f.created).toLocaleDateString("ko-KR"))}</td></tr>`;
    })
    .join("");
  return `<section class="card team-files"><div class="cardhead"><h2>팀 결과물</h2><span class="badge gray">${files.length}개</span></div>${files.length ? `<div class="tablewrap"><table><thead><tr><th>파일 (눌러서 보기)</th><th>작업</th><th>올린 사람</th><th>올린 날</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="empty">아직 올린 결과물이 없어요. 작업 상세 화면에서 결과물을 올릴 수 있어요.</div>'}</section>`;
}
const depBaseProject = projectPage;
projectPage = function () {
  const html = depBaseProject(),
    anchor = html.indexOf('<section class="card"><div class="cardhead"><h2>과정 기록 타임라인');
  const card = teamFilesCard(project().id);
  return anchor >= 0 ? html.slice(0, anchor) + card + html.slice(anchor) : html + card;
};
