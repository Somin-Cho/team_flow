/* 작업별 결과물: 파일은 서버(DB)에 저장되고, 같은 팀원과 담당 교수가 함께 봐요.
   - 파일 정보(이름·설명·올린 사람)는 팀 기록(kind=file)으로 동기화되고, 내용은 /api/files/<id> 에서 받아요.
   - 교수 계정은 올릴 수 없고, 리포트에서 근거로 열어 볼 수만 있어요. */
let resultBusy = false;
Object.defineProperty(window, "resultFiles", { get: () => (state && state.files) || [], configurable: true });
const resultBaseTask = taskPage,
  resultBaseTable = tasktable;
function resultSize(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.ceil((n || 0) / 1024)) + " KB"; }
function resultIcon(f) { return f.url ? "↗" : /^image\//.test(f.type || "") ? "▣" : /csv/.test(f.type || "") ? "▦" : "▤"; }
function resultCanPreview(f) { return !f.url && /^(image\/|application\/pdf|text\/)/.test(f.type || ""); }
function resultOfTask(id) { return resultFiles.filter((x) => x.task === id).sort((a, b) => b.created - a.created); }
function resultActions(f) {
  if (f.url) return `<a class="btn secondary small" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">열기 ↗</a>`;
  return `${resultCanPreview(f) ? `<button type="button" class="btn secondary small" data-result-preview="${esc(f.id)}">보기</button>` : ""}<a class="textbtn" href="/api/files/${encodeURIComponent(f.id)}?download=1">다운로드</a>`;
}
function resultItem(f) {
  const mine = window.TF && TF.me() && f.author === state.name;
  return `<article class="result-item"><div class="result-icon">${resultIcon(f)}</div><div class="result-meta"><h3>${esc(f.name)} ${f.version > 1 ? `<span class="badge gray">v${f.version}</span>` : ""}</h3><small>${esc(f.author)} · ${esc(new Date(f.created).toLocaleString("ko-KR"))} · ${f.url ? "공유 링크" : resultSize(f.size)}</small>${f.description ? `<p>${esc(f.description)}</p>` : ""}</div><div class="result-actions">${resultActions(f)}${mine ? `<button type="button" class="textbtn" data-result-delete="${esc(f.id)}">삭제</button>` : ""}</div></article>`;
}
function resultPanel(t) {
  const list = resultOfTask(t.id),
    student = state.role === "student";
  const form = student
    ? `<form id="result-form" data-result-task="${esc(t.id)}"><fieldset ${resultBusy ? "disabled" : ""} style="border:0;padding:0"><div class="result-drop" id="result-drop"><label for="result-upload"><b>＋ 결과물 파일 첨부</b><span>파일 선택 또는 이곳에 끌어놓기 · 파일당 최대 10 MB · 팀원과 담당 교수님이 볼 수 있어요</span></label><input id="result-upload" name="files" type="file" multiple><small id="result-selected" aria-live="polite">선택한 파일이 없습니다.</small></div><div class="field"><label for="result-description">결과물 설명 <span class="muted">(선택)</span></label><input id="result-description" name="description" maxlength="300" placeholder="예: 설문 응답을 반영한 발표 자료 2차 수정본"></div><details class="result-link"><summary>공유 링크로 등록하기</summary><div class="field"><label for="result-link-title">링크 제목</label><input id="result-link-title" name="linkTitle" maxlength="100" placeholder="예: 공동 편집 발표 자료"></div><div class="field"><label for="result-link-url">공유 주소</label><input id="result-link-url" name="url" type="url" placeholder="https://…"><small>링크 문서의 접근 권한은 원래 서비스에서 팀원에게 허용해 주세요.</small></div></details><div class="formactions"><button class="btn" ${resultBusy ? "disabled" : ""}>${resultBusy ? "올리는 중…" : "등록"}</button></div></fieldset></form>`
    : `<p class="small muted">학생이 올린 결과물이에요. 눌러서 바로 확인할 수 있어요.</p>`;
  return `<section class="card result-card"><div class="cardhead"><h2>결과물</h2><span class="badge gray">${list.length}개</span></div>${form}
 <div class="result-list" aria-live="polite">${list.length ? list.map(resultItem).join("") : '<div class="empty">아직 올린 결과물이 없어요.</div>'}</div></section>`;
}
taskPage = function () {
  const html = resultBaseTask(),
    t = state.tasks.find((x) => x.id === taskId) || state.tasks[0];
  return t ? html.replace('<section class="card"><div class="cardhead"><h2>작업 코멘트', resultPanel(t) + '<section class="card"><div class="cardhead"><h2>작업 코멘트') : html;
};
tasktable = function (list) {
  let html = resultBaseTable(list);
  for (const t of list) {
    const count = resultOfTask(t.id).length;
    if (count) html = html.replace(esc(t.title) + "</button>", esc(t.title) + ` <span class="badge gray">첨부 ${count}</span></button>`);
  }
  return html;
};
async function resultSaveForm(form, dropFiles) {
  if (resultBusy) return;
  const task = form.dataset.resultTask,
    t = state.tasks.find((x) => x.id === task),
    files = Array.from(dropFiles || form.elements.files.files),
    desc = form.elements.description.value.trim(),
    url = dropFiles ? "" : form.elements.url.value.trim(),
    title = dropFiles ? "" : form.elements.linkTitle.value.trim();
  if (!t) return;
  if (!files.length && !url) return void toast("파일을 고르거나 공유 링크를 넣어 주세요.");
  if (files.some((f) => f.size > 10 * 1048576)) return void toast("10 MB보다 큰 파일이 있어요. 공유 링크로 등록해 주세요.");
  const body = new FormData();
  body.append("team", t.project);
  body.append("task", task);
  body.append("description", desc);
  if (url) body.append("url", url), body.append("link_title", title);
  files.forEach((f) => body.append("files", f, f.name));
  resultBusy = true;
  render();
  try {
    const res = await fetch("/api/files", { method: "POST", body, credentials: "same-origin" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "올리지 못했어요. 잠시 뒤 다시 시도해 주세요.");
    TF.apply(data.items);
    const rows = (data.items || []).map((x) => x.data).filter(Boolean);
    if (t.owner === state.name) t.evidence = [desc, ...resultOfTask(task).map((r) => r.name + (r.url ? " · " + r.url : " · 첨부파일"))].filter(Boolean).join("\n");
    event(`${t.title} · 결과물 ${rows.length}개 등록`);
    save();
    toast("결과물을 올렸어요. 팀원과 담당 교수님이 볼 수 있어요.");
  } catch (err) {
    toast(err.message);
  } finally {
    resultBusy = false;
    render();
  }
}
async function resultPreview(f) {
  const d = document.createElement("dialog");
  d.className = "result-preview";
  let url = null;
  d.innerHTML = `<div class="cardhead"><div><h2>${esc(f.name)}</h2><p class="small muted">${esc(f.author)} · ${esc(new Date(f.created).toLocaleDateString("ko-KR"))}${f.description ? " · " + esc(f.description) : ""}</p></div><button class="btn secondary small" data-result-close>닫기</button></div><div class="result-preview-body"><p class="small muted">불러오는 중…</p></div>`;
  const body = d.querySelector(".result-preview-body");
  d.querySelector("[data-result-close]").onclick = () => d.close();
  d.addEventListener("close", () => { if (url) URL.revokeObjectURL(url); d.remove(); });
  document.body.append(d);
  d.showModal();
  const res = await fetch(`/api/files/${encodeURIComponent(f.id)}`, { credentials: "same-origin" });
  if (!res.ok) throw new Error("파일을 열지 못했어요.");
  const blob = await res.blob();
  body.innerHTML = "";
  if (/^text\//.test(f.type)) {
    const pre = document.createElement("pre");
    pre.textContent = (await blob.text()).slice(0, 200000);
    if (/csv/.test(f.type)) {
      const rows = pre.textContent.trim().split(/\r?\n/).map((r) => r.split(","));
      const tb = document.createElement("div");
      tb.className = "tablewrap";
      tb.innerHTML = `<table><thead><tr>${rows[0].map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      body.append(tb);
    } else body.append(pre);
  } else {
    url = URL.createObjectURL(blob);
    const el = document.createElement(f.type === "application/pdf" ? "iframe" : "img");
    el.src = url;
    if (el.tagName === "IMG") el.alt = f.name;
    else el.title = f.name;
    body.append(el);
  }
  const a = document.createElement("a");
  a.className = "btn";
  a.href = `/api/files/${encodeURIComponent(f.id)}?download=1`;
  a.textContent = "파일 다운로드";
  body.append(a);
}
document.addEventListener("submit", (e) => { if (e.target.id === "result-form") { e.preventDefault(); resultSaveForm(e.target); } });
document.addEventListener("change", (e) => { if (e.target.id === "result-upload") document.querySelector("#result-selected").textContent = Array.from(e.target.files).map((f) => f.name + " · " + resultSize(f.size)).join(" / ") || "선택한 파일이 없습니다."; });
document.addEventListener("dragover", (e) => { if (e.target.closest("#result-drop")) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } });
document.addEventListener("drop", (e) => { const drop = e.target.closest("#result-drop"); if (drop) { e.preventDefault(); resultSaveForm(drop.closest("form"), e.dataTransfer.files); } });
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-result-preview],[data-result-delete]");
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  const id = b.dataset.resultPreview || b.dataset.resultDelete,
    f = resultFiles.find((x) => x.id === id);
  if (!f) return;
  if (b.dataset.resultPreview) {
    try { await resultPreview(f); } catch { toast("파일을 열지 못했어요. 다운로드로 확인해 주세요."); }
    return;
  }
  if (!confirm(`'${f.name}'을(를) 지울까요? 팀원과 교수님 화면에서도 사라져요.`)) return;
  try {
    const r = await TF.api(`/api/files/${encodeURIComponent(id)}`, undefined, "DELETE");
    TF.apply([r.item]);
    save();
    render();
    toast("결과물을 지웠어요.");
  } catch (x) { toast(x.message); }
});
