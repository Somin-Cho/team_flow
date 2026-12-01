/* Team Flow 팀별 기여 리포트 (v6)
   - 점수·평균·순위를 만들지 않고, 작업 기록 · 협업 기록 · 동료평가 서술을 팀원별로 정리합니다.
   - 화면에서는 선택한 팀원의 상세만 보이고, 인쇄(PDF 저장) 때는 모든 팀원의 상세가 한 명씩 새 쪽에 나옵니다.
   - app.js의 report()를 그대로 두고, 최종 평가가 끝난 뒤의 화면만 이 파일이 대신 그립니다. */
const reportBase = report;

/* 동료평가 서술에서 '기록 밖 기여'를 찾을 때 쓰는 낱말 */
const RP_OFFRECORD = ["발표", "PPT", "ppt", "슬라이드", "대면", "오프라인", "회의록", "인터뷰"];

/* 학생 보완 자료 (기록에 남지 않은 기여를 학생이 직접 제출 · 아직 제출 기능 연결 전) */
const RP_SUPP = {};

function rpAreas() {
  if (typeof CATME_AREAS !== "undefined") return CATME_AREAS;
  return DIMS.map(([, t, , lv]) => [t, [lv[0], lv[0], lv[1], lv[2], lv[2]]]);
}
const RP_SHORT = ["과업 기여", "소통·협력", "일정 관리", "품질 책임", "지식·역량"];
const rpLabel = (i) => "팀원 " + "ABCDEFG"[i];
const rpDue = (s) => (s ? s.slice(5).replace("-", ".") : "—");

function rpSplitFb(fb) {
  const [main, ...rest] = String(fb || "").split("\n개선점:");
  return { fb: main.trim(), improve: rest.join(" ").trim() };
}

/* 팀원 한 명의 기록 모음. 실제 시연 팀(live)은 작업 보드 데이터를, 나머지 예시 팀은 요약 수치를 씁니다. */
function rpMember(team, res, name) {
  const st = memberStats(res, name),
    rec = recordOf(team, name),
    m = { name, st, rec, live: !!team.live };
  if (team.live) {
    const teamTasks = state.tasks.filter((t) => t.project === team.id),
      ids = new Set(teamTasks.map((t) => t.id)),
      comments = Object.entries(state.comments)
        .filter(([k]) => ids.has(k))
        .flatMap(([k, list]) => list.map((c) => ({ ...c, task: k })));
    m.tasks = teamTasks.filter((t) => t.owner === name);
    const said = comments.filter((c) => c.name === name);
    m.confirms = said.filter((c) => String(c.text).startsWith("[상호 확인]")).length;
    m.comments = said.length;
    const toMe = comments.filter((c) => c.name !== name && String(c.text).includes("@" + name));
    m.mentions = toMe.length;
    m.answered = toMe.filter((c) => !c.pending).length;
    m.files = (typeof resultFiles !== "undefined" ? resultFiles : []).filter((f) => m.tasks.some((t) => t.id === f.task)).length;
    m.helps = name === state.name ? floProfile().helps || 0 : null;
  }
  m.checks = rpChecks(m);
  m.warns = m.checks.filter((c) => c[0] === "warn").length;
  return m;
}

