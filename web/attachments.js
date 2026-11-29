/* 작업별 결과물 저장: 파일 본문과 메타데이터는 이 브라우저의 IndexedDB에만 보관합니다. */
let resultFiles=[],resultDB=null,resultReady=false,resultError='',resultBusy=false;
const resultBaseTask=taskPage,resultBaseTable=tasktable;
function resultURL(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch{return null;}}
function resultSize(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.ceil(n/1024))+' KB';}
function resultVersion(list,task,name){return Math.max(0,...list.filter(x=>x.task===task&&x.name===name).map(x=>x.version||1))+1;}
function resultPanel(t){
 const list=resultFiles.filter(x=>x.task===t.id).sort((a,b)=>b.created-a.created);
 return `<section class="card result-card"><div class="cardhead"><h2>결과물 첨부</h2></div><p class="small muted">파일 확인은 이 버전에만 기록됩니다. 작업 전체의 확인은 작업 확인 메뉴에서 진행하세요.</p>
 ${resultError?`<p role="alert" class="formerror">${esc(resultError)}</p>`:''}
 <form id="result-form" data-result-task="${t.id}"><fieldset ${!resultReady||resultBusy?'disabled':''} style="border:0;padding:0"><div class="result-drop" id="result-drop"><label for="result-upload"><b>＋ 결과물 파일 첨부</b><span>파일 선택 또는 이곳에 끌어놓기 · 파일당 최대 20 MB</span></label><input id="result-upload" name="files" type="file" multiple><small id="result-selected" aria-live="polite">${resultReady?'선택한 파일이 없습니다.':'브라우저 저장소 준비 중…'}</small></div><div class="field"><label for="result-description">결과물 설명 <span class="muted">(선택)</span></label><input id="result-description" name="description" maxlength="300" placeholder="예: 설문 응답을 반영한 발표 자료 2차 수정본"></div><details class="result-link"><summary>공유 링크로 등록하기</summary><div class="field"><label for="result-link-title">링크 제목</label><input id="result-link-title" name="linkTitle" maxlength="100" placeholder="예: 공동 편집 발표 자료"></div><div class="field"><label for="result-link-url">공유 주소</label><input id="result-link-url" name="url" type="url" placeholder="https://…"><small>링크 문서의 접근 권한은 원래 서비스에서 팀원에게 허용해 주세요.</small></div></details><div class="formactions"><button class="btn" ${resultBusy?'disabled':''}>${resultBusy?'저장 중…':'등록'}</button></div></fieldset></form>
 <div class="result-list" aria-live="polite">${list.length?list.map(f=>`<article class="result-item"><div class="result-icon">${f.url?'↗':'▤'}</div><div class="result-meta"><h3>${esc(f.name)} <span class="badge gray">v${f.version}</span></h3><small>${esc(f.author)} · ${esc(new Date(f.created).toLocaleString('ko-KR'))} · ${f.url?'공유 링크':resultSize(f.size)}</small>${f.description?`<p>${esc(f.description)}</p>`:''}<span class="small ${f.checkedBy?'':'muted'}">${f.checkedBy?'✓ '+esc(f.checkedBy)+' 파일 확인 · 시연':'파일 확인 대기'}</span></div><div class="result-actions"><button type="button" class="btn secondary small" data-result-share="${esc(f.id)}">공유</button>${f.url?`<a class="btn secondary small" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">링크 열기 ↗</a>`:`<button class="btn secondary small" data-result-preview="${f.id}">미리보기</button><button class="textbtn" data-result-download="${f.id}">다운로드</button>`}${!f.checkedBy?`<button class="textbtn" data-result-check="${f.id}">파일 확인 시연</button>`:''}</div></article>`).join(''):'<div class="empty">아직 등록된 결과물이 없습니다.<br>파일이나 공유 링크를 등록해 작업의 근거를 남겨 보세요.</div>'}</div></section>`;
}
taskPage=function(){const html=resultBaseTask(),t=state.tasks.find(x=>x.id===taskId)||state.tasks[0];return html.replace('<section class="card"><div class="cardhead"><h2>작업 코멘트',resultPanel(t)+'<section class="card"><div class="cardhead"><h2>작업 코멘트');};
tasktable=function(list){let html=resultBaseTable(list);for(const t of list){const count=resultFiles.filter(x=>x.task===t.id).length;if(count)html=html.replace(esc(t.title)+'</button>',esc(t.title)+` <span class="badge gray">첨부 ${count}</span></button>`);}return html;};
function resultWrite(records){return new Promise((resolve,reject)=>{const tx=resultDB.transaction('files','readwrite');records.forEach(x=>tx.objectStore('files').put(x));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('저장 취소'));});}
async function resultRegister(files,description,link,title,task){
 if(!resultReady||!resultDB)throw Error('브라우저 저장소를 사용할 수 없습니다.');
 if(files.some(f=>f.size>20*1048576))throw Error('20 MB를 초과한 파일이 있습니다. 파일을 줄이거나 공유 링크로 등록해 주세요.');
 const url=link?resultURL(link):null;if(link&&!url)throw Error('http 또는 https로 시작하는 공유 주소를 입력해 주세요.');
 if(!files.length&&!url)throw Error('파일을 선택하거나 공유 링크를 입력해 주세요.');
 const rows=[],now=Date.now();
 for(const f of files){const name=f.name;rows.push({id:growthUID(),task,name,author:state.name,created:now+rows.length,size:f.size,type:f.type,blob:f,description,version:resultVersion([...resultFiles,...rows],task,name)});}
 if(url){const name=title||new URL(url).hostname;rows.push({id:growthUID(),task,name,url,description,author:state.name,created:now+rows.length,version:resultVersion([...resultFiles,...rows],task,name)});}
 await resultWrite(rows);resultFiles.push(...rows);const taskRecord=state.tasks.find(t=>t.id===task);if(taskRecord&&taskRecord.owner===state.name)taskRecord.evidence=[description,...rows.map(r=>r.name+(r.url?" · "+r.url:" · 브라우저 첨부파일"))].filter(Boolean).join("\n");event(`${state.tasks.find(t=>t.id===task)?.title||'작업'} · 결과물 ${rows.length}개 등록 (브라우저 저장)`);save();return rows;
}
async function resultSaveForm(form,dropFiles){
 if(resultBusy)return;const button=form.querySelector('button[type="submit"],button.btn');
 const files=Array.from(dropFiles||form.elements.files.files),desc=form.elements.description.value.trim(),url=dropFiles?'':form.elements.url.value.trim(),title=form.elements.linkTitle.value.trim(),task=form.dataset.resultTask;
 resultBusy=true;if(button){button.disabled=true;button.textContent='저장 중…';}
 try{await resultRegister(files,desc,url,title,task);toast('결과물을 등록했습니다. 다른 기기로는 전송되지 않습니다.');}
 catch(err){toast(err.name==='QuotaExceededError'?'브라우저 저장 공간이 부족합니다. 공유 링크를 사용해 주세요.':err.message);}
 finally{resultBusy=false;render();}
}
function resultDownload(f){const url=URL.createObjectURL(f.blob),a=document.createElement('a');a.href=url;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function resultShare(f){
 const url=resultURL(f.url);
 const file=!url && f.blob ? new File([f.blob],f.name,{type:f.blob.type}) : null;
 if(!url&&!file){toast('공유할 파일을 찾을 수 없습니다.');return;}
 const payload=url?{title:f.name,url}:{files:[file]};
 try{
  if(navigator.share && (navigator.canShare?navigator.canShare(payload):!!url)){
   await navigator.share(payload);return;
  }
 }catch(err){if(err.name==='AbortError')return;}
 if(file){resultDownload(f);toast('다운로드한 파일을 카카오톡 채팅방에 첨부해 주세요.');return;}
 try{await navigator.clipboard.writeText(url);toast('링크를 복사했습니다. 카카오톡에 붙여넣으세요.');}
 catch{modal('공유 링크','<label>카카오톡에 복사할 주소<input readonly value="'+esc(url)+'"></label>');}
}
async function resultPreview(f){
 const d=document.createElement('dialog');d.className='result-preview';let url=null;
 d.innerHTML=`<div class="cardhead"><div><h2>${esc(f.name)}</h2><p class="small muted">${esc(f.author)} · v${f.version}</p></div><button class="btn secondary small" data-result-close>닫기</button></div><div class="result-preview-body"></div>`;
 const body=d.querySelector('.result-preview-body');
 if(['image/png','image/jpeg','image/webp','image/gif','application/pdf'].includes(f.type)){
  url=URL.createObjectURL(f.blob);const el=document.createElement(f.type==='application/pdf'?'iframe':'img');el.src=url;if(el.tagName==='IMG')el.alt=f.name;else el.title=f.name;body.append(el);
 }else if(f.type==='text/plain'||/\.(txt|md|csv)$/i.test(f.name)){
  const pre=document.createElement('pre');pre.textContent=await f.blob.slice(0,200000).text();body.append(pre);
 }else{body.innerHTML='<p>이 형식은 브라우저 미리보기를 지원하지 않습니다. 다운로드 후 해당 프로그램에서 열어 주세요.</p>';}
 const download=document.createElement('button');download.className='btn';download.textContent='파일 다운로드';download.onclick=()=>resultDownload(f);body.append(download);
 d.querySelector('[data-result-close]').onclick=()=>d.close();d.addEventListener('close',()=>{if(url)URL.revokeObjectURL(url);d.remove();});document.body.append(d);d.showModal();
}
document.addEventListener('submit',e=>{if(e.target.id==='result-form'){e.preventDefault();resultSaveForm(e.target);}});
document.addEventListener('change',e=>{if(e.target.id==='result-upload')document.querySelector('#result-selected').textContent=Array.from(e.target.files).map(f=>f.name+' · '+resultSize(f.size)).join(' / ')||'선택한 파일이 없습니다.';});
document.addEventListener('dragover',e=>{if(e.target.closest('#result-drop')){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
document.addEventListener('drop',e=>{const drop=e.target.closest('#result-drop');if(drop){e.preventDefault();resultSaveForm(drop.closest('form'),e.dataTransfer.files);}});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 const id=b.dataset.resultShare||b.dataset.resultPreview||b.dataset.resultDownload||b.dataset.resultCheck;if(!id)return;const f=resultFiles.find(x=>x.id===id);if(!f)return;
 if(b.dataset.resultShare){await resultShare(f);return;}
 if(b.dataset.resultDownload)resultDownload(f);
 if(b.dataset.resultPreview)try{await resultPreview(f);}catch{toast('미리보기를 열지 못했습니다. 다운로드로 확인해 주세요.');}
 if(b.dataset.resultCheck){const next={...f,checkedBy:members.find(n=>n!==f.author)||'팀원',checkedAt:Date.now()};try{await resultWrite([next]);Object.assign(f,next);event(f.name+' · 팀원 파일 확인 시연');save();render();toast('팀원 확인 시연을 기록했습니다. 실제 다른 사용자의 확인은 아닙니다.');}catch{toast('확인 기록을 저장하지 못했습니다.');}}
});
try{
 const request=indexedDB.open('teamflow-v2-result-files',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('files',{keyPath:'id'});
 request.onsuccess=()=>{resultDB=request.result;const tx=resultDB.transaction('files','readonly'),q=tx.objectStore('files').getAll();q.onsuccess=()=>{resultFiles=q.result;resultReady=true;render();};q.onerror=()=>{resultError='결과물을 불러오지 못했습니다.';render();};};
 request.onerror=()=>{resultError='브라우저 파일 저장소를 사용할 수 없습니다. 일반 브라우저에서 열어 주세요.';render();};
}catch{resultError='이 환경은 브라우저 파일 저장을 지원하지 않습니다.';}
render();
