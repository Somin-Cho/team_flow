/* 마감일은 한국 시간 기준으로 해당 날짜 전체를 포함한다. */
const deadlineDay = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'});
const hiddenSeedAlerts = {t7:'2026-10-17',t6:'2026-10-21',t5:'2026-10-16',t3:'2026-10-10',t1:'2026-10-14'};
function installLateExample() {
  if (window.TF_SERVER) return; // 서버 모드: 예시 작업을 넣지 않음
  if (state.ui.lateExampleInstalled || !state.projects.some(p=>p.id==='p1')) return;
  state.tasks.push({id:'late-example-p1',project:'p1',title:'[예시] 인터뷰 결과 요약본 제출',
    owner:'김우진',due:'2026-10-19',difficulty:2,status:'확인 완료',checks:[true,true,true],
    desc:'교수 인터뷰 의견을 요약해 팀원에게 공유합니다.',evidence:'교수 인터뷰 의견을 도입 조건과 평가 기준으로 나누어 제출했습니다.',
    completedAt:'2026-10-20T01:00:00Z',confirmedAt:'2026-10-20T02:00:00Z',confirmedBy:'박세린'});
  state.ui.lateExampleInstalled=true;
  save();
}
function scanDeadlines(now = new Date()) {
  const today = deadlineDay.format(now);
  const records = state.deadlineHistory ??= [];
  const additions = [];
  for (const task of state.tasks) {
    if (!task.due || task.due >= today || hiddenSeedAlerts[task.id] === task.due) continue;
    if (records.some(row => row.id === task.id && row.due === task.due)) continue;
    if (['확인 대기','확인 완료'].includes(task.status)) {
      const submitted = new Date(task.completedAt || NaN);
      if (!Number.isFinite(submitted.getTime()) || deadlineDay.format(submitted) <= task.due) continue;
    }
    additions.push({id:task.id, due:task.due, title:task.title, owner:task.owner,
      project:task.project, recipients:[...new Set(growthRoster(task.project))], recorded:now.toISOString()});
  }
  if (!additions.length) return false;
  records.push(...additions);
  if (save()) return true;
  records.splice(records.length-additions.length);
  return false;
}
function submissionOutcome(row) {
  const task = state.tasks.find(t=>t.id===row.id);
  if (!task?.completedAt) return '';
  const submitted = new Date(task.completedAt);
  if (!Number.isFinite(submitted.getTime()) || deadlineDay.format(submitted)<=row.due) return '';
  return ' → '+deadlineDay.format(submitted)+' 지연 제출'+(task.status==='확인 완료'?' · 팀원 확인 완료':'');
}
function deadlineList(rows, title) {
  if (!rows.length) return '';
  return '<section class="card"><h2>'+title+'</h2>'+rows.slice().reverse().map(r =>
    '<p><strong>'+esc(r.title)+'</strong><br>'+esc(r.owner)+' 담당 · '+esc(r.due)+' 마감일까지 미제출'+submissionOutcome(r)+'</p>'
  ).join('')+'</section>';
}
const priorTaskPage = taskPage, priorNotifications = notifications;
taskPage = function () {
  return priorTaskPage()+deadlineList(state.deadlineHistory.filter(r=>r.id===taskId),'제출 지연 기록');
};
notifications = function () {
  const rows = state.role==='student' ? state.deadlineHistory.filter(r=>hiddenSeedAlerts[r.id]!==r.due && r.recipients.includes(state.name)) : [];
  return deadlineList(rows,'팀 제출 지연 알림')+priorNotifications();
};
function refreshDeadlineView() { if (scanDeadlines() && !dialog) render(); }
window.addEventListener('submit', scanBeforeAction, true);
window.addEventListener('click', scanBeforeAction, true);
function scanBeforeAction() { scanDeadlines(); }
document.addEventListener('visibilitychange',()=>{if (!document.hidden) refreshDeadlineView();});
setInterval(refreshDeadlineView,15000);
if (state.deadlineHistory?.some(r => hiddenSeedAlerts[r.id] === r.due)) {
  state.deadlineHistory = state.deadlineHistory.filter(r => hiddenSeedAlerts[r.id] !== r.due);
  save();
}
installLateExample();
refreshDeadlineView();

function updateTaskDeadline(t, due, now = new Date()) {
  if (!due || t.due === due) return;
  (t.deadlineChanges ??= []).push({from:t.due, to:due, at:now.toISOString(), by:state.name});
  t.due=due;
  if(t.status==='지연') t.status='진행 중';
}
function showOnOverdueDashboard(t) {
  if (!canReschedule(t)) return false;
  const last=t.deadlineChanges?.at(-1);
  return !last || last.to!==t.due || last.to>=deadlineDay.format(new Date(last.at));
}
function deadlineChangesPanel(t) {
  if (!t?.deadlineChanges?.length) return '';
  return '<section class="card"><h2>마감일 변경 기록</h2>'+t.deadlineChanges.slice().reverse().map(change=>
    '<p><strong>'+esc(change.from)+' → '+esc(change.to)+'</strong><br>'+esc(change.by)+' · '+deadlineDay.format(new Date(change.at))+' 변경</p>'
  ).join('')+'</section>';
}
function canReschedule(t) {
  return state.role === 'student' && t && t.owner === state.name && !t.growthMission &&
    t.due && t.due < deadlineDay.format(new Date()) && !['확인 대기','확인 완료'].includes(t.status);
}
function overduePanel(tasks) {
  const rows = tasks.filter(canReschedule).sort((a,b)=>a.due.localeCompare(b.due));
  if (!rows.length) return '';
  return '<section class="overdue-panel"><h2>내 지연 작업</h2>'+rows.map(t =>
    '<div class="overdue-row"><div><strong>'+esc(t.title)+'</strong><small>기존 마감일 '+esc(t.due)+'</small></div>'+
    '<button type="button" class="btn" data-reschedule="'+esc(t.id)+'">마감일 수정</button></div>'
  ).join('')+'</section>';
}
const baseDeadlineDashboard = dashboard, baseDeadlineTask = taskPage;
dashboard = function () {
  const ids = new Set(termProjects().map(p=>p.id));
  return overduePanel(state.tasks.filter(t=>ids.has(t.project) && showOnOverdueDashboard(t)))+baseDeadlineDashboard();
};
taskPage = function () {
  return overduePanel(state.tasks.filter(t=>t.id===taskId))+baseDeadlineTask()+deadlineChangesPanel(state.tasks.find(t=>t.id===taskId));
};
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-reschedule]');
  if(!button)return;
  const task=state.tasks.find(t=>t.id===button.dataset.reschedule);
  if(!canReschedule(task))return;
  dialog='reschedule';
  modal('마감일 수정','<form id="reschedule-form" data-id="'+esc(task.id)+'"><p><strong>'+esc(task.title)+'</strong></p>'+
    '<div class="field"><label for="reschedule-date">새 마감일</label><input id="reschedule-date" name="due" type="date" value="'+esc(task.due)+'" required></div>'+
    '<div class="formactions"><button type="button" class="btn secondary" data-action="close">취소</button><button class="btn">변경 저장</button></div></form>');
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='reschedule-form')return;
  e.preventDefault();
  const task=state.tasks.find(t=>t.id===e.target.dataset.id);
  if(!canReschedule(task))return;
  const index=state.tasks.indexOf(task), before=structuredClone(task);
  const due=e.target.elements.due.value;
  if(due===task.due){toast('다른 마감일을 선택해 주세요.');return;}
  updateTaskDeadline(task,due);
  if(!save()){state.tasks[index]=before;return;}
  close();render();toast('마감일을 변경했어요.');
});
render();
