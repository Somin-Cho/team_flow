/* Motion enhances already committed state; cancellation never changes records. */
const FlowMotion = (() => {
  const active = new Set(), loose = new Set();
  const ease = 'cubic-bezier(.22,1,.36,1)';
  let before = null, observer = null;
  const on = () => document.documentElement.dataset.motion !== 'reduced';
  function animate(el, frames, options = {}) {
    if (!el || !on() || !el.animate) return null;
    const a = el.animate(frames, { duration: 320, easing: ease, ...options });
    active.add(a);
    a.finished.then(() => active.delete(a), () => active.delete(a));
    return a;
  }
  function cancel() {
    active.forEach(a => a.cancel()); active.clear();
    loose.forEach(n => n.remove()); loose.clear();
  }
  function snapshot() {
    const hero = document.querySelector('.growth-hero');
    return hero ? { scope: growthScope, checks: [...document.querySelectorAll('.growth-check.complete')].map(n=>n.dataset.checkKey), rewards: [...document.querySelectorAll('.growth-reward.owned')].map(n=>n.dataset.rewardId) } : null;
  }
  function prepare() { before = snapshot(); cancel(); observer?.disconnect(); }
  function after() {
    if (on() && before?.scope === growthScope) {
      document.querySelectorAll('.growth-check.complete').forEach(n => {
        if (!before.checks.includes(n.dataset.checkKey)) animate(n.querySelector('.growth-checkmark'), [{transform:'scale(.6)',opacity:.3},{transform:'scale(1.12)',opacity:1,offset:.65},{transform:'scale(1)',opacity:1}], {duration:460});
      });
      document.querySelectorAll('.growth-reward.owned').forEach((n,i) => {
        if (!before.rewards.includes(n.dataset.rewardId)) {
          n.classList.add('just-unlocked');
          animate(n, [{transform:'translateY(12px)',opacity:.35},{transform:'translateY(0)',opacity:1}], {duration:500,delay:i*75});
        }
      });
    }
    before = null;
    if ('IntersectionObserver' in window) {
      observer ||= new IntersectionObserver(entries => entries.forEach(e => e.target.classList.toggle('motion-resting', !e.isIntersecting)), {rootMargin:'80px'});
      document.querySelectorAll('.floscene,.flogreet,.flocoach').forEach(n => observer.observe(n));
    }
  }
  function page(el) { animate(el, [{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}], {duration:260}); }
  function dialog() {
    animate(document.querySelector('#overlay .modalback'), [{opacity:0},{opacity:1}], {duration:180});
    animate(document.querySelector('#overlay .modal'), [{opacity:0,transform:'translateY(18px) scale(.98)'},{opacity:1,transform:'translateY(0) scale(1)'}], {duration:340});
  }
  function dismiss() {
    const overlay = document.querySelector('#overlay'), old = overlay.firstElementChild;
    if (!old) return;
    // Remove the live dialog immediately. The fading visual copy is inert and inaccessible.
    overlay.replaceChildren();
    if (!on() || !old.animate) return;
    old.setAttribute('aria-hidden','true'); old.setAttribute('inert',''); old.classList.add('motion-exit');
    old.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    old.querySelectorAll('button,input,textarea,select,a').forEach(n=>n.setAttribute('tabindex','-1'));
    document.body.appendChild(old); loose.add(old);
    const a = animate(old, [{opacity:1},{opacity:0}], {duration:150,easing:'ease-in'});
    animate(old.querySelector('.modal'), [{transform:'translateY(0) scale(1)'},{transform:'translateY(8px) scale(.99)'}], {duration:150});
    a?.finished.then(()=>{old.remove();loose.delete(old);},()=>{old.remove();loose.delete(old);});
  }
  function equip(id, rect, target = document.querySelector('.growth-hero .flochar')) {
    if (!target || !on()) return;
    let to = target.getBoundingClientRect();
    if ((to.bottom < 0 || to.top > innerHeight) && document.querySelector('.wardrobe-fit-char')) {
      target = document.querySelector('.wardrobe-fit-char'); to = target.getBoundingClientRect();
    }
    if (id === 'none' || !rect || to.bottom < 0 || to.top > innerHeight || rect.top > innerHeight) {
      animate(target, [{opacity:.55,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}], {duration:400}); return;
    }
    const f = document.createElement('div'); f.className='motion-item-flight'; f.setAttribute('aria-hidden','true');
    f.innerHTML=rewardArt(id,80); f.style.left=(rect.x+rect.width/2-40)+'px'; f.style.top=(rect.y+rect.height/2-40)+'px';
    document.body.appendChild(f); loose.add(f);
    const dx=to.x+to.width/2-(rect.x+rect.width/2), dy=to.y+to.height*.6-(rect.y+rect.height/2);
    const a=animate(f,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*.4}px,${dy*.55-25}px) scale(.85)`,opacity:1,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.25)`,opacity:0}],{duration:620});
    a?.finished.then(()=>{f.remove();loose.delete(f);if(target.isConnected)animate(target,[{transform:'scale(.97)'},{transform:'scale(1.025)',offset:.55},{transform:'scale(1)'}],{duration:340});},()=>{f.remove();loose.delete(f);});
  }
  document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('motion-hidden',document.hidden));
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  if(media.addEventListener) media.addEventListener('change',()=>{if(typeof state!=='undefined') {applyGrowthMotion();render();}});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-reward-detail]');if(b){e.stopImmediatePropagation();rewardDetail(b.dataset.rewardDetail);}},true);
  return {prepare,after,page,dialog,dismiss,equip,cancel,animate};
})();
window.FlowMotion = FlowMotion;
function evolutionMarkup(from, to, deco = '') {
  const trail = to === 4
    ? `<svg class="evolution-trail" viewBox="0 0 400 260" aria-hidden="true"><defs><linearGradient id="evo-trail-g" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff9db" stop-opacity="0"/><stop offset=".45" stop-color="#f2cf78" stop-opacity=".95"/><stop offset="1" stop-color="#8cdbc0" stop-opacity="0"/></linearGradient></defs><path class="trail-a" d="M398 14 Q260 52 192 126 T176 154" fill="none" stroke="url(#evo-trail-g)" stroke-width="7" stroke-linecap="round"/><path class="trail-b" d="M402 36 Q275 80 206 146" fill="none" stroke="#fff9df" stroke-width="3.2" stroke-linecap="round" opacity=".85"/><g class="trail-stars" fill="#f7d882">${[[340,30,5],[296,52,4],[252,78,6],[218,108,4.5],[178,128,5]].map(([x,y,r],k)=>`<path class="ts-${k%3}" transform="translate(${x} ${y})" d="M0 ${-r} L${r*.3} ${-r*.3} L${r} 0 L${r*.3} ${r*.3} L0 ${r} L${-r*.3} ${r*.3} L${-r} 0 L${-r*.3} ${-r*.3} Z"/>`).join('')}</g></svg>`
    : to === 3
    ? `<svg class="evolution-swirl" viewBox="0 0 240 240" aria-hidden="true"><circle class="swirl-a" cx="120" cy="120" r="76" fill="none" stroke="#9be0c8" stroke-width="4" stroke-linecap="round" stroke-dasharray="110 70 45 95"/><circle class="swirl-b" cx="120" cy="120" r="58" fill="none" stroke="#f2cf78" stroke-width="3" stroke-linecap="round" stroke-dasharray="70 60 35 80"/></svg>`
    : '';
  return `<div class="evolution evolution-to-${to} ${from === to ? 'arrival' : ''}">${floScene(to,{size:230,face:'happy',deco})}${trail}${from !== to ? `<div class="evolution-before" aria-hidden="true">${floSVG(from,{size:230,anim:false,deco})}</div>` : ''}<span class="evolution-ring" aria-hidden="true"></span><div class="evolution-sparks" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i style="--a:${i*36}deg;--d:${i%3*55}ms"></i>`).join('')}</div></div>`;
}
