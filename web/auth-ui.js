let authMode='login';
function authPage(){
 const signup=authMode==='signup';
 return `<main class="auth-page"><section class="auth-panel"><button class="auth-brand" data-go="landing">${logo()}</button><h1>${signup?'회원가입':'로그인'}</h1><form id="account-form"><div class="auth-fields">${signup?'<div class="field"><label for="account-name">이름</label><input id="account-name" name="name" autocomplete="name" required maxlength="40"></div>':''}<div class="field"><label for="account-email">이메일</label><input id="account-email" name="email" type="email" autocomplete="email" required maxlength="254" placeholder="name@example.com"></div><div class="field"><label for="account-password">비밀번호${signup?' · 12자 이상':''}</label><div class="auth-password"><input id="account-password" name="password" type="password" autocomplete="${signup?'new-password':'current-password'}" ${signup?'minlength="12"':''} required maxlength="128"><button type="button" data-password-toggle aria-label="비밀번호 표시" aria-pressed="false">표시</button></div></div>${signup?'<div class="field"><label for="account-confirm">비밀번호 확인</label><input id="account-confirm" name="confirm" type="password" autocomplete="new-password" required maxlength="128"></div>':''}</div><p id="auth-message" role="status" aria-live="polite"></p><button type="submit" class="btn auth-submit">${signup?'회원가입':'로그인'}</button></form>${!signup?'<button type="button" class="btn secondary auth-test" data-test-login>테스트 로그인</button>':''}<div class="auth-switch"><span>${signup?'이미 계정이 있나요?':'계정이 없나요?'}</span><button class="textbtn" type="button" data-auth-mode="${signup?'login':'signup'}">${signup?'로그인':'회원가입'}</button></div><p class="auth-connection">인증 서비스 미연결</p></section></main>`;
}
document.addEventListener('click',e=>{
 const toggle=e.target.closest('[data-auth-mode]');if(toggle){authMode=toggle.dataset.authMode;render();return;}
 const password=e.target.closest('[data-password-toggle]');if(password){const input=document.querySelector('#account-password'),show=input.type==='password';input.type=show?'text':'password';password.textContent=show?'숨기기':'표시';password.setAttribute('aria-pressed',String(show));password.setAttribute('aria-label',show?'비밀번호 숨기기':'비밀번호 표시');return;}
 const test=e.target.closest('[data-test-login]');if(test){startTestLogin();return;}
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='account-form')return;e.preventDefault();e.stopImmediatePropagation();const form=e.target,confirm=form.elements.confirm,password=form.elements.password;
 if(confirm&&confirm.value!==password.value){confirm.setCustomValidity('비밀번호가 일치하지 않습니다.');confirm.reportValidity();return;}
 document.querySelector('#auth-message').textContent='인증 서비스 연결 전입니다. 입력한 정보는 저장되거나 전송되지 않았습니다.';
},true);
document.addEventListener('input',e=>{if(e.target.closest('#account-form')){const confirm=document.querySelector('#account-confirm');if(confirm)confirm.setCustomValidity('');const message=document.querySelector('#auth-message');if(message)message.textContent='';}});

function startTestLogin(){
 state.role='student';state.name=state.name||'김우진';state.term=CUR_TERM;state.termCur=CUR_TERM;state.termChosen=true;ensureUI();growthEnsure();floProfile().named=true;save();go('dashboard');
}
