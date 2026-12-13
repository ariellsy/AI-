let installPrompt=null;const installButton=document.querySelector('#install-app');const installHelp=document.querySelector('#install-help');
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{document.querySelector('#install-status').textContent='앱 설치를 준비하지 못했습니다. 브라우저에서 페이지를 새로고침해 주세요.';}));}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;installButton.textContent='관리자 앱 설치';});
window.addEventListener('appinstalled',()=>{document.querySelector('#install-banner').hidden=true;installPrompt=null;});
if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)document.querySelector('#install-banner').hidden=true;
installButton.addEventListener('click',async()=>{if(installPrompt){await installPrompt.prompt();const result=await installPrompt.userChoice;if(result.outcome==='accepted')document.querySelector('#install-banner').hidden=true;installPrompt=null;}else{installHelp.hidden=!installHelp.hidden;installButton.setAttribute('aria-expanded',String(!installHelp.hidden));}});
