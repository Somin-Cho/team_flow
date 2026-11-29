/* TeamFlow — existing visual identity, refined interactions. */
const tfDate = () => { const d=new Date(); return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`; };
let tfYear = Number(state.ui.calYear)||2026;
calMonth = Number.isInteger(state.ui.calMonth) ? state.ui.calMonth : calMonth;
calDay = state.ui.calDay || null;
const tfOriginalColor = fbColor;
fbColor = course => /^#[0-9a-f]{6}$/i.test(state.ui.courseColors?.[course]||'') ? state.ui.courseColors[course] : tfOriginalColor(course);
function tfPersistCalendar(){ state.ui.calYear=tfYear;state.ui.calMonth=calMonth;state.ui.calDay=calDay;save(); }
function tfEventLink(e){ return e.task ? `data-task="${esc(e.task)}"` : e.project ? `data-project="${esc(e.project)}"` : `data-evalround="${esc(e.round)}" data-calendar-project="${esc(e.targetProject)}"`; }
calendarCard = function(){
 const mode=['compact','sticks','detail'].includes(state.ui.calView)?state.ui.calView:'compact';
 const ev=calEvents('selected'), sel=fbCalSelected(), today=tfDate();
 const first=new Date(tfYear,calMonth,1).getDay(), days=new Date(tfYear,calMonth+1,0).getDate();
 let cells='<span></span>'.repeat(first);
 for(let d=1;d<=days;d++){
  const key=`${tfYear}-${pad2(calMonth+1)}-${pad2(d)}`, events=ev.filter(e=>e.date===key);
  const subjects=[...new Set(events.map(e=>e.course))];
  let marks='';
  if(mode==='compact') marks=subjects.slice(0,3).map(c=>`<b class="dot" style="background:${fbColor(c)}"></b>`).join('');
  else marks=events.slice(0,3).map(e=>`<span class="tf-eventmark" style="--c:${fbColor(e.course)}">${mode==='detail'?esc(e.text):''}</span>`).join('');
  const hidden=(mode==='compact'?subjects.length:events.length)-3;
  if(hidden>0)marks+=`<small class="tf-overflow">+${hidden}${mode==='compact'?'과목':'개'}</small>`;
  cells+=`<button type="button" class="calday ${key===today?'today':''} ${calDay===key?'sel':''}" data-tf-day="${key}" aria-pressed="${calDay===key}" ${key===today?'aria-current="date"':''} aria-label="${tfYear}년 ${calMonth+1}월 ${d}일, 일정 ${events.length}개" title="${esc(events.map(e=>`${e.course} · ${e.text}`).join('\n'))}"><span class="tf-date-number">${d}</span><span class="tf-date-marks">${marks}</span></button>`;
 }
 const list=(calDay?ev.filter(e=>e.date===calDay):ev.filter(e=>e.date>=today&&!e.done).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,6));
 const rows=list.map(e=>`<div class="tf-eventrow"><button class="calitem tf-calitem" ${tfEventLink(e)}><i style="background:${fbColor(e.course)}"></i><span class="calitemtext"><strong>${esc(e.text)}</strong><small>${fbMd(e.date)} · ${esc(e.course||'')}</small></span></button>${e.task&&state.tasks.find(t=>t.id===e.task)?.owner===state.name?`${state.tasks.find(t=>t.id===e.task)?.growthMission?'':`<button type="button" class="textbtn" data-tf-edit="${esc(e.task)}" aria-label="${esc(e.text)} 일정 수정">수정</button>`}<button class="tf-delete-event" data-tf-delete="${esc(e.task)}" aria-label="${esc(e.text)} 삭제" title="일정 삭제">×</button>`:''}</div>`).join('');
 return `<div class="tf-calendar-toolbar"><div class="tf-seg" role="group" aria-label="달력 보기">${[['compact','축소형'],['sticks','스틱형'],['detail','상세형']].map(([id,label])=>`<button data-tf-view="${id}" aria-pressed="${mode===id}">${label}</button>`).join('')}</div><button class="textbtn" data-tf-colors>과목 색상</button></div><div class="tf-coursechips">${fbCourses().map(c=>`<button class="tf-coursechip" data-calcourse="${esc(c)}" aria-pressed="${sel.includes(c)}" style="--c:${fbColor(c)}"><i></i>${esc(c)}</button>`).join('')}</div><div class="calwrap stacked tf-calendar ${mode}"><div class="cal"><div class="calhead"><button data-tf-month="-1" aria-label="이전 달">‹</button><strong>${tfYear}년 ${calMonth+1}월</strong><div class="flex"><button class="tf-today" data-tf-today>오늘</button><button data-tf-month="1" aria-label="다음 달">›</button></div></div><div class="calgrid">${['일','월','화','수','목','금','토'].map(w=>`<em>${w}</em>`).join('')}${cells}</div></div><div class="callist"><div class="flex between"><h3>${calDay?`${Number(calDay.slice(5,7))}월 ${Number(calDay.slice(8))}일`:'다가오는 일정'}</h3>${calDay?'<button class="textbtn" data-tf-clear>전체 보기</button>':''}</div>${rows||`<p class="small muted">${sel.length?'등록된 일정이 없어요.':'표시할 과목을 선택해 주세요.'}</p>`}${calDay?'<button class="btn secondary small" data-tf-add>+ 일정 추가</button>':''}</div></div>`;
};
function tfColors(){
 modal('과목 색상',`<p class="small muted">색상을 선택하면 아래 예시에 바로 반영돼요.</p>${fbCourses().map((c,i)=>`<div class="tf-color-row"><label for="tf-color-${i}">${esc(c)}</label><input type="color" id="tf-color-${i}" data-tf-color="${esc(c)}" value="${fbColor(c)}"><span class="tf-color-example" style="--c:${fbColor(c)}">일정 미리보기</span></div>`).join('')}<div class="formactions"><button class="btn secondary" data-tf-color-reset>기본 색상</button><button class="btn" data-action="close">완료</button></div>`);
}
// 알이 깨지는 연출: 껍질이 갈라지고, 작은 파편이 떨어지며, 안쪽에서 따뜻한 빛이 새어 나옵니다.
const TF_EGG_PATH='M100 42 C76 42 52 101 52 130 C52 186 148 186 148 130 C148 101 124 42 100 42Z';
const TF_CRACK_MAIN=[[97,49,.4],[104,61,1.1],[96,72,1.5],[106,84,1.9],[98,96,1.7],[108,108,1.3],[100,120,.8],[106,131,.3]];
const TF_CRACK_B1=[[106,84,.9],[114,88,.9],[120,96,.7],[128,101,.3]];
const TF_CRACK_B2=[[98,96,.9],[90,101,.9],[84,111,.7],[75,117,.3]];
const TF_CRACK_B3=[[108,108,.8],[116,112,.7],[119,122,.5],[126,128,.2]];
function tfGap(pts){const l=pts.map(([x,y,w])=>`${(x-w).toFixed(1)} ${y}`),r=[...pts].reverse().map(([x,y,w])=>`${(x+w).toFixed(1)} ${y}`);return `M${l.join('L')}L${r.join('L')}Z`;}
function tfEggBreak(n){
 const mainPts=n===1?TF_CRACK_MAIN.slice(0,5).map(([x,y,w],i,arr)=>[x,y,i===arr.length-1?.3:w*.8]):TF_CRACK_MAIN;
 const gaps=[tfGap(mainPts)];if(n>=2)gaps.push(tfGap(TF_CRACK_B1));if(n>=3)gaps.push(tfGap(TF_CRACK_B2),tfGap(TF_CRACK_B3));
 const d=gaps.join('');
 const warm=[.35,.62,.88][n-1];
 const chips=(n>=2?'<g transform="translate(4 -3) rotate(14 112 80)"><path d="M107 73 L118 77 L117 89 L106 86Z" fill="#f7f2dc" stroke="#d3c79f" stroke-width="1" stroke-linejoin="round"/><path d="M108.5 75 L116 78" stroke="#fffdf0" stroke-width="1" stroke-linecap="round" opacity=".8"/></g>':'')+
  (n>=3?'<g transform="translate(-5 2) rotate(-16 90 112)"><path d="M85 105 L95 108 L93 120 L83 117Z" fill="#f7f2dc" stroke="#d3c79f" stroke-width="1" stroke-linejoin="round"/><path d="M86.5 107 L93 109.5" stroke="#fffdf0" stroke-width="1" stroke-linecap="round" opacity=".8"/></g>':'');
 const rays=n>=3?'<g stroke="#f6cf6b" stroke-width="1.4" stroke-linecap="round" opacity=".55"><path d="M112 86 L126 79"/><path d="M96 98 L80 94"/><path d="M110 109 L124 111"/><path d="M101 121 L99 134"/></g>':'';
 const frags=[
  ['M131 90l5 2-2 5-5-2z','#f7f2dc','#d3c79f','7px','60deg','0s'],
  ['M60 100l5-1 1 5-5 1z','#f7f2dc','#d3c79f','-7px','-70deg','1.1s'],
  ['M139 112l5 1-1 5-5-1z','#efe3b8','#d3c79f','8px','80deg','.55s'],
  ['M58 124l4-2 3 4-4 2z','#efe3b8','#d3c79f','-6px','-60deg','1.7s'],
  ['M123 68l4 1-1 4-4-1z','#f7f2dc','#d3c79f','5px','50deg','2.1s'],
  ['M72 84l4-1 1 4-4 1z','#f7f2dc','#d3c79f','-5px','-45deg','.9s']
 ].slice(0,[2,4,6][n-1]).map(([p,f,st,dx,rot,dl])=>`<path class="tf-frag" d="${p}" fill="${f}" stroke="${st}" stroke-width=".8" stroke-linejoin="round" style="--dx:${dx};--rot:${rot};animation-delay:${dl}"/>`).join('');
 const dust=[[126,96,'#f3c85c'],[64,112,'#f3c85c'],[135,126,'#e9dcae'],[70,94,'#e9dcae'],[130,76,'#f3c85c'],[66,132,'#e9dcae']].slice(0,[2,4,6][n-1]).map(([x,y,c],i)=>`<circle class="tf-dust" cx="${x}" cy="${y}" r="${i%2?1.1:1.6}" fill="${c}" style="animation-delay:${(i*.45).toFixed(2)}s"/>`).join('');
 return `<defs><clipPath id="tf-egg-clip"><path d="${TF_EGG_PATH}"/></clipPath><radialGradient id="tf-egg-warm" cx="102" cy="100" r="52" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".95"/><stop offset=".55" stop-color="#f9cf72" stop-opacity=".35"/><stop offset="1" stop-color="#f9cf72" stop-opacity="0"/></radialGradient><linearGradient id="tf-egg-gap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c4"/><stop offset="1" stop-color="#f2b84b"/></linearGradient><filter id="tf-egg-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>`+
  `<g class="tf-egg-crack stage-${n}">`+
  `<g clip-path="url(#tf-egg-clip)"><ellipse class="tf-egg-warm" cx="102" cy="100" rx="52" ry="58" fill="url(#tf-egg-warm)" opacity="${warm}" style="--o:${warm}"/></g>`+
  `<path d="${d}" fill="#ffd66b" opacity=".5" filter="url(#tf-egg-blur)" class="tf-egg-glow" transform="scale(1)" stroke="#ffd66b" stroke-width="4"/>`+
  `<path d="${d}" fill="url(#tf-egg-gap)" stroke="#a8946a" stroke-width=".8" stroke-linejoin="round"/>`+
  rays+chips+frags+dust+`</g>`;
}
floSVG = function(level=2,opts={}){
 if(level!==1)return fbBaseFloSVG(level,opts);
 const n=Math.max(0,Math.min(3,opts.cracks??fbEggCracks()));
 const svg=fbBaseFloSVG(level,{...opts,cracks:0});
 if(!n)return svg;
 return svg.replace(/<path d="M91 52[^>]+\/>/,tfEggBreak(n));
};
const TF_MEDALS=[['#238779','heart'],['#bb7d30','sparkle'],['#8a6eb3','flower'],['#b9637b','blossom'],['#477cba','sun'],['#668345','check']];
function tfMix(hex,to,t){const a=parseInt(hex.slice(1),16),b=parseInt(to.slice(1),16),c=sh=>Math.round(((a>>sh)&255)*(1-t)+((b>>sh)&255)*t);return '#'+[16,8,0].map(sh=>c(sh).toString(16).padStart(2,'0')).join('');}
function tfEmblem(kind,paint,dx=0,dy=0){
 const g=inner=>`<g transform="translate(${dx} ${dy})">${inner}</g>`,f=`fill="${paint}"`;
 if(kind==='heart')return g(`<path ${f} d="M40 62 C32 56 29 51.5 29 47.5 C29 43.8 31.8 41.5 35 41.5 C37.4 41.5 39.3 42.8 40 44.8 C40.7 42.8 42.6 41.5 45 41.5 C48.2 41.5 51 43.8 51 47.5 C51 51.5 48 56 40 62Z"/>`);
 if(kind==='sparkle')return g(`<path ${f} d="M40 38 C41.2 47 43.4 50.4 52 54 C43.4 57.6 41.2 61 40 70 C38.8 61 36.6 57.6 28 54 C36.6 50.4 38.8 47 40 38Z"/><path ${f} d="M52 40 C52.3 42.4 52.9 43 55 43.6 C52.9 44.2 52.3 44.8 52 47.2 C51.7 44.8 51.1 44.2 49 43.6 C51.1 43 51.7 42.4 52 40Z"/>`);
 if(kind==='flower')return g(Array.from({length:5},(_,i)=>{const a=(i*72-90)*Math.PI/180;return `<circle ${f} cx="${(40+6.6*Math.cos(a)).toFixed(2)}" cy="${(54+6.6*Math.sin(a)).toFixed(2)}" r="4.6"/>`;}).join('')+`<circle fill="#fff3c2" cx="40" cy="54" r="2.8" opacity=".95"/>`);
 if(kind==='blossom')return g(Array.from({length:4},(_,i)=>`<ellipse ${f} cx="40" cy="46.4" rx="4" ry="7" transform="rotate(${i*90} 40 54)"/>`).join('')+`<circle fill="#fff3c2" cx="40" cy="54" r="2.6" opacity=".95"/>`);
 if(kind==='sun')return g(`<circle ${f} cx="40" cy="54" r="6.2"/>`+Array.from({length:8},(_,i)=>`<path d="M40 41.6 L40 45.4" stroke="${paint}" stroke-width="2.4" stroke-linecap="round" transform="rotate(${i*45} 40 54)"/>`).join(''));
 return g(`<path d="M31.5 54.5 L37.8 60.8 L49 47" fill="none" stroke="${paint}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`);
}
function tfMedal(id){
 const i=Math.max(0,PRAISE.findIndex(p=>p[0]===id)),[color,kind]=TF_MEDALS[i];
 const dark=tfMix(color,'#10242a',.38),mid=tfMix(color,'#10242a',.12),light=tfMix(color,'#ffffff',.34);
 const rim=Array.from({length:48},(_,k)=>{const a=k/48*2*Math.PI,r=k%2?26.2:28.4;return `${(40+r*Math.cos(a)).toFixed(2)},${(54+r*Math.sin(a)).toFixed(2)}`;}).join(' ');
 const leaf=(side,j)=>{const a=(104+j*17)*Math.PI/180,x=40+side*17.2*Math.cos(a),y=54+17.2*Math.sin(a),rot=side*(a*180/Math.PI-90+90);return `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="3.3" ry="1.5" transform="rotate(${(side>0?(a*180/Math.PI)-180+90:-((a*180/Math.PI)-90)).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})" fill="url(#tfm-gold)" opacity=".95"/>`;};
 const leaves=[1,-1].map(side=>Array.from({length:5},(_,j)=>leaf(side,j)).join('')).join('');
 return `<svg class="tf-medal" viewBox="0 0 80 88" aria-hidden="true"><defs>
<linearGradient id="tfm-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b4"/><stop offset=".45" stop-color="#e2b955"/><stop offset="1" stop-color="#a8761f"/></linearGradient>
<linearGradient id="tfm-gold-r" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fbe49a"/><stop offset=".5" stop-color="#cfa13f"/><stop offset="1" stop-color="#8f6218"/></linearGradient>
<radialGradient id="tfm-field-${i}" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
<linearGradient id="tfm-rb-a-${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dark}"/><stop offset="1" stop-color="${mid}"/></linearGradient>
<linearGradient id="tfm-rb-b-${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs>
<ellipse cx="40" cy="85.4" rx="19" ry="2.4" fill="#17383e" opacity=".14"/>
<path d="M16 1 L32 1 L52 41 L39 46Z" fill="url(#tfm-rb-a-${i})"/><path d="M64 1 L48 1 L28 41 L41 46Z" fill="url(#tfm-rb-b-${i})"/>
<path d="M24 1 L44 43" stroke="#f2d27c" stroke-width="1" opacity=".85" fill="none"/><path d="M56 1 L36 43" stroke="#f2d27c" stroke-width="1" opacity=".85" fill="none"/>
<path d="M16 1 L32 1 L34 5 L18 5Z" fill="#000" opacity=".12"/><path d="M64 1 L48 1 L46 5 L62 5Z" fill="#000" opacity=".08"/>
<rect x="33.5" y="19.5" width="13" height="9.5" rx="3.2" fill="url(#tfm-gold)" stroke="#8f6218" stroke-width=".7"/><rect x="37.2" y="22" width="5.6" height="4.2" rx="1.6" fill="#7b5416" opacity=".55"/>
<polygon points="${rim}" fill="url(#tfm-gold)" stroke="#8f6218" stroke-width=".8" stroke-linejoin="round"/>
<circle cx="40" cy="54" r="23.4" fill="url(#tfm-gold-r)" stroke="#8f6218" stroke-width=".6"/>
<circle cx="40" cy="54" r="21.6" fill="none" stroke="#fff4c4" stroke-width="1.3" stroke-dasharray="0.1 2.55" stroke-linecap="round"/>
<circle cx="40" cy="54" r="19.4" fill="url(#tfm-field-${i})" stroke="${dark}" stroke-width="1"/>
${leaves}
<g opacity=".3">${tfEmblem(kind,'#000',.7,1)}</g>
${tfEmblem(kind,'url(#tfm-gold)')}
<path d="M24.5 46 C26 37.5 33 31.5 41 31 C34.5 34 29 39 27.5 46Z" fill="#fff" opacity=".4"/>
<path d="M30 36.5 l.9 2.3 2.3 .9 -2.3 .9 -.9 2.3 -.9 -2.3 -2.3 -.9 2.3 -.9z" fill="#fff" opacity=".85"/></svg>`;
}
function tfPraisePrefs(){const key=`${project().id}:${state.name}`;state.ui.praiseDisplay??={};return state.ui.praiseDisplay[key]??=( {pins:[],seen:{}} );}
function tfPraiseDetails(id){
 const p=PRAISE.find(r=>r[0]===id);if(!p)return;
 const c=praiseFor(),pref=tfPraisePrefs();pref.seen[id]=c[id]||0;save();
 modal(p[1],`<div class="tf-medal-detail">${tfMedal(id)}<h3>${esc(p[1])}</h3><p>${esc(p[2])}</p><p class="small muted">${c[id]?`동료에게 받은 칭찬 ${c[id]}건`:'아직 받은 칭찬이 없어요.'}</p><p class="small muted">동료평가의 익명성을 위해 보낸 사람은 공개하지 않아요.</p>${c[id]?`<button class="btn secondary" data-tf-pin="${id}" aria-pressed="${pref.pins.includes(id)}">${pref.pins.includes(id)?'대표 훈장에서 내리기':'대표 훈장으로 전시'}</button>`:''}</div>`);render();
}
fbPraiseCard=function(){
 const c=praiseFor(),pref=tfPraisePrefs(),owned=PRAISE.filter(([id])=>c[id]);
 const rank=id=>(pref.pins.includes(id)?2:0)+(c[id]?1:0);
 const sorted=[...PRAISE].sort((a,b)=>rank(b[0])-rank(a[0]));
 const row=([id,t,d])=>`<button class="tf-praiseitem ${c[id]?'got':''}" data-tf-medal="${id}">${tfMedal(id)}<strong>${esc(t)}</strong><small>${c[id]?`받은 칭찬 ${c[id]}건`:esc(d)}</small>${c[id]>(pref.seen[id]||0)?'<span class="tf-new">새 칭찬</span>':''}${pref.pins.includes(id)?'<span class="tf-pin-label">대표 훈장</span>':''}</button>`;
 const lead=owned.length?'함께하며 발견한 나의 강점이에요. 훈장을 눌러 대표 훈장(3개까지)으로 전시해 보세요.':'동료의 첫 칭찬이 도착하면 훈장에 색이 켜져요. 훈장을 눌러 어떤 칭찬인지 볼 수 있어요.';
 return `<section class="card tf-praisecard"><div class="cardhead"><h2>동료가 붙여 준 칭찬</h2><span class="badge ${owned.length?'green':'gray'}">${owned.length} / ${PRAISE.length}</span></div><p class="small muted">${lead}</p><div class="tf-praisegrid">${sorted.map(row).join('')}</div></section>`;
};
let tfDeleted=null;
function tfDelete(id){
 const i=state.tasks.findIndex(t=>t.id===id&&t.owner===state.name);if(i<0)return;
 tfDeleted={task:state.tasks[i],index:i};state.tasks.splice(i,1);if(!save()){state.tasks.splice(i,0,tfDeleted.task);tfDeleted=null;return;}close();render();
 let bar=document.getElementById('tf-undo');if(!bar){bar=document.createElement('div');bar.id='tf-undo';bar.setAttribute('role','status');document.body.append(bar);}
 bar.innerHTML='<span>일정을 삭제했어요.</span><button data-tf-undo>실행 취소</button><button data-tf-dismiss aria-label="알림 닫기">×</button>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tf-view],[data-tf-day],[data-tf-month],[data-tf-today],[data-tf-clear],[data-tf-colors],[data-tf-color-reset],[data-tf-add],[data-tf-medal],[data-tf-pin],[data-tf-delete],[data-tf-confirm-delete],[data-tf-edit],[data-tf-undo],[data-tf-dismiss]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();const d=b.dataset;
 if(d.tfColors!==undefined){tfColors();return;}
 if(d.tfColorReset!==undefined){state.ui.courseColors={};save();render();tfColors();return;}
 if(d.tfMedal!==undefined){tfPraiseDetails(d.tfMedal);return;}
 if(d.tfPin!==undefined){const p=tfPraisePrefs();if(p.pins.includes(d.tfPin))p.pins=p.pins.filter(x=>x!==d.tfPin);else if(p.pins.length<3)p.pins.push(d.tfPin);else{toast('대표 훈장은 3개까지 고를 수 있어요.');return;}save();tfPraiseDetails(d.tfPin);return;}
 if(d.tfEdit!==undefined){
  const t=state.tasks.find(t=>t.id===d.tfEdit);
  if(t && t.owner===state.name && !t.growthMission){taskId=t.id;projectId=t.project;taskForm(true);}
  return;
 }
 if(d.tfDelete!==undefined){const t=state.tasks.find(t=>t.id===d.tfDelete);if(t)modal('일정을 삭제할까요?',`<p>${esc(t.title)}</p><p class="small muted">연결된 작업도 함께 삭제됩니다. 삭제 후 실행 취소할 수 있어요.</p><div class="formactions"><button class="btn secondary" data-action="close">취소</button><button class="btn" data-tf-confirm-delete="${esc(t.id)}">삭제</button></div>`);return;}
 if(d.tfConfirmDelete!==undefined){tfDelete(d.tfConfirmDelete);return;}
 if(d.tfUndo!==undefined){if(tfDeleted&&!state.tasks.some(t=>t.id===tfDeleted.task.id)){state.tasks.splice(tfDeleted.index,0,tfDeleted.task);save();render();}tfDeleted=null;document.getElementById('tf-undo')?.remove();return;}
 if(d.tfDismiss!==undefined){document.getElementById('tf-undo')?.remove();return;}
 if(d.tfAdd!==undefined){taskForm();const input=document.querySelector('#task-due');if(input)input.value=calDay||tfDate();const form=document.getElementById('task-form');form.insertAdjacentHTML('afterbegin',`<div class="field"><label for="tf-task-project">과목 · 팀</label><select id="tf-task-project" name="tfProject">${termProjects().map(p=>`<option value="${esc(p.id)}" ${p.id===projectId?'selected':''}>${esc(p.course)} · ${esc(p.team)}</option>`).join('')}</select></div>`);return;}
 if(d.tfView!==undefined)state.ui.calView=d.tfView;
 if(d.tfDay!==undefined)calDay=d.tfDay;
 if(d.tfClear!==undefined)calDay=null;
 if(d.tfMonth!==undefined){const date=new Date(tfYear,calMonth+Number(d.tfMonth),1);tfYear=date.getFullYear();calMonth=date.getMonth();}
 if(d.tfToday!==undefined){const now=new Date();tfYear=now.getFullYear();calMonth=now.getMonth();calDay=tfDate();}
 tfPersistCalendar();render();
},true);
document.addEventListener('input',e=>{
 const input=e.target.closest('[data-tf-color]');if(!input)return;
 state.ui.courseColors??={};state.ui.courseColors[input.dataset.tfColor]=input.value;
 input.parentElement.querySelector('.tf-color-example').style.setProperty('--c',input.value);render();
});
document.addEventListener('change',e=>{if(e.target.matches('[data-tf-color]'))save();});
// Persist first; keep the open form and all user input if browser storage fails.
document.addEventListener('submit',e=>{
 if(e.target.id!=='task-form')return;
 e.preventDefault();e.stopImmediatePropagation();const form=e.target,data=Object.fromEntries(new FormData(form));
 const edit=dialog==='edit-task',before=structuredClone(state.tasks),task=state.tasks.find(t=>t.id===taskId);
 const values={title:data.title,owner:data.owner,due:data.due,desc:data.desc,dependsOn:data.dependsOn||""};
 if(edit&&task){updateTaskDeadline(task,values.due);Object.assign(task,values);}else state.tasks.push({...values,difficulty:2,id:'t'+Date.now(),project:data.tfProject||project().id,status:'예정',checks:[false,false,false]});
 if(!save()){state.tasks=before;return;}close();render();toast(edit?'작업 정보를 저장했어요.':'새 일정을 등록했어요.');
},true);

