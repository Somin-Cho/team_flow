/* Team Flow · 교수 화면 '학생 전체' (2026-11-24)
   - 과목의 학생 전체를 한 표로: 학번 · 이름 · 팀 · 작업 · 지연 · 동료평가
   - 학번순 / 이름 가나다순 / 팀순 / 지연 많은 순 / 동료평가 높은·낮은 순으로 정렬, 표 머리글을 눌러도 정렬
   - 팀·검색·지연 학생만 보기 필터, 여러 명 골라 쪽지 보내기 (messages.js)
   - 동료평가 공개 원칙은 그대로: 중간에는 팀 단위 상태만, 학생별 점수는 최종 평가가 끝난 뒤에만 보여요. */

/* ---------- 학번 (시연용 예시 번호, 같은 학생은 어느 과목에서나 같은 번호) ---------- */
const ROSTER_NO = (() => {
  const names = [];
  COURSE_SEED.forEach((c) => c.teams.forEach((t) => t.members.forEach((m) => names.includes(m) || names.push(m))));
  const used = new Set(),
    map = {};
  names.forEach((n) => {
    let num = 2021 * 1e6 + (hashN(n) % 4) * 1e6 + ((hashN(n + "a") * 100 + (hashN(n + "b") % 100)) % 1e6);
    while (used.has(num)) num += 1;
    used.add(num);
    map[n] = String(num);
  });
  return map;
})();
const studentNo = (name) => ROSTER_NO[name] || "-";

/* ---------- 화면 상태 ---------- */
const ROSTER_SORTS = [
  ["no", "asc", "학번순"],
  ["name", "asc", "이름 가나다순"],
  ["team", "asc", "팀순"],
  ["late", "desc", "지연 많은 순"],
  ["score", "asc", "동료평가 낮은 순"],
  ["score", "desc", "동료평가 높은 순"],
];
let rosterQuery = "",
  rosterTeam = "all",
  rosterLateOnly = false,
  rosterSel = new Set();
const rosterSort = () => {
  const s = state.ui.rosterSort;
  return s && s.key ? s : { key: "no", dir: "asc" };
};

function rosterData(c) {
  const fin = finalDone(c),
    rows = [];
  c.teams.forEach((t, ti) => {
    const mid = midState(c, t),
      res = fin ? teamResult(c, t, "최종") : null;
    t.members.forEach((name) => {
      const rec = recordOf(t, name),
        st = res ? memberStats(res, name) : null;
      rows.push({ name, no: studentNo(name), team: t, ti, rec, mid, st, score: st ? st.overall : NaN });
    });
  });
  return { fin, rows };
}

function rosterSorted(rows) {
  const { key, dir } = rosterSort(),
    k = dir === "desc" ? -1 : 1,
    byName = (a, b) => a.name.localeCompare(b.name, "ko");
  const cmp = {
    no: (a, b) => a.no.localeCompare(b.no),
    name: byName,
    team: (a, b) => a.ti - b.ti || byName(a, b),
    late: (a, b) => a.rec.late - b.rec.late || byName(a, b) * k,
    score: (a, b) => a.score - b.score || byName(a, b) * k,
  }[key];
  return rows.slice().sort((a, b) => {
    if (key === "score") {
      const na = Number.isNaN(a.score),
        nb = Number.isNaN(b.score);
      if (na || nb) return na === nb ? byName(a, b) : na ? 1 : -1; // 점수 없는 학생은 항상 아래
    }
    return cmp(a, b) * k;
  });
}

function rosterFiltered(rows) {
  const q = rosterQuery.trim().toLowerCase();
  return rows.filter(
    (r) =>
      (rosterTeam === "all" || r.team.id === rosterTeam) &&
      (!rosterLateOnly || r.rec.late > 0) &&
      (!q || r.name.toLowerCase().includes(q) || r.no.includes(q) || r.team.name.toLowerCase().includes(q)),
  );
}

/* ---------- 표 ---------- */
function rosterTh(key, label, cls = "") {
  const s = rosterSort(),
    on = s.key === key,
    arrow = on ? (s.dir === "asc" ? "▲" : "▼") : "↕";
  return `<th class="${cls}" aria-sort="${on ? (s.dir === "asc" ? "ascending" : "descending") : "none"}"><button type="button" class="rs-sortbtn ${on ? "on" : ""}" data-roster-sortkey="${key}" title="${label} 기준으로 정렬">${label}<span aria-hidden="true">${arrow}</span></button></th>`;
}

