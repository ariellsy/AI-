if (location.protocol === 'file:') {
  location.replace('https://ai-agit-membership.vercel.app/');
} else {
const form = document.querySelector('#application-form');
const submitButton = form.querySelector('button[type=submit]');
submitButton.disabled = false;
let submitting = false;
const message = document.querySelector('#form-message');
const interests = document.querySelector('#interests');
let requestId = crypto.randomUUID();
interests.addEventListener('input', () => document.querySelector('#counter').value = `${interests.value.length} / 100`);
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitting) return;
  if (!form.reportValidity()) return;
  submitting = true;
  const button = form.querySelector('button[type=submit]');
  button.disabled = true;
  button.textContent = '신청 접수 중…';
  message.textContent = '';
  const values = new FormData(form);
  try {
    const response = await fetch('/api/applications', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:requestId,name:values.get('name'),phone:values.get('phone'),email:values.get('email'),interests:values.get('interests'),website:values.get('website'),privacy_consent:values.has('privacy_consent'),marketing_consent:values.has('marketing_consent')})});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '접수하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    form.hidden = true;
    const success = document.querySelector('#success');success.hidden = false;success.focus();
  } catch(error) {message.textContent = error.message === 'Failed to fetch' ? '서버에 연결하지 못했습니다. 연결 상태를 확인하고 다시 시도해 주세요.' : error.message;}
  finally {submitting = false;button.disabled = false;button.innerHTML = '작성한 내용으로 신청하기 <span aria-hidden="true">↗</span>';}
});
}