/* ===== 카드 가리기: 선택은 이 브라우저에 저장되어 다음 방문에도 유지 ===== */
(function(){
 const ROUTES={dashboard:1,summary:1,evaluation:1};
 const route=()=>(location.hash||'').replace('#','').split(/[/?]/)[0];
 function titleOf(c){
  const h=c.querySelector(':scope > .cardhead h2, :scope > h2');if(!h)return '';
  const k=h.cloneNode(true);k.querySelectorAll('*').forEach(x=>x.remove());return k.textContent.trim();
 }
 function paint(c,hidden){
  c.classList.toggle('tf-collapsed',hidden);
  const b=c.querySelector(':scope > .cardhead > .tf-foldbtn, :scope > .tf-foldbtn');if(!b)return;
  b.setAttribute('aria-expanded',String(!hidden));
  const lb=`${c.dataset.foldTitle} 카드 ${hidden?'펼치기':'접기'}`;b.setAttribute('aria-label',lb);b.title=hidden?'펼치기':'접기';
 }
 function apply(){
  const r=route();if(!ROUTES[r]||typeof state==='undefined'||!state.ui)return;
  const hid=state.ui.hiddenCards||{};
  document.querySelectorAll('#app main .card').forEach(c=>{
   if(c.parentElement.closest('.card')||c.matches('.tf-hero,.growth-hero')||c.querySelector('form'))return;
   const t=titleOf(c);if(!t)return;
   c.dataset.foldId=r+':'+t;c.dataset.foldTitle=t;
   if(!c.querySelector(':scope > .cardhead > .tf-foldbtn, :scope > .tf-foldbtn')){
    const b=document.createElement('button');b.type='button';b.className='tf-foldbtn';b.dataset.tfFold='';
    b.innerHTML='<i aria-hidden="true"></i>';
    const head=c.querySelector(':scope > .cardhead');
    if(head)head.append(b);else{c.classList.add('tf-fold-abs');c.append(b);}
   }
   paint(c,!!hid[c.dataset.foldId]);
  });
 }
 let raf=0;const queue=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(apply);};
 const root=document.getElementById('app');
 if(root)new MutationObserver(queue).observe(root,{childList:true,subtree:true});
 addEventListener('hashchange',queue);
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-tf-fold]');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  const c=b.closest('.card'),id=c.dataset.foldId;
  state.ui.hiddenCards??={};
  if(state.ui.hiddenCards[id])delete state.ui.hiddenCards[id];else state.ui.hiddenCards[id]=true;
  save();paint(c,!!state.ui.hiddenCards[id]);
 },true);
 queue();
})();

