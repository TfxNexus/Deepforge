'use strict';
// Looking after the save: back up, restore, reset, and permission for notifications.
const cloudOn=()=>!!globalThis.cloud&&cloud.on(); // cloud.js loads later, or not at all
const openBackup=()=>{save();$('#code').value=btoa(JSON.stringify(S));$('#backnote').textContent=S.bk?'Last backup: '+new Date(S.bk).toLocaleDateString()+'.':'';if(!$('#backup').open)$('#backup').showModal()};
(()=>{
  const back=$('#backup'),rest=$('#restore'),reset=$('#reset');
  for(const [d,b] of [[back,'#backclose'],[rest,'#restclose'],[reset,'#rsclose']]){
    $(b).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
  }

  // ---------- back up ----------
  const done=words=>{S.bk=Date.now();save();$('#backnote').textContent=words};
  $('#ex').onclick=openBackup;
  $('#codecopy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('#code').value);done('Copied. Paste it somewhere safe.')}
    catch(e){$('#code').select();$('#backnote').textContent='Could not copy by itself. The code is selected: copy it by hand.'}
  };
  $('#codefile').onclick=()=>{
    const a=document.createElement('a'),url=URL.createObjectURL(new Blob([$('#code').value],{type:'text/plain'})),d=new Date();
    a.href=url;a.download='deepforge-save-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1e4);done('Saved as a file. Check your downloads.');
  };

  // ---------- restore ----------
  let found=null; // the save that was read, ready to be used
  const words=s=>'depth '+depthOf(s.all)+(s.cores?', '+fmt(s.cores)+' Cores':'')+(s.sl?', '+fmt(s.sl)+' Starlight':'');
  function read(){
    const text=$('#paste').value.replace(/\s+/g,'');found=null;
    if(text)try{const s=loadSave(atob(text));if(typeof s.ore!=='number'||typeof s.all!=='number'||!s.own)throw new Error('not a save');found=s}catch(e){}
    $('#restgo').disabled=!found;
    $('#restnote').textContent=found?'This save: '+words(found)+'. On this device now: '+words(S)+'.':text?'That is not a Deepforge save.':'';
  }
  $('#im').onclick=()=>{$('#paste').value='';$('#pastefile').value='';read();rest.showModal()};
  $('#paste').oninput=read;
  $('#pastefile').onchange=async e=>{const f=e.target.files[0];if(f){$('#paste').value=f.size<2e5?await f.text():'too big';read()}};
  $('#restgo').onclick=()=>{if(!found)return;S=found;save();wipe=true;location.reload()};

  // ---------- reset ----------
  const gone=()=>{wipe=true;localStorage.removeItem(K);location.reload()};
  $('#rs').onclick=()=>{
    $('#rscloud').hidden=!cloudOn();$('#rslocal').disabled=$('#rscloud').disabled=false;
    $('#rsnote').textContent=cloudOn()?'You are signed in. If you keep the cloud copy, the game will offer it to you again.':'';
    reset.showModal();
  };
  $('#rslocal').onclick=gone;
  $('#rscloud').onclick=async()=>{
    $('#rslocal').disabled=$('#rscloud').disabled=true;$('#rsnote').textContent='Deleting the cloud copy...';
    try{await cloud.wipe();gone()}
    catch(e){$('#rslocal').disabled=$('#rscloud').disabled=false;$('#rsnote').textContent='The cloud could not be reached, so nothing on this device was deleted. Try again when you are online.'}
  };

  // ---------- notifications ----------
  $('#notify').addEventListener('change',async e=>{
    if(!e.target.checked)return;
    const answer='Notification' in window?await Notification.requestPermission():'missing';if(answer==='granted')return;
    e.target.checked=SET.notify=false;localStorage.setItem('df-set',JSON.stringify(SET));
    toast(answer==='missing'?'This browser has no notifications. On iPhone, install the game first.':'Notifications are blocked in your browser settings.');
  });
})();
