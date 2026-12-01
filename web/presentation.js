/* Presentation choices exist only in memory. They never award levels or items.
   미리보기 바(inlineDemoBar)는 서버판에서 끄고, 플로 쓰다듬기 반응만 씁니다. */
const presentation = {active:false,evolve:false,from:1,level:1,items:[],scope:''};

const evolutionNotes = ['', '알이 천천히 모습을 드러내요.', '알이 좌우로 흔들린 뒤, 아기 용이 톡 올라와요.', '아기 용이 빛 속으로 사라지고, 어린 용이 가볍게 회전하며 나타나요.', '어린 용이 물러나고, 물결 용이 빛의 고리와 함께 날아올라요.'];
const FLO_EVOLVE_QUOTES = {
  1: '톡톡… 곧 알에서 나올 준비 됐어요!',
  2: '짠! 드디어 껍질을 깨고 나왔어요!',
  3: '날개가 폈어요! 팀이랑 더 높이 날아볼까요?',
  4: '물결 용으로 각성 완료! 끝까지 함께 가요 ★',
};
function floEvolveSpeech(lv) {
  return `<div class="flo-evolve-quote" aria-hidden="true">${FLO_EVOLVE_QUOTES[lv] || ''}</div>`;
}
function syncPresentationScope() {
  if (presentation.scope !== growthScope) {
    presentation.scope = growthScope;
    presentation.active = false;
    presentation.evolve = false;
    presentation.from = floLevel();
    presentation.level = floLevel();
    presentation.items = typeof wornDeco === 'function' ? String(wornDeco() || '').split(',').filter(Boolean) : [];
  }
}
function floHeroState(realLv, realDeco) {
  syncPresentationScope();
  if (!presentation.active) return { active: false, lv: realLv, deco: realDeco, evolve: false, from: realLv };
  const lv = presentation.level;
  return { active: true, lv, deco: lv === 1 ? '' : presentation.items.join(','), evolve: presentation.evolve, from: presentation.from };
}
function inlineDemoBar() {
  return ''; // 레벨·아이템을 바꿔 보는 '미리보기'는 실제 서비스에서 뺐어요 (실제 레벨과 받은 아이템만 보여요)
  syncPresentationScope();
  const lv = presentation.active ? presentation.level : floLevel();
  const allOn = presentation.active && presentation.items.length === FlowGrowth.rewards.length;
  return `<div class="tf-inline-demo" data-demo-removable><div class="tf-inline-demo-head"><span>미리보기</span><button type="button" class="textbtn" data-present="large">크게 보기 →</button></div><div class="tf-inline-row" role="group" aria-label="단계 바로 보기"><button type="button" class="tf-demo-pill ${!presentation.active ? 'on' : ''}" data-inline-reset>실제 상태</button>${FLO_LEVELS.map(l => `<button type="button" class="tf-demo-pill ${presentation.active && lv === l.n ? 'on' : ''}" data-inline-level="${l.n}">LV.${l.n} ${l.name}</button>`).join('')}</div><div class="tf-inline-row items" role="group" aria-label="아이템 바로 입혀보기">${FlowGrowth.rewards.map(r => {
    const on = presentation.active && lv > 1 && presentation.items.includes(r.id);
    return `<button type="button" class="tf-demo-item ${on ? 'on' : ''}" data-inline-item="${r.id}" ${presentation.active && lv === 1 ? 'disabled' : ''}>${rewardArt(r.id, 24)}<span>${r.name}</span></button>`;
  }).join('')}<button type="button" class="tf-demo-pill" data-inline-all ${presentation.active && lv === 1 ? 'disabled' : ''}>${allOn ? '모두 벗기' : '모두 착용'}</button></div></div>`;
}
function evolutionChoices(){return `<div class="evolution-choices" role="group" aria-label="진화 구간 선택">${[2,3,4].map(n=>`<button data-present-transition="${n}" aria-pressed="${presentation.level===n}"><strong>LV.${n-1} → LV.${n}</strong><span>${['','', '부화','날개 펼치기','날아오르기'][n]}</span></button>`).join('')}</div>`;}
function presentationModalBody(evolve = false) {
  syncPresentationScope();
  const lv=presentation.level, allOn=presentation.items.length===FlowGrowth.rewards.length;
  return `<div class="presentation-large" id="presentation-modal-wrap"><p class="presentation-notice">미리보기 · 실제 레벨과 아이템 보유 기록은 바뀌지 않아요.</p><div id="presentation-preview">${presentationScene(evolve)}</div><div class="presentation-large-controls"><p class="presentation-label">성장 단계</p><div class="presentation-levels" role="group" aria-label="레벨 선택">${[1,2,3,4].map(n=>`<button data-present-level="${n}" aria-pressed="${lv===n}"><span>LV.${n}</span><small>${FLO_LEVELS[n-1].name}</small></button>`).join('')}</div>${evolutionChoices()}<p class="presentation-large-label" role="status">${evolutionNotes[lv]}</p><p class="presentation-growth-reason">${FlowGrowth.reasons[lv]}</p><p class="presentation-label">아이템 착용 <small>${lv===1?'부화 후 착용할 수 있어요':`<button class="textbtn" data-present-all style="font-size:0.6875rem">${allOn?'모두 벗기':'모두 착용'}</button>`}</small></p><div class="presentation-items" role="group" aria-label="아이템 미리보기">${FlowGrowth.rewards.map(r=>`<button data-present-item="${r.id}" ${lv===1?'disabled':''} aria-pressed="${presentation.items.includes(r.id) && lv>1}" aria-label="${r.name} 미리보기">${rewardArt(r.id,58)}<span>${r.name}</span></button>`).join('')}</div><div class="formactions"><button class="btn secondary" data-action="close">닫기</button><button class="btn" data-present="evolve">${lv===1?'알의 첫 등장':'성장 연출 재생'}</button></div><details class="presentation-advanced"><summary>연습 공간으로 실제 미션·보상 흐름 시연하기</summary><p>별도 연습 프로젝트에 샘플 기록을 만들어 기능의 흐름을 보여줄 수 있어요.</p>${growthDemoCard()}</details></div></div>`;
}
function presentationLarge(evolve = false, focusKey = ''){
  const wrap = document.getElementById('presentation-modal-wrap');
  if (wrap) {
    wrap.outerHTML = presentationModalBody(evolve);
    if (focusKey) document.querySelector(`#presentation-modal-wrap ${focusKey}`)?.focus({preventScroll:true});
    return;
  }
  modal('플로 크게 보기 · 성장 시연', presentationModalBody(evolve));
}
function presentationScene(evolve = false) {
  const lv=presentation.level, items=lv===1?[]:presentation.items, full=lv>1 && items.length===FlowGrowth.rewards.length;
  return `<div class="presentation-stage ${full ? 'is-fullset' : ''}">${evolve ? evolutionMarkup(Math.max(1,lv-1),lv,items) : floScene(lv,{size:280,deco:items,face:'calm'})}${evolve ? `${floEvolveSpeech(lv)}<div class="presentation-caption transient"><span>LV.${lv}</span><strong>${FLO_LEVELS[lv-1].name}</strong></div>` : ''}</div>`;
}
function floReact(scene) {
  if (!scene) return;
  const char = scene.querySelector('.flochar');
  if (char) { char.classList.remove('flo-pat'); void char.offsetWidth; char.classList.add('flo-pat'); }
  scene.querySelectorAll('.flo-pat-burst,.flo-pat-msg').forEach(n => n.remove());
  const msgs = presentation.items.length === FlowGrowth.rewards.length
    ? ['풀세트 완성! 든든해요 ✨', '모든 강점이 빛나고 있어요!']
    : ['오늘도 함께해서 좋아요! ♥', '한 걸음씩 같이 자라요!', '작은 기록도 큰 힘이 돼요 ✨'];
  const msg = msgs[Math.floor(Math.random() * msgs.length)];
  const burst = document.createElement('div');
  burst.className = 'flo-pat-burst';
  burst.setAttribute('aria-hidden', 'true');
  burst.innerHTML = ['♥','✦','★','♥','✦'].map((ch, i) => `<i style="--i:${i}">${ch}</i>`).join('');
  const bubble = document.createElement('div');
  bubble.className = 'flo-pat-msg';
  bubble.textContent = msg;
  scene.append(burst, bubble);
  setTimeout(() => { burst.remove(); bubble.remove(); }, 2100);
}
function renderPresentation() {
  document.getElementById('presentation')?.remove();
  syncPresentationScope();
}
document.addEventListener('click',e=>{
  const patScene = e.target.closest('.growth-hero .floscene, #presentation-preview .floscene');
  if (patScene && !e.target.closest('button')) { floReact(patScene); return; }
  const b=e.target.closest('[data-present],[data-present-level],[data-present-item],[data-present-all],[data-present-transition],[data-inline-reset],[data-inline-level],[data-inline-item],[data-inline-all]');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(b.dataset.inlineReset!==undefined){
    presentation.active=false; presentation.evolve=false;
    presentation.level=floLevel();
    presentation.items=typeof wornDeco==='function'?String(wornDeco()||'').split(',').filter(Boolean):[];
    render(); return;
  }
  if(b.dataset.inlineLevel){
    const nextLv=Number(b.dataset.inlineLevel), prevLv=presentation.active?presentation.level:floLevel();
    presentation.active=true; presentation.from=nextLv===1?1:Math.max(1,prevLv===nextLv?nextLv-1:prevLv);
    presentation.level=nextLv; presentation.evolve=true;
    render();
    presentation.evolve=false;
    return;
  }
  if(b.dataset.inlineItem){
    const prevLv=presentation.active?presentation.level:floLevel();
    if(!presentation.active){ presentation.active=true; presentation.level=prevLv===1?2:prevLv; presentation.items=[]; }
    if(presentation.level===1) presentation.level=2;
    presentation.evolve=false;
    const id=b.dataset.inlineItem, rect=b.getBoundingClientRect(), has=presentation.items.includes(id);
    presentation.items=has?presentation.items.filter(x=>x!==id):[...presentation.items,id];
    render();
    FlowMotion.equip(has?'none':id,rect,document.querySelector('.growth-hero .flochar'));
    return;
  }
  if(b.dataset.inlineAll!==undefined){
    const prevLv=presentation.active?presentation.level:floLevel();
    if(!presentation.active){ presentation.active=true; presentation.level=prevLv===1?2:prevLv; presentation.items=[]; }
    if(presentation.level===1) presentation.level=2;
    presentation.evolve=false;
    presentation.items=presentation.items.length===FlowGrowth.rewards.length?[]:FlowGrowth.rewards.map(r=>r.id);
    render(); return;
  }
  if(b.dataset.presentLevel || b.dataset.presentTransition){
    presentation.active=true;
    presentation.level=Number(b.dataset.presentLevel || b.dataset.presentTransition);
    const key=`[data-present-${b.dataset.presentTransition?'transition':'level'}="${presentation.level}"]`;
    presentationLarge(true, key);
    return;
  }
  if(b.dataset.presentAll!==undefined){
    if(presentation.level===1)return;
    presentation.items=presentation.items.length===FlowGrowth.rewards.length?[]:FlowGrowth.rewards.map(r=>r.id);
    presentationLarge(false, '[data-present-all]');
    return;
  }
  if(b.dataset.presentItem){
    if(presentation.level===1)return;
    const rect=b.getBoundingClientRect(), id=b.dataset.presentItem, has=presentation.items.includes(id);
    presentation.items=has?presentation.items.filter(x=>x!==id):[...presentation.items,id];
    presentationLarge(false, `[data-present-item="${id}"]`);
    FlowMotion.equip(has?'none':id,rect,document.querySelector('#presentation-preview .flochar'));return;
  }
  const a=b.dataset.present;
  if(a==='evolve'){FlowMotion.cancel();document.getElementById('presentation-preview').innerHTML=presentationScene(true);}
  if(a==='large'){if(!presentation.active){presentation.level=floLevel();presentation.items=typeof wornDeco==='function'?String(wornDeco()||'').split(',').filter(Boolean):[];}presentationLarge(false);}
},true);
