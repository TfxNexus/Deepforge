// Accounts and cloud saves using Firebase Auth and Firestore (free Spark plan).
// The game works without this file: guests save on their own device.
import {firebaseConfig} from './firebase-config.js';
const B='https://www.gstatic.com/firebasejs/10.14.1/firebase-';
const say=t=>{$('#cstat').textContent=t};
let user=null,db,auth,A,F,hold=false,lastAll=-1,lastAsc=-1;
const cmp=(a,b)=>(a.sl||0)-(b.sl||0)||(a.all||0)-(b.all||0);
const err=e=>say({'auth/invalid-credential':'Wrong email or password.','auth/email-already-in-use':'That email already has an account. Try Log in.','auth/weak-password':'Password needs 6+ characters.','auth/invalid-email':'Enter a valid email.','auth/popup-closed-by-user':'Sign in cancelled.'}[e.code]||'Sign in failed: '+e.code);

async function push(){
  if(!user||hold)return;
  save();
  await F.setDoc(F.doc(db,'users',user.uid),{data:JSON.stringify(S),sl:S.sl,all:S.all,asc:S.asc,at:Date.now()});
  lastAll=S.all;lastAsc=S.asc;
  say('Signed in as '+(user.email||'player')+'.\nLast synced '+new Date().toLocaleTimeString()+'.');
}
async function sync(){
  say('Syncing...');
  try{
    const snap=await F.getDoc(F.doc(db,'users',user.uid));
    if(snap.exists()){
      const r=JSON.parse(snap.data().data),c=cmp(r,S);
      if(c>0){
        if(confirm('Your cloud save is further ahead. Load it on this device?')){S=Object.assign(fresh(),r);save();hold=false}
        else{hold=true;say('Kept this device. Cloud save not changed. Press Sync now to choose again.');return}
      }
    }
    hold=false;await push();
  }catch(e){say('Sync failed. Check your connection and Firestore rules.')}
}
async function onUser(u){
  user=u;$('#cform').hidden=!!u;$('#cacc').hidden=!u;
  if(!u){say('Playing as a guest. Progress saves on this device only.');return}
  await sync();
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
init();