function rosterScoreCell(r, fin) {
  if (!fin) return `<span class="small muted">최종 평가 후 공개</span>`;
  if (!r.st || !r.st.got.length) return `<span class="small muted">받은 평가 없음</span>`;
  const low = r.score <= 2.5;
  return `<span class="rs-score ${low ? "low" : ""}"><b>${f1(r.score)}</b><small>/ 5 · ${r.st.got.length}명</small></span>${r.st.given ? "" : `<span class="badge gray rs-tag">평가 미제출</span>`}`;
}

function rosterRegion(c) {
  const { fin, rows } = rosterData(c),
    list = rosterSorted(rosterFiltered(rows)),
    allSel = list.length > 0 && list.every((r) => rosterSel.has(r.name));
  const body = list
    .map((r) => {
      const sel = rosterSel.has(r.name),
        rate = r.rec.all ? Math.round((r.rec.done / r.rec.all) * 100) : 0;
      return `<tr class="${sel ? "rs-selrow" : ""}">
        <td class="rs-check"><input type="checkbox" data-roster-pick="${esc(r.name)}" ${sel ? "checked" : ""} aria-label="${esc(r.name)} 선택"></td>
        <td class="rs-no">${r.no}</td>
        <td class="rs-name"><button type="button" class="rs-namebtn" data-roster-report="${esc(r.name)}" data-team="${r.team.id}" title="${esc(r.name)} 최종 리포트 보기">${esc(r.name)}</button></td>
        <td class="rs-team">${esc(teamShort(r.team))}<small>${esc(r.team.name.split(" · ")[1] || "")}</small></td>
        <td class="rs-num"><span class="rs-bar" aria-hidden="true"><i style="width:${rate}%"></i></span>${r.rec.done}<small>/ ${r.rec.all}</small></td>
        <td class="rs-num">${r.rec.late ? `<span class="badge orange">지연 ${r.rec.late}</span>` : `<span class="small muted">없음</span>`}</td>
        <td><span class="badge ${r.mid.cls}">${r.mid.flagged ? "⚠️ " : ""}${esc(r.mid.label)}</span></td>
        <td>${rosterScoreCell(r, fin)}</td>
        <td class="rs-act"><button type="button" class="textbtn" data-roster-report="${esc(r.name)}" data-team="${r.team.id}" aria-label="${esc(r.name)} 최종 리포트">${ico("chart")} 리포트</button><button type="button" class="textbtn" data-roster-note="${esc(r.name)}" aria-label="${esc(r.name)}에게 쪽지">${ico("mail")} 쪽지</button></td>
      </tr>`;
    })
    .join("");
  const n = rosterSel.size;
  const bulk = `<div class="rs-bulk ${n ? "on" : ""}" aria-live="polite">${
    n
      ? `<strong>${n}명 선택</strong>${btn(ico("mail") + " 선택한 학생에게 쪽지", "data-roster-bulknote", "small")}<button type="button" class="textbtn" data-roster-clear>선택 해제</button>`
      : `<span class="small muted">학생을 골라 한 번에 쪽지를 보낼 수 있어요.</span>`
  }</div>`;
  return `<div class="rs-tablehead"><span class="small muted" data-roster-count>${list.length === rows.length ? `${rows.length}명` : `${rows.length}명 중 ${list.length}명`}</span>${bulk}</div>
    <div class="tablewrap"><table class="rs-table"><thead><tr>
      <th class="rs-check"><input type="checkbox" data-roster-pickall ${allSel ? "checked" : ""} aria-label="보이는 학생 모두 선택"></th>
      ${rosterTh("no", "학번")}${rosterTh("name", "이름")}${rosterTh("team", "팀")}
      <th class="rs-num">작업 완료</th>${rosterTh("late", "지연", "rs-num")}
      <th>중간 평가 <small class="muted">(팀 상태)</small></th>${rosterTh("score", "최종 동료평가")}<th class="rs-act"><span class="sr-only">리포트 · 쪽지</span></th>
    </tr></thead><tbody>${body || `<tr><td colspan="9" class="rs-empty">조건에 맞는 학생이 없어요.</td></tr>`}</tbody></table></div>`;
}

