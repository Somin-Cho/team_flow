/* Team Flow 서버 모드 (2) · 모든 화면 스크립트 다음에 읽습니다.
   서버로 열었을 때(config.js 가 있을 때)만 동작하고, 파일로 열면 아무 일도 하지 않습니다.

   하는 일
   1) 로그인: 아이디 + 비밀번호로 서버에 확인. 이름과 역할(학생/교수)은 서버가 정합니다.
   2) 불러오기: 로그인하면 서버에서 내 수업·팀, 팀 기록, 개인 설정을 받아 화면에 채웁니다.
   3) 저장하기: 화면이 save() 할 때마다 바뀐 기록만 골라 서버로 보냅니다. (서버가 권한을 검사해요)
   4) 새로 고침: 4초마다 다른 사람이 바꾼 기록을 받아 와 화면을 다시 그립니다.
   5) 교수 화면: 동료평가·작업 현황을 시연 데이터 대신 서버의 실제 기록으로 계산합니다. */
(function () {
  if (!window.TF_SERVER) return;
  const PUBLIC = ["landing", "login"];
  // 여럿이 함께 쓰는 기록 (서버의 '공유 기록'). 나머지는 개인 설정으로 따로 저장해요.
  const SHARED = ["tasks", "comments", "events", "deadlineHistory", "growthProfiles", "growthTeams", "chat", "notes", "courses", "human", "projects", "files"];
  const POLL_MS = 4000;
  let me; // undefined = 확인 중, null = 로그인 안 함
  let rev = 0,
    polling = false,
    pushing = false,
    pushAgain = false,
    pushTimer = null,
    personalTimer = null,
    personalSent = "",
    needRender = false,
    offline = false;
  const sent = new Map(); // 기록 키 → 서버에 마지막으로 저장된 내용(JSON)
  window.TF_EVALS = {};
  window.TF_FINAL = {};
  window.TF_AI = {}; // 팀별 AI 요약 (교수만 받음)

  const route = () => location.hash.slice(1) || "landing";
  const home = () => (me && me.role === "professor" ? "myclass" : "dashboard");
  const K = (scope, kind, key) => `${scope}|${kind}|${key}`;
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const J = (v) => (v == null ? null : JSON.stringify(v));

  async function api(path, body, method) {
    const res = await fetch(path, {
      method: method || (body === undefined ? "GET" : "POST"),
      credentials: "same-origin",
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      keepalive: method === "PUT" || undefined,
    });
    let data = {};
    try {
      data = await res.json();
    } catch {}
    if (!res.ok) {
      const msg = data.error || (Array.isArray(data.detail) ? "입력한 내용을 다시 확인해 주세요." : "서버에 연결하지 못했어요.");
      throw Object.assign(new Error(msg), { status: res.status });
    }
    return data;
  }
  window.TF = { api, me: () => me, poll: () => poll(), push: () => push(), apply: (items) => (items || []).forEach(applyItem) };

  /* ================= 1. 서버 기록 ↔ 화면 상태 ================= */
  function teamIds() {
    return new Set((state.projects || []).map((p) => p.id));
  }
  function currentTeam(ids) {
    return ids.has(projectId) ? projectId : [...ids][0];
  }

  /* 지금 화면 상태에서 '서버에 저장할 기록'을 모두 뽑습니다. */
  function extract() {
    const out = new Map(),
      add = (scope, kind, key, data) => out.set(K(scope, kind, key), { scope, kind, key, data });
    if (!me) return out;
    if (me.role === "student") {
      const ids = teamIds(),
        projOf = {};
      for (const t of state.tasks || []) {
        projOf[t.id] = t.project;
        if (ids.has(t.project)) add("team:" + t.project, "task", t.id, t);
      }
      for (const [tid, list] of Object.entries(state.comments || {})) {
        const pid = projOf[tid];
        if (!ids.has(pid) || !Array.isArray(list)) continue;
        for (const c of list) {
          c._id ||= uid();
          c.task = tid;
          add("team:" + pid, "comment", c._id, c);
        }
      }
      for (const e of state.events || []) {
        e._id ||= uid();
        e.project ||= currentTeam(ids);
        if (ids.has(e.project)) add("team:" + e.project, "event", e._id, e);
      }
      for (const r of state.deadlineHistory || []) {
        r._id ||= uid();
        if (ids.has(projOf[r.id])) add("team:" + projOf[r.id], "deadline", r._id, r);
      }
      for (const pid of ids) {
        const p = (state.growthProfiles?.[pid] || []).find((x) => x.name === state.name);
        if (p) add("team:" + pid, "gprofile", `${pid}:${state.name}`, p);
        const tm = state.growthTeams?.[pid];
        if (tm) add("team:" + pid, "gteam", pid, tm);
      }
      for (const [room, list] of Object.entries(state.chat || {})) {
        if (!ids.has(room) || !Array.isArray(list)) continue;
        for (const m of list) {
          m.id ||= uid();
          add("team:" + room, "chat", m.id, m);
        }
      }
      for (const n of state.notes || []) if (n.student === state.name) add(`note:${n.course}:${n.student}`, "note", n.id, n);
    } else {
      const cids = new Set(COURSE_SEED.map((c) => c.id));
      for (const n of state.notes || []) if (cids.has(n.course)) add(`note:${n.course}:${n.student}`, "note", n.id, n);
      for (const [cid, s] of Object.entries(state.courses || {})) if (cids.has(cid) && s) add("course:" + cid, "course", cid, s);
      for (const [name, v] of Object.entries(state.human || {})) {
        const c = [curCourse(), ...COURSE_SEED].find((x) => x && x.teams.some((t) => t.members.includes(name)));
        if (c && v) add("course:" + c.id, "review", name, v);
      }
    }
    return out;
  }

  const PROFILE_DEFAULT = () => ({ role: "", agreedAt: null, missionIds: [], level: 1, floSeen: 1, floName: "플로", named: false, hungry: false, deco: { on: true, worn: "" }, evaluation: {}, drafts: {}, helps: 0, helpedTasks: [], coaching: false, rewards: {}, history: [] });
  const byKey = (list, field, key) => list.findIndex((x) => x && x[field] === key);

  /* 서버에서 받은 기록 한 건을 화면 상태에 넣습니다 (data 가 null 이면 지움). */
  function applyItem(it) {
    const { scope, kind, key } = it,
      d = it.data;
    const put = (list, field) => {
      const i = byKey(list, field, key);
      if (d == null) i >= 0 && list.splice(i, 1);
      else if (i >= 0) list[i] = d;
      else list.push(d);
    };
    if (kind === "task") put((state.tasks ||= []), "id");
    else if (kind === "comment") {
      state.comments ||= {};
      if (d == null) Object.values(state.comments).forEach((l) => Array.isArray(l) && put(l, "_id"));
      else put((state.comments[d.task] ||= []), "_id");
    } else if (kind === "event") {
      const list = (state.events ||= []),
        i = byKey(list, "_id", key);
      if (d == null) i >= 0 && list.splice(i, 1);
      else if (i >= 0) list[i] = d;
      else list.unshift(d); // 활동은 최근 것이 위
    } else if (kind === "deadline") put((state.deadlineHistory ||= []), "_id");
    else if (kind === "file") put((state.files ||= []), "id"); // 결과물 파일 정보 (내용은 /api/files/<id>)
    else if (kind === "gprofile") {
      const [pid, ...rest] = key.split(":"),
        name = rest.join(":"),
        list = ((state.growthProfiles ||= {})[pid] ||= []),
        i = byKey(list, "name", name);
      if (d == null) i >= 0 && list.splice(i, 1);
      else {
        const p = name === state.name ? d : { ...PROFILE_DEFAULT(), ...d, evaluation: {}, drafts: {} };
        if (i >= 0) list[i] = p;
        else list.push(p);
      }
    } else if (kind === "gteam") (state.growthTeams ||= {})[key] = d || { finalArtifact: null, closedAt: null };
    else if (kind === "chat") {
      const list = ((state.chat ||= {})[scope.slice(5)] ||= []);
      put(list, "id");
      list.sort((a, b) => String(a.at).localeCompare(String(b.at)));
    } else if (kind === "note") put((state.notes ||= []), "id");
    else if (kind === "course") {
      state.courses ||= {};
      if (d == null) delete state.courses[key];
      else state.courses[key] = d;
    } else if (kind === "ai") {
      if (d == null) delete window.TF_AI[key];
      else window.TF_AI[key] = d;
    } else if (kind === "review") {
      state.human ||= {};
      if (d == null) delete state.human[key];
      else state.human[key] = d;
    }
    const k = K(scope, kind, key);
    if (d == null) sent.delete(k);
    else sent.set(k, J(d));
  }

  /* 개인 설정: 공유 기록을 뺀 나머지 (메뉴 순서, 카드 접기, 임시 저장 등) */
  function personal() {
    const o = {};
    for (const [k, v] of Object.entries(state)) if (!SHARED.includes(k) && k !== "name" && k !== "role") o[k] = v;
    return o;
  }

  function freshState() {
    const s = structuredClone(seed);
    Object.assign(s, { tasks: [], comments: {}, events: [], deadlineHistory: [], growthProfiles: {}, growthTeams: {}, chat: {}, notes: [], courses: {}, human: {}, evaluation: {}, drafts: {}, files: [] });
    return s;
  }

  function applyBootstrap(b) {
    me = b.me;
    const s = freshState();
    if (b.personal) for (const [k, v] of Object.entries(b.personal)) if (!SHARED.includes(k) && k !== "name" && k !== "role") s[k] = v;
    s.name = me.name;
    s.role = me.role;
    s.termChosen = true;
    s.term = s.term || CUR_TERM;
    s.termCur = CUR_TERM;
    s.projects = (b.projects || []).map((p) => ({ ...p }));
    s.ui = s.ui || {};
    Object.assign(s.ui, { moreProjects: true, v4: true, v41: true, lateExampleInstalled: true, finalOpen: false });
    state = s;
    COURSE_SEED.splice(0, COURSE_SEED.length, ...(b.courses || []));
    sent.clear();
    (b.items || []).forEach(applyItem);
    rev = b.rev || 0;
    window.TF_FINAL = b.final || {};
    window.TF_EVALS = b.evals || {};
    if (me.role === "professor" && !COURSE_SEED.some((c) => c.id === state.ui.course)) state.ui.course = (termCourses()[0] || COURSE_SEED[0] || {}).id;
    if (!state.projects.some((p) => p.id === projectId)) projectId = (state.projects.find((p) => p.id === state.growthSelected) || state.projects[0] || {}).id;
    if (!state.projects.some((p) => p.id === state.growthSelected)) state.growthSelected = projectId;
    loginRole = me.role;
    baseSave();
    personalSent = J(personal());
  }

  /* ================= 2. 저장 (화면 → 서버) ================= */
  const baseSave = save;
  save = function () {
    const r = baseSave.apply(this, arguments);
    if (me) {
      clearTimeout(pushTimer);
      pushTimer = setTimeout(push, 250);
      clearTimeout(personalTimer);
      personalTimer = setTimeout(savePersonal, 1500);
    }
    return r;
  };

  async function push() {
    if (!me) return;
    if (pushing) return void (pushAgain = true);
    const cur = extract(),
      changes = [];
    for (const [k, it] of cur) {
      const j = J(it.data);
      if (sent.get(k) !== j) changes.push({ ...it, _j: j });
    }
    if (me.role === "student")
      for (const k of sent.keys())
        if (k.includes("|task|") && !cur.has(k)) {
          const [scope, kind, ...rest] = k.split("|");
          changes.push({ scope, kind, key: rest.join("|"), data: null, _j: null });
        }
    if (!changes.length) return;
    pushing = true;
    try {
      const body = { changes: changes.slice(0, 250).map(({ _j, ...c }) => c) };
      const res = await api("/api/sync", body);
      const errors = [];
      res.results.forEach((r, i) => {
        const c = changes[i],
          k = K(c.scope, c.kind, c.key);
        if (r.ok) c._j == null ? sent.delete(k) : sent.set(k, c._j);
        else {
          errors.push(r.error);
          applyItem(r.item || { scope: c.scope, kind: c.kind, key: c.key, data: null }); // 서버 내용으로 되돌림
        }
      });
      setOffline(false);
      if (errors.length) {
        baseSave();
        toast(errors[0]);
        refreshView(true);
      }
      if (changes.length > 250) pushAgain = true;
    } catch (x) {
      if (x.status === 401) return expired();
      setOffline(true);
      pushAgain = true;
    } finally {
      pushing = false;
      if (pushAgain) {
        pushAgain = false;
        clearTimeout(pushTimer);
        pushTimer = setTimeout(push, offline ? 3000 : 300);
      }
    }
  }

  async function savePersonal(useBeacon) {
    if (!me) return;
    const j = J(personal());
    if (j === personalSent) return;
    try {
      await api("/api/personal", { data: JSON.parse(j) }, "PUT");
      personalSent = j;
    } catch (x) {
      if (x.status === 401) expired();
    }
  }
  addEventListener("pagehide", () => {
    if (!me) return;
    push();
    savePersonal();
  });

  /* ================= 3. 새로 고침 (서버 → 화면) ================= */
  async function poll() {
    if (!me || polling || document.hidden) return;
    polling = true;
    try {
      const d = await api("/api/sync?since=" + rev);
      const cur = extract();
      let changed = false;
      for (const it of d.items) {
        const k = K(it.scope, it.kind, it.key),
          j = J(it.data);
        if (sent.get(k) === j || (j == null && !sent.has(k))) continue;
        const local = cur.get(k);
        if (local && sent.has(k) && J(local.data) !== sent.get(k)) continue; // 아직 안 보낸 내 수정이 우선
        applyItem(it);
        changed = true;
      }
      rev = d.rev;
      if (J(d.final) !== J(window.TF_FINAL)) (window.TF_FINAL = d.final), (changed = true);
      if (d.evals && J(d.evals) !== J(window.TF_EVALS)) (window.TF_EVALS = d.evals), (changed = true);
      setOffline(false);
      if (changed) {
        baseSave();
        refreshView();
      }
    } catch (x) {
      if (x.status === 401) expired();
      else setOffline(true);
    } finally {
      polling = false;
    }
  }
  setInterval(poll, POLL_MS);
  document.addEventListener("visibilitychange", () => !document.hidden && poll());

  /* 입력 중이거나 창이 열려 있으면 다시 그리기를 미룹니다 (쓰던 글이 지워지지 않게). */
  function refreshView(force) {
    if (!me || PUBLIC.includes(route())) return;
    if (route() === "chat" && typeof chatRefresh === "function") return void chatRefresh();
    const a = document.activeElement,
      typing = a && a.closest && a.closest("#app") && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== "checkbox" && a.type !== "radio";
    if (!force && (typing || document.querySelector("#overlay .modalback"))) return void (needRender = true);
    needRender = false;
    const y = scrollY;
    render();
    scrollTo(0, y);
  }
  document.addEventListener("focusout", () => setTimeout(() => needRender && refreshView(), 250));
  new MutationObserver(() => needRender && !document.querySelector("#overlay .modalback") && setTimeout(() => needRender && refreshView(), 100)).observe(document.getElementById("overlay"), { childList: true });

  function setOffline(v) {
    if (offline === v) return;
    offline = v;
    let el = document.getElementById("tf-sync");
    if (!el) {
      el = document.createElement("div");
      el.id = "tf-sync";
      el.className = "tf-sync";
      el.setAttribute("role", "status");
      document.body.append(el);
    }
    el.textContent = "서버에 연결하지 못했어요. 다시 연결되면 자동으로 저장돼요.";
    el.hidden = !v;
  }
  function expired() {
    if (me === null) return;
    me = null;
    try {
      localStorage.removeItem("tf-uid");
    } catch {}
    toast("로그인이 만료됐어요. 다시 로그인해 주세요.");
    setTimeout(() => {
      location.hash = "login";
      location.reload();
    }, 1500);
  }

  /* 아래쪽 안내 문구: '예시 데이터 · 2026.10.12 기준' → 실제 기준 날짜 */
  const tfBaseShell = shell;
  shell = function (content, r) {
    return tfBaseShell(content, r).replace("예시 데이터 · 2026.10.12 기준", `${TODAY.replace(/-/g, ".")} 기준`);
  };

  /* ================= 4. 교수 화면: 실제 기록으로 계산 ================= */
  recordOf = function (team, name) {
    const ts = (state.tasks || []).filter((t) => t.project === team.id && t.owner === name);
    return { done: ts.filter((t) => t.status === "확인 완료").length, late: ts.filter((t) => t.status === "지연").length, all: ts.length };
  };
  teamResult = function (c, team, key) {
    const e = window.TF_EVALS[team.id];
    const raters = key === "최종" && e && e.final ? e.final : {};
    return { members: team.members, raters, total: team.members.length };
  };
  midState = function (c, team) {
    const R = evalRounds(c).find((x) => x.key === "중간");
    if (R.status === "before") return { label: `${wk(R.from, R.to)} 예정`, cls: "gray", flagged: false, pending: true };
    const m = (window.TF_EVALS[team.id] || {}).mid || { n: 0, total: team.members.length };
    const n = m.n || 0,
      total = m.total || team.members.length;
    if (n < total) return { label: `집계 중 · ${n}/${total} 제출`, cls: "blue", flagged: false, n, total };
    return { label: m.flagged ? "독려 필요" : "원활", cls: m.flagged ? "orange" : "green", flagged: !!m.flagged, n, total, feels: [] };
  };
  /* '최종 평가 마감' : 교수만, 서버에 기록 (마감해야 팀원별 결과가 열려요) */
  window.addEventListener(
    "click",
    async (e) => {
      const b = e.target.closest('[data-action="final-open"],[data-action="final-close"]');
      if (!b || !me) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (me.role !== "professor") return;
      const closed = b.dataset.action === "final-open";
      if (closed && !confirm(`${curCourse().name} 최종 동료평가를 마감할까요?\n마감하면 학생들은 더 이상 최종 평가를 고칠 수 없고, 팀원별 결과가 열려요.`)) return;
      try {
        const r = await api(`/api/courses/${encodeURIComponent(curCourse().id)}/final`, { closed });
        window.TF_FINAL = r.final;
        window.TF_EVALS = r.evals || window.TF_EVALS;
        render();
        toast(closed ? "최종 동료평가를 마감했어요. 팀원별 결과가 열렸어요." : "최종 동료평가 마감을 취소했어요.");
      } catch (x) {
        toast(x.message);
      }
    },
    true,
  );

  /* ================= 4-1. AI 요약 (교수 · 최종 리포트) =================
     AI 요약이 있으면 '1. 팀 요약' 카드의 문장을 AI 문장으로 바꾸고, 문장마다 근거 기록을 함께 보여 줍니다.
     없으면(또는 AI 키가 없으면) 지금처럼 기록 기반 문장이 그대로 나옵니다. */
  const aiOf = (name) => window.TF_AI[reportTeam]?.members?.[name];
  const baseSumCard = rpSummaryCard;
  rpSummaryCard = function (m, selected) {
    const html = baseSumCard(m, selected),
      lines = aiOf(m.name);
    if (!lines) return html;
    const ai = `<span class="rp-sumlines">${lines
      .map((l) => `<span class="rp-sumline">${esc(l.text)}<span class="rp-ev">${l.evidence.slice(0, 3).map((e) => `<span>${esc(e)}</span>`).join("")}</span></span>`)
      .join("")}</span>`;
    return html.replace(/<span class="rp-sumlines">[\s\S]*?<\/span>(\s*<span class="rp-summore)/, ai + "$1");
  };
  /* '1. 팀 요약'은 리포트를 열면 자동으로 AI가 요약합니다 (버튼 없음).
     - 서버에 저장된 요약이 있고 기록이 그대로면 Claude를 다시 부르지 않아요.
     - 요약을 받는 동안, 또는 AI 키가 없거나 실패하면 지금처럼 기록 기반 문장이 보여요. */
  const aiAsked = new Set(),
    aiLoading = new Set(),
    aiError = {};
  async function aiFetch(team) {
    aiAsked.add(team);
    aiLoading.add(team);
    try {
      const r = await api("/api/ai/summary", { team });
      window.TF_AI[team] = r.summary;
    } catch (x) {
      aiError[team] = x.message; // 실패: 기록 기반 문장 그대로 + 원인 안내
    } finally {
      aiLoading.delete(team);
      if (route() === "report" && reportTeam === team) refreshView();
    }
  }
  const baseReport = report;
  report = function () {
    let html = baseReport.apply(this, arguments);
    if (!me || me.role !== "professor" || !finalDone(curCourse())) return html;
    const team = reportTeam,
      a = window.TF_AI[team];
    if (window.TF_SERVER.ai && !aiAsked.has(team)) setTimeout(() => aiFetch(team), 0);
    const note = a
      ? ""
      : aiLoading.has(team) || (window.TF_SERVER.ai && !aiAsked.has(team))
        ? "(AI가 요약하는 중이에요. 잠시 기록으로 자동 생성한 문장을 보여 드려요)"
        : aiError[team] && window.TF_SERVER.ai
          ? `(AI 요약 실패: ${esc(aiError[team])} · 지금은 기록으로 자동 생성)`
          : "(AI 연결 전이라 기록으로 자동 생성)";
    return html.replace(" (시연에서는 기록으로 자동 생성)", note ? " " + note : "");
  };

  /* ================= 5. 로그인 · 로그아웃 ================= */
  authPage = function () {
    const hint = window.TF_SERVER.demoAccounts
      ? `<div class="auth-hint"><strong>발표용 계정</strong><br>교수 <code>prof01</code> · 학생 <code>stu01</code>(김우진) <code>stu02</code>(박세린) <code>stu03</code>(조소민)<br>비밀번호는 발표자에게 안내받으세요.</div>`
      : "";
    return `<main class="auth-page"><section class="auth-panel"><button class="auth-brand" data-go="landing">${logo()}</button><h1>로그인</h1><form id="tf-login"><div class="auth-fields"><div class="field"><label for="tf-id">아이디</label><input id="tf-id" name="login_id" autocomplete="username" required maxlength="40" autocapitalize="off" spellcheck="false"></div><div class="field"><label for="account-password">비밀번호</label><div class="auth-password"><input id="account-password" name="password" type="password" autocomplete="current-password" required maxlength="200"><button type="button" data-password-toggle aria-label="비밀번호 표시" aria-pressed="false">표시</button></div></div></div><p id="auth-message" role="alert" aria-live="assertive"></p><button type="submit" class="btn auth-submit">로그인</button></form>${hint}<p class="auth-connection">계정은 수업에서 나눠 드려요 · 처음 로그인하면 비밀번호를 바꿔 주세요</p></section></main>`;
  };

  window.addEventListener(
    "submit",
    async (e) => {
      const f = e.target;
      if (f.id === "tf-login") {
        e.preventDefault();
        e.stopImmediatePropagation();
        const btn = f.querySelector("button[type=submit]"),
          msg = f.querySelector("#auth-message"),
          d = Object.fromEntries(new FormData(f));
        btn.disabled = true;
        msg.textContent = "";
        try {
          const u = await api("/api/login", { login_id: String(d.login_id || "").trim(), password: String(d.password || "") });
          try {
            localStorage.setItem("tf-uid", String(u.id));
          } catch {}
          location.hash = u.role === "professor" ? "myclass" : "dashboard";
          location.reload();
        } catch (x) {
          msg.textContent = x.message;
          f.querySelector("#account-password").select();
          btn.disabled = false;
        }
      } else if (f.id === "tf-first-form") {
        e.preventDefault();
        e.stopImmediatePropagation();
        submitFirst(f);
      }
    },
    true,
  );

  window.addEventListener(
    "click",
    async (e) => {
      const b = e.target.closest("[data-tf-logout]");
      if (!b) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      clearTimeout(pushTimer);
      await push();
      await savePersonal();
      try {
        await api("/api/logout", {});
      } catch {}
      me = null;
      try {
        localStorage.removeItem("tf-uid");
      } catch {}
      location.hash = "landing";
      location.reload();
    },
    true,
  );

  /* 처음 로그인: 비밀번호 바꾸기 · 기록 활용 동의 */
  function firstLogin() {
    const needPw = me.mustChangePassword,
      needConsent = me.role === "student" && !me.consented;
    if (!needPw && !needConsent) return;
    const wrap = document.createElement("div");
    wrap.className = "tf-first";
    wrap.innerHTML = `<form id="tf-first-form" class="tf-firstbox" role="dialog" aria-modal="true" aria-labelledby="tf-first-title">
      <h2 id="tf-first-title">${esc(me.name)}님, 처음 오셨네요</h2>
      ${needPw ? `<p class="muted small" style="margin:0">안내받은 처음 비밀번호를 내 비밀번호로 바꿔 주세요. (8자 이상)</p>
      <div class="field"><label for="tf-cur">지금 비밀번호</label><input id="tf-cur" name="current" type="password" autocomplete="current-password" required></div>
      <div class="field"><label for="tf-new">새 비밀번호</label><input id="tf-new" name="new" type="password" autocomplete="new-password" minlength="8" required></div>
      <div class="field"><label for="tf-new2">새 비밀번호 확인</label><input id="tf-new2" name="new2" type="password" autocomplete="new-password" minlength="8" required></div>` : ""}
      ${needConsent ? `<label class="tf-consent"><input type="checkbox" name="consent" required> <span>팀 프로젝트 기록(작업·댓글·확인·동료평가)을 이 수업의 <b>기여 리포트</b>에 활용하는 것에 동의합니다. <small class="muted">팀 채팅은 교수님께 보이지 않고 리포트에도 쓰이지 않아요.</small></span></label>` : ""}
      <p class="tf-err" role="alert"></p>
      <button class="btn" style="width:100%">시작하기</button>
    </form>`;
    document.body.appendChild(wrap);
    wrap.querySelector("input").focus();
  }
  async function submitFirst(form) {
    const d = Object.fromEntries(new FormData(form)),
      err = form.querySelector(".tf-err"),
      btn = form.querySelector("button");
    err.textContent = "";
    if (me.mustChangePassword && d.new !== d.new2) return void (err.textContent = "새 비밀번호 두 칸이 서로 달라요.");
    btn.disabled = true;
    try {
      if (me.mustChangePassword) {
        await api("/api/password", { current: d.current, new: d.new });
        me.mustChangePassword = false;
      }
      if (d.consent) {
        await api("/api/consent", {});
        me.consented = true;
      }
      form.parentElement.remove();
      toast("준비가 끝났어요.");
    } catch (x) {
      err.textContent = x.message;
    } finally {
      btn.disabled = false;
    }
  }

  /* 화면이 그려질 때마다: 나가기 버튼 → 로그아웃 */
  function afterRender() {
    document.querySelectorAll('[data-go="landing"][title="시연 나가기"], [data-go="landing"][title="로그아웃"]').forEach((b) => {
      b.title = "로그아웃";
      b.setAttribute("aria-label", "로그아웃");
      b.dataset.tfLogout = "1";
    });
  }
  new MutationObserver(afterRender).observe(document.getElementById("app"), { childList: true });

  function guard() {
    if (me === undefined) return false;
    const r = route();
    if (!me && !PUBLIC.includes(r)) return go("login"), true;
    if (me && r === "login") return go(home()), true;
    if (me && state.role !== me.role) {
      state.role = me.role;
      go(home());
      return true;
    }
    return false;
  }
  addEventListener("hashchange", guard);

  /* ================= 시작 ================= */
  (async function boot() {
    let b = null;
    try {
      b = await api("/api/bootstrap");
    } catch (x) {
      if (x.status !== 401) setOffline(true);
    }
    if (b) applyBootstrap(b);
    else {
      me = null;
      try {
        localStorage.removeItem("tf-uid");
      } catch {}
      state = freshState();
      state.ui = { ...(state.ui || {}), moreProjects: true, v4: true, v41: true, lateExampleInstalled: true };
    }
    // 불러오기 전 화면(예전 저장본)이 띄운 창은 닫고 새로 그립니다.
    document.getElementById("overlay").innerHTML = "";
    dialog = null;
    if (!guard()) render();
    document.documentElement.classList.remove("tf-booting");
    if (me) firstLogin();
  })();
})();