/* 확인이 필요한 점: 기록끼리 방향이 다른 곳만 표시하고, 판정은 하지 않습니다. */
function rpChecks(m) {
  const { st, rec } = m,
    out = [],
    areas = rpAreas();
  const gaps = areas
    .map(([t], i) => {
      const v = st.got.map((g) => g.s[i]).filter(Number.isFinite);
      return v.length > 1 && Math.max(...v) - Math.min(...v) >= 2 ? t : null;
    })
    .filter(Boolean);
  out.push(gaps.length ? ["warn", "평가자 간 선택 차이", `${gaps.join(", ")} 영역에서 평가자의 선택이 2단계 이상 달라요`] : ["ok", "평가자 간 선택", st.got.length > 1 ? "평가자들의 행동 수준 선택이 비슷해요" : `${st.got.length}명이 평가했어요`]);

  const mismatch = (st.overall >= 3.8 && rec.late >= 2) || (st.overall <= 2.6 && rec.late === 0 && rec.done >= 2);
  out.push([mismatch ? "warn" : "ok", "작업 기록과 동료평가 서술", mismatch ? "작업 기록과 팀원들의 서술이 다른 방향이에요. 면담으로 확인해 주세요" : "작업 기록과 팀원들의 서술이 같은 방향이에요"]);

  const texts = st.got.map((g) => g.fb).join(" ");
  const words = RP_OFFRECORD.filter((w) => texts.includes(w));
  if (words.length && m.live) {
    const related = m.tasks.filter((t) => words.some((w) => t.title.includes(w)));
    if (!related.length) out.push(["warn", "기록에 없는 기여 언급", `동료평가 서술에 '${words.join("·")}' 관련 기여가 나오지만 작업 기록에는 없어요. 학생 보완 자료와 함께 확인해 주세요`]);
    else if (related.every((t) => ["예정", "진행 중", "지연"].includes(t.status)))
      out.push(["warn", "서술과 작업 상태가 달라요", `동료평가 서술에는 '${words.join("·")}' 기여가 나오지만, 관련 작업(${related.map((t) => t.title).join(", ")})은 아직 '${related[0].status}' 상태예요. 학생 보완 자료와 함께 확인해 주세요`]);
  } else if (words.length) out.push(["warn", "기록 밖 기여 언급", `동료평가 서술에 '${words.join("·")}' 관련 기여가 나와요. 작업 기록과 함께 확인해 주세요`]);
  if (rec.late > 0) out.push(["warn", `지연된 작업 ${rec.late}건`, m.live ? m.tasks.filter((t) => t.status === "지연").map((t) => t.title).join(", ") : "작업 보드에서 기한을 넘긴 작업이 있어요"]);
  if (m.live && m.mentions > m.answered) out.push(["warn", `응답하지 않은 멘션 ${m.mentions - m.answered}건`, "팀원이 진행 상황을 물었지만 아직 답하지 않았어요"]);

  if (!st.given) out.push(["warn", "이 학생이 한 동료평가", "아직 제출하지 않았어요"]);
  else {
    const p = [];
    if (st.flat) p.push("모든 팀원에게 같은 선택만 했어요");
    if (st.secs != null && st.secs < 90) p.push(`응답 시간이 짧아요 (${st.secs}초)`);
    if (st.shortFb) p.push(`근거가 짧은 응답 ${st.shortFb}건`);
    out.push([p.length ? "warn" : "ok", "이 학생이 한 동료평가", p.length ? p.join(" · ") : "모든 팀원에게 근거를 작성했어요"]);
  }
  return out;
}

/* 기록에서 확인되는 기여: 실제 서비스에서는 AI가 작업·코멘트를 요약하고, 시연에서는 기록으로 자동 생성합니다. */
function rpSummary(m) {
  const lines = [];
  if (m.live) {
    if (m.tasks.length) {
      const done = m.tasks.filter((t) => t.status === "확인 완료").length,
        wait = m.tasks.filter((t) => t.status === "확인 대기").length;
      lines.push([`맡은 작업 ${m.tasks.length}건 중 ${done}건이 팀원 확인을 받았어요${wait ? ` (확인 대기 ${wait}건)` : ""}.`, m.tasks.map((t) => t.title)]);
    }
    for (const result of ['기한 준수','지연']) {
      const tasks=m.tasks.filter(t=>rpDeadlineResult(t)===result);
      if(tasks.length) lines.push([result+' '+tasks.length+'건',tasks.map(t=>t.title)]);
    }
    const myFiles = (typeof resultFiles !== "undefined" ? resultFiles : []).filter((f) => m.tasks.some((t) => t.id === f.task));
    if (myFiles.length) lines.push([`결과물 파일 ${myFiles.length}개를 올렸어요.`, myFiles.slice(0, 3).map((f) => "첨부 " + f.name)]);
    if (m.confirms) lines.push([`다른 팀원의 작업 ${m.confirms}건을 확인했어요.`, ["상호 확인 코멘트"]]);
    if (m.comments - m.confirms > 0) lines.push([`작업 댓글을 ${m.comments - m.confirms}번 남겼어요.`, ["작업 코멘트"]]);
    if (m.helps) lines.push([`'도와줄게요'로 팀원 작업을 ${m.helps}번 도왔어요.`, ["도움 요청 알림"]]);
    if (!lines.length) lines.push(["아직 작업 기록이 없어요.", []]);
  } else {
    lines.push([`맡은 작업은 ${m.rec.all}건이에요.`, ["작업 보드 (시연 요약)"]]);
    if (m.rec.late) lines.push([`기한을 넘긴 작업이 ${m.rec.late}건 있어요.`, ["작업 보드 (시연 요약)"]]);
  }
  const fbs = m.st.got.map((g, i) => [rpSplitFb(g.fb).fb, i]).filter(([t]) => t.length >= 10);
  if (fbs.length) lines.push([`팀원들은 "${fbs[0][0]}"라고 적었어요.`, fbs.map(([, i]) => `동료평가 ${rpLabel(i)}`)]);
  return lines;
}

