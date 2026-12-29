'use strict';
const $=s=>$$(s)[0],$$=s=>document.querySelectorAll(s),K='deepforge-v1';
// A damaged save is set aside (not overwritten) so it can still be recovered.
let S;
try{S=loadSave(localStorage.getItem(K))}
catch(e){localStorage.setItem(K+'-broken',localStorage.getItem(K));S=fresh();setTimeout(()=>toast('Your save could not be read. A copy was kept.'),500)}
const ROCK_NAMES={gold:'Gold rock',gem:'Gem rock'};
let fight=null,mode=1,wipe=false,zi=-1,veinAt=0,veinOff=0,overUntil=0,rallyUntil=0,eventId='';

// ---------- helpers ----------
const SUF=['','k','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
const fmt=n=>{
  if(n<1e3)return n<10&&n%1?n.toFixed(1):Math.floor(n)+'';
  const i=Math.floor(Math.log10(n)/3);
  if(SET.numbers==='sci'||!isFinite(n))return n.toExponential(2);
  if(SET.numbers==='eng')return (n/1e3**i).toFixed(2)+'e'+i*3;
  return i>11?n.toExponential(2):(n/1e3**i).toFixed(2)+SUF[i];
};
const qty=h=>Math.max(1,mode==='max'?maxN(h):mode);
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),3000)}
// ---------- welcome back ----------
const WELCOME_AFTER=60; // shorter gaps only get the one-line message
let away=null; // time and ore not yet shown to the player
const span=s=>{const m=Math.floor(s/60),h=Math.floor(m/60),d=Math.floor(h/24);const two=(a,b,u)=>b?a+' '+b+u:a; // leaves out a zero second part
  return d?two(d+'d',h%24,'h'):h?two(h+'h',m%60,'m'):m+'m'};
function welcome(){
  if(!away||document.hidden)return; // wait until someone is looking
  const d=$('#away');
  $('#awaytime').textContent='You were away for '+span(away.time);
  $('#awayore').textContent='+'+fmt(away.ore)+' ore';
  $('#awaynote').textContent='Your crew worked at '+Math.round(offlineRate()*100)+'% speed'+(away.capped?', for up to '+span(offlineCap())+' of it.':'.');
  drawAway();if(!d.open)d.showModal();
}
// What is waiting for you, refreshed while the window is open: [icon, words].
let awayList='';
function drawAway(){
  const rows=[],now=Date.now(),trip=S.trip,g=gain();
  if(trip)rows.push(['compass',tripDone(now)?heroName(trip.id)+' is back with '+fmt(tripOre(trip.id,trip.h))+' ore. Collect it in Quests.':heroName(trip.id)+' is still exploring, back in '+eta(tripLeft(now)/1e3,0,1)+'.']);
  if(S.q){const n=S.q.l.filter(q=>q.done).length;rows.push(['quests',S.q.d!==new Date().toDateString()?'Three new quests today.':'Quests done today: '+n+' of '+S.q.l.length+'.'])}
  const hires=HEROES.filter(h=>seen(h)&&costN(h,1)<=S.ore).map(h=>h.n),forge=FORGE.filter(f=>!S.forge[f.id]&&f.b<=S.ore).map(f=>f.n);
  if(hires.length)rows.push(['heroes','You can hire '+(hires.length>3?hires.length+' of your heroes':hires.join(', '))+'.']);
  if(forge.length)rows.push(['forge','You can forge '+forge.join(', ')+'.']);
  if(g>0)rows.push(['ascend','Ascending now gives '+fmt(g)+' Starlight.']);
  if(S.day!==new Date().toDateString())rows.push(['crate','Your daily crate is waiting.']);
  const key=JSON.stringify(rows);if(key===awayList)return;awayList=key;
  $('#awaylist').replaceChildren(...rows.map(([icon,words])=>{
    const li=document.createElement('li'),i=document.createElement('img');i.src='art/ui/i-'+icon+'.png';i.alt='';li.append(i,words);return li;
  }));
}
$('#away').onclick=()=>$('#away').close(); // a tap anywhere closes it
$('#away').onclose=()=>{away=null};
function cameBack(seconds){
  const g=offlineGain(seconds);earn(g);
  if(g<=0)return;
  if(seconds<WELCOME_AFTER&&!away){toast('Away '+Math.round(seconds)+'s: +'+fmt(g)+' ore');return}
  // gaps that pile up before the window is closed are added together
  away={time:(away?away.time:0)+seconds,ore:(away?away.ore:0)+g,capped:(away&&away.capped)||seconds>offlineCap()};
  welcome();
}
const save=()=>{if(wipe)return;S.t=Date.now();localStorage.setItem(K,JSON.stringify(S))};

