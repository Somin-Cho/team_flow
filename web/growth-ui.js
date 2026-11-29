/* Growth experience; loaded before app.js, called after its state is initialized. */
const ROLE_MISSIONS = {
  '자료조사': ['출처를 포함한 조사 자료 공유', '조사 내용을 비교표로 정리'],
  '디자인': ['화면·캐릭터 초안 공유', '피드백을 반영한 수정안 등록'],
  '개발': ['담당 기능의 작동 화면 공유', '오류 수정 및 확인 결과 등록'],
  '발표': ['발표 구성안·대본 공유', '리허설 후 수정본 등록'],
  '팀장·일정 관리': ['팀 역할표·일정표 공유', '중간 점검과 일정 조정 기록'],
};
let growthScope = '', growthTimer = null;
function floProfile(pid = project().id, name = state.name) { return FlowGrowth.profile(state, pid, name); }
function floTeam(pid = project().id) { return FlowGrowth.team(state, pid); }
function growthRoster(pid = project().id) {
  const p = state.projects.find(p => p.id === pid);
  if (p?.members) return [...p.members];
  const known = { p1: ['김우진','박세린','조소민'], p2: ['김우진','최하람','송유나'], p5: ['김우진','정해솔','권나래'] };
  return known[pid] || ['김우진','박세린','조소민'];
}
function growthStatus(pid = project().id, name = state.name) { return FlowGrowth.status(state, pid, name, growthRoster(pid)); }
function growthCourse() {
  const found = COURSE_SEED.find(c => c.name === project().course);
  return found ? courseById(found.id) : { ...courseById('c1'), name: project().course, term: project().term || CUR_TERM };
}
function growthEnsure() {
  if (!state.projects.some(p => p.id === projectId)) projectId = state.projects[0].id;
  if ((project().term || CUR_TERM) !== (state.term || CUR_TERM)) {
    const inTerm = state.projects.find(p => (p.term || CUR_TERM) === (state.term || CUR_TERM));
    if (inTerm) projectId = inTerm.id;
  }
  if (!state.growthSelected) state.growthSelected = projectId;
  members = growthRoster();
  if (!members.includes(state.name) && state.role === 'student') {
    project().members = [...members, state.name];
    members = growthRoster();
  }
  const scope = project().id + '|' + state.name;
  if (growthScope !== scope) {
    clearTimeout(growthTimer);
    floPreview = null;
    growthScope = scope;
  }
  const p = floProfile(), s = growthStatus();
  let changed = false;
  if (s.level > p.level) {
    for (let l = p.level + 1; l <= s.level; l++) p.history.push({ level: l, at: new Date().toISOString(), reason: FlowGrowth.reasons[l] });
    p.level = s.level;
    changed = true;
  }
  for (const r of FlowGrowth.eligibility(state, project().id, state.name, members)) {
    if (r.eligible) {
      if (!p.rewards[r.id]) {
        p.rewards[r.id] = { at: new Date().toISOString(), reason: r.reason, count: r.totalCount };
        changed = true;
      } else if (p.rewards[r.id].count !== r.totalCount || p.rewards[r.id].streak) {
        delete p.rewards[r.id].streak;
        p.rewards[r.id].count = r.totalCount;
        changed = true;
      }
    }
  }
  state.growthSelected = projectId;
  applyGrowthMotion();
  if (changed) save();
}
function applyGrowthMotion() {
  // 사용자 설정 없이 기기의 '동작 줄이기' 접근성 설정만 따릅니다.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.dataset.motion = reduced ? 'reduced' : 'on';
  if (reduced && window.FlowMotion) FlowMotion.cancel();
}
function growthMotionCard() { return ''; }
function growthSelect(pid, route = 'summary') {
  if (!state.projects.some(p => p.id === pid)) return;
  captureDraft();
  clearTimeout(growthTimer);
  close();
  projectId = pid;
  state.growthSelected = pid;
  floPreview = null;
  if (typeof catmeReview !== 'undefined') { catmeReview = false; catmeStep = 0; }
  save();
  go(route);
}
function growthPicker() {
  return `<div class="growth-picker"><div><span class="eyebrow">PROJECT COMPANION</span></div><label><span class="sr-only">플로 프로젝트 선택</span><select data-growth-project aria-label="플로 프로젝트 선택">${state.projects.filter(p => (p.term || CUR_TERM) === (state.term || CUR_TERM)).map(p => `<option value="${esc(p.id)}" ${p.id === project().id ? 'selected' : ''}>${esc(p.course)} · ${esc(p.team)}</option>`).join('')}</select></label></div>`;
}
function growthNext(lv = floLevel()) {
  if (lv >= 4) return '모든 성장 단계를 만났어요. 함께한 기록을 돌아보세요.';
  return growthStatus().checks.filter(c => c.level <= lv + 1 && !c.done).map(c => c.label).join(' · ') || '미션을 확인하고 다음 단계로 함께 가요.';
}
function growthSummary() {
  const p = floProfile(), s = growthStatus(), real = s.level, lv = real, L = FLO_LEVELS[lv - 1];
  const target = Math.min(real + 1, 4);
  const next = s.checks.filter(c => c.level === target || (c.level < target && !c.done));
  const actionLabels = {plan:'역할·미션 정하기', mission:'내 미션 보러 가기', 'mid-evaluation':'중간평가 작성', 'peer-confirm':'팀원 작업 보러 가기', final:'최종 결과물 등록', evaluation:'최종평가 작성'};
  const stepLabels = ['함께 시작', '첫 기여', '함께 협력', '끝까지 완성'];
  return head('나의 플로', '미션으로 자라고, 동료가 인정한 강점으로 꾸며요.', `<div class="final-head-actions">${btn('성장 기준 보기', 'data-growth-guide', 'secondary')}${btn('이력 내려받기', 'data-action="export"', 'secondary')}</div>`) + growthPicker() + growthProjectOverview() +
    (project().rehearsal ? '<div class="growth-demo-note">발표 연습 공간 · 이 공간의 미션과 동료 응답은 시연 데이터예요. 실제 프로젝트와 별도로 저장됩니다.</div>' : '') +
    `<div class="growth-layout"><div class="stack"><section class="card flocard growth-hero"><div class="cardhead"><div><span class="eyebrow">${esc(project().team)} · ${esc(p.role || '역할을 정해 주세요')}</span><h2 class="floname">${fname()} <button class="renamebtn" data-action="rename" aria-label="이름 바꾸기">✎</button></h2></div><span class="growth-level">LV.${lv}<small>${L.name}</small></span></div><div class="scenewrap">${hungryBubble()}${floScene(lv, { face: lv >= 3 ? 'happy' : 'calm', size: wornDeco() ? 275 : 250, deco: wornDeco() })}</div><div class="flosteps" aria-label="성장 단계">${FLO_LEVELS.map(l => `<div class="flostep ${l.n === lv ? 'current' : l.n < real ? 'done' : 'locked'}" ${l.n === lv ? 'aria-current="step"' : ''}><span>LV.${l.n}</span><strong>${l.n > real ? ico('lock') + ' 미달성' : l.name}</strong><small>${l.n > real ? stepLabels[l.n - 1] : l.n === real ? '지금 모습' : '달성 기록'}</small></div>`).join('')}</div><div class="growth-note">레벨은 미션·협업 달성 기록이며 성적과 무관합니다.</div></section>${growthRewards()}${growthPlanCard()}</div><div class="stack"><section class="card growth-missions"><span class="eyebrow">${real === 4 ? 'COMPLETE' : 'NEXT LEVEL'}</span><h2>${real === 4 ? '최종 레벨 달성' : `LV.${real + 1} ${FLO_LEVELS[real].name}이 되려면`}</h2><div class="growth-checks">${next.map(c => `<div data-check-key="${c.level}-${c.action}" class="growth-check ${c.done ? 'complete' : ''}"><span class="growth-checkmark">${c.done ? '✓' : '○'}</span><div><strong>${c.level < target ? '<small class="growth-prerequisite">이전 단계에서 남은 조건</small>' : ''}${c.label}</strong>${c.count ? `<small>${c.count} 완료</small>` : ''}</div>${!c.done ? `<button class="textbtn" data-growth-action="${c.action}">${actionLabels[c.action]} →</button>` : ''}</div>`).join('')}</div><details class="growth-rules"><summary>레벨별 성장 조건 모두 보기</summary>${[2,3,4].map(l => `<p><b>LV.${l} ${FLO_LEVELS[l-1].name}</b><br>${s.checks.filter(c => c.level === l).map(c => c.label).join('<br>')}</p>`).join('')}<p>이전 단계 조건도 충족해야 해요. 댓글 개수·평가 점수는 레벨에 더해지지 않아요.</p></details></section>${growthReviewTools()}${growthMotionCard()}<section class="card"><h2>레벨 이력</h2>${p.history.length ? p.history.slice().reverse().map(h => `<div class="growth-history"><span>✦</span><div><strong>LV.${h.level} ${FLO_LEVELS[h.level-1].name}</strong><small>${esc(new Date(h.at).toLocaleString('ko-KR'))}</small><p class="growth-history-reason">${esc(h.reason || '이전 성장 기준으로 달성한 기록이에요. 달성한 레벨은 유지돼요.')}</p></div></div>`).join('') : ''}</section></div></div>`;
}
function growthPlanCard() {
  const p = floProfile(), s = growthStatus();
  return `<section class="card"><div class="cardhead"><div><span class="eyebrow">MY ROLE & MISSIONS</span><h2>내 역할 미션</h2></div><span class="badge ${p.agreedAt ? 'green' : 'gray'}">${esc(p.role || '아직 정하지 않았어요')}</span></div>${p.agreedAt ? `<div class="growth-tasklist">${s.missions.map(t => `<button data-task="${esc(t.id)}"><span><strong>${esc(t.title)}</strong><small>${esc(t.due)}까지 · ${FlowGrowth.evidence(t) ? '결과 근거 등록됨' : '결과 근거가 필요해요'}</small>${t.criteria ? `<small class="mission-criteria-summary">완료 기준 · ${esc(t.criteria)}</small>` : ''}</span>${badge(t.status)}</button>`).join('')}</div>` : `<div class="formactions">${btn('역할과 미션 정하기', 'data-growth-action="plan"')}</div>`}<div class="growth-note">결과 근거 등록 → 다른 팀원 확인 → 미션 완료. 본인의 확인과 반복 댓글은 성장에 반영되지 않아요.</div></section>`;
}
function growthRewards() {
  const p = floProfile(), rows = FlowGrowth.eligibility(state, project().id, state.name, growthRoster());
  const needed = rows[0]?.needed || 1, wornList = String(wornDeco() || '').split(',').filter(Boolean);
  const wornLabel = wornList.length ? wornList.map(id => FlowGrowth.rewards.find(r => r.id === id)?.name).filter(Boolean).join(' · ') : '꾸미기 전의 플로';
  return `<section class="card wardrobe"><div class="cardhead"><div><span class="eyebrow">ITEMS</span><h2>동료가 발견한 나의 강점 아이템</h2></div><span class="badge green">${rows.filter(r => p.rewards[r.id]).length} / ${rows.length}</span></div>${rows.some(r => p.rewards[r.id]) ? `<div class="wardrobe-fitting"><div class="wardrobe-fit-char">${floSVG(floLevel(), {size:120, deco:wornDeco(), face:"calm"})}</div><div><span class="eyebrow">지금 착용한 아이템</span><strong>${wornLabel}</strong><p>여러 아이템을 함께 착용해 볼 수 있어요.</p></div></div>` : ''}<div class="growth-rewards">${rows.map(r => {
    const owned = !!(p.rewards[r.id] || r.eligible), count = Math.max(r.totalCount || 0, p.rewards[r.id]?.count || 0), worn = wornList.includes(r.id), egg = floLevel() === 1;
    return `<article class="growth-reward ${r.palette} ${owned ? 'owned' : ''} ${worn ? 'worn' : ''}" data-reward-id="${r.id}"><div class="reward-status">${worn ? '✓ 착용 중' : owned ? `소장${count ? ` · ${count}명 인정` : ''}` : '획득 전'}</div><div class="growth-reward-art">${rewardArt(r.id, 96)}</div><span class="eyebrow">${r.area}</span><h3>${r.name}</h3>${owned ? `<p class="reward-earned-reason"><span>받은 이유</span>${r.reason}</p>` : ''}<button class="btn ${worn ? '' : 'secondary'} small" data-deco="${worn ? 'off:' + r.id : r.id}" ${!owned || egg ? 'disabled' : ''}>${!owned ? '평가 후 지급' : egg ? '부화 후 착용' : worn ? '벗기' : '착용하기'}</button><button class="reward-detail" data-reward-detail="${r.id}">획득 조건 ${ico('arrow')}</button></article>`;
  }).join('')}</div><div class="growth-note">기말(최종) 동료평가에서 팀원이 선택하면 바로 지급돼요. (현재 팀 기준 ${needed}명 이상 선택 시 획득)</div><details class="growth-rules"><summary>아이템 지급 기준 자세히 보기</summary><p>기말(최종) 동료평가에서 팀원이 1인당 최대 3개까지 고르는 칭찬 아이템과 1:1로 연결돼 있어요. 점수와는 무관하게 팀원이 해당 아이템을 선택해 주면 즉시 지급됩니다.</p><p>2~3인 팀은 팀원 1명 이상, 4인 이상 팀은 서로 다른 팀원 2명 이상이 선택하면 획득할 수 있어요.</p><p>레벨은 미션·상호 확인·평가 제출로 오르며, 아이템은 동료의 강점 인정으로 얻어요. 누가 골랐는지는 공개하지 않아요.</p></details></section>`;
}
function rewardDetail(id) {
  const r = FlowGrowth.eligibility(state, project().id, state.name, growthRoster()).find(r => r.id === id);
  if (!r) return;
  const owned = !!(floProfile().rewards[id] || r.eligible);
  modal(r.name, `<div class="reward-detail-stage ${r.palette}">${rewardArt(id, 200)}</div><span class="eyebrow">${r.area}</span><h3 style="margin:12px 0">${r.story}</h3><p class="small muted">${owned ? r.reason : '기말(최종) 동료평가에서 팀원이 연결된 칭찬을 선택하면 받을 수 있는 아이템이에요.'}</p><div class="callout" style="margin-top:20px"><strong>${owned ? '이 팀플에서 획득했어요' : '이렇게 받을 수 있어요'}</strong><p>기말(최종) 동료평가에서 팀원이 나에게 이 아이템을 골라주면 바로 지급돼요. (2~3인 팀 1명 이상 · 4인 이상 팀 서로 다른 팀원 2명 이상)</p><p>${owned ? '한 번 획득한 아이템은 이 프로젝트에 남아요.' : r.pending}</p></div><div class="formactions">${btn('확인', 'data-action="close"')}</div>`);
}
function growthDemoCard() {
  return `<section class="card growth-demo"><span class="eyebrow">PRESENTATION STUDIO</span><h2>발표 연습</h2><p class="small muted">${project().rehearsal ? '아래 버튼은 이 연습 공간의 샘플 미션·평가를 다시 구성해요.' : '별도의 연습 프로젝트에서 미션 달성과 보상을 보여줄 수 있어요.'}</p><div class="formactions wrap">${project().rehearsal ? [1,2,3,4].map(l => btn(`LV.${l} 상태 만들기`, `data-growth-demo="${l}"`, 'secondary small')).join('') : btn('발표 연습 공간 열기', 'data-growth-action="studio"', 'secondary')}${project().rehearsal ? btn('최종 평가 마감 · 보상 시연', 'data-growth-action="close-demo"', 'small') : ''}</div></section>`;
}
function growthPlanRows(){return [...document.querySelectorAll('#growth-plan-form .mission-form-group')].map(n=>({title:n.querySelector('[data-plan-title]').value.trim(),due:n.querySelector('[data-plan-due]').value,criteria:n.querySelector('[data-plan-criteria]').value.trim()}));}
function growthPlanField(row={}){
  const i='plan-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
  return `<fieldset class="mission-form-group"><legend>추가한 미션</legend><div class="growth-plan-row"><div class="field"><label for="${i}-title">완성할 결과물</label><input id="${i}-title" data-plan-title required maxlength="100" value="${esc(row.title||'')}" placeholder="예: 인터뷰 결과 정리"></div><div class="field"><label for="${i}-due">기한</label><input id="${i}-due" data-plan-due type="date" required value="${esc(row.due||project().due||'')}"></div></div><div class="field"><label for="${i}-criteria">완료 기준 · 무엇을 확인하나요?</label><textarea id="${i}-criteria" data-plan-criteria required maxlength="600" placeholder="팀원이 무엇을 확인하면 완료인지 적어 주세요.">${esc(row.criteria||'')}</textarea></div><button type="button" class="textbtn" data-plan-action="remove">이 미션 삭제</button></fieldset>`;
}
function growthPlanCount(){
  const count=document.querySelectorAll('#growth-plan-form .mission-form-group').length;
  document.getElementById('plan-empty').hidden=count>0;
  document.getElementById('plan-count').textContent=count+'개 추가됨 · 한 번에 3개까지 정할 수 있어요.';
  document.querySelectorAll('[data-plan-action="add"],[data-plan-action="example"]').forEach(n=>n.disabled=count>=3);
  document.querySelector('#growth-plan-form [type="submit"]').disabled=count<1;
}
function growthPlanModal() {
  const p=floProfile(), adding=!!p.agreedAt;
  if(adding && p.missionIds.length>=6){toast('미션은 한 프로젝트에 6개까지 정할 수 있어요.');return;}
  dialog='growth-plan';
  const draft=adding?{rows:[]}:(p.planDraft||{rows:[]}),role=draft.role||p.role||'';
  modal(adding?'미션 추가하기':'내 미션 정하기',`<form id="growth-plan-form" data-adding="${adding?'1':''}"><p class="small muted">${adding?'프로젝트를 하다 보면 맡는 일이 바뀌기도 해요. 새로 맡은 일을 미션으로 더하세요.':'이번 팀플에서 끝낼 결과물을 미션으로 적어 주세요. 역할은 정하지 않아도 돼요.'}</p><div class="field"><label for="growth-role">내 역할 <span class="muted">(선택)</span></label><select id="growth-role" name="role" data-growth-role><option value="">정하지 않음</option>${Object.keys(ROLE_MISSIONS).map(r=>`<option ${r===role?'selected':''}>${r}</option>`).join('')}</select><small class="muted">역할과 상관없이 어떤 미션이든 추가할 수 있어요.</small></div><p id="plan-empty" class="mission-form-note">아직 추가한 미션이 없어요. 직접 쓰거나 예시를 가져오세요.</p><div id="plan-fields" class="stack">${draft.rows.map(growthPlanField).join('')}</div><div class="final-head-actions"><button type="button" class="btn secondary" data-plan-action="add">＋ 미션 추가</button><button type="button" class="btn secondary" data-plan-action="example">예시 가져오기</button></div><p id="plan-count" class="small muted" role="status"></p><label class="growth-agree"><input type="checkbox" name="agreed" required> 팀원들과 미션·완료 기준·기한을 이야기했어요.</label><div class="formactions">${adding?'':'<button type="button" class="btn secondary" data-plan-action="draft">임시 저장</button>'}<button type="submit" class="btn">${adding?'미션 추가':'미션 등록'}</button></div></form>`);
  growthPlanCount();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-plan-action]');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  const a=b.dataset.planAction,f=document.getElementById('growth-plan-form'),role=f.elements.role.value;
  if(a==='draft'){
    const p=floProfile();p.role=role;p.planDraft={role,rows:growthPlanRows()};save();close();render();toast('작성한 내용을 임시 저장했어요. 나중에 이어서 쓸 수 있어요.');return;
  }
  if(a==='remove'){b.closest('fieldset').remove();growthPlanCount();return;}
  if(growthPlanRows().length>=3)return;
  let row={};
  if(a==='example'){
    
    const titles=growthPlanRows().map(r=>r.title).concat(growthStatus().missions.map(t=>t.title));
    const pool=(ROLE_MISSIONS[role]?[role]:Object.keys(ROLE_MISSIONS)).flatMap(r=>ROLE_MISSIONS[r].map((t,k)=>({title:t,criteria:ROLE_CRITERIA[r][k]})));
    const pick=pool.find(x=>!titles.includes(x.title));
    if(!pick)return toast('예시를 모두 가져왔어요. 미션 추가로 직접 써 주세요.');
    row=pick;
  }
  document.getElementById('plan-fields').insertAdjacentHTML('beforeend',growthPlanField(row));growthPlanCount();
  document.querySelector('#plan-fields fieldset:last-child input')?.focus();
},true);
function growthEvidenceModal(t) {
  dialog = 'growth-evidence';
  modal('완료 근거 남기기', `<form id="growth-evidence-form" data-task="${esc(t.id)}"><p><strong>${esc(t.title)}</strong></p>${growthAcceptance(t)}<div class="field"><label for="growth-evidence">결과물 설명·공유 링크 또는 활동 근거</label><textarea id="growth-evidence" name="evidence" required maxlength="2000" placeholder="무엇을 완성했는지와 팀원이 확인할 수 있는 자료·위치를 구체적으로 적어 주세요.">${esc(t.evidence || '')}</textarea></div><p class="small muted">결과를 짧게 설명해 주세요. 최소 글자 수 제한은 없어요. 파일은 작업 화면의 결과물 영역에 첨부할 수 있어요.</p><div class="formactions">${btn('취소', 'data-action="close"', 'secondary')}<button class="btn">근거 저장 · 팀원 확인 요청</button></div></form>`);
}
function growthConfirmModal(t, demo = false) {
  if (!t || t.status !== '확인 대기') return toast('제출된 작업만 확인할 수 있어요.');
  if (!demo && (t.owner === state.name || !members.includes(state.name))) return toast('다른 팀원의 작업만 확인할 수 있어요.');
  dialog = 'growth-confirm';
  modal(demo ? '다른 팀원 확인 · 시연' : '작업 결과 확인', `<form id="growth-confirm-form" data-task="${esc(t.id)}" data-demo="${demo ? '1' : '0'}"><div class="callout"><strong>${esc(t.title)}</strong><p>${esc(t.evidence || t.desc || t.title)}</p></div>${growthAcceptance(t)}${demo ? `<div class="field"><label for="confirm-by">확인하는 팀원 · 시연</label><select id="confirm-by" name="by">${members.filter(n => n !== t.owner).map(n => `<option>${esc(n)}</option>`).join('')}</select></div>` : ''}<div class="field"><label for="growth-confirm-note">확인 의견</label><textarea id="growth-confirm-note" name="note" required maxlength="1000" placeholder="완료 기준을 충족한 부분을 구체적으로 적어 주세요."></textarea></div><label class="growth-agree"><input type="checkbox" required> 결과 근거와 완료 기준을 확인했어요.</label><p class="small muted">${demo ? '다른 사람의 실제 응답이 아닌, 이 브라우저 안에서의 확인 시연입니다.' : '이 브라우저에 확인 기록을 저장해요.'}</p><div class="formactions">${btn('취소', 'data-action="close"', 'secondary')}<button class="btn">확인 완료</button></div></form>`);
}
function growthPeerTasks() {
  const list = tasks().filter(t => t.owner !== state.name && members.includes(t.owner));
  const pending = list.filter(t => FlowGrowth.evidence(t) && t.status === '확인 대기');
  modal('팀원 작업 확인하기', `${pending.length ? `<div class="growth-tasklist">${pending.map(t => `<button data-growth-peer-task="${esc(t.id)}"><span><strong>${esc(t.title)}</strong><small>${esc(t.owner)} · 결과 근거 등록됨</small></span><span>확인하러 가기 →</span></button>`).join('')}</div>` : '<div class="growth-peer-empty"><strong>지금 확인을 기다리는 작업이 없어요.</strong><p>팀원이 결과 근거를 등록하고 확인을 요청하면 여기에 나타나요. 먼저 작업 보드에서 진행 상황을 살펴보세요.</p></div>'}<div class="formactions">${btn('작업 보드 보기','data-growth-action="board"','secondary')}${btn('닫기','data-action="close"','secondary')}</div>`);
}
function growthOpenEvaluation(phase) {
  captureDraft(); close(); evalPhase = phase;
  evalMember = members.find(n => n !== state.name);
  if (typeof catmeReview !== 'undefined') { catmeReview = false; catmeStep = 0; }
  go('evaluation');
}
function growthFeedbackModal() {
  const list = tasks().filter(t => t.owner !== state.name && FlowGrowth.evidence(t));
  if (!list.length) { modal('피드백할 결과물을 기다려요', '<p>다른 팀원이 결과 근거를 등록하면 피드백을 남길 수 있어요. 작업 보드에서 팀원의 결과물을 먼저 확인해 주세요.</p><div class="formactions">' + btn('작업 보드 보기','data-growth-action="board"','secondary') + '</div>'); return; }
  dialog = 'growth-feedback';
  modal('팀원에게 구체적 피드백 남기기', `<form id="growth-feedback-form"><div class="field"><label for="feedback-task">팀원 결과물</label><select id="feedback-task" name="task">${list.map(t => `<option value="${esc(t.id)}">${esc(t.owner)} · ${esc(t.title)}</option>`).join('')}</select></div><div class="field"><label for="growth-feedback">좋았던 점·수정 제안</label><textarea id="growth-feedback" name="text" required maxlength="1000" placeholder="예: 비교표에 출처와 조사 날짜를 넣으면 팀에서 더 쉽게 검토할 수 있겠어요."></textarea></div><div class="formactions">${btn('취소', 'data-action="close"', 'secondary')}<button class="btn">피드백 남기기</button></div></form>`);
}
function growthReviewTools() {
  const roster = growthRoster(), submitted = roster.filter(n => growthStatus(project().id, n).checks.find(c => c.action === 'evaluation').done).length;
  return `<section class="card"><div class="cardhead"><h2>팀 마무리</h2><span class="badge ${floTeam().closedAt ? 'green' : 'gray'}">${floTeam().closedAt ? '최종 평가 마감' : '최종 평가 진행 전·중'}</span></div><p class="small muted">${floTeam().finalArtifact ? '✓ ' + esc(floTeam().finalArtifact.title) + ' · 제출 기록 있음' : ''}</p><div class="formactions">${btn(floTeam().finalArtifact ? '최종 결과물 기록 보기' : '최종 결과물 등록', 'data-growth-action="final-record"', 'secondary small')}${btn('내 최종 평가 작성', 'data-growth-action="evaluation"', 'secondary small')}</div><details class="growth-rules"><summary>동료평가·보상 연결 시연</summary><p>현재 브라우저에서만 동작하는 시연이에요. 평가자를 바꿔 기말(최종) 동료평가에서 아이템을 선택해 제출하면 대상 학생에게 바로 지급됩니다.</p><p>최종 평가 제출: ${submitted} / ${roster.length}명</p><div class="field"><label for="growth-reviewer">시연 평가자</label><select id="growth-reviewer" data-growth-reviewer>${roster.map(n => `<option value="${esc(n)}" ${n === state.name ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>${btn('선택한 평가자로 전환', 'data-growth-action="switch-reviewer"', 'secondary small')}<div class="formactions">${btn('최종 평가 마감 · 시연', 'data-growth-action="close-final"', 'small')}</div></details></section>`;
}
function growthFinalModal() {
  dialog = 'growth-final';
  modal('팀 최종 결과물 등록', `<form id="growth-final-form"><div class="field"><label for="final-title">최종 결과물 제목</label><input id="final-title" name="title" required maxlength="100" placeholder="예: Team Flow 최종 발표 자료"></div><div class="field"><label for="final-proof">결과물 위치·제출 근거</label><textarea id="final-proof" name="proof" required maxlength="1500" placeholder="공유 링크 또는 제출한 파일명·위치와 내용을 적어 주세요."></textarea></div><label class="growth-agree"><input type="checkbox" required> 팀 최종 결과물 제출을 확인했어요.</label><div class="formactions">${btn('취소', 'data-action="close"', 'secondary')}<button class="btn">제출 기록 저장</button></div></form>`);
}
function growthEvidencePanel(t) {
  return `<section class="card growth-proof"><div class="cardhead"><h2>성장 미션 · 확인 근거</h2>${t.growthMission ? '<span class="badge green">역할 미션</span>' : ''}</div>${t.growthMission ? growthAcceptance(t) : ''}${FlowGrowth.evidence(t) ? `<p class="growth-proof-text">${esc(t.evidence)}</p>${t.confirmedBy ? `<p class="small muted">✓ ${esc(t.confirmedBy)} 확인${t.confirmationDemo ? ' · 시연' : ''} · ${esc(new Date(t.confirmedAt).toLocaleString('ko-KR'))}</p>` : ''}` : ''}<div class="formactions">${t.owner === state.name && t.status === '확인 대기' ? btn('팀원 확인 시연', `data-growth-confirm="${esc(t.id)}"`, 'secondary small') : ''}${t.owner !== state.name && FlowGrowth.evidence(t) ? btn('구체적 피드백 남기기', 'data-growth-action="feedback"', 'secondary small') : ''}</div></section>`;
}
function growthReplay() { const lv = floLevel(); celebrate(lv === 1 ? 1 : lv - 1, lv); }
function growthCreateStudio() {
  const id = 'rehearsal-' + encodeURIComponent(state.name);
  if (!state.projects.some(p => p.id === id)) state.projects.push({ id, name: '캐릭터 성장 발표 연습', course: '성장 시연', team: '연습 팀 · FLO STUDIO', due: '2026-11-06', term: state.term || CUR_TERM, rehearsal: true, members: [state.name, ...['김우진','박세린','조소민'].filter(n => n !== state.name).slice(0,2)] });
  FlowGrowth.profile(state, id, state.name).named = true;
  growthSelect(id);
}
function growthDemo(lv) {
  if (!project().rehearsal || ![1,2,3,4].includes(lv)) return;
  const pid = project().id, name = state.name, roster = growthRoster(), others = roster.filter(n => n !== name);
  const oldIds = state.tasks.filter(t => t.project === pid).map(t => t.id);
  state.tasks = state.tasks.filter(t => t.project !== pid);
  oldIds.forEach(id => delete state.comments[id]);
  state.growthProfiles[pid] = [];
  state.growthTeams[pid] = { finalArtifact: null, closedAt: null };
  const p = floProfile(); p.named = true; p.role = '디자인';
  const stamp = new Date().toISOString();
  p.agreedAt = lv >= 2 ? stamp : null;
  for (let i = 1; i <= 2; i++) {
    const done = lv >= 3 || (lv === 2 && i === 1), id = pid + '-m' + i;
    state.tasks.push({ id, project: pid, title: ROLE_MISSIONS['디자인'][i-1], owner: name, due: project().due, difficulty: 2,
      desc: '발표 연습용 미션입니다.', criteria: ROLE_CRITERIA['디자인'][i-1], checks: [done,done,done], growthMission: true, status: done ? '확인 완료' : '예정',
      evidence: done ? '시연: 화면 시안을 공유하고 팀의 검토 의견을 반영했습니다.' : '', confirmedBy: done ? others[0] : null, confirmedAt: done ? stamp : null, confirmationDemo: true });
    p.missionIds.push(id);
  }
  state.tasks.push({ id: pid + '-peer', project: pid, title: '팀원 조사 결과 비교표', owner: others[0], due: project().due, difficulty: 2, desc: '팀원 작업 확인 시연용 결과물', criteria: '조사 결과가 항목별로 비교되어 있고, 팀에서 활용할 내용을 찾을 수 있어요.', checks: [true,true,true], status: lv >= 3 ? '확인 완료' : '확인 대기', confirmedBy: lv >= 3 ? name : null, confirmedAt: lv >= 3 ? stamp : null, confirmationDemo: true, evidence: '시연: 사용자 조사 결과를 항목별 비교표로 정리했습니다.', growthFeedback: lv >= 3 ? [{ author: name, text: '출처와 조사 시점을 추가하면 비교가 더 명확해지겠어요.', at: stamp }] : [] });
  if (lv >= 3) {
    const responses = {};
    others.forEach(n => responses[n] = {d1:'4',d2:'4',d3:'4',d4:'4',d5:'4',feedback:'시연: 중간 진행 상황과 협업 과정을 돌아봤어요.'});
    p.evaluation['중간'] = {responses, time:'발표 연습용 응답', demo:true, team:'good'};
  }
  if (lv === 4) {
    floTeam().finalArtifact = { title: '시연 최종 발표 자료', proof: '시연: 최종 슬라이드와 발표 대본을 팀 공간에 등록했습니다.', by: name, at: stamp };
    roster.forEach(reviewer => {
      const responses = {};
      roster.filter(n => n !== reviewer).forEach(n => responses[n] = { d1: '4', d2: '5', d3: '4', d4: '4', d5: '4', praise:'praise,mood,care', feedback: '시연: 역할 미션을 기한 안에 완성하고 팀원의 피드백을 반영했습니다.' });
      floProfile(pid, reviewer).evaluation['최종'] = { responses, time: '발표 연습용 응답', demo: true, team: 'good' };
    });
  }
  p.floSeen = lv; floPreview = null; clearTimeout(growthTimer);
  save(); render(); growthReplay();
}
function growthCheckLevel() {
  if (state.role !== 'student') return;
  const p = floProfile(), lv = floLevel(), scope = growthScope;
  if (lv <= p.floSeen || document.querySelector('#overlay .modal')) return;
  clearTimeout(growthTimer);
  growthTimer = setTimeout(() => {
    if (scope !== growthScope || document.querySelector('#overlay .modal') || ['#landing','#login','#term',''].includes(location.hash)) return;
    const from = p.floSeen; p.floSeen = lv; save(); celebrate(from, lv);
  }, reduceMotion() ? 0 : 350);
}
document.addEventListener('change', e => {
  if (e.target.matches('[data-growth-project]')) growthSelect(e.target.value, ['#dashboard','#evaluation'].includes(location.hash) ? location.hash.slice(1) : 'summary');
});
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.project) { e.preventDefault(); e.stopImmediatePropagation(); growthSelect(b.dataset.project, 'project'); return; }
  if (b.dataset.growthPeerTask) {
    e.preventDefault(); e.stopImmediatePropagation();
    const t = tasks().find(t => t.id === b.dataset.growthPeerTask && t.owner !== state.name && members.includes(t.owner));
    if (t) { close(); taskId = t.id; go('task'); } return;
  }
  if (b.dataset.growthConfirm) { e.stopImmediatePropagation(); growthConfirmModal(state.tasks.find(t => t.id === b.dataset.growthConfirm), true); return; }
  if (b.dataset.growthDemo) { e.stopImmediatePropagation(); growthDemo(Number(b.dataset.growthDemo)); return; }
  if (['complete','demo-confirm','confirm-task'].includes(b.dataset.action)) {
    e.preventDefault(); e.stopImmediatePropagation(); const t = state.tasks.find(t => t.id === taskId); if (!t) return;
    if (b.dataset.action === 'complete') { if (t.owner === state.name && ['진행 중','지연','예정'].includes(t.status)) {
      const before=structuredClone(t);
      Object.assign(t,{completedAt:new Date().toISOString(),status:'확인 대기',peerChecks:[],confirmedBy:null,confirmedAt:null});
      if(!save()){state.tasks[state.tasks.indexOf(t)]=before;return;}
      event(t.title+' · 작업 제출');render();toast('제출했어요.');
    } }
    else growthConfirmModal(t, b.dataset.action === 'demo-confirm');
    return;
  }
  const a = b.dataset.growthAction; if (!a) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (a === 'plan') growthPlanModal();
  if (a === 'mission') { const t = growthStatus().missions.find(t => !FlowGrowth.confirmed(t, members)); if (t) { close(); taskId = t.id; go('task'); } else growthPlanModal(); }
  if (a === 'feedback') growthFeedbackModal();
  if (a === 'final') growthFinalModal();
  if (a === 'evaluation') growthOpenEvaluation('최종');
  if (a === 'mid-evaluation') growthOpenEvaluation('중간');
  if (a === 'peer-confirm') growthPeerTasks();
  if (a === 'final-record') {
    const r = floTeam().finalArtifact;
    if (!r) growthFinalModal();
    else modal('팀 최종 결과물 기록', `<h3>${esc(r.title)}</h3><p class="growth-proof-text">${esc(r.proof)}</p><p class="small muted">${esc(r.by)} · ${esc(new Date(r.at).toLocaleString('ko-KR'))}</p><div class="formactions">${btn('닫기','data-action="close"','secondary')}</div>`);
  }
  if (a === 'switch-reviewer') {
    const name = document.querySelector('[data-growth-reviewer]').value;
    if (!members.includes(name)) return;
    captureDraft(); close(); state.name = name; floProfile().named = true;
    evalMember = members.find(n => n !== name); evalPhase = '최종';
    if (typeof catmeReview !== 'undefined') { catmeReview = false; catmeStep = 0; }
    save(); go('evaluation'); toast(name + '님으로 평가하는 시연입니다.');
  }
  if (a === 'close-final') {
    if (floTeam().closedAt) return toast('이미 마감된 최종 평가예요.');
    const complete = members.every(n => growthStatus(project().id, n).checks.find(c => c.action === 'evaluation').done);
    if (!complete) return toast('모든 팀원의 최종 평가를 제출한 뒤 마감해 주세요.');
    floTeam().closedAt = new Date().toISOString(); save(); render(); toast('최종 평가를 마감했어요. 강점 아이템을 확인해 보세요.');
  }
  if (a === 'board') { close(); go('project'); }
  if (a === 'replay') growthReplay();
  if (a === 'studio') growthCreateStudio();
  if (a === 'close-demo' && project().rehearsal) {
    if (!floProfile().evaluation['최종']) return toast('먼저 LV.4 상태를 만들어 최종 응답을 준비해 주세요.');
    floTeam().closedAt = new Date().toISOString(); save(); render();
    toast('최종 평가를 마감했어요. 동료가 인정한 강점 아이템을 확인해 보세요.');
  }
}, true);
document.addEventListener('submit', e => {
  const f = e.target; if (!f.id.startsWith('growth-')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const d = Object.fromEntries(new FormData(f)), stamp = new Date().toISOString(), p = floProfile();
  if (f.id === 'growth-plan-form') {
    if (!d.agreed || (d.role && !ROLE_MISSIONS[d.role])) return;
    const rows = growthPlanRows(), adding = !!p.agreedAt, existing = growthStatus().missions.map(t => t.title);
    if (rows.length < 1 || rows.length > 3 || rows.some(r => !r.title || !r.due || r.criteria.length === 0) || new Set(rows.map(r => r.title)).size !== rows.length || rows.some(r => existing.includes(r.title))) return toast('미션마다 결과물·기한·완료 기준을 적어 주세요. 같은 미션은 두 번 등록할 수 없어요.');
    if (adding && p.missionIds.length + rows.length > 6) return toast('미션은 한 프로젝트에 6개까지 정할 수 있어요.');
    p.role = d.role || ''; if (!adding) p.agreedAt = stamp; delete p.planDraft;
    p.missionIds = (adding ? p.missionIds : []).concat(rows.map((r, i) => {
      const id = 'mission-' + Date.now() + '-' + i;
      state.tasks.push({ id, project: project().id, owner: state.name, ...r, difficulty: 2, desc: '팀과 이야기해 정한 미션이에요. 결과를 남기고 다른 팀원에게 확인받으세요.', status: '예정', checks: [false,false,false], growthMission: true });
      return id;
    }));
    event((adding ? '미션 추가 · ' : '내 미션 정하기 · ') + rows.map(r => r.title).join(', '));
  }
  if (f.id === 'growth-evidence-form') {
    const t = state.tasks.find(t => t.id === f.dataset.task && t.project === project().id && t.owner === state.name);
    if (!t || String(d.evidence || '').trim().length === 0) return toast('결과를 짧게 설명해 주세요.');
    t.evidence = d.evidence.trim(); t.completedAt = stamp; t.status = '확인 대기';
    t.confirmedBy = null; t.confirmedAt = null;
    event(t.title + ' · 결과 근거 등록 및 확인 요청');
  }
  if (f.id === 'growth-confirm-form') {
    const t = state.tasks.find(t => t.id === f.dataset.task && t.project === project().id), by = f.dataset.demo === '1' ? d.by : state.name;
    if (!t || !members.includes(by) || by === t.owner || t.status !== '확인 대기' || String(d.note || '').trim().length === 0) return toast('확인 대기 중인 다른 팀원의 결과물과 확인 의견을 확인해 주세요.');
    if(!registerTaskCheck(t,by,stamp)) return toast('이미 확인한 작업입니다.');
    t.confirmationDemo = f.dataset.demo === '1';
    state.comments[t.id] ||= []; state.comments[t.id].push({ name: by, text: '[상호 확인] ' + d.note.trim(), time: new Date().toLocaleString('ko-KR') });
    event(t.title + ' · ' + by + ' 확인' + (t.confirmationDemo ? ' (시연)' : ''), by);
  }
  if (f.id === 'growth-feedback-form') {
    const t = state.tasks.find(t => t.id === d.task && t.project === project().id && t.owner !== state.name);
    if (!t || !FlowGrowth.evidence(t) || String(d.text || '').trim().length === 0) return toast('팀원 결과물을 선택하고 구체적인 피드백을 적어 주세요.');
    t.growthFeedback ||= [];
    if (t.growthFeedback.some(x => x.author === state.name)) return toast('이미 이 결과물에 피드백을 남겼어요. 추가 의견은 작업 코멘트로 남겨 주세요.');
    t.growthFeedback.push({ author: state.name, text: d.text.trim(), at: stamp });
    state.comments[t.id] ||= []; state.comments[t.id].push({ name: state.name, text: '[결과물 피드백] ' + d.text.trim(), time: new Date().toLocaleString('ko-KR') });
    event(t.title + ' · 결과물 피드백');
  }
  if (f.id === 'growth-final-form') {
    if (!String(d.title || '').trim() || String(d.proof || '').trim().length === 0) return toast('제목과 제출 근거를 입력해 주세요.');
    floTeam().finalArtifact = { title: d.title.trim(), proof: d.proof.trim(), by: state.name, at: stamp };
    event('팀 최종 결과물 등록 · ' + d.title.trim());
  }
  save(); close(); render(); toast('이 프로젝트에 기록을 저장했어요.');
}, true);