/* ===== 워크스페이스 메뉴 순서 편집 (버튼 + 드래그, 저장) ===== */
(function(){
 const ids=()=>[...document.querySelectorAll('.sidebar nav > [data-navid]')].map(x=>x.dataset.navid);
 function store(order,focus){
  state.ui.navOrder??={};state.ui.navOrder[navKey()]=order;save();render();
  if(focus){const b=document.querySelector(`[data-navmove="${focus[1]}"][data-navid="${focus[0]}"]:not([disabled])`)||document.querySelector(`[data-navmove][data-navid="${focus[0]}"]:not([disabled])`);b?.focus();}
 }
 function move(id,dir){
  const o=ids(),i=o.indexOf(id),j=dir==='up'?i-1:i+1;
  if(i<0||j<0||j>=o.length)return;
  [o[i],o[j]]=[o[j],o[i]];store(o,[id,dir]);
 }
 document.addEventListener('click',e=>{
  const t=e.target.closest('[data-navtool],[data-navmove]');if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(t.dataset.navmove){move(t.dataset.navid,t.dataset.navmove);return;}
  const k=t.dataset.navtool;
  if(k==='edit'){navEditing=true;render();document.querySelector('.sideorder')?.focus();}
  if(k==='done'){navEditing=false;render();document.querySelector('.sideorder')?.focus();toast('메뉴 순서를 저장했어요.');}
  if(k==='reset'){if(state.ui.navOrder)delete state.ui.navOrder[navKey()];save();render();document.querySelector('.sideorder')?.focus();toast('기본 순서로 되돌렸어요.');}
 },true);
 let drag=null;
 document.addEventListener('dragstart',e=>{const n=e.target.closest?.('.navedit');if(!n)return;drag=n.dataset.navid;n.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',drag);});
 document.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.navedit').forEach(x=>x.classList.remove('dragging','over-top','over-bottom'));});
 document.addEventListener('dragover',e=>{const n=e.target.closest?.('.navedit');if(!n||!drag)return;e.preventDefault();const r=n.getBoundingClientRect(),top=e.clientY<r.top+r.height/2;document.querySelectorAll('.navedit').forEach(x=>x.classList.remove('over-top','over-bottom'));if(n.dataset.navid!==drag)n.classList.add(top?'over-top':'over-bottom');});
 document.addEventListener('drop',e=>{const n=e.target.closest?.('.navedit');if(!n||!drag)return;e.preventDefault();const r=n.getBoundingClientRect(),top=e.clientY<r.top+r.height/2,o=ids().filter(x=>x!==drag),i=o.indexOf(n.dataset.navid);if(i<0)return;o.splice(top?i:i+1,0,drag);const d=drag;drag=null;store(o,null);});
})();

/* ===== MY CLASS 접기/펼침 + 사이드바 꾹 눌러 접기·드래그 크기 조절 ===== */
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-class-compact]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();
 state.ui.classCompact=!state.ui.classCompact;save();render();
 document.querySelector('[data-class-compact]')?.focus();
},true);
(function(){
 let holdTimer=null, holdStart=null, dragState=null;
 const clearHold=()=>{if(holdTimer){clearTimeout(holdTimer);holdTimer=null;} holdStart=null;};
 const toggleMini=()=>{
  state.ui.side=state.ui.side==='mini'?'full':'mini';
  save();render();
  toast(state.ui.side==='mini'?'사이드바를 접었어요.':'사이드바를 펼쳤어요.');
 };
 document.addEventListener('pointerdown',e=>{
  if(innerWidth<=600 || e.button!==0)return;
  const resizer=e.target.closest('[data-side-resize]');
  const sidebar=e.target.closest('.sidebar');
  if(!resizer && !sidebar)return;
  if(sidebar && !resizer && e.target.closest('button,a,input,select,textarea'))return;
  const startX=e.clientX, startY=e.clientY;
  const sideEl=document.querySelector('.sidebar');
  const startW=state.ui.side==='mini'?76:(sideEl?sideEl.getBoundingClientRect().width:226);
  clearHold();
  holdStart={x:startX,y:startY};
  holdTimer=setTimeout(()=>{
   holdTimer=null; holdStart=null;
   if(dragState?.moved)return;
   dragState=null;
   document.body.classList.remove('sideresizing');
   toggleMini();
  },420);
  if(resizer){
   dragState={startX,startY,startW,moved:false,mini:state.ui.side==='mini',w:startW};
   resizer.classList.add('active');
  }
 });
 document.addEventListener('pointermove',e=>{
  if(holdTimer && holdStart && Math.hypot(e.clientX-holdStart.x, e.clientY-holdStart.y)>6) clearHold();
  if(!dragState)return;
  const dx=e.clientX-dragState.startX;
  if(!dragState.moved && Math.abs(dx)<5)return;
  dragState.moved=true;
  clearHold();
  document.body.classList.add('sideresizing');
  const raw=Math.max(76,Math.min(320,Math.round(dragState.startW+dx)));
  if(raw<135){
   dragState.mini=true;
   document.body.classList.add('sidemini');
   document.documentElement.style.removeProperty('--side-width');
  } else {
   dragState.mini=false;
   dragState.w=Math.max(165,raw);
   document.body.classList.remove('sidemini');
   document.documentElement.style.setProperty('--side-width',dragState.w+'px');
  }
 });
 const finishDrag=()=>{
  clearHold();
  document.querySelector('[data-side-resize]')?.classList.remove('active');
  if(!dragState)return;
  const d=dragState; dragState=null;
  document.body.classList.remove('sideresizing');
  if(!d.moved)return;
  state.ui.side=d.mini?'mini':'full';
  if(!d.mini) state.ui.sideWidth=d.w;
  save();render();
 };
 document.addEventListener('pointerup',finishDrag);
 document.addEventListener('pointercancel',finishDrag);
 document.addEventListener('dblclick',e=>{if(e.target.closest('[data-side-resize]')){e.preventDefault();toggleMini();}});
})();

