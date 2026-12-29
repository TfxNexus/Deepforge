// Accounts and cloud saves using Firebase Auth and Firestore (free Spark plan).
// The game works without this file: guests save on their own device.
import {firebaseConfig} from './firebase-config.js';
const B='https://www.gstatic.com/firebasejs/10.14.1/firebase-';
const say=t=>{$('#cstat').textContent=t};
let user=null,db,auth,A,F,hold=false,lastAll=-1,lastAsc=-1;
const err=e=>say({'auth/invalid-credential':'Wrong email or password.','auth/email-already-in-use':'That email already has an account. Try Log in.','auth/weak-password':'Password needs 6+ characters.','auth/invalid-email':'Enter a valid email.','auth/popup-closed-by-user':'Sign in cancelled.'}[e.code]||'Sign in failed: '+e.code);

async function push(){
  if(!user||hold)return;
  save();
  await F.setDoc(F.doc(db,'users',user.uid),{data:JSON.stringify(S),sl:S.sl,all:S.all,asc:S.asc,at:Date.now()});
  await pushBoard().catch(()=>{});
  lastAll=S.all;lastAsc=S.asc;
  say('Signed in as '+(user.email||'player')+'.\nLast synced '+new Date().toLocaleTimeString()+'.');
}
async function sync(){
  say('Syncing...');
  try{
    const snap=await F.getDoc(F.doc(db,'users',user.uid));
    if(snap.exists()){
      const r=JSON.parse(snap.data().data),c=cmpSave(r,S);
      if(!S.nick&&r.nick)S.nick=r.nick;   // keep the leaderboard name and choice from your other device
      if(r.hide)S.hide=1;
      if(c>0){
        if(confirm('Your cloud save is further ahead. Load it on this device?')){S=loadSave(snap.data().data);save();hold=false}
        else{hold=true;say('Kept this device. Cloud save not changed. Press Sync now to choose again.');return}
      }
    }
    hold=false;await push();
  }catch(e){say('Sync failed. Check your connection and Firestore rules.')}
}
// For the save windows (js/safety.js), which work without this file.
globalThis.cloud={
  on:()=>!!user,
  // Deletes the cloud save and the leaderboard row. Throws if the cloud can't be reached, and then nothing local should be deleted.
  async wipe(){
    const was=hold;hold=true; // no more uploads from here on
    const late=new Promise((ok,no)=>setTimeout(()=>no(new Error('timeout')),12e3)),save=F.doc(db,'users',user.uid);
    try{
      if(!navigator.onLine)throw new Error('offline');
      // rules published before v34 refuse a delete, so an empty save is written over it instead
      await Promise.race([late,F.deleteDoc(save).catch(()=>F.setDoc(save,{data:'{}',sl:0,all:0,asc:0,at:Date.now()}))]);
      await Promise.race([late,F.deleteDoc(F.doc(db,'board',user.uid))]);
    }catch(e){hold=was;throw e}
  }
};
async function onUser(u){
  user=u;$('#cform').hidden=!!u;$('#cacc').hidden=!u;
  stopBoard();lastDepth=-1;lastBoard=0;
  const open=()=>{if($('#ranks').classList.contains('on'))loadBoard()};
  if(!u){say('Playing as a guest. Progress saves on this device only.');open();return}
  await sync();
  await pushBoard(true).catch(()=>{});open();
}
async function init(){
  if(!firebaseConfig.apiKey){say('Cloud saves are not set up yet. Add your Firebase config in js/firebase-config.js (see README).');$('#cform').hidden=true;return}
  try{
    const m=await Promise.all(['app','auth','firestore'].map(n=>import(B+n+'.js')));
    const app=m[0].initializeApp(firebaseConfig);A=m[1];F=m[2];auth=A.getAuth(app);db=F.getFirestore(app);
    A.onAuthStateChanged(auth,onUser);
  }catch(e){say('Cloud unavailable (offline?). Your game still saves on this device.')}
}
const em=()=>$('#em').value.trim(),pw=()=>$('#pw').value;
$('#li').onclick=()=>A&&A.signInWithEmailAndPassword(auth,em(),pw()).catch(err);
$('#su').onclick=()=>A&&A.createUserWithEmailAndPassword(auth,em(),pw()).catch(err);
$('#gg').onclick=()=>A&&A.signInWithPopup(auth,new A.GoogleAuthProvider()).catch(err);
$('#lo').onclick=()=>A.signOut(auth);
$('#sy').onclick=()=>user&&sync();
setInterval(()=>{if(user&&!hold&&S.asc!==lastAsc)push().catch(()=>{})},5000);
setInterval(()=>{if(user&&!hold&&S.all!==lastAll)push().catch(()=>{})},3e5);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&user&&!hold&&S.all!==lastAll)push().catch(()=>{})});
// ---- Leaderboard: every signed-in player is listed (unless hidden), ranked by depth from lifetime ore ----
const depth=()=>depthOf(S.all);
let lastBoard=0,lastDepth=-1,unsub=null;
// Everyone with an account is listed. The default name is made from the account id, never from an email or real name.
const autoName=id=>'Miner-'+[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(36).toUpperCase().slice(-5).padStart(5,'0');
async function pushBoard(force){
  if(!user||S.hide||hold)return;
  if(!S.nick){S.nick=autoName(user.uid);save()}
  if(!force&&(Date.now()-lastBoard<3e4||depth()===lastDepth))return; // at most one write every 30s
  const before=[lastBoard,lastDepth];lastBoard=Date.now();lastDepth=depth();
  try{await F.setDoc(F.doc(db,'board',user.uid),{name:S.nick,score:lastDepth,cores:S.cores||0,at:Date.now()})}
  catch(e){lastDepth=before[1];throw e}
}
function showMe(){
  $('#rme').textContent='Your depth: '+depth()+(!user?'':S.hide?'\nHidden from the leaderboard':S.nick?'\nListed as '+S.nick:'');
  $('#nkx').textContent=S.hide?'Show me':'Hide me';
}
function stopBoard(){if(unsub){unsub();unsub=null}}
// Live list: Firestore sends changes as they happen, only while the Ranks tab is open.
function loadBoard(){
  const box=$('#rtop');showMe();
  if(document.activeElement!==$('#nk'))$('#nk').value=S.nick||'';
  $('#rjoin').hidden=!user;
  if(!db){box.textContent='Cloud saves are not set up.';return}
  if(!user){box.textContent='Log in on the Account tab and you will be listed automatically.';return}
  if(unsub)return;
  box.textContent='Loading...';
  unsub=F.onSnapshot(F.query(F.collection(db,'board'),F.orderBy('score','desc'),F.limit(25)),s=>{
    box.innerHTML='';let i=0;
    s.forEach(d=>{
      const v=d.data(),row=document.createElement('div');i++;
      row.className='card f'+(d.id===user.uid?' done':'');
      row.innerHTML='<div><b></b><small></small></div><span class="role"></span>';
      row.querySelector('b').textContent=i+'. '+v.name;
      row.querySelector('small').textContent=v.cores?v.cores+' Cores':'No Cores yet';
      row.querySelector('.role').textContent='Depth '+v.score;
      box.appendChild(row);
    });
    if(!i)box.textContent='No one is listed yet.';
  },()=>{unsub=null;box.textContent='Could not load the leaderboard. Make sure the Firestore rules are published.'});
}
$('#nks').onclick=async()=>{
  const n=$('#nk').value.trim().replace(/[^A-Za-z0-9 _.-]/g,'').slice(0,16);
  if(!user)return toast('Log in first.');
  if(n.length<3)return toast('Name needs 3 to 16 letters or numbers.');
  S.nick=n;delete S.hide;save();
  try{await pushBoard(true);await push();showMe();toast('Name saved')}catch(e){toast('Could not save the name.')}
};
$('#nkx').onclick=async()=>{
  if(!user)return;
  try{
    if(S.hide){delete S.hide;await pushBoard(true);toast('You are on the leaderboard')}
    else{await F.deleteDoc(F.doc(db,'board',user.uid));S.hide=1;toast('Hidden from the leaderboard')}
    save();await push();showMe();
  }catch(e){toast('Could not update right now.')}
};
document.querySelectorAll('aside nav button').forEach(b=>b.addEventListener('click',()=>b.dataset.t==='ranks'?loadBoard():stopBoard()));
setInterval(()=>{if(user){pushBoard().catch(()=>{});if($('#ranks').classList.contains('on'))showMe()}},5000);
init();
