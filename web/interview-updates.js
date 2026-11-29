/* Team Flow — 20대 첫 사용자 면접법(박세나) & #10 도움 서비스 개선 반영
   1. [#8 심미적·최소화] 자세히 모드 전환 시 하단 '최근 팀 활동' 카드 기본 접힘
   2. [#7 유연성·효율성] 작업 보드 내 키워드 검색창 + '확인 대기' 빠른 모아 처리
   3. [#10 도움말과 문서] 상단·랜딩 통합 [? 도움말 / FAQ · 문의] 버튼 + 모달
   4. [#10 숨은 조작법 안내] 사이드바 0.4초 꾹 눌러 접기 · 경계선 드래그 툴팁 및 힌트 */

(() => {
  let ivTaskQuery = "";
  let ivTaskFilterProject = null;
  let ivHelpTab = "faq";
  let ivFaqQuery = "";
  let ivFaqScrollTop = 0;
  let ivQueueTaskId = null;

  const IV_FAQ = [
    {
      id: "level",
      cat: "캐릭터 · 성적",
      q: "플로 레벨(LV.1~4)이 낮으면 실제 성적이나 학점이 깎이나요?",
      a: "아니요, 레벨은 성적에 들어가지 않습니다. 프로젝트 과정 기록과 팀원 상호 확인 참여를 알기 쉽게 보여 주는 성장 지표이며, 댓글 수나 동료평가 점수는 레벨에 더해지지 않습니다.",
      keys: "레벨 성적 학점 점수 플로 알 용 성장 기준",
    },
    {
      id: "confirm",
      cat: "작업 · 확인",
      q: "할 일을 제출(완료)했는데 왜 진행률(%)이나 플로가 바로 안 오르나요?",
      a: "혼자 ‘완료’ 버튼만 누르면 인정되지 않고, 다른 팀원 한 명이 작업 확인 의견을 제출해야 합니다. 작업 상세나 파일을 열기만 하면 대기 상태가 유지됩니다. 작업 보드의 [확인 대기 빠른 처리] 버튼이나 작업 상세 화면에서 팀원이 확인해 주면 바로 반영됩니다.",
      keys: "완료 확인 대기 상호 확인 진행률 퍼센트 반영",
    },
    {
      id: "chat",
      cat: "소통 규칙",
      q: "팀 채팅방과 작업 코멘트는 각각 언제 쓰나요?",
      a: "회의 시간 정하기, 자료 위치 공유, 가벼운 질문·응원은 ‘팀 채팅’을 쓰고, 작업 결과 보고·수정 피드백·확인 요청은 ‘작업 코멘트’에 남겨야 기여 기록과 리포트에 반영됩니다.",
      keys: "채팅 작업 코멘트 차이 기여 기록 멘션",
    },
    {
      id: "custom",
      cat: "맞춤 편집",
      q: "과목이 여러 개인데 달력과 대시보드를 내 방식대로 정리할 수 있나요?",
      a: "네. 달력 위 과목 칩을 눌러 보고 싶은 수업만 켜고 끌 수 있고, 축소형·스틱형·상세형 3종 뷰로 전환됩니다. 대시보드 오른쪽 위 [편집]을 누르면 카드 순서·너비(반/전체)·숨김을 직접 바꿀 수 있습니다.",
      keys: "과목 칩 달력 필터 위젯 편집 숨김 너비 순서",
    },
    {
      id: "eval-anon",
      cat: "동료평가",
      q: "동료평가와 칭찬 훈장은 팀원에게 이름이 공개되나요?",
      a: "아니요. 중간·최종 동료평가 세부 응답과 ‘동료가 붙여 준 칭찬’ 훈장은 모두 익명으로 처리되며, 보낸 사람 실명은 공개되지 않습니다.",
      keys: "동료평가 익명 실명 훈장 칭찬",
    },
    {
      id: "praise-reward",
      cat: "칭찬 · 아이템",
      q: "칭찬 훈장과 플로 꾸미기 아이템은 어떻게 받고 전시하나요?",
      a: "기말(최종) 동료평가에서 팀원이 나를 칭찬 항목으로 골라 주면 훈장과 연결된 플로 꾸미기 아이템이 함께 지급됩니다. 2~3인 팀은 팀원 1명 이상, 4인 이상 팀은 서로 다른 팀원 2명 이상이 선택해야 받을 수 있으며, 받은 훈장을 눌러 대표 훈장으로 최대 3개까지 전시할 수 있습니다.",
      keys: "칭찬 훈장 플로 꾸미기 아이템 기말 최종 동료평가 지급 조건 2인 3인 4인 대표 훈장 전시",
    },
    {
      id: "prof-scope",
      cat: "교수 화면",
      q: "교수 화면에서는 동료평가 결과와 리포트를 어디까지 볼 수 있나요?",
      a: "중간·추가 동료평가에서는 개인 점수와 이름이 가려지고 팀 단위 상태만 보입니다. 최종 평가가 끝난 뒤에야 팀원별 결과와 근거가 열리며, 그때도 누가 어떤 점수를 줬는지는 익명으로 유지됩니다. 리포트 화면 아래의 시연용 버튼으로 최종 평가 완료 상태를 미리 볼 수 있습니다.",
      keys: "교수 화면 전환 중간 추가 최종 동료평가 리포트 공개 범위 익명 시연 미리보기",
    },
    {
      id: "storage",
      cat: "저장 안내",
      q: "입력한 내용이나 화면 설정은 어디에 저장되나요?",
      a: "작업·배치·문의 기록은 현재 브라우저 로컬 저장소(localStorage)에 저장됩니다.",
      keys: "저장 브라우저 데이터 로컬 설정 유지",
    },
  ];

  const IV_GESTURES = [
    {
      key: "사이드바 0.4초 꾹",
      title: "사이드바 빈 공간을 길게 눌러 한 번에 접기",
      desc: "좌측 메뉴 빈 곳을 0.4초간 꾹 누르면 아이콘만 남는 미니 모드로 접히고, 다시 꾹 누르면 펼쳐집니다.",
    },
    {
      key: "경계선 드래그 · 더블클릭",
      title: "사이드바 오른쪽 경계선으로 너비 자유 조절",
      desc: "사이드바와 본문 사이 경계선을 좌우로 드래그해 폭을 조절하거나, 경계선을 더블클릭해 접고 펼칠 수 있습니다.",
    },
    {
      key: "카드 우측 화살표 (▴/▾)",
      title: "개별 카드 접기 (상태 자동 기억)",
      desc: "‘자세히 보기’에서 하단 ‘최근 팀 활동’ 등 원하는 카드만 우측 상단 원형 화살표로 접어 둘 수 있습니다.",
    },
    {
      key: "대시보드 [편집] · [순서 편집]",
      title: "카드 드래그 & 좌측 워크스페이스 메뉴 순서 변경",
      desc: "대시보드 [편집] 버튼으로 카드 위치·너비(⇔)·숨김(−)을 조절하고, 사이드바 하단 [순서 편집]으로 메뉴를 재배치할 수 있습니다.",
    },
  ];

  function ivEnsureDefaults() {
    if (typeof state === "undefined" || !state || !state.ui) return;
    if (!state.ui.recentFoldInit) {
      state.ui.hiddenCards ??= {};
      state.ui.hiddenCards["dashboard:최근 팀 활동"] = true;
      state.ui.recentFoldInit = true;
      if (typeof save === "function") save();
    }
  }

  function ivSearchIcon() {
    return '<svg class="iv-searchico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg>';
  }

  function ivHelpBtnHtml() {
    return `<button type="button" class="tf-tophelp-btn" data-iv-help="faq" aria-label="도움말, FAQ 및 문의하기" title="자주 묻는 질문(FAQ) · 숨은 조작법 · 1:1 문의"><span class="tf-help-q" aria-hidden="true">?</span><span>도움말</span></button>`;
  }

  /* ===== 1. #8 자세히 모드: 최근 팀 활동 카드 기본 접힘 표시 보강 ===== */
  if (typeof dashWidget === "function") {
    const ivBaseDashWidget = dashWidget;
    dashWidget = function (id) {
      if (id === "activity") {
        const cnt = Math.min(4, (state.events || []).length);
        return `<section class="card"><div class="cardhead"><h2>최근 팀 활동 <span class="muted small">${cnt}</span></h2></div>${activities(4)}</section>`;
      }
      return ivBaseDashWidget(id);
    };
  }

  /* ===== 2. #7 작업 보드: 키워드 검색창 + 확인 대기 빠른 모아 처리 ===== */
  function ivFilterBoardTasks() {
    const pid = typeof project === "function" ? project().id : "p1";
    if (ivTaskFilterProject !== pid) {
      ivTaskFilterProject = pid;
      ivTaskQuery = "";
    }
    const base = tasks();
    const q = ivTaskQuery.trim().toLowerCase();
    return base.filter((t) => {
      const matchStatus =
        filter === "전체" ||
        (filter === "나의 할 일" && t.owner === state.name) ||
        t.status === filter;
      if (!matchStatus) return false;
      if (!q) return true;
      const hay = `${t.title || ""} ${t.owner || ""} ${t.desc || ""} ${t.status || ""} ${t.due || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function ivBoardTableHtml(list, allCount) {
    if (!list.length) {
      const hasCond = filter !== "전체" || ivTaskQuery.trim() !== "";
      return hasCond
        ? `<div class="empty">조건에 맞는 할 일이 없어요.<br><button type="button" class="btn secondary small" data-iv-reset-board style="margin-top:10px">검색·필터 초기화</button></div>`
        : `<div class="empty">아직 등록된 할 일이 없습니다. 첫 할 일을 추가해 보세요.</div>`;
    }
    let html = tasktable(list);
    if (state.role === "student") {
      list.forEach((t) => {
        if (t.status !== "확인 대기" || (window.TF_SERVER && t.owner === state.name)) return; // 서버 모드: 본인 작업은 팀원만 확인
        const label = t.owner === state.name ? "확인 시연" : "빠른 확인";
        const rowRx = new RegExp(
          `<tr[^>]*>(?:(?!<\\/tr>)[\\s\\S])*?data-task="${t.id}"(?:(?!<\\/tr>)[\\s\\S])*?<\\/tr>`,
        );
        html = html.replace(rowRx, (rowHtml) =>
          rowHtml.replace(
            /<td>((?:(?!<td[\s>])[\s\S])*?)<\/td><\/tr>$/,
            (_, cell) =>
              `<td><div class="tf-status-cell">${cell}<button type="button" class="tf-rowconfirm-btn" data-iv-confirm-one="${esc(t.id)}">${label}</button></div></td></tr>`,
          ),
        );
      });
    }
    return html;
  }

  function ivBoardControlsHtml() {
    const all = tasks();
    const filtered = ivFilterBoardTasks();
    const waitList = all.filter((t) => t.status === "확인 대기");
    const lateCount = all.filter((t) => t.status === "지연").length;
    const countText =
      filtered.length === all.length
        ? `${all.length}개 작업`
        : `${filtered.length} / ${all.length}개 작업`;
    const filterButtons = ["전체", "나의 할 일", "확인 대기", "지연"]
      .map((f) => {
        const extra =
          f === "확인 대기" && waitList.length
            ? ` <span>(${waitList.length})</span>`
            : f === "지연" && lateCount
              ? ` <span>(${lateCount})</span>`
              : "";
        return `<button class="badge ${filter === f ? "green" : "gray"}" data-filter="${f}">${f}${extra}</button>`;
      })
      .join("");
    const quickBtn =
      state.role === "student" && waitList.length
        ? `<button type="button" class="btn small tf-quickpending-btn" data-iv-pending-queue>${ico("check")} 확인 대기 빠른 처리 (${waitList.length}건)</button>`
        : "";
    return `
      <div class="cardhead"><div><h2>우리 팀의 할 일</h2></div>${btn(ico("plus") + " 할 일 추가", 'data-action="create-task"', "small")}</div>
      <div class="tf-board-controls">
        <div class="tf-tasksearch">
          ${ivSearchIcon()}
          <input type="search" id="tf-task-search" value="${esc(ivTaskQuery)}" placeholder="작업명, 담당자, 내용 키워드 검색..." aria-label="작업 보드 키워드 검색">
          <button type="button" class="iv-clearbtn" data-iv-clear-search aria-label="검색어 지우기" ${ivTaskQuery ? "" : "hidden"}>×</button>
        </div>
        <div class="tf-filterbar">
          <div class="tf-filterpills">${filterButtons}</div>
          <div class="tf-board-right">
            <span class="small muted" data-iv-board-count>${countText}</span>
            ${quickBtn}
          </div>
        </div>
      </div>
      <div data-iv-board-body>${ivBoardTableHtml(filtered, all.length)}</div>
    `;
  }

  function ivRefreshBoardBodyOnly() {
    const bodyWrap = document.querySelector("[data-iv-board-body]");
    const countEl = document.querySelector("[data-iv-board-count]");
    const clearBtn = document.querySelector("[data-iv-clear-search]");
    if (!bodyWrap) return;
    const all = tasks();
    const filtered = ivFilterBoardTasks();
    bodyWrap.innerHTML = ivBoardTableHtml(filtered, all.length);
    if (countEl) {
      countEl.textContent =
        filtered.length === all.length
          ? `${all.length}개 작업`
          : `${filtered.length} / ${all.length}개 작업`;
    }
    if (clearBtn) clearBtn.hidden = !ivTaskQuery;
  }

  if (typeof projectPage === "function") {
    const ivBaseProjectPage = projectPage;
    projectPage = function () {
      const html = ivBaseProjectPage();
      return html.replace(
        /<section class="card"><div class="cardhead"><div><h2>우리 팀의 할 일<\/h2><\/div>[\s\S]*?<\/section>/,
        `<section class="card">${ivBoardControlsHtml()}</section>`,
      );
    };
  }

  function ivOpenPendingQueue(targetId = null) {
    const pending = tasks().filter((t) => t.status === "확인 대기" && !(window.TF_SERVER && t.owner === state.name)); // 서버 모드: 본인 작업 제외
    if (!pending.length) {
      close();
      toast("현재 확인 대기 중인 작업이 없어요.");
      return;
    }
    if (targetId && pending.some((t) => t.id === targetId)) {
      ivQueueTaskId = targetId;
    } else if (!ivQueueTaskId || !pending.some((t) => t.id === ivQueueTaskId)) {
      const peerFirst = pending.find((t) => t.owner !== state.name);
      ivQueueTaskId = (peerFirst || pending[0]).id;
    }
    const t = pending.find((x) => x.id === ivQueueTaskId) || pending[0];
    const isOwn = t.owner === state.name;
    const peers = members.filter((n) => n !== t.owner);
    const comments = (state.comments[t.id] || []).length;
    const queueTabs =
      pending.length > 1
        ? `<div class="iv-queue-tabs" role="tablist" aria-label="확인 대기 작업 목록">${pending
            .map(
              (item, idx) =>
                `<button type="button" class="iv-queue-tab ${item.id === t.id ? "on" : ""}" data-iv-queue-pick="${esc(item.id)}">${idx + 1}. ${esc(item.title)} (${esc(item.owner)})</button>`,
            )
            .join("")}</div>`
        : "";
    const peerPicker = isOwn
      ? `<div class="field" style="margin-top:12px"><label for="iv-checker">확인하는 팀원 · 시연 (내 작업 대리 확인)</label><select id="iv-checker" name="checker">${peers.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join("")}</select></div>`
      : `<input type="hidden" name="checker" value="${esc(state.name)}">`;
    const proofHtml = t.evidence
      ? `<p style="margin-top:6px"><strong>제출 근거:</strong> ${esc(t.evidence)}</p>`
      : `<p style="margin-top:6px">${esc(t.desc || "작업 내용이 등록되어 있어요.")}</p>`;

    dialog = "iv-pending-queue";
    modal(
      `확인 대기 빠른 처리 (${pending.length}건)`,
      `${queueTabs}
      <form id="iv-queue-confirm-form" data-id="${esc(t.id)}">
        <div class="iv-queue-meta">
          ${avatar(t.owner)}
          <strong>${esc(t.owner)}</strong>
          <span>· 마감 ${esc(t.due || "-")}</span>
          <span>· 코멘트 ${comments}건</span>
          ${isOwn ? '<span class="badge blue">내 작업 (팀원 확인 시연)</span>' : '<span class="badge orange">확인 요청 도착</span>'}
        </div>
        <div class="callout">
          <strong>${esc(t.title)}</strong>
          ${proofHtml}
        </div>
        ${peerPicker}
        <div class="field" style="margin-top:14px">
          <label for="iv-confirm-note">빠른 확인 의견</label>
          <div class="iv-chip-row">
            <button type="button" data-iv-note-chip="내용 꼼꼼히 확인했어요! 수고하셨습니다.">내용 확인 완료</button>
            <button type="button" data-iv-note-chip="완료 기준을 모두 충족해 상호 확인합니다.">기준 충족 확인</button>
            <button type="button" data-iv-note-chip="깔끔하게 정리되어 바로 다음 단계 진행 가능해요.">다음 단계 진행 OK</button>
          </div>
          <textarea id="iv-confirm-note" name="note" rows="2" required maxlength="500" placeholder="확인 의견을 입력하거나 위 빠른 문구를 눌러 주세요."></textarea>
        </div>
        <label class="flex small" style="margin-top:10px">
          <input type="checkbox" name="agree" checked required>
          결과물과 작업 내용을 확인했어요.
        </label>
        <div class="formactions" style="margin-top:14px">
          <button type="button" class="btn secondary" data-iv-open-task="${esc(t.id)}">상세 화면 열기</button>
          <button type="submit" class="btn">${pending.length > 1 ? "확인 완료 · 다음 작업 →" : "팀원 확인 완료"}</button>
        </div>
      </form>`,
    );
    document.querySelector("#overlay .modal")?.classList.add("iv-helpmodal");
  }

  /* ===== 3. #10 상단·랜딩 통합 [? 도움말 / FAQ · 문의] 버튼 + 모달 ===== */
  function ivGetOpenFaqIds() {
    if (typeof state !== "undefined" && state?.ui && Array.isArray(state.ui.helpOpenFaqIds)) {
      return state.ui.helpOpenFaqIds;
    }
    return [IV_FAQ[0].id];
  }

  function ivSetFaqOpen(id, isOpen) {
    if (!id) return;
    const valid = new Set(IV_FAQ.map((x) => x.id));
    const cur = ivGetOpenFaqIds().filter((x) => valid.has(x));
    const next = isOpen ? (cur.includes(id) ? cur : [...cur, id]) : cur.filter((x) => x !== id);
    if (typeof state !== "undefined" && state?.ui) {
      state.ui.helpOpenFaqIds = next;
      if (typeof save === "function") save();
    }
  }

  function ivFaqListHtml(q) {
    const key = String(q || "").trim().toLowerCase();
    const matched = IV_FAQ.filter(
      (item) =>
        !key ||
        `${item.cat} ${item.q} ${item.a} ${item.keys}`.toLowerCase().includes(key),
    );
    if (!matched.length) {
      return '<div class="empty" style="padding:22px">일치하는 FAQ가 없어요. [1:1 문의] 탭에서 질문해 보세요.</div>';
    }
    const openIds = new Set(ivGetOpenFaqIds());
    return matched
      .map(
        (item) =>
          `<details class="iv-faqitem" data-iv-faq-id="${esc(item.id)}" ${key || openIds.has(item.id) ? "open" : ""}><summary><span class="iv-faqcat">${esc(item.cat)}</span><span>${esc(item.q)}</span></summary><div class="iv-faqbody">${esc(item.a)}</div></details>`,
      )
      .join("");
  }

  function ivHelpBodyHtml() {
    const tabs = [
      ["faq", "자주 묻는 질문 (FAQ)"],
      ["gestures", "숨은 조작법 · 제스처"],
      ["inquiry", "1:1 문의 · 오류 제보"],
    ];
    const tabBar = `<div class="iv-helptabs" role="tablist">${tabs
      .map(
        ([k, label]) =>
          `<button type="button" role="tab" aria-selected="${ivHelpTab === k}" data-iv-helptab="${k}">${label}</button>`,
      )
      .join("")}</div>`;

    if (ivHelpTab === "faq") {
      return `${tabBar}
        <div class="iv-faqsearch">
          ${ivSearchIcon()}
          <input type="search" id="iv-faq-search" value="${esc(ivFaqQuery)}" placeholder="질문 키워드 검색 (예: 성적, 확인 대기, 채팅, 달력)..." aria-label="FAQ 검색">
          <button type="button" class="iv-clearbtn" data-iv-clear-faq aria-label="FAQ 검색어 지우기" ${ivFaqQuery ? "" : "hidden"}>×</button>
        </div>
        <div class="iv-faqlist" data-iv-faq-list>${ivFaqListHtml(ivFaqQuery)}</div>`;
    }

    if (ivHelpTab === "gestures") {
      return `${tabBar}
        <p class="small muted" style="margin-bottom:12px">놓치기 쉬운 편리한 조작법과 단축 제스처입니다.</p>
        <div class="iv-gestures">${IV_GESTURES.map(
          (g) =>
            `<div class="iv-gesture-card"><div class="iv-gesture-head"><span class="iv-gesture-key">${esc(g.key)}</span><strong>${esc(g.title)}</strong></div><p>${esc(g.desc)}</p></div>`,
        ).join("")}</div>`;
    }

    const list = (typeof state !== "undefined" && state?.ui?.helpInquiries) || [];
    const histHtml = list.length
      ? `<div class="iv-inq-history"><strong class="small">최근 남긴 문의 (${list.length}건)</strong>${list
          .slice()
          .reverse()
          .slice(0, 3)
          .map(
            (row) =>
              `<div class="iv-inq-item"><strong>[${esc(row.cat)}] ${esc(row.title)}</strong><div class="small muted" style="margin-top:2px">${esc(row.at)} · 접수번호 ${esc(row.ticket)} (브라우저 임시 기록)</div></div>`,
          )
          .join("")}</div>`
      : "";

    return `${tabBar}
      <form id="iv-inquiry-form">
        <div class="field">
          <label for="iv-inq-cat">문의 유형</label>
          <select id="iv-inq-cat" name="cat">
            <option value="사용 방법 문의">사용 방법 문의</option>
            <option value="오류 · 버그 신고">오류 · 버그 신고</option>
            <option value="기능 개선 제안">기능 개선 제안</option>
          </select>
        </div>
        <div class="field" style="margin-top:10px">
          <label for="iv-inq-title">제목</label>
          <input id="iv-inq-title" name="title" required maxlength="80" placeholder="예: 확인 대기 작업이 완료로 바뀌지 않아요">
        </div>
        <div class="field" style="margin-top:10px">
          <label for="iv-inq-body">상세 내용</label>
          <textarea id="iv-inq-body" name="body" rows="3" required maxlength="800" placeholder="불편했던 화면이나 오류 상황을 간단히 적어 주세요."></textarea>
        </div>
        <p class="small muted" style="margin-top:8px">안내: 현재 시연 환경에서는 이 브라우저에만 기록되며, 실제 서버·이메일로 전송되지 않습니다.</p>
        <div class="formactions" style="margin-top:12px">
          <button type="button" class="btn secondary" data-action="close">닫기</button>
          <button type="submit" class="btn">문의 남기기</button>
        </div>
      </form>
      ${histHtml}`;
  }

  let ivPrevBodyPaddingRight = null;
  let ivModalLocked = false;

  function ivSyncModalLock() {
    const hasModal = !!document.querySelector("#overlay .modalback");
    if (hasModal === ivModalLocked) return;
    ivModalLocked = hasModal;
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    if (hasModal) {
      const winW = typeof window !== "undefined" ? window.innerWidth || 0 : 0;
      const sbw = Math.max(0, winW - (htmlEl?.clientWidth || 0));
      htmlEl?.classList?.add("iv-modal-open");
      bodyEl?.classList?.add("iv-modal-open");
      if (bodyEl?.style && sbw > 0 && typeof getComputedStyle === "function") {
        ivPrevBodyPaddingRight = bodyEl.style.paddingRight;
        const curPad = parseFloat(getComputedStyle(bodyEl).paddingRight) || 0;
        bodyEl.style.paddingRight = curPad + sbw + "px";
      }
    } else {
      htmlEl?.classList?.remove("iv-modal-open");
      bodyEl?.classList?.remove("iv-modal-open");
      if (bodyEl?.style && ivPrevBodyPaddingRight !== null) {
        bodyEl.style.paddingRight = ivPrevBodyPaddingRight;
        ivPrevBodyPaddingRight = null;
      }
    }
  }

  function ivBindOverlayScrollGuard() {
    const overlayEl = document.getElementById("overlay");
    if (!overlayEl || overlayEl.dataset?.ivScrollBound) return;
    if (overlayEl.dataset) overlayEl.dataset.ivScrollBound = "1";
    if (typeof MutationObserver === "function") {
      new MutationObserver(ivSyncModalLock).observe(overlayEl, { childList: true });
    }
    if (typeof overlayEl.addEventListener === "function") {
      overlayEl.addEventListener(
        "touchmove",
        (e) => {
          if (!document.querySelector("#overlay .modalback")) return;
          if ((e.touches?.length || 0) > 1) return;
          const targetEl = e.target?.nodeType === 1 ? e.target : e.target?.parentElement;
          if (!targetEl?.closest?.("#overlay .modal")) {
            e.preventDefault();
          }
        },
        { passive: false },
      );
    }
  }

  function ivOpenHelpModal(tab = "faq", { preserveWrap = false } = {}) {
    const prevList = document.querySelector("#overlay .modal.iv-helpmodal .iv-faqlist");
    if (prevList) ivFaqScrollTop = prevList.scrollTop;
    ivHelpTab = tab || "faq";
    dialog = "iv-help";
    const existingWrap = preserveWrap
      ? document.querySelector("#overlay .modal.iv-helpmodal [data-iv-helpwrap]")
      : null;
    if (existingWrap) {
      existingWrap.innerHTML = ivHelpBodyHtml();
      const nextList = existingWrap.querySelector(".iv-faqlist");
      if (nextList) nextList.scrollTop = ivFaqScrollTop;
      ivSyncModalLock();
      return;
    }
    ivFaqScrollTop = 0;
    modal("도움말 · FAQ · 문의하기", `<div data-iv-helpwrap>${ivHelpBodyHtml()}</div>`);
    document.querySelector("#overlay .modal")?.classList.add("iv-helpmodal");
    ivSyncModalLock();
  }

  /* ===== 4. shell / landing에 버튼 및 사이드바 제스처 팁 삽입 ===== */
  if (typeof shell === "function") {
    const ivBaseShell = shell;
    shell = function (content, route) {
      let html = ivBaseShell(content, route);
      html = html.replace(
        '<button class="role-switch"',
        ivHelpBtnHtml() + '<button class="role-switch"',
      );
      const sideTipHtml = state.ui?.sideTipDismissed
        ? ""
        : `<div class="tf-sidetip-row"><button type="button" class="tf-sidetip" data-iv-help="gestures" title="숨은 단축 조작법 안내 보기"><span class="tf-sidetip-dot" aria-hidden="true">?</span><span class="navtext">빈 공간 0.4초 꾹 · 경계선 드래그로 접기</span></button><button type="button" class="tf-sidetip-close" data-iv-dismiss-sidetip aria-label="제스처 안내 닫기" title="안내 닫기">×</button></div>`;
      html = html.replace(
        '<div class="sidecallout">',
        sideTipHtml + '<div class="sidecallout">',
      );
      return html;
    };
  }

  if (typeof landing === "function") {
    const ivBaseLanding = landing;
    landing = function () {
      return ivBaseLanding().replace(
        '<button data-action="about">',
        ivHelpBtnHtml() + '<button data-action="about">',
      );
    };
  }

  /* ===== 5. render 래핑 (#8 기본 접힘 초기화 보장) ===== */
  if (typeof render === "function") {
    const ivBaseRender = render;
    render = function () {
      ivEnsureDefaults();
      return ivBaseRender.apply(this, arguments);
    };
  }

  /* ===== 6. 사이드바 꾹 누르기 촉각 힌트 (라이브 툴팁) ===== */
  let holdHintTimer = null;
  let holdHintStart = null;
  function clearHoldHint() {
    if (holdHintTimer) {
      clearTimeout(holdHintTimer);
      holdHintTimer = null;
    }
    holdHintStart = null;
    document.getElementById("iv-hold-tip")?.remove();
  }
  document.addEventListener("pointerdown", (e) => {
    if (innerWidth <= 600 || e.button !== 0) return;
    const sidebar = e.target.closest(".sidebar");
    if (!sidebar || e.target.closest("[data-side-resize],button,a,input,select,textarea")) return;
    clearHoldHint();
    holdHintStart = { x: e.clientX, y: e.clientY };
    holdHintTimer = setTimeout(() => {
      if (!holdHintStart) return;
      const tip = document.createElement("div");
      tip.id = "iv-hold-tip";
      tip.className = "iv-hold-tip";
      tip.textContent =
        state.ui?.side === "mini"
          ? "계속 누르면 사이드바가 펼쳐져요"
          : "계속 누르면 사이드바가 접혀요 (0.4초)";
      tip.style.left = Math.min(holdHintStart.x, 220) + "px";
      tip.style.top = holdHintStart.y + "px";
      document.body.appendChild(tip);
    }, 150);
  });
  document.addEventListener("pointermove", (e) => {
    if (holdHintStart && Math.hypot(e.clientX - holdHintStart.x, e.clientY - holdHintStart.y) > 6) {
      clearHoldHint();
    }
  });
  document.addEventListener("pointerup", clearHoldHint);
  document.addEventListener("pointercancel", clearHoldHint);

  /* ===== 7. 이벤트 핸들링 ===== */
  document.addEventListener(
    "click",
    (e) => {
      const clearSearch = e.target.closest("[data-iv-clear-search]");
      if (clearSearch) {
        e.preventDefault();
        e.stopImmediatePropagation();
        ivTaskQuery = "";
        const inp = document.getElementById("tf-task-search");
        if (inp) {
          inp.value = "";
          inp.focus();
        }
        ivRefreshBoardBodyOnly();
        return;
      }
      const resetBoard = e.target.closest("[data-iv-reset-board]");
      if (resetBoard) {
        e.preventDefault();
        e.stopImmediatePropagation();
        ivTaskQuery = "";
        filter = "전체";
        render();
        return;
      }
      const pendingBtn = e.target.closest("[data-iv-pending-queue]");
      if (pendingBtn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        ivOpenPendingQueue(null);
        return;
      }
      const rowConfirm = e.target.closest("[data-iv-confirm-one]");
      if (rowConfirm) {
        e.preventDefault();
        e.stopImmediatePropagation();
        ivOpenPendingQueue(rowConfirm.dataset.ivConfirmOne);
        return;
      }
      const openTaskBtn = e.target.closest("[data-iv-open-task]");
      if (openTaskBtn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const tid = openTaskBtn.dataset.ivOpenTask;
        const found = state.tasks.find((x) => x.id === tid);
        close();
        if (found) {
          taskId = found.id;
          projectId = found.project;
          state.growthSelected = projectId;
          save();
          go("task");
        }
        return;
      }
      const qPick = e.target.closest("[data-iv-queue-pick]");
      if (qPick) {
        e.preventDefault();
        e.stopImmediatePropagation();
        ivOpenPendingQueue(qPick.dataset.ivQueuePick);
        return;
      }
      const noteChip = e.target.closest("[data-iv-note-chip]");
      if (noteChip) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const ta = document.getElementById("iv-confirm-note");
        if (ta) {
          ta.value = noteChip.dataset.ivNoteChip;
          ta.focus();
        }
        return;
      }
      const dismissSideTip = e.target.closest("[data-iv-dismiss-sidetip]");
      if (dismissSideTip) {
        e.preventDefault();
        e.stopImmediatePropagation();
        state.ui.sideTipDismissed = true;
        if (typeof save === "function") save();
        render();
        toast("안내를 닫았어요. 상단 [? 도움말]에서 언제든 다시 볼 수 있어요.");
        return;
      }
      const helpBtn = e.target.closest("[data-iv-help]");
      if (helpBtn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        ivOpenHelpModal(helpBtn.dataset.ivHelp || "faq");
        return;
      }
      const helpTab = e.target.closest("[data-iv-helptab]");
      if (helpTab) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const nextTab = helpTab.dataset.ivHelptab;
        ivOpenHelpModal(nextTab, { preserveWrap: true });
        document.querySelector(`[data-iv-helptab="${nextTab}"]`)?.focus();
        return;
      }
      const faqSummary = e.target.closest(".iv-faqitem > summary");
      if (faqSummary) {
        const details = faqSummary.closest(".iv-faqitem");
        const id = details?.dataset.ivFaqId;
        if (id && !ivFaqQuery.trim()) {
          ivSetFaqOpen(id, !details.open);
        }
        return;
      }
      const clearFaq = e.target.closest("[data-iv-clear-faq]");
      if (clearFaq) {
        e.preventDefault();
        e.stopImmediatePropagation();
        ivFaqQuery = "";
        const inp = document.getElementById("iv-faq-search");
        const box = document.querySelector("[data-iv-faq-list]");
        if (inp) {
          inp.value = "";
          inp.focus();
        }
        if (box) box.innerHTML = ivFaqListHtml("");
        clearFaq.hidden = true;
      }
    },
    true,
  );

  document.addEventListener("input", (e) => {
    if (e.target.id === "tf-task-search") {
      ivTaskQuery = e.target.value;
      ivRefreshBoardBodyOnly();
      return;
    }
    if (e.target.id === "iv-faq-search") {
      ivFaqQuery = e.target.value;
      const box = document.querySelector("[data-iv-faq-list]");
      const clr = document.querySelector("[data-iv-clear-faq]");
      if (box) box.innerHTML = ivFaqListHtml(ivFaqQuery);
      if (clr) clr.hidden = !ivFaqQuery;
    }
  });

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && e.target?.id === "tf-task-search" && ivTaskQuery) {
        e.stopPropagation();
        ivTaskQuery = "";
        e.target.value = "";
        ivRefreshBoardBodyOnly();
      } else if (e.key === "Escape" && e.target?.id === "iv-faq-search" && ivFaqQuery) {
        e.stopPropagation();
        ivFaqQuery = "";
        e.target.value = "";
        const box = document.querySelector("[data-iv-faq-list]");
        const clr = document.querySelector("[data-iv-clear-faq]");
        if (box) box.innerHTML = ivFaqListHtml("");
        if (clr) clr.hidden = true;
      }
    },
    true,
  );

  document.addEventListener(
    "submit",
    (e) => {
      const f = e.target;
      if (f.id === "iv-queue-confirm-form") {
        e.preventDefault();
        e.stopImmediatePropagation();
        const t = state.tasks.find((x) => x.id === f.dataset.id);
        const data = Object.fromEntries(new FormData(f));
        const note = String(data.note || "").trim();
        const checker = data.checker || state.name;
        if (!t || !note) return toast("간단한 확인 의견을 입력해 주세요.");
        const now = new Date().toISOString();
        if (!registerTaskCheck(t, checker, now)) return toast("이미 처리했거나 확인할 수 없는 작업입니다.");
        t.confirmationDemo = t.owner === state.name;
        state.comments[t.id] ??= [];
        state.comments[t.id].push({
          name: checker,
          text: "[상호 확인] " + note,
          time: "방금",
        });
        event(`${t.title} · ${checker}의 팀원 확인 완료`, checker);
        if (typeof save === "function") save();

        const nextList = tasks().filter((x) => x.status === "확인 대기");
        if (nextList.length) {
          ivQueueTaskId = nextList[0].id;
          render();
          ivOpenPendingQueue(ivQueueTaskId);
          toast(`✓ '${t.title}' 확인 완료! 다음 대기 작업(${nextList.length}건 남음)으로 이동했어요.`);
        } else {
          ivQueueTaskId = null;
          close();
          render();
          if (typeof confetti === "function") confetti();
          toast("모든 확인 대기 작업을 처리했어요!");
        }
        return;
      }

      if (f.id === "iv-inquiry-form") {
        e.preventDefault();
        e.stopImmediatePropagation();
        const data = Object.fromEntries(new FormData(f));
        const title = String(data.title || "").trim();
        const body = String(data.body || "").trim();
        if (!title || !body) return toast("문의 제목과 내용을 입력해 주세요.");
        state.ui.helpInquiries ??= [];
        const ticket = "TF-" + String(Date.now()).slice(-4);
        state.ui.helpInquiries.push({
          cat: data.cat || "사용 방법 문의",
          title,
          body,
          ticket,
          at: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
        });
        if (typeof save === "function") save();
        ivOpenHelpModal("inquiry", { preserveWrap: true });
        toast(`문의를 기록했어요 (${ticket} · 시연 환경 임시 저장)`);
      }
    },
    true,
  );

  ivEnsureDefaults();
  ivBindOverlayScrollGuard();
  ivSyncModalLock();
  render();
})();