// ---------- art ----------
function avatar(c,col,id){heroSprite(c.getContext('2d'),col,0,HEROES.findIndex(h=>h.id===id))}
function applyZone(quiet){
  const z=ZONES[zone()],r=document.documentElement.style;
  r.setProperty('--bg',z.c[0]);r.setProperty('--ac',z.c[1]);r.setProperty('--mid',z.c[2]);
  $('#lore').textContent=z.l;sceneBg();if(!quiet)toast('Entered '+z.n);
}
function pop(e,txt){
  if(!SET.pops)return;
  const r=$('#scene').getBoundingClientRect(),p=document.createElement('span');
  p.className='pop';p.textContent=txt;p.style.left=(e.clientX-r.left)+'px';p.style.top=(e.clientY-r.top)+'px';
  $('#scene').appendChild(p);setTimeout(()=>p.remove(),800);
}

// ---------- zone guardians ----------
// The fight is not saved: leaving or reloading simply ends it, at no cost.
function strike(damage){
  if(!fight)return;
  const result=guardHit(fight,damage,Date.now());if(!result)return;
  const z=ZONES[fight.zone];fight=null;
  if(result==='lose'){toast('The guardian held. Nothing lost, try again when ready.');return}
  rollRelic();toast('Guardian beaten! '+$('#toast').textContent);sceneShatter('gem');banner(z.n+' is yours');chat('guard');save();
}
$('#gfight').onclick=()=>{if(!fight&&guardNext()){fight=guardFight(Date.now());drawGuard()}};
function drawGuard(){
  if(fight&&guardNext()!==fight.zone)fight=null; // the run was reset, or another save was loaded
  const next=fight?fight.zone:guardNext(),box=$('#guard');box.hidden=!next;if(!next)return;
  $('#gname').textContent=ZONES[next].n+' guardian';
  $('#ginfo').textContent=fight?Math.max(0,Math.ceil((fight.end-Date.now())/1e3))+'s left':'Use Rally or Dynamite';
  $('#ghp').parentElement.hidden=!fight;if(fight)$('#ghp').style.width=fight.hp/fight.max*100+'%';
  const b=$('#gfight'),label=fight?'Fighting':'Fight ('+guardTime()+'s)';
  if(b.textContent!==label)b.textContent=label;b.disabled=!!fight;b.title='Win a relic. Your crew does the fighting, so have Crew Rally or Dynamite ready.';
}

