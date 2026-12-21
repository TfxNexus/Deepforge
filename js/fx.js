'use strict';
// Game feel and extras: sound, the Overcharge ability, the daily crate and zone banners.
const AC=window.AudioContext||window.webkitAudioContext;
let muted=localStorage.getItem('df-mute')==='1',actx=null,readyAt=0,lastZ=zone(),lastTap=0;

function beep(f,d,type,v,m){
  if(muted||!AC)return;
  actx=actx||new AC();if(actx.state==='suspended')actx.resume();
  const t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);if(m)o.frequency.exponentialRampToValueAtTime(f*m,t+d);
  g.gain.setValueAtTime(v||.04,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+d);
}
const chime=a=>a.forEach((f,i)=>setTimeout(()=>beep(f,.14,'triangle',.05),i*90));
function banner(t){const b=$('#banner');b.textContent=t;b.classList.add('on');setTimeout(()=>b.classList.remove('on'),2200)}

$('#scene').addEventListener('pointerdown',e=>{
  const n=Date.now();if(e.target.id!=='vein'&&n-lastTap>40){lastTap=n;beep(150+Math.random()*70,.07,'square',.035,.6)}
});
document.addEventListener('click',e=>{
  const b=e.target.closest('#hl button,#fl button,#sl button');if(b&&!b.disabled)beep(520,.1,'triangle',.06,1.6);
},true);
new MutationObserver(()=>{
  const t=$('#toast').textContent;
  if(t.startsWith('Award'))chime([660,880,1320]);
  else if(t.startsWith('Ascended'))chime([440,660,880,1320]);
  else if(t.startsWith('Lucky')||t.startsWith('Daily'))chime([880,1175]);
  else if(t.startsWith('Entered'))beep(110,.5,'sawtooth',.06,2.5);
}).observe($('#toast'),{childList:true,characterData:true,subtree:true});

const snd=$('#snd'),sl=()=>{snd.textContent='Sound: '+(muted?'off':'on')};sl();
snd.onclick=()=>{muted=!muted;localStorage.setItem('df-mute',muted?'1':'0');sl();beep(440,.08)};

// Overcharge: taps x10 for a short burst, then a cooldown.
const ovc=$('#ovc'),dur=()=>1e4+2e3*lv('s7'),cd=()=>Math.max(2e4,6e4-4e3*lv('s7'));
ovc.onclick=()=>{
  const n=Date.now();if(n<readyAt)return;
  overUntil=n+dur();readyAt=n+cd();S.oc=(S.oc||0)+1;toast('Overcharge! Taps x10');beep(300,.4,'sawtooth',.06,3);
};

// Daily crate: a burst of ore once per day, bigger with a streak.
const crate=$('#crate'),today=()=>new Date().toDateString();
crate.onclick=()=>{
  const y=new Date(Date.now()-864e5).toDateString();
  S.streak=S.day===y?(S.streak||0)+1:1;S.day=today();
  const g=Math.max(500*S.streak,cps()*900*Math.min(S.streak,7))*(1+.25*lv('s8')+relA('crate'));
  earn(g);toast('Daily crate! +'+fmt(g)+' ore (day '+S.streak+')');
};

setInterval(()=>{
  const n=Date.now(),on=n<overUntil;
  ovc.classList.toggle('on',on);ovc.classList.toggle('cd',!on&&n<readyAt);
  ovc.textContent=on?'Overcharged '+Math.ceil((overUntil-n)/1e3)+'s':n<readyAt?'Recharging '+Math.ceil((readyAt-n)/1e3)+'s':'Overcharge ready';
  ovc.style.setProperty('--p',n<readyAt?(100-(readyAt-n)/cd()*100)+'%':'100%');
  const z=zone();if(z!==lastZ){if(z>lastZ){flash=1;banner(ZONES[z].n)}lastZ=z}
  crate.hidden=S.day===today();
},250);