/* ===== 대시보드 레이아웃 편집 (홈 화면 편집처럼) ===== */
(function(){
 const mode=()=>state.ui.view==='simple'?'simple':'full';
 const vis=()=>[...document.querySelectorAll('.tf-widgets > .tf-widget')].map(x=>x.dataset.widget);
 const lay=()=>{const L=(state.ui.dashLayout??={});L.order??=[];L.hidden??=[];L.spans??={};return L;};
 function commit(order,focus){
  const L=lay(),rest=dashSorted(mode()).filter(id=>!order.includes(id)),others=L.order.filter(id=>!order.includes(id)&&!rest.includes(id));
  L.order=[...order,...rest,...others];save();render();
  if(focus){const b=document.querySelector(`[data-dash="${focus[1]}"][data-w="${focus[0]}"]:not([disabled])`)||document.querySelector(`.tf-widget[data-widget="${focus[0]}"] [data-dash]:not([disabled])`);b?.focus();}
 }
 document.addEventListener('click',e=>{
  const t=e.target.closest('[data-dash]');if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();
  const k=t.dataset.dash,id=t.dataset.w,L=lay();
  if(k==='edit'){dashEditing=true;render();document.querySelector('[data-dash="done"]')?.focus();}
  else if(k==='done'){dashEditing=false;render();document.querySelector('[data-dash="edit"]')?.focus();toast('대시보드 배치를 저장했어요.');}
  else if(k==='reset'){delete state.ui.dashLayout;save();render();toast('기본 배치로 되돌렸어요.');}
  else if(k==='hide'){if(!L.hidden.includes(id))L.hidden.push(id);save();render();}
  else if(k==='show'){L.hidden=L.hidden.filter(x=>x!==id);save();render();}
  else if(k==='wide'){const full=document.querySelector(`.tf-widget[data-widget="${id}"]`)?.classList.contains('full');L.spans[id]=full?'half':'full';save();render();document.querySelector(`[data-dash="wide"][data-w="${id}"]`)?.focus();}
  else if(k==='left'||k==='right'){const o=vis(),i=o.indexOf(id),j=k==='left'?i-1:i+1;if(i<0||j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];commit(o,[id,k]);}
 },true);
 let drag=null;
 const before=(w,e)=>{const r=w.getBoundingClientRect();return r.width>600?e.clientY<r.top+r.height/2:e.clientX<r.left+r.width/2;};
 const clear=()=>document.querySelectorAll('.tf-widget').forEach(x=>x.classList.remove('dragging','over-before','over-after'));
 document.addEventListener('dragstart',e=>{const w=e.target.closest?.('.tf-widget.editing');if(!w)return;drag=w.dataset.widget;w.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',drag);});
 document.addEventListener('dragend',()=>{drag=null;clear();});
 document.addEventListener('dragover',e=>{const w=e.target.closest?.('.tf-widget.editing');if(!w||!drag)return;e.preventDefault();clear();document.querySelector(`.tf-widget[data-widget="${drag}"]`)?.classList.add('dragging');if(w.dataset.widget!==drag)w.classList.add(before(w,e)?'over-before':'over-after');});
 document.addEventListener('drop',e=>{const w=e.target.closest?.('.tf-widget.editing');if(!w||!drag)return;e.preventDefault();const o=vis().filter(x=>x!==drag),i=o.indexOf(w.dataset.widget);if(i<0)return;o.splice(before(w,e)?i:i+1,0,drag);drag=null;commit(o);});
 addEventListener('hashchange',()=>{if(dashEditing&&!/^#?dashboard/.test(location.hash)){dashEditing=false;}});
})();
render();

document.addEventListener('change',e=>{if(e.target.id==='tf-task-project')document.querySelector('#depends-on').innerHTML=dependencyOptions(e.target.value,null,null);});