/* 팀 요약 카드에 쓰는 3~4줄: 기록 문장 최대 3줄 + 동료평가 서술 1줄 */
function rpBrief(m) {
  const lines = rpSummary(m).map(([t]) => t),
    fb = lines.filter((t) => t.startsWith("팀원들은")),
    rec = lines.filter((t) => !t.startsWith("팀원들은"));
  return [...rec.slice(0, fb.length ? 3 : 4), ...fb.slice(0, 1)];
}
function rpSummaryCard(m, selected) {
  return `<button type="button" class="rp-sumcard ${selected ? "active" : ""}" data-reportmember="${esc(m.name)}" aria-pressed="${selected}">
  <span class="rp-sumtop">${avatar(m.name)}<strong class="rp-sumname">${esc(m.name)}</strong>${m.warns ? `<span class="badge orange">확인 필요 ${m.warns}</span>` : `<span class="badge green">특이 사항 없음</span>`}</span>
  <span class="rp-sumavg">동료평가 전체 평균 <b>${f1(m.st.overall)}</b> / 5 <small>응답 ${m.st.got.length}명</small></span>
  <span class="rp-sumlines">${rpBrief(m).map((t) => `<span class="rp-sumline">${esc(t)}</span>`).join("")}</span>
  <span class="rp-summore rp-noprint">${selected ? "아래에서 상세 보는 중" : "상세 보기 →"}</span>
</button>`;
}