// ---------- actions ----------
$('#scene').addEventListener('pointerdown',e=>{
  if(e.target.id==='vein'||e.target.closest('#guard'))return;
  let t=tap();const crit=Math.random()<.05;if(crit)t*=5;
  earn(t);S.taps++;pop(e,'+'+fmt(t)+(crit?'!':''));sceneTap();strike(t);
  const broke=S.kind,bonus=rockHit();
  if(bonus){
    sceneShatter(broke);toast((ROCK_NAMES[broke]||'Rock')+' shattered! +'+fmt(bonus)+' ore');
    if(ROCK_NAMES[S.kind]){banner(ROCK_NAMES[S.kind]+'!');chat('rare')} // announce the new rock
  }
});
// the keyboard digs too: Enter or Space on the mine, one swing per press
$('#sc').addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  e.preventDefault();if(e.repeat)return;
  const r=$('#sc').getBoundingClientRect();
  $('#sc').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height*.6}));
});
$('#vein').onclick=()=>{
  const g=Math.max(cps()*TUNE.veinSecs,tap()*30);earn(g);S.veins=(S.veins||0)+1;if(Math.random()<relChance())rollRelic();$('#vein').hidden=true;veinAt=Date.now()+veinDelay();toast('Lucky vein! +'+fmt(g)+' ore');
};
function ascend(){
  const g=gain();
  if(g<1||SET.confirm&&!confirm('Ascend for '+fmt(g)+' Starlight? Ore, heroes and forge upgrades reset.'))return;
  noteLevels();S.sl+=g;S.sp+=g;S.asc++;S.ore=1e3*lv('s1');S.run=0;S.own={};S.forge={};
  rollRelic();toast('Ascended! +'+fmt(g)+' Starlight');save();
}
$('#asc').onclick=ascend;
$$('aside nav button').forEach(b=>b.onclick=()=>{
  $$('aside nav button,aside section').forEach(e=>{e.classList.remove('on');e.removeAttribute('aria-current')});
  b.setAttribute('aria-current','true');  b.classList.add('on');$('#'+b.dataset.t).classList.add('on');
});
$('#heroes').addEventListener('click',e=>{
  const b=e.target.closest('[data-m]');if(!b)return;
  mode=b.dataset.m==='max'?'max':+b.dataset.m;
  $$('#heroes [data-m]').forEach(x=>x.classList.toggle('on',x===b));
});

// ---------- hiring, with hold to repeat ----------
const HOLD_WAIT=400,HOLD_EVERY=110,HOLD_SLOP=12; // ms before repeating, ms between hires, px of finger wobble allowed
let held=null,swallow=false; // the hold in progress; swallow = skip the click that follows a repeat
function hire(h){
  return hireHero(h,qty(h));
}
function stopHold(){if(held){clearTimeout(held.timer);held=null}}
function holdToHire(b,h){
  b.title='Hold to keep hiring';
  b.addEventListener('pointerdown',e=>{
    stopHold();swallow=false;if(e.button!==0||b.disabled)return;
    const me=held={id:e.pointerId,x:e.clientX,y:e.clientY};
    const again=()=>{
      if(held!==me)return;
      if(!hire(h)){stopHold();return}
      swallow=true;beep(520,.08,'triangle',.05,1.6);ui();me.timer=setTimeout(again,HOLD_EVERY);
    };
    me.timer=setTimeout(again,HOLD_WAIT);
  });
  b.addEventListener('contextmenu',e=>e.preventDefault()); // a long press must not open the browser menu
  b.addEventListener('click',e=>{const skip=swallow&&e.detail>0;swallow=false;if(!skip)hire(h)}); // detail 0 = keyboard
}
// the button can turn disabled mid-hold, so the ways of letting go are watched on the whole window
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{if(held&&e.pointerId===held.id)stopHold()});
addEventListener('pointermove',e=>{if(held&&e.pointerId===held.id&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>HOLD_SLOP)stopHold()});
for(const type of ['scroll','wheel','keydown'])addEventListener(type,stopHold,{capture:true,passive:true});
addEventListener('blur',stopHold); // the window itself losing focus
document.addEventListener('visibilitychange',stopHold);

// ---------- hero art ----------
function showArt(h){
  const d=$('#artview'),i=d.querySelector('img'),o=OUTFITS[h.id],b=$('#outfit');i.alt=h.n;
  const paint=()=>{
    i.src='art/'+heroArt(h.id)+'.webp';b.hidden=!o;if(!o)return;
    const on=heroArt(h.id)!==h.id,open=outfitOpen(h.id);b.disabled=!open&&!on;
    b.textContent=on?'Take off '+o.n.toLowerCase():open?'Wear '+o.n.toLowerCase():o.n+': earn '+o.need+' awards';
    b.onclick=()=>{S.outfit=S.outfit||{};if(on)delete S.outfit[h.id];else S.outfit[h.id]=o.id;save();paint();ui()};
  };
  paint();
  $('#storyname').textContent=h.n;$('#storyrole').textContent=h.role;
  $('#chapters').replaceChildren(...STORIES[h.id].map((s,n)=>{
    const open=bestLv(h.id)>=STORY_AT[n],c=document.createElement('article'),t=document.createElement('h3'),p=document.createElement('p');
    c.className=open?'':'locked';
    t.textContent=open?s.t:'Chapter '+(n+1);p.textContent=open?s.x:'Reach level '+STORY_AT[n]+' with '+h.n+' to read.';
    c.append(t,p);return c;
  }));
  d.showModal();$('#story').scrollTop=d.scrollTop=0;
}
// the picture, the Close button and the dark surround all close it; the story itself can be tapped and scrolled
$('#artview').onclick=e=>{if(e.target===$('#artview')||e.target.closest('img,#artclose'))$('#artview').close()};