function rosterPage() {
  const c = curCourse(),
    { fin, rows } = rosterData(c),
    courses = termCourses(),
    lateN = rows.filter((r) => r.rec.late > 0).length,
    scored = rows.filter((r) => !Number.isNaN(r.score)),
    lowN = scored.filter((r) => r.score <= 2.5).length;
  if (rosterTeam !== "all" && !c.teams.some((t) => t.id === rosterTeam)) rosterTeam = "all";
  [...rosterSel].forEach((n) => rows.some((r) => r.name === n) || rosterSel.delete(n));
  const s = rosterSort(),
    sortVal = `${s.key}:${s.dir}`;
  const chips =
    courses.length > 1
      ? `<div class="memberselect teamselect rs-courses">${courses.map((x) => `<button type="button" data-roster-course="${x.id}" class="${x.id === c.id ? "active" : ""}">${esc(x.name)}</button>`).join("")}</div>`
      : "";
  const notice = fin
    ? state.ui.finalOpen
      ? `<div class="callout rs-notice"><strong>시연: 최종 동료평가가 끝난 상태</strong>학생별 최종 동료평가 평균이 보여요. <button type="button" class="textbtn" data-action="final-close">평가 전 상태로 돌아가기</button></div>`
      : ""
    : `<div class="callout rs-notice"><strong>동료평가 점수는 최종 평가가 끝난 뒤 열려요</strong>중간 평가 기간에는 학생에게 안내한 대로 팀 단위 상태만 보여요. <button type="button" class="textbtn" data-action="final-open">시연: 최종 평가 종료 후 화면 보기</button></div>`;
  return (
    head("학생 전체", `${esc(c.name)} · ${termLabel(c.term)} · ${c.teams.length}개 팀 ${rows.length}명`, btn(ico("mail") + " 쪽지함", 'data-go="messages"', "secondary")) +
    chips +
    `<div class="stats">${stat("수강 학생", rows.length + " <small>명</small>", "학번은 시연용 예시", "users")}${stat("지연 작업이 있는 학생", lateN + " <small>명</small>", "작업 기록 기준", "clock")}${stat("최종 동료평가 평균", fin && scored.length ? f1(avg(scored.map((r) => r.score))) + " <small>/ 5</small>" : "—", fin ? "받은 평가 평균" : "최종 평가 후 공개", "chart")}${stat("낮은 평가 (2.5 이하)", fin ? lowN + " <small>명</small>" : "—", fin ? "리포트에서 근거 확인" : "최종 평가 후 공개", "shield")}</div>` +
    notice +
    `<section class="card rs-card"><div class="rs-controls">
        <label class="rs-search">${ico("search")}<span class="sr-only">학생 검색</span><input type="search" data-roster-q value="${esc(rosterQuery)}" placeholder="이름 · 학번 · 팀 검색"></label>
        <label class="rs-ctl"><span>팀</span><select data-roster-team><option value="all">전체 팀</option>${c.teams.map((t) => `<option value="${t.id}" ${rosterTeam === t.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label>
        <label class="rs-ctl"><span>정렬</span><select data-roster-sort>${ROSTER_SORTS.map(([k, d, l]) => `<option value="${k}:${d}" ${sortVal === `${k}:${d}` ? "selected" : ""} ${k === "score" && !fin ? "disabled" : ""}>${l}${k === "score" && !fin ? " (최종 평가 후)" : ""}</option>`).join("")}${ROSTER_SORTS.some(([k, d]) => `${k}:${d}` === sortVal) ? "" : `<option value="${sortVal}" selected>표 머리글 기준</option>`}</select></label>
        <label class="rs-toggle"><input type="checkbox" data-roster-late ${rosterLateOnly ? "checked" : ""}> 지연 있는 학생만</label>
      </div><div data-roster-region>${rosterRegion(c)}</div>
      <p class="small muted rs-foot">학생 이름이나 '리포트'를 누르면 그 학생의 최종 리포트로 이동해요. 작업 완료·지연은 팀 작업 기록 기준이에요. 중간 평가는 팀 단위 상태만 표시하고, 학생별 동료평가 평균은 최종 평가가 끝난 뒤에만 보여요.</p></section>`
  );
}

/* ---------- 동작 ---------- */
function rosterRefresh() {
  const el = document.querySelector("[data-roster-region]");
  if (el) el.innerHTML = rosterRegion(curCourse());
  else render();
}
function rosterSetSort(key, dir) {
  if (key === "score" && !finalDone(curCourse())) return toast("동료평가 점수 정렬은 최종 평가가 끝난 뒤 쓸 수 있어요.");
  state.ui.rosterSort = { key, dir };
  save();
  const sel = document.querySelector("[data-roster-sort]");
  if (sel) {
    const v = `${key}:${dir}`;
    if (![...sel.options].some((o) => o.value === v)) sel.insertAdjacentHTML("beforeend", `<option value="${v}">표 머리글 기준</option>`);
    sel.value = v;
  }
  rosterRefresh();
}
document.addEventListener("click", (e) => {
  if (location.hash !== "#students") return;
  const t = e.target.closest("[data-roster-sortkey],[data-roster-course],[data-roster-report],[data-roster-note],[data-roster-bulknote],[data-roster-clear]");
  if (!t) return;
  if (t.dataset.rosterReport) {
    /* 해당 학생의 최종 리포트로: 팀과 팀원을 골라 둔 채 이동하고, 팀원별 상세 위치로 스크롤 */
    reportTeam = t.dataset.team;
    reportMember = t.dataset.rosterReport;
    go("report");
    setTimeout(() => document.getElementById("rp-detail")?.scrollIntoView({ block: "start" }), 120);
  } else if (t.dataset.rosterSortkey) {
    const key = t.dataset.rosterSortkey,
      cur = rosterSort(),
      first = { no: "asc", name: "asc", team: "asc", late: "desc", score: "asc" }[key];
    rosterSetSort(key, cur.key === key ? (cur.dir === "asc" ? "desc" : "asc") : first);
    document.querySelector(`[data-roster-sortkey="${key}"]`)?.focus();
  } else if (t.dataset.rosterCourse) {
    state.ui.course = t.dataset.rosterCourse;
    rosterSel.clear();
    save();
    render();
  } else if (t.dataset.rosterNote) {
    if (typeof noteOpenThread === "function") noteOpenThread(curCourse().id, t.dataset.rosterNote);
  } else if (t.hasAttribute("data-roster-bulknote")) {
    if (typeof noteCompose === "function") noteCompose(curCourse().id, [...rosterSel], () => (rosterSel.clear(), rosterRefresh()));
  } else if (t.hasAttribute("data-roster-clear")) {
    rosterSel.clear();
    rosterRefresh();
  }
});
document.addEventListener("change", (e) => {
  if (location.hash !== "#students") return;
  const t = e.target;
  if (t.matches("[data-roster-pick]")) {
    t.checked ? rosterSel.add(t.dataset.rosterPick) : rosterSel.delete(t.dataset.rosterPick);
    rosterRefresh();
    document.querySelector(`[data-roster-pick="${CSS.escape(t.dataset.rosterPick)}"]`)?.focus();
  } else if (t.matches("[data-roster-pickall]")) {
    const c = curCourse(),
      list = rosterFiltered(rosterData(c).rows);
    list.forEach((r) => (t.checked ? rosterSel.add(r.name) : rosterSel.delete(r.name)));
    rosterRefresh();
    document.querySelector("[data-roster-pickall]")?.focus();
  } else if (t.matches("[data-roster-team]")) {
    rosterTeam = t.value;
    rosterRefresh();
  } else if (t.matches("[data-roster-sort]")) {
    const [k, d] = t.value.split(":");
    rosterSetSort(k, d);
  } else if (t.matches("[data-roster-late]")) {
    rosterLateOnly = t.checked;
    rosterRefresh();
  }
});
document.addEventListener("input", (e) => {
  if (location.hash !== "#students" || !e.target.matches("[data-roster-q]")) return;
  rosterQuery = e.target.value;
  rosterRefresh();
});
