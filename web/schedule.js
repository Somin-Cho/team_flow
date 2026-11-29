/* 교수의 과목별 팀플 기간 및 평가 운영 설정 */
function scheduleDates(c) {
  return c.evalDates || {
    mid: [ymd(weekDate(c.term,c.mid[0])), ymd(weekDate(c.term,c.mid[1],4))],
    fin: [ymd(weekDate(c.term,c.fin[0])), ymd(weekDate(c.term,c.fin[1],4))],
    extra: c.extraOn ? c.extraWeeks.map(w=>[ymd(weekDate(c.term,w)),ymd(weekDate(c.term,w,4))]) : []
  };
}
function scheduleWeek(term,date){return Math.floor((new Date(date+'T00:00:00')-new Date(TERM_START[term]+'T00:00:00'))/604800000)+1;}
const baseEvalRounds=evalRounds;
evalRounds=function(c){
  if(!c.evalDates)return baseEvalRounds(c);
  const d=c.evalDates, rows=[{key:'중간',label:'중간 동료평가',short:'중간',type:'deep',range:d.mid},{key:'최종',label:'최종 동료평가',short:'최종',type:'deep',range:d.fin},...d.extra.map((range,i)=>({key:'추가'+(i+1),label:`추가 동료평가 ${i+1}회차`,short:`추가 ${i+1}회차`,type:'quick',range}))];
  return rows.map(r=>({...r,from:scheduleWeek(c.term,r.range[0]),to:scheduleWeek(c.term,r.range[1]),dates:r.range.map(x=>x.replaceAll('-','.')).join('–'),due:new Date(r.range[1]+'T23:59:59'),status:TODAY<r.range[0]?'before':TODAY>r.range[1]?'closed':'open'})).sort((a,b)=>a.range[0].localeCompare(b.range[0]));
};
function readSchedule(form){
  const d=Object.fromEntries(new FormData(form)), c=curCourse(), count=Number(d.count), extra=Array.from({length:count},(_,i)=>[d['extraA'+i],d['extraB'+i]]);
  const dates={mid:[d.midA,d.midB],fin:[d.finA,d.finB],extra};
  return {start:Number(d.start),end:Number(d.end),mid:dates.mid.map(x=>scheduleWeek(c.term,x)),fin:dates.fin.map(x=>scheduleWeek(c.term,x)),extraOn:count>0,extraWeeks:extra.map(r=>scheduleWeek(c.term,r[0])),evalDates:dates};
}
function validateSchedule(s,c=curCourse()){
  if(s.start<1||s.end>16||s.start>=s.end)return '팀플 종료 주차는 시작 주차보다 뒤여야 합니다.';
  const start=ymd(weekDate(c.term,s.start)),end=ymd(weekDate(c.term,s.end,6)),all=[s.evalDates.mid,s.evalDates.fin,...s.evalDates.extra];
  if(all.some(r=>r.some(x=>!/^\d{4}-\d{2}-\d{2}$/.test(x))))return '모든 회차의 시작일과 종료일을 입력해 주세요.';
  if(all.some(([a,b])=>a>b))return '평가 종료일은 시작일보다 앞설 수 없습니다.';
  if(all.some(([a,b])=>a<start||b>end))return '모든 평가 날짜를 팀플 시작·종료 주차 안으로 설정해 주세요.';
  if(s.evalDates.mid[1]>=s.evalDates.fin[0])return '최종 평가는 중간 평가 종료 후에 시행해 주세요.';
  if(s.evalDates.extra.some(r=>r[1]>=s.evalDates.fin[0]))return '추가 평가는 최종 평가 시작 전에 마쳐야 합니다.';
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)if(all[i][0]<=all[j][1]&&all[j][0]<=all[i][1])return '평가 회차의 시행 기간이 겹칩니다. 날짜를 조정해 주세요.';
  return '';
}
function scheduleDateFields(prefix,values){return `<div class="setrow"><div class="field"><label for="${prefix}A">시작일</label><input id="${prefix}A" name="${prefix}A" type="date" value="${esc(values[0]||'')}" required></div><div class="field"><label for="${prefix}B">종료일</label><input id="${prefix}B" name="${prefix}B" type="date" value="${esc(values[1]||'')}" required></div></div>`;}
function scheduleExtraFields(d,count){return Array.from({length:count},(_,i)=>`<div class="setgroup"><h3>추가 ${i+1}회차 <span class="tabtag quick">가볍게 체크</span></h3>${scheduleDateFields('extra'+i,d.extra[i]||['','']).replaceAll('extra'+i+'A','extraA'+i).replaceAll('extra'+i+'B','extraB'+i)}</div>`).join('');}
coursesettings=function(){
 const c=curCourse(),d=scheduleDates(c),locked=courseEnded(c),opts=v=>Array.from({length:16},(_,i)=>`<option value="${i+1}" ${v===i+1?'selected':''}>${i+1}주차 · ${weekRange(c.term,i+1)}</option>`).join('');
 return head('팀플 기간 · 동료평가 운영',`${esc(c.name)} · ${termLabel(c.term)} · 샘플 설정`)+`<div class="twocol"><section class="card"><form id="schedule-form"><fieldset ${locked?'disabled':''} style="border:0;padding:0"><div class="setgroup"><h3>팀플 시작·종료 주차</h3><p class="small muted">과목마다 실제 팀플 기간을 별도로 지정합니다.</p><div class="setrow"><div class="field"><label for="schedule-start">시작 주차</label><select name="start" id="schedule-start">${opts(c.start)}</select></div><div class="field"><label for="schedule-end">종료 주차</label><select name="end" id="schedule-end">${opts(c.end)}</select></div></div></div><div class="setgroup"><h3>중간 평가 <span class="tabtag deep">함께 돌아보기 · 필수 1회</span></h3><p class="small muted">5개 영역의 행동 기준과 서술형 응답. 문제가 감지된 조만 교수에게 팀 단위로 알립니다. 조원 이름·개인 점수·개인 근거는 공개하지 않습니다.</p>${scheduleDateFields('mid',d.mid)}</div><div class="setgroup"><h3>최종 평가 <span class="tabtag deep">함께 돌아보기 · 필수 1회</span></h3><p class="small muted">최종 평가 종료 후 요약 리포트에 연결해 개인별 영역 점수, 평균, 응답 수, 근거·개선점을 교수에게 공개합니다.</p>${scheduleDateFields('fin',d.fin)}</div><div class="setgroup"><h3>추가 평가 횟수</h3><label for="schedule-count">추가 회차 수</label><select id="schedule-count" name="count">${Array.from({length:9},(_,i)=>`<option value="${i}" ${i===d.extra.length?'selected':''}>${i}회 · 총 ${i+2}회</option>`).join('')}</select></div><div id="schedule-extra">${scheduleExtraFields(d,d.extra.length)}</div></fieldset><p class="formerror" id="schedule-error" role="alert"></p><div class="formactions">${btn('교수 대시보드','data-go="professor"','secondary')}${locked?'':'<button class="btn">설정 저장</button>'}</div></form></section><div class="stack"><section class="card"><h2>학생 화면 반영 미리보기</h2><div id="schedule-preview">${coursePreview(c)}</div></section><section class="callout blue"><strong>평가 공개 원칙</strong>중간·추가: 지원이 필요한 조만 알림, 조원 특정 금지.<br>최종: 종료 후 교수 리포트에서 개인별 수치와 근거 공개.</section></div></div>`;
};
document.addEventListener('change',e=>{
 const f=e.target.closest('#schedule-form');if(!f)return;
 if(e.target.name==='count'){
  const s=readSchedule(f);document.querySelector('#schedule-extra').innerHTML=scheduleExtraFields(s.evalDates,Number(e.target.value));
 }
 const s=readSchedule(f),err=validateSchedule(s);document.querySelector('#schedule-error').textContent=err;
 document.querySelector('#schedule-preview').innerHTML=err?'':coursePreview(s);
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='schedule-form')return;e.preventDefault();
 const c=curCourse();if(courseEnded(c))return;
 const s=readSchedule(e.target),err=validateSchedule(s);if(err){document.querySelector('#schedule-error').textContent=err;toast(err);return;}
 state.courses[c.id]=s;state.ui.schedNotice=c.id==='c1';state.ui.finalOpen=false;save();render();toast('팀플 기간과 평가 횟수·시행 날짜를 저장했습니다.');
});
const scheduleBaseReport=report;
report=function(){
 const html=scheduleBaseReport(),c=curCourse();if(!finalDone(c))return html;
 const team=c.teams.find(t=>t.id===reportTeam)||c.teams[0],res=teamResult(c,team,'최종');
 return html+`<section class="card" style="margin-top:22px"><h2>최종 평가 · 개별 응답 수치</h2><p class="small muted">요약 평균의 근거가 되는 응답입니다. 평가자 표기는 익명화한 시연 식별자입니다. 정보 없음은 평균에서 제외합니다.</p><div class="tablewrap"><table class="resulttable"><thead><tr><th>평가 대상</th><th>평가자</th>${DIMS.map(([,t])=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${Object.values(res.raters).flatMap((v,i)=>Object.entries(v.r).map(([n,values])=>`<tr><td>${esc(n)}</td><td>팀원 ${i+1}</td>${values.map(x=>`<td>${Number.isFinite(x)?x:'판단할 정보 없음'}</td>`).join('')}</tr>`)).join('')}</tbody></table></div></section>`;
};
render();