// ---------- foreman ----------
let bossList='';
function drawBoss(){
  const hired=HEROES.filter(h=>own(h.id)),box=$('#boss'),sel=$('#bsel');box.hidden=!hired.length;if(!hired.length)return;
  const key=hired.map(h=>h.id).join();
  if(key!==bossList){ // rebuild only when the crew changes, so an open list is not closed under the finger
    bossList=key;sel.replaceChildren(new Option('Nobody yet',''),...hired.map(h=>new Option(h.n+': '+FOREMEN[h.id].d,h.id)));
  }
  const chosen=S.boss&&own(S.boss)?S.boss:'',wait=bossWait(Date.now());
  if(document.activeElement!==sel||wait)sel.value=chosen;
  sel.options[0].disabled=!!chosen;sel.disabled=wait>0;
  const note=wait?'Can change in '+Math.ceil(wait/6e4)+'m':S.boss&&!chosen?'Hire '+HEROES.find(h=>h.id===S.boss).n+' again to get their bonus':chosen?'Ready to change':'Pick a hero for a bonus';
  $('#binfo').textContent=(chosen?FOREMEN[chosen].d+'. ':'')+note;
}
$('#bsel').onchange=e=>{if(setBoss(e.target.value,Date.now())){e.target.blur();save()}drawBoss();ui()};

// ---------- notifications ----------
// Only if the player turned them on, and only while the game is open but not in view. There is no server to wake a closed game.
async function notify(title,body){
  if(!SET.notify||!document.hidden||!('Notification' in window)||Notification.permission!=='granted')return;
  const o={body,icon:'icons/icon-192.png',tag:'deepforge'};
  try{const r=await navigator.serviceWorker.getRegistration();if(r)await r.showNotification(title,o);else new Notification(title,o)}catch(e){}
}
// ---------- expeditions ----------
let tripList='',tripNote=''; // what the last one brought, kept on the card because a toast can be replaced at once
const heroName=id=>(HEROES.find(h=>h.id===id)||{n:'Your hero'}).n;
function drawTrip(){
  const now=Date.now(),hired=HEROES.filter(h=>own(h.id)),sel=$('#esel'),trip=S.trip,done=tripDone(now);
  const key=hired.map(h=>h.id).join();
  if(key!==tripList){
    const was=sel.value;tripList=key;sel.replaceChildren(...hired.map(h=>new Option(h.n,h.id)));
    if(hired.some(h=>h.id===was))sel.value=was;
  }
  $('#epick').hidden=!!trip||!hired.length;$('#eget').hidden=!done;
  $('#einfo').textContent=trip?(done?heroName(trip.id)+' is back!':heroName(trip.id)+' is away. Back in '+eta(tripLeft(now)/1e3,0,1)+'.')
    :tripNote||(hired.length?'Send one hero exploring for ore and relics.':'Hire a hero first.');
  if(!trip&&sel.value)TRIPS.forEach(t=>{
    const b=$('#trip-'+t.h),label=t.h+'h<small>'+fmt(tripOre(sel.value,t.h))+' ore<br>'+(t.relics?t.relics+' relic'+(t.relics>1?'s':''):t.chance*100+'% relic')+'</small>';
    if(b.dataset.label!==label){b.dataset.label=label;b.innerHTML=label}
  });
  $('aside nav [data-t=quests]').classList.toggle('ding',done||goalList().some(s=>s.ready));
  if(done&&!trip.told){trip.told=1;notify(heroName(trip.id)+' is back!','Collect the ore and relics from the expedition.');toast(heroName(trip.id)+' is back from the expedition!')}
}
TRIPS.forEach(t=>{
  const b=document.createElement('button');b.id='trip-'+t.h;
  b.onclick=()=>{if(startTrip($('#esel').value,t.h,Date.now())){tripNote='';save();drawTrip()}};
  $('#ebtns').appendChild(b);
});
$('#esel').onchange=()=>drawTrip();
$('#eget').onclick=()=>{
  const r=endTrip(Date.now());if(!r)return;
  const found=[];for(let i=0;i<r.relics;i++){rollRelic();found.push($('#toast').textContent.replace('Relic: ',''))}
  chat('back');tripNote=heroName(r.id)+' brought '+fmt(r.ore)+' ore'+(found.length?' and '+found.join(', '):'')+'.';toast(tripNote);save();drawTrip();ui();
};

