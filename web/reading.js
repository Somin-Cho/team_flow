/* Reading preferences are device-wide and independent of project/mission data. */
const TextSettings = (() => {
  const key = 'teamflow-reading-v1';
  const sizes = [{value:100,label:'기본'}, {value:115,label:'크게'}, {value:130,label:'더 크게'}, {value:150,label:'가장 크게'}];
  let value = 100, origin = null;
  try { const saved = Number(localStorage.getItem(key)); if(sizes.some(s=>s.value===saved))value=saved; } catch {}
  function apply() {
    document.documentElement.style.setProperty('--text-scale',value/100);
    document.documentElement.dataset.textSize=String(value);
    document.querySelectorAll('[data-reading-badge]').forEach(n=>n.textContent=sizes.find(s=>s.value===value).label);
    document.querySelectorAll('[name="reading-size"]').forEach(n=>n.checked=Number(n.value)===value);
    const note=document.getElementById('reading-status');
    if(note)note.textContent='현재 ‘'+sizes.find(s=>s.value===value).label+'’ 크기로 표시 중이에요.';
  }
  function button() {
    return `<button class="reading-button" data-text-settings aria-label="글씨 크기 조절"><span class="reading-icon" aria-hidden="true">가<span>가</span></span><span>글씨 크기</span></button>`;
  }
  function mount() {
    document.getElementById('reading-shortcut')?.remove();
    if(!document.querySelector('#app [data-text-settings]')) {
      const el=document.createElement('div');el.id='reading-shortcut';el.innerHTML=button();document.body.appendChild(el);
    }
    apply();
  }
  function open() {
    origin=document.activeElement;
    dialog='reading';
    modal('편하게 읽는 글씨 크기',`<fieldset class="reading-options"><legend>글씨 크기 선택</legend>${sizes.map(s=>`<label><input type="radio" name="reading-size" value="${s.value}" ${value===s.value?'checked':''}><span class="reading-option"><b aria-hidden="true" style="font-size:${s.value/100}rem">가</b><strong>${s.label}</strong><span class="reading-selected" aria-hidden="true">✓</span></span></label>`).join('')}</fieldset><div class="reading-sample"><span class="eyebrow">미리 읽어 보기</span><h3>미션 완료와 레벨 변경</h3><p>역할 미션을 완료하고 팀원의 확인을 받으면 알에서 아기 용으로 자라요.</p><button type="button" class="btn secondary" data-reading-example>버튼 글씨도 함께 커져요</button></div><p id="reading-status" class="small" role="status" aria-live="polite"></p><p class="small muted">설정은 이 브라우저에 저장됩니다.</p><div class="formactions"><button class="btn secondary" data-reading-reset>기본 크기로</button><button class="btn" data-action="close">이 크기로 읽기</button></div>`);
    apply();
  }
  function choose(n) {
    if(!sizes.some(s=>s.value===n))return;
    value=n;apply();
    try{localStorage.setItem(key,String(value));}catch{toast('이번 화면에는 적용했지만, 브라우저 설정 때문에 다음 방문까지 저장하지 못했어요.');}
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-text-settings],[data-reading-reset],[data-reading-example]');if(!b)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(b.hasAttribute('data-text-settings'))open();
    if(b.hasAttribute('data-reading-reset'))choose(100);
  },true);
  document.addEventListener('change',e=>{if(e.target.matches('[name="reading-size"]'))choose(Number(e.target.value));},true);
  function restoreFocus(){ if(origin?.isConnected)origin.focus({preventScroll:true});origin=null; }
  apply();
  return {button,mount,restoreFocus};
})();