function rpDots(n) {
  if (!Number.isFinite(n)) return `<span class="rp-dots na" role="img" aria-label="판단할 정보 없음"></span>`;
  return `<span class="rp-dots" role="img" aria-label="5단계 중 ${n}단계">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
}

function rpReview(name, editable) {
  const h = state.human[name];
  if (!editable)
    return `<div class="rp-review-static"><div class="kv"><span>교수 검토 상태</span><strong>${esc(h?.status || "검토 전")}</strong></div><div class="kv"><span>면담·추가 확인 내용</span><span>${esc(h?.evidence || "—")}</span></div><div class="kv"><span>교수 의견</span><span>${esc(h?.note || "—")}</span></div></div>`;
  const opt = (v) => `<option ${h?.status === v ? "selected" : ""}>${v}</option>`;
  return `<form id="human-form" class="rp-noprint"><div class="formgrid"><div class="field"><label for="human-status">교수 검토 상태</label><select id="human-status" name="status">${["검토 전", "면담 필요", "추가 근거 요청", "검토 완료"].map(opt).join("")}</select></div><div class="field"><label for="human-evidence">면담·추가 확인 내용</label><textarea id="human-evidence" name="evidence" placeholder="면담에서 확인한 내용, 보완 자료 검토 결과 등을 적어 주세요.">${esc(h?.evidence || "")}</textarea></div><div class="field"><label for="human-note">교수 의견</label><textarea id="human-note" name="note" required placeholder="이 학생의 기여에 대한 의견을 적어 주세요.">${esc(h?.note || "")}</textarea></div></div><div class="formactions"><button class="btn">검토 의견 저장 ${ico("check")}</button></div>${h ? `<p class="small muted" style="margin-top:12px">최근 저장 · ${esc(h.status)} · 이 브라우저의 시연 기록</p>` : ""}</form><div class="printonly">${rpReview(name, false)}</div>`;
}

const rpKoreanDate = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Seoul"});
function rpDeadlineResult(t) {
  if (!t.due) return '확인 불가';
  if ((state.deadlineHistory || []).some(r=>r.id===t.id && r.due===t.due)) return '지연';
  if (t.completedAt) {
    const date=new Date(t.completedAt);
    if (!Number.isFinite(date.getTime())) return '확인 불가';
    return rpKoreanDate.format(date)<=t.due ? '기한 준수' : '지연';
  }
  if (['확인 대기','확인 완료'].includes(t.status)) return '제출일 미기록';
  return rpKoreanDate.format(new Date())>t.due ? '지연' : '기한 전';
}
/* 작업별 결과물: 파일 이름을 누르면 바로 열어 볼 수 있어요 (근거 확인용) */
function rpFiles(t) {
  const list = (typeof resultFiles !== "undefined" ? resultFiles : []).filter((f) => f.task === t.id);
  if (!list.length) return '<span class="muted">없음</span>';
  return list.map((f) => (f.url ? `<a class="rp-file" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">↗ ${esc(f.name)}</a>` : `<button type="button" class="rp-file" data-result-preview="${esc(f.id)}">📎 ${esc(f.name)}</button>`)).join("");
}
function rpMemberCard(m, selected) {
  const areas = rpAreas(),
    sup = RP_SUPP[m.name];
  const tag = m.warns ? `<span class="badge orange">확인 필요 ${m.warns}건</span>` : `<span class="badge green">특이 사항 없음</span>`;
  const work = m.live
    ? m.tasks.length
      ? `<div class="tablewrap"><table class="rp-table"><thead><tr><th>할 일</th><th>마감</th><th>기한 준수 여부</th><th>결과물 (눌러서 보기)</th></tr></thead><tbody>${m.tasks
          .map((t) => `<tr><td>${esc(t.title)}</td><td>${rpDue(t.due)}</td><td>${rpDeadlineResult(t)}</td><td class="rp-files">${rpFiles(t)}</td></tr>`)
          .join("")}</tbody></table></div>`
      : `<p class="small muted">맡은 작업이 없어요.</p>`
    : `<p class="small muted">맡은 작업 ${m.rec.all}건 · 지연 ${m.rec.late}건 (예시 팀은 요약만 표시)</p>`;
  const collab = m.live
    ? [["남긴 코멘트", `${m.comments}건`], ["받은 멘션 응답", `${m.answered} / ${m.mentions}`], ["팀원 작업 확인", `${m.confirms}건`], ["공유 결과물", `${m.files}개`], ...(m.helps != null ? [["'도와줄게요'", `${m.helps}회`]] : [])]
    : [["협업 기록", "예시 팀은 작업 보드 기록이 없어요"]];
  const picks = areas
    .map(([t, lv], i) => `<div class="rp-area"><div class="rp-areahead"><h4>${esc(t)}</h4><span class="rp-avg">평균 <b>${f1(m.st.dims[i])}</b> / 5 <small>응답 ${m.st.got.filter((g) => Number.isFinite(g.s[i])).length}명</small></span></div><div class="rp-picks">${m.st.got.length ? m.st.got.map((g, j) => { const v = g.s[i]; return `<div class="rp-pick"><span class="rp-rater">${rpLabel(j)}</span>${rpDots(v)}<span>${Number.isFinite(v) ? esc(lv[v - 1]) : '<span class="muted">판단할 정보 없음</span>'}</span></div>`; }).join("") : '<p class="small muted">받은 응답이 없어요.</p>'}</div></div>`)
    .join("");
  const quotes = m.st.got
    .map((g, j) => { const { fb, improve } = rpSplitFb(g.fb); return `<p class="rp-quote"><b>${rpLabel(j)} · 행동 근거</b>${esc(fb || "(근거 없음)")}</p>${improve ? `<p class="rp-quote"><b>${rpLabel(j)} · 개선점</b>${esc(improve)}</p>` : ""}`; })
    .join("");
  return `<section class="card rp-member ${selected ? "" : "rp-other"}" id="rp-${esc(m.name)}">
  <div class="rp-memberhead">${avatar(m.name)}<h2>${esc(m.name)}</h2>${tag}</div>
  <div class="rp-sub"><div class="rp-subhead"><h3>담당 작업</h3></div>${work}</div>
  <div class="rp-sub"><div class="rp-subhead"><h3>협업 기록</h3></div><div class="rp-stats">${collab.map(([k, v]) => `<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join("")}</div></div>
  <div class="rp-sub"><div class="rp-subhead"><h3>최종 동료평가 · 팀원들이 고른 행동</h3><span class="small muted">영역별 평균과 각 평가자의 선택을 함께 보여 줘요 · 평가자는 익명 · 판단할 정보 없음은 평균에서 제외</span></div>
    <div class="rp-overall">5개 영역 전체 평균 <b>${f1(m.st.overall)}</b> / 5</div>
    <div class="rp-areas">${picks}</div><div class="rp-quotes">${quotes}</div></div>
  <div class="rp-sub"><div class="rp-subhead"><h3>확인이 필요한 점</h3><span class="small muted">기록끼리 방향이 다른 곳을 알려 줄 뿐, 판정이 아니에요</span></div>
    <ul class="rel">${m.checks.map(([k, t, d]) => `<li class="${k}"><span class="mark">${k === "ok" ? "✓" : "!"}</span><div><strong>${esc(t)}</strong><small>${esc(d)}</small></div></li>`).join("")}</ul></div>
  <div class="rp-sub"><div class="rp-subhead"><h3>학생 보완 자료</h3><span class="small muted">기록에 남지 않은 기여를 학생이 직접 제출</span></div>
    <div class="rp-supp">${sup ? `<strong>${esc(sup.date)} 제출</strong> · ${esc(sup.text)} <span class="rp-ev"><span>첨부 ${esc(sup.file)}</span></span>` : '<span class="muted">제출된 자료 없음</span>'}</div></div>
  <div class="rp-sub rp-reviewbox"><div class="rp-subhead"><h3>교수님의 검토</h3><span class="small muted">발표처럼 기록에 남지 않은 일과 면담 내용을 함께 보고 기록해 주세요</span></div>${rpReview(m.name, selected)}</div>