// ---------- build lists once ----------
HEROES.forEach(h=>{
  const d=document.createElement('div');d.className='card';d.id='h-'+h.id;d.style.setProperty('--hc',h.c);
  d.innerHTML='<canvas width="24" height="28"></canvas><div><b>'+h.n+'</b> <span class="role">'+h.role+'</span><small>'+h.q+'</small><small class="st"></small></div><button></button>';
  if(h.art){ // painted portrait replaces the drawn one; tap it to see the full picture
    const b=document.createElement('img');b.className='face';b.src='art/'+h.id+'-face16.png';b.alt=h.n+', '+h.role;b.tabIndex=0;b.setAttribute('role','button');
    b.onclick=()=>showArt(h);b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showArt(h)}};
    d.querySelector('canvas').replaceWith(b);
  }else avatar(d.querySelector('canvas'),h.c,h.id);
  holdToHire(d.querySelector('button'),h);
  $('#hl').appendChild(d);
});
FORGE.forEach(f=>{
  const d=document.createElement('div');d.className='card f ic';d.id='f-'+f.id;
  d.innerHTML='<img src="art/ui/i-'+f.i+'.png" alt=""><div><b>'+f.n+'</b><small>'+f.d+'</small></div><button></button>';
  d.querySelector('button').onclick=()=>{if(!S.forge[f.id]&&S.ore>=f.b){S.ore-=f.b;S.forge[f.id]=1}};
  $('#fl').appendChild(d);
});
STARS.forEach(s=>{
  const d=document.createElement('div');d.className='card s';d.id='s-'+s.id;
  d.innerHTML='<div><b>'+s.n+'</b> <span class="role"></span><small>'+s.d+'</small></div><button></button>';
  d.querySelector('button').onclick=()=>{if(lv(s.id)<s.max&&S.sp>=starCost(s)){S.sp-=starCost(s);S.st[s.id]=lv(s.id)+1}};
  $('#sl').appendChild(d);
});

