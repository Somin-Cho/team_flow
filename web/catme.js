/* Team Flow: CATME의 5영역을 참고해 자체 작성한 한국어 행동 기준. 공식 번역/검증 도구 아님. */
const CATME_AREAS = [
  ['팀 과업 수행 및 실질적 기여', [
    '합의한 작업을 수행하지 않거나 미완성으로 넘기고, 요청 후에도 보완하지 않는다.',
    '작업 일부를 수행하지만 누락이 반복되어 다른 팀원이 상당 부분 대신 마무리한다.',
    '합의한 분량을 완수하고 팀이 사용할 수 있도록 결과와 근거를 공유한다.',
    '맡은 일을 충실히 마친 뒤, 작업이 몰린 팀원의 일부 과업을 함께 해결한다.',
    '기대 이상의 실질적인 결과를 만들고 팀의 빈 과업을 찾아 전체 목표 달성을 돕는다.'
  ]],
  ['팀원 간 의사소통과 협력', [
    '팀원의 발언을 무시하거나 필요한 정보를 공유하지 않아 협업을 방해한다.',
    '요청이 반복된 뒤에야 응답하거나 일부 정보만 전달해 재확인이 자주 필요하다.',
    '의견을 경청하고 필요한 정보를 제때 공유하며 피드백에 응답한다.',
    '조용한 팀원에게도 의견을 묻고 서로 다른 제안을 정리해 합의를 돕는다.',
    '오해와 갈등을 먼저 조율하고 피드백을 실천하며 모두가 참여하는 협업을 이끈다.'
  ]],
  ['프로젝트 진행·일정 관리', [
    '자신과 팀의 진행 상황을 확인하지 않고 지연이나 문제도 알리지 않는다.',
    '일정을 확인하라는 요청이 있어야 대응하고 지연을 뒤늦게 알려 조정이 어렵다.',
    '자신의 기한을 지키고 진행 상황을 공유하며 문제 발생 시 팀에 알린다.',
    '공동 마일스톤과 작업 간 의존성을 확인하고 위험을 미리 알려 일정을 조정한다.',
    '팀 전체의 진척을 꾸준히 점검하고 구체적인 대안과 역할 조정으로 지연을 예방한다.'
  ]],
  ['결과물 품질에 대한 책임감', [
    '필수 요구사항을 충족하지 못해도 그대로 제출하려 하고 수정 의견을 받아들이지 않는다.',
    '요청받은 오류만 일부 수정하고 요구사항이나 전체 결과의 일관성을 충분히 확인하지 않는다.',
    '요구사항에 맞춰 결과를 검토하고 발견한 오류를 수정한다.',
    '검토 기준을 제안하고 여러 차례 확인하여 내용의 정확성과 완성도를 높인다.',
    '팀이 높은 품질 목표를 세우도록 격려하고 전체 결과를 검증하며 끝까지 개선한다.'
  ]],
  ['과제 수행 지식·기술·역량', [
    '과업에 필요한 기본 지식·기술이 부족하고 도움이나 학습 기회에도 참여하지 않는다.',
    '기본 작업에도 지속적인 도움이 필요하고 필요한 기술의 학습·적용이 제한적이다.',
    '자신의 역할에 필요한 지식·기술을 적용하고 부족한 부분은 학습하여 수행한다.',
    '새로운 방법을 배워 문제를 해결하고 자신의 지식과 사용 방법을 팀원에게 설명한다.',
    '높은 수준의 전문성을 활용하고 지식을 전수하며 필요할 때 다른 역할까지 지원한다.'
  ]]
];
CATME_AREAS.forEach(([title], i) => DIMS[i][1] = title);
let catmeStep = 0;
const areaNames=['과업 기여','소통·협력','일정 관리','결과물 품질','지식·기술'];
function jumpButton(name,key,label){
 return `<button type="button" class="textbtn" data-fix-member="${esc(name)}" data-fix-key="${esc(key)}">${esc(label)}</button>`;
}
function showMissing(name, draft){
 const v=draft[name]||{};
 const links=DIMS.flatMap(([key],i)=>v[key]?[]:[jumpButton(name,key,areaNames[i]+' 작성하기')]);
 if(!v.feedback?.trim())links.push(jumpButton(name,'feedback','행동 근거 작성하기'));
 modal('필수 응답을 확인해 주세요',`<p>${esc(name)}님의 미작성 항목</p><div class="fix-list">${links.join('')}</div>`);
}
const catmeComplete = v => !!v && DIMS.every(([k]) => !!v[k]) && !!v.feedback?.trim();
captureDraft = function () {
  const form = document.querySelector('#eval-form');
  if (!form) return;
  const data = Object.fromEntries(new FormData(form));
  floProfile().drafts[evalPhase] ??= {};
  if (data.teamfeel) floProfile().drafts[evalPhase]._team = data.teamfeel;
  delete data.teamfeel;
  floProfile().drafts[evalPhase][evalMember] = {...floProfile().drafts[evalPhase][evalMember], ...data};
  save();
};
deepForm = function (draft) {
  const others = members.filter(n => n !== state.name);
  if (!others.includes(evalMember)) evalMember = others[0];
  const cur = draft[evalMember] || {}, i = catmeStep, [key] = DIMS[i], [title, anchors] = CATME_AREAS[i];
  const count = others.reduce((s,n) => s + DIMS.filter(([k]) => draft[n]?.[k]).length, 0);
  return `<div class="catme-banner"><span class="badge green">행동 기준 기반 · 함께 돌아보는 동료평가</span><p>모든 인물·기록은 샘플입니다. 관찰한 행동을 근거로 응답해 주세요. AI는 성적을 결정하지 않습니다.</p></div>
  <div class="memberselect">${others.map(n => `<button type="button" data-evalmember="${n}" class="${n === evalMember ? 'active' : ''}">${avatar(n)} ${esc(n)} <small>${catmeComplete(draft[n]) ? '✓ 작성 완료' : DIMS.filter(([k])=>draft[n]?.[k]).length+'/5'}</small></button>`).join('')}</div>
  <div class="flex between small"><strong data-area-total>전체 응답 ${count} / ${others.length*5}</strong><span>이 브라우저에 자동 저장</span></div><div class="progress" style="margin:12px 0 20px"><span style="width:${count/(others.length*5)*100}%"></span></div>
  <nav class="catme-steps" aria-label="평가 영역">${CATME_AREAS.map(([t],j)=>`<button type="button" data-catme-step="${j}" aria-current="${i===j?'step':'false'}" title="${t}" class="${i===j?'active':''}">${j+1}. ${areaNames[j]}<small>${cur[DIMS[j][0]]?'작성 완료':'미응답'}</small></button>`).join('')}</nav>
  <form id="eval-form" class="catme-layout" novalidate><div class="catme-heading"><span class="eyebrow">영역 ${i+1} / 5 · ${esc(evalMember)}</span><h2 tabindex="-1" id="catme-title">${title}</h2></div><div class="eval-pane eval-rate"><p class="small muted">평가 기간 중 직접 관찰한 행동과 가장 가까운 항목을 선택해 주세요.</p>
  <fieldset class="catme-options"><legend class="sr-only">${title} 점수 선택</legend>${anchors.map((a,j)=>`<label class="catme-option"><input type="radio" name="${key}" value="${j+1}" ${String(cur[key])===String(j+1)?'checked':''}><span class="catme-score">${j+1}</span><span><b>${['참여 보완 필요','일부 수행','기대 수준 충족','기대 수준 이상','팀 전체에 기여'][j]}</b><small>${a}</small></span></label>`).join('')}
  <label class="catme-option catme-na"><input type="radio" name="${key}" value="na" ${cur[key]==='na'?'checked':''}><span><b>판단할 정보 없음</b><small>관찰 기회나 근거가 부족해 판단하기 어렵습니다. 0점으로 처리하지 않고 평균에서 제외합니다.</small></span></label></fieldset>
  <div class="formactions catme-nav"><button type="button" class="btn secondary" data-catme-step="${i-1}" ${i===0?'disabled':''}>← 이전 영역</button><span class="small muted">${i+1} / 5</span><button type="button" class="btn" data-catme-step="${i+1}" ${i===4?'disabled':''}>다음 영역 →</button></div></div>
  <div class="eval-pane eval-write"><div class="field" style="margin-top:24px"><label for="feedback">행동 근거 · 팀원별 종합 <span class="muted">(필수)</span></label><textarea id="feedback" name="feedback" maxlength="1000" placeholder="언제, 어떤 작업에서, 어떤 행동을 했는지 적어 주세요. 판단할 정보가 없다면 관찰하지 못한 이유를 적어 주세요.">${esc(cur.feedback||'')}</textarea></div>
  <div class="field"><label for="improvement">다음 단계의 개선점 <span class="muted">(선택)</span></label><textarea id="improvement" name="improvement" maxlength="1000" placeholder="예: 회의 전날까지 초안을 공유하면 검토 시간을 확보할 수 있어요.">${esc(cur.improvement||'')}</textarea></div>
  <div class="teamq"><h3>우리 팀 협업은 지금 어떤가요?</h3><div class="pills">${TEAMFEEL.map(([v,t])=>`<label class="pill ${v}"><input type="radio" name="teamfeel" value="${v}" ${draft._team===v?'checked':''}><span>${t}</span></label>`).join('')}</div></div>
  <div class="formactions"><button type="button" class="btn secondary" data-catme-save>이 팀원 완료 · 다음 팀원</button><button type="button" class="btn" data-catme-review>전체 응답 검토 →</button></div></div></form>`;
};
function catmeSummary(responses,editable=false) {
 return `<div class="catme-summary"><h3>내가 작성한 응답 요약</h3><p class="small muted">다른 팀원이 나에게 준 평가가 아닙니다. 정보 없음은 평균에서 제외합니다.</p>${members.filter(n=>n!==state.name).map(n=>{
 const v=responses[n]||{}, numeric=DIMS.map(([k])=>Number(v[k])).filter(x=>x>=1&&x<=5), na=DIMS.filter(([k])=>v[k]==='na').length;
 return `<article class="catme-summary-person"><h3>${esc(n)} <span class="badge gray">응답 평균 ${numeric.length?avg(numeric).toFixed(1):'—'} · 유효 ${numeric.length}/5</span></h3><dl>${DIMS.map(([k,t])=>`<div><dt>${editable?jumpButton(n,k,t):t}</dt><dd>${v[k]==='na'?'판단할 정보 없음':v[k]?v[k]+'점':'미응답'}</dd></div>`).join('')}</dl><p><b>행동 근거</b><br>${esc(v.feedback||'미작성')}</p><p><b>개선점</b><br>${esc(v.improvement||'작성하지 않음')}</p><small>정보 없음 ${na}개 · 성적 환산 없음</small></article>`;
 }).join('')}</div>`;
}
let catmeReview = false;
const catmeBaseEvaluation = evaluation;
evaluation = function () {
 let html=catmeBaseEvaluation();
 const done=floProfile().evaluation[evalPhase];
 if(done&&!done.quick) html+=catmeSummary(done.responses||{})+`<section class="callout blue"><strong>리포트로 이어지는 흐름</strong>학생은 나의 플로에서 성장과 활동을 확인합니다. 교수는 중간에는 팀 단위 현황, 최종 평가 종료 후에는 개인별 결과와 근거를 검토합니다. AI는 최종 성적을 결정하지 않습니다.<div class="formactions">${btn('학생 기여 현황','data-go="summary"','secondary')}${btn('교수 리포트 시연','data-catme-prof','secondary')}</div></section>`;
 else if(catmeReview) html=`${head('제출 전 응답 검토','샘플 데이터 · 아직 제출되지 않았습니다.')}${catmeSummary(floProfile().drafts[evalPhase]||{},true)}<p class="callout blue">팀 협업 응답: ${esc(TEAMFEEL.find(([v])=>v===(floProfile().drafts[evalPhase]?._team))?.[1]||'미응답')}<br>제출하면 이 브라우저에만 저장됩니다. LMS나 교수에게 실제로 전송되지 않습니다.</p><div class="formactions"><button class="btn secondary" data-catme-edit>돌아가서 수정</button><button class="btn" data-catme-submit>평가 완료 · 시연 제출</button></div>`;
 return html;
};
const catmeBaseReport = report;
report = function () {
  const html = catmeBaseReport();
  const data = floProfile().evaluation['최종'];
  if (!data?.responses || !finalDone(studentCourse())) return html;
  return html + `<section class="card" style="margin-top:22px"><h2>시연 입력의 유효 응답 수</h2><p class="small muted">아래는 현재 브라우저에서 입력한 응답만 집계합니다. 위 리포트에는 다른 팀원의 샘플 평가도 포함됩니다.</p>${members.filter(n=>n!==state.name).map(n=>{const v=data.responses[n]||{}; return `<div class="kv"><span>${esc(n)}</span><strong>유효 ${DIMS.filter(([k])=>Number(v[k])>=1&&Number(v[k])<=5).length}/5 · 정보 없음 ${DIMS.filter(([k])=>v[k]==='na').length}</strong></div>`}).join('')}</section>`;
};
document.addEventListener('input', e=>{if(e.target.closest('#eval-form')){
 captureDraft();
 if(e.target.matches('.catme-options input')){
   document.querySelector('.catme-steps .active small').textContent='작성 완료';
   const draft=floProfile().drafts[evalPhase], others=members.filter(n=>n!==state.name);
   const count=others.reduce((sum,n)=>sum+DIMS.filter(([key])=>draft[n]?.[key]).length,0);
   const total=others.length*DIMS.length, label=document.querySelector('[data-area-total]');
   if(label){
     label.textContent='전체 응답 '+count+' / '+total;
     label.parentElement.nextElementSibling.firstElementChild.style.width=(total?count*100/total:0)+'%';
   }
   const member=document.querySelector('.memberselect [data-evalmember].active small');
   if(member)member.textContent=catmeComplete(draft[evalMember])?'✓ 작성 완료':DIMS.filter(([key])=>draft[evalMember]?.[key]).length+'/5';
 }
}});
document.addEventListener('click', e=>{
 const b=e.target.closest('button'); if(!b)return;
 if(b.dataset.fixKey){
   captureDraft();close();catmeReview=false;evalMember=b.dataset.fixMember;
   const index=DIMS.findIndex(([key])=>key===b.dataset.fixKey);
   if(index>=0)catmeStep=index;
   render();
   const target=document.querySelector(index>=0?'#catme-title':b.dataset.fixKey==='teamfeel'?'input[name="teamfeel"]':'#feedback');
   target?.focus();target?.scrollIntoView({block:'center'});return;
 }
 if(b.dataset.catmeStep!==undefined){captureDraft();catmeStep=Math.max(0,Math.min(4,Number(b.dataset.catmeStep)));render();document.querySelector('#catme-title')?.focus();}
 if(b.hasAttribute('data-catme-save')){captureDraft();const d=floProfile().drafts[evalPhase];if(!catmeComplete(d[evalMember]))return showMissing(evalMember,d);const next=members.find(n=>n!==state.name&&!catmeComplete(d[n]));if(next){evalMember=next;catmeStep=0;}render();toast(next?'다음 팀원을 평가해 주세요.':'모든 팀원 작성 완료! 전체 응답을 검토해 주세요.');}
 if(b.hasAttribute('data-catme-review')){captureDraft();catmeReview=true;render();window.scrollTo(0,0);}
 if(b.hasAttribute('data-catme-edit')){catmeReview=false;render();}
 if(b.hasAttribute('data-catme-submit')){
  if(floTeam().closedAt&&evalPhase==='최종'){toast('마감된 최종 평가는 수정할 수 없어요.');return;}
  const d=floProfile().drafts[evalPhase]||{}, others=members.filter(n=>n!==state.name), missing=others.find(n=>!catmeComplete(d[n]));
  if(missing){showMissing(missing,d);return;}
  if(!TEAMFEEL.some(([v])=>v===d._team)){modal('팀 협업 응답이 비어 있어요',jumpButton(others[0],'teamfeel','팀 협업 작성하기'));return;}
  floProfile().evaluation[evalPhase]={time:new Date().toLocaleString('ko-KR')+' · 시연 제출',count:others.length,responses:structuredClone(d),team:d._team,secs:Math.round((Date.now()-(evalStartAt[evalPhase]||Date.now()))/1000)};
  catmeReview=false;event(evalPhase+' 함께 돌아보는 동료평가 시연 제출');save();render();window.scrollTo(0,0);
 }
 if(b.hasAttribute('data-catme-prof')){state.role='professor';state.ui.finalOpen=evalPhase==='최종';save();go('report');}
 if(b.dataset.phase||b.dataset.evalmember){catmeStep=0;catmeReview=false;}
}, true);
render();