</section>`;
}

report = function () {
  const c = curCourse();
  if (!finalDone(c)) return reportBase().replace("<h1>최종 요약 리포트</h1>", "<h1>팀별 기여 리포트</h1>");
  const team = c.teams.find((t) => t.id === reportTeam) || c.teams[0];
  reportTeam = team.id;
  if (!team.members.includes(reportMember)) reportMember = team.members[0];
  const res = teamResult(c, team, "최종"),
    ms = team.members.map((n) => rpMember(team, res, n));

  const chips = `<div class="memberselect teamselect">${c.teams.map((t) => `<button data-reportteam="${t.id}" class="${t.id === team.id ? "active" : ""}">${esc(teamShort(t))}${midState(c, t).flagged ? " ⚠️" : ""}</button>`).join("")}</div>`;
  const today = new Date().toLocaleDateString("ko-KR");
  const top =
    head("팀별 기여 리포트", `${esc(c.name)} · ${esc(team.name)} · ${esc(team.topic || "")}`, btn(ico("download") + " 인쇄 / PDF 저장", 'data-action="print"', "secondary")) +
    chips +
    `<p class="printonly rp-printmeta">출력일 ${esc(today)} · Team Flow 교수용 기여 리포트</p>`;

  return (
    top + teamPareto(Object.values(res.raters).map(d=>d.feel)) +
    `<div class="callout blue rp-notice"><strong>이 리포트는 기여 점수나 순위를 매기지 않아요.</strong>팀 프로젝트 동안 Team Flow에 남은 작업 기록, 협업 기록, 팀원들의 동료평가를 팀원별로 정리한 참고자료예요. 동료평가 평균은 팀원들이 고른 행동 수준(1~5)을 그대로 평균한 값이며, 판단할 정보 없음은 제외해요. AI는 기록을 요약하고 근거를 연결할 뿐 기여를 평가하지 않아요. 기록에 남지 않는 기여(발표, 대면 작업 등)가 있을 수 있으니 최종 판단은 교수님이 면담과 보완 자료를 함께 보고 내려 주세요.</div>` +
    `<section class="card rp-block rp-summary"><div class="cardhead"><h2>1. 팀 요약</h2><span class="badge gray">동료평가 전체 평균(1~5) · 기록에서 확인되는 기여</span></div><div class="rp-sumgrid">${ms.map((m) => rpSummaryCard(m, m.name === reportMember)).join("")}</div><p class="small muted rp-sumnote">기여 요약은 AI가 작업·코멘트 기록과 동료평가 서술을 요약한 문장이에요 (시연에서는 기록으로 자동 생성). 평균은 참고 값이며, 팀원 수가 적어 한 명의 응답이 평균을 크게 바꿀 수 있어요.</p></section>` +
    `<div class="rp-detailhead" id="rp-detail"><h2>2. 팀원별 상세</h2><span class="small muted rp-noprint">팀원 이름이나 위의 요약 카드를 누르면 상세가 바뀌어요 · 인쇄하면 모든 팀원이 함께 나와요</span></div>` +
    `<div class="memberselect rp-noprint">${ms.map((m) => `<button data-reportmember="${esc(m.name)}" class="${m.name === reportMember ? "active" : ""}">${avatar(m.name)} ${esc(m.name)}${m.warns ? ` <span class="badge orange">확인 필요 ${m.warns}</span>` : ""}</button>`).join("")}</div>` +
    ms.map((m) => rpMemberCard(m, m.name === reportMember)).join("")
  );
};

/* 요약 카드를 누르면 다시 그려진 상세 위치로 이동 */
document.addEventListener("click", (e) => {
  if (!e.target.closest(".rp-sumcard")) return;
  const d = document.getElementById("rp-detail");
  if (d) d.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
});