// ---------- per-frame UI ----------
function ui(){
  const zn=zone(),z=ZONES[zn],nx=ZONES[zn+1],income=steadyCps(),wait=c=>{const t=eta(c,S.ore,income);return t?'<small class="eta">in '+t+'</small>':''};
  $('#zone').textContent=z.n+' x'+fmt(zmult());
  $('#ore').textContent=fmt(S.ore)+' ore';
  $('#rate').textContent=fmt(cps())+'/s · '+fmt(tap())+' per tap';
  $('#hint').hidden=S.taps>=5;
  const deep=nx?Math.min(100,(S.run-z.at)/(nx.at-z.at)*100):100;
  $('#zbar').style.width=deep+'%';$('#zbar').parentElement.setAttribute('aria-valuenow',Math.floor(deep));
  $('#znext').textContent=nx?'Next: '+nx.n+' at '+fmt(nx.at)+' ore this run':'Deepest zone reached';
  HEROES.forEach(h=>{
    const d=$('#h-'+h.id),u=own(h.id),n=qty(h),c=costN(h,n),m=MS.find(k=>k>u);
    d.hidden=!seen(h);d.classList.toggle('boss',S.boss===h.id&&u>0);
    const face=d.querySelector('img.face'),src='art/'+heroArt(h.id)+'-face16.png';if(face&&face.getAttribute('src')!==src)face.src=src;
    d.querySelector('.st').textContent='Lv '+u+(m?' · x2 at '+m:'')+' · '+fmt(heroRate(h))+'/s';
    const b=d.querySelector('button'),label='Buy '+n+'<br>'+fmt(c)+wait(c);
    if(b.dataset.label!==label){b.dataset.label=label;b.innerHTML=label;b.setAttribute('aria-label','Buy '+n+' '+h.n+' for '+fmt(c)+' ore')} // only redraw on change, so a tap isn't lost
    b.disabled=S.ore<c;
  });
  const opened=noteLevels()[0];if(opened)toast('New story: '+opened.n+'. Tap her portrait.');
  let shown=0;
  FORGE.forEach(f=>{
    const d=$('#f-'+f.id);d.hidden=!!S.forge[f.id]||S.all<f.b*.3;if(!d.hidden)shown++;
    const b=d.querySelector('button'),label=fmt(f.b)+wait(f.b);
    if(b.dataset.label!==label){b.dataset.label=label;b.innerHTML=label;b.setAttribute('aria-label',fmt(f.b)+' ore: forge '+f.n)}
    b.disabled=S.ore<f.b;
  });
  $('#fe').textContent=shown?'':'Nothing to forge yet. Keep mining.';
  const g=gain();
  $('#ai').textContent='Starlight: '+fmt(S.sp)+' to spend ('+fmt(S.sl)+' earned, +'+fmt(S.sl*TUNE.starBonus*100)+'% to everything)\nAscensions: '+S.asc+'\nOre this run: '+fmt(S.run)+'\nNext Starlight at '+fmt(oreForStars(g+1))+' ore'+(income>0?' (in '+eta(oreForStars(g+1),S.run,income)+')':'')+(g?'':'\nFirst Ascension needs '+fmt(oreForStars(1))+' ore this run');
  const a=$('#asc');a.textContent='Ascend +'+fmt(g);a.disabled=g<1;
  STARS.forEach(s=>{
    const d=$('#s-'+s.id),l=lv(s.id),b=d.querySelector('button');
    d.querySelector('.role').textContent=l+'/'+s.max;
    if(l>=s.max){b.textContent='Max';b.disabled=true}else{b.textContent=starCost(s)+' Starlight';b.disabled=S.sp<starCost(s)}
    b.setAttribute('aria-label',b.textContent+': '+s.n);
  });
}

// ---------- main loop ----------
function tick(){
  const today=eventAt(Date.now());eventId=today.on?today.e.id:'';
  const n=Date.now(),dt=Math.max(0,(n-S.t)/1e3);S.t=n; // a clock set backwards must not take ore away
  if(dt>10){rallyUntil=0;fight=null;cameBack(dt)}
  else{S.play=(S.play||0)+dt;const g=cps()*dt;earn(g);strike(g)}
  noteHistory(n);
  const z=zone();if(z!==zi){applyZone(zi<0||z<zi);zi=z}
  const v=$('#vein');
  if(!v.hidden&&n>veinOff){v.hidden=true;veinAt=n+veinDelay()}
  else if(v.hidden&&n>=veinAt){v.style.left=(10+Math.random()*70)+'%';v.style.top=(30+Math.random()*45)+'%';v.hidden=false;veinOff=n+12e3}
  drawGuard();drawBoss();drawTrip();ui();if($('#away').open)drawAway();
}
sceneInit();
veinAt=Date.now()+veinDelay();
setInterval(tick,100);setInterval(save,3000);
addEventListener('beforeunload',save);
document.addEventListener('visibilitychange',()=>{save();welcome()});
tick();
