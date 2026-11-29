/* Concrete examples are proposals; teams can edit them before agreement. */
const ROLE_CRITERIA = {
  '자료조사': [
    '관련 자료 3개 이상의 출처·확인 날짜·핵심 내용을 함께 정리해 팀 공간에 공유한다.',
    '비교 대상 3개를 같은 기준으로 비교하고, 우리 팀이 활용할 시사점 2개를 적는다.'
  ],
  '디자인': [
    '핵심 화면 3개와 주요 버튼의 동작을 시안으로 공유하고, 팀원이 흐름을 확인할 수 있게 설명한다.',
    '팀 피드백 2건 이상을 검토하고 반영 전·후 화면과 변경 이유를 기록한다. 미반영 의견은 이유를 남긴다.'
  ],
  '개발': [
    '합의한 핵심 기능 1개를 실행 가능한 화면으로 공유하고, 시작부터 완료까지의 사용 흐름을 확인받는다.',
    '정상 입력·빈 입력·잘못된 입력의 3가지 상황을 점검하고, 발견한 오류의 조치와 재확인 결과를 기록한다.'
  ],
  '발표': [
    '문제·해결안·작동 예시·기대 효과를 담은 발표 구성과 대본을 공유하고 각 팀원의 발표 구간을 표시한다.',
    '정해진 발표 시간에 맞춰 리허설 1회를 진행하고, 받은 피드백과 시간 초과 부분을 점검해 수정본을 남긴다.'
  ],
  '팀장·일정 관리': [
    '모든 팀원의 역할·산출물·기한을 역할표에 정리하고, 각자 맡은 일을 확인했다는 합의 기록을 남긴다.',
    '중간 점검 1회를 진행해 완료·진행·지연 작업을 정리하고, 담당자와 조정한 일정 및 다음 행동을 공유한다.'
  ]
};
function growthProjectOverview() {
  const list=state.projects.filter(p=>(p.term||CUR_TERM)===(state.term||CUR_TERM) && !p.rehearsal);
  return `<details class="project-growth-overview"><summary><span>${ico('folder')} 팀플마다 다른 성장 기록</span><small>${list.length}개 프로젝트</small></summary><p>같은 사람이어도 역할·미션·레벨·물품은 이 팀플 안에만 기록돼요.</p><div class="project-growth-list">${list.map(p=>{
    const profile=floProfile(p.id),s=growthStatus(p.id),selected=p.id===project().id;
    return `<button data-growth-switch="${esc(p.id)}" ${selected?'aria-current="true"':''}><span class="project-level-chip">LV.${s.level}</span><span><strong>${esc(p.course)}</strong><small>${esc(p.team)} · ${esc(profile.role||'역할 정하기 전')}</small></span><span class="project-choice">${selected?'보고 있는 팀플':'열기 →'}</span></button>`;
  }).join('')}</div></details>`;
}
function growthGuide() {
  modal('플로는 언제 자라나요?',`<ol class="level-guide">${[
    ['알','프로젝트 시작','역할부터 정하고, 미션이 생기면 1개부터 완료 기준·기한과 함께 합의해요.'],
    ['아기 용','첫 역할 미션을 확인받으면 부화해요.','결과 근거를 남기고, 다른 팀원 1명이 완료 기준을 확인해요.'],
    ['어린 용','작업 수행 및 팀원 확인','내 중간 동료평가 제출 + 다른 팀원의 작업 1회 확인 완료.'],
    ['물결 용','최종 완료 조건','합의한 내 미션 전부 확인 + 팀 최종 결과물 등록 + 내 최종 동료평가 제출.']
  ].map(([name,title,detail],i)=>`<li><span>LV.${i+1}</span><div><h3>${name} · ${title}</h3><p>${detail}</p></div></li>`).join('')}</ol><div class="callout"><strong>미션 완료는 어떻게 확인하나요?</strong><p>‘완료’ 버튼만 누르는 것으로는 인정되지 않아요. 확인 가능한 결과 설명을 짧게 남기고, 다른 팀원이 합의한 완료 기준에 맞는지 확인해야 해요.</p><p>일반 댓글 개수·평가 점수는 성장에 더해지지 않아요. 동료평가로 받은 강점은 꾸미기 물품으로 남아요.</p></div><div class="formactions"><button class="btn" data-action="close">알겠어요</button></div>`);
}
function growthAcceptance(t) {
  return `<div class="mission-acceptance"><span class="eyebrow">팀과 합의한 완료 기준</span><p>${esc(t.criteria||'이 미션을 합의할 때 정한 작업 설명과 완료 기준을 확인해 주세요.')}</p><small>팀원이 이 기준과 결과 근거를 비교해 완료 여부를 확인해요.</small></div>`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-growth-guide],[data-growth-switch]');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(b.hasAttribute('data-growth-guide'))growthGuide();
  else growthSelect(b.dataset.growthSwitch);
},true);

// Keep only routes visited inside this page; the button never leaves the prototype.
const flowBackRoutes=[location.hash || '#landing'];
let flowBackTarget='';
window.addEventListener('hashchange',()=>{
  const route=location.hash || '#landing';
  if(flowBackTarget===route){flowBackTarget='';return;}
  flowBackTarget='';
  if(flowBackRoutes[flowBackRoutes.length-1]!==route)flowBackRoutes.push(route);
});
document.addEventListener('click',e=>{
  if(!e.target.closest('[data-app-back]'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(flowBackRoutes.length>1){flowBackRoutes.pop();flowBackTarget=flowBackRoutes[flowBackRoutes.length-1];go(flowBackTarget.slice(1));}
  else go('dashboard');
},true);
