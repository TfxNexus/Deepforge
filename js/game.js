'use strict';
const $=s=>$$(s)[0],$$=s=>document.querySelectorAll(s),K='deepforge-v1';
const fresh=()=>({ore:0,run:0,all:0,taps:0,own:{},forge:{},st:{},sl:0,sp:0,asc:0,t:Date.now()});
let S=Object.assign(fresh(),JSON.parse(localStorage.getItem(K)||'{}'));
let mode=1,wipe=false,zi=-1,veinAt=0,veinOff=0,overUntil=0,rallyUntil=0;

// ---------- helpers ----------
const SUF=['','k','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
const fmt=n=>{
  if(n<1e3)return n<10&&n%1?n.toFixed(1):Math.floor(n)+'';
  const i=Math.floor(Math.log10(n)/3);
  if(SET.numbers==='sci'||!isFinite(n))return n.toExponential(2);
  if(SET.numbers==='eng')return (n/1e3**i).toFixed(2)+'e'+i*3;
  return i>11?n.toExponential(2):(n/1e3**i).toFixed(2)+SUF[i];
};
const lv=id=>S.st[id]||0,own=id=>S.own[id]||0;
const earn=x=>{S.ore+=x;S.run+=x;S.all+=x};
const zone=()=>{const L=ZONES.length-1,a=ZONES[L].at;return S.run<a?ZONES.reduce((x,z,i)=>S.run>=z.at?i:x,0):L+Math.floor(Math.log(S.run/a)/Math.log(100)+1e-9)};
const zmult=()=>1+(ZONES[zone()].m-1)*(1+.2*lv('s6')+.1*tl('t5'));
const fmul=t=>FORGE.reduce((a,f)=>a*(S.forge[f.id]&&f.t===t?f.v:1),1);
const smul=()=>(1+TUNE.starBonus*S.sl+achBonus())*coreMul()*relB('all');
const ms=h=>2**MS.filter(n=>own(h.id)>=n).length;
const heroRate=h=>h.r*TUNE.rate*own(h.id)*ms(h)*fmul('all')*smul()*zmult()*(Date.now()<rallyUntil?3:1);
const cps=()=>HEROES.reduce((a,h)=>a+heroRate(h),0);
const steadyCps=()=>cps()/(Date.now()<rallyUntil?3:1); // income without the Crew Rally boost
const tap=()=>((1+.5*own('brindle'))*fmul('tap')*(1+.5*lv('s4'))+cps()*.005)*smul()*zmult()*(Date.now()<overUntil?10:1)*relB('tap');
const disc=()=>Math.max(.2,1-.03*lv('s2')-relA('cost'));
const costN=(h,n)=>Math.ceil(h.b*1.15**own(h.id)*(1.15**n-1)/.15*disc());
const maxN=h=>Math.max(0,Math.floor(Math.log(S.ore*.15/(h.b*1.15**own(h.id)*disc())+1)/Math.log(1.15)));
const qty=h=>Math.max(1,mode==='max'?maxN(h):mode);
const gain=()=>Math.floor(Math.sqrt(S.run/TUNE.starAt)*(1+.1*tl('t2')));
const starCost=s=>Math.ceil(s.b*s.g**lv(s.id));
const veinDelay=()=>(45+Math.random()*45)*1e3*Math.max(.3,1-.1*lv('s5')-relA('vein'))*Math.max(.4,.97**own('moss'));

function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),3000)}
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

// ---------- actions ----------
$('#scene').addEventListener('pointerdown',e=>{
  if(e.target.id==='vein')return;
  let t=tap();const crit=Math.random()<.05;if(crit)t*=5;
  earn(t);S.taps++;pop(e,'+'+fmt(t)+(crit?'!':''));sceneTap();
});
$('#vein').onclick=()=>{
  const g=Math.max(cps()*60,tap()*30);earn(g);S.veins=(S.veins||0)+1;if(Math.random()<relChance())rollRelic();$('#vein').hidden=true;veinAt=Date.now()+veinDelay();toast('Lucky vein! +'+fmt(g)+' ore');
};
function ascend(){
  const g=gain();
  if(g<1||SET.confirm&&!confirm('Ascend for '+g+' Starlight? Ore, heroes and forge upgrades reset.'))return;
  S.sl+=g;S.sp+=g;S.asc++;S.ore=1e3*lv('s1');S.run=0;S.own={};S.forge={};
  rollRelic();toast('Ascended! +'+g+' Starlight');save();
}
$('#asc').onclick=ascend;
$('#ex').onclick=()=>{save();prompt('Copy your save code:',btoa(JSON.stringify(S)))};
$('#im').onclick=()=>{const c=prompt('Paste save code:');if(!c)return;try{S=Object.assign(fresh(),JSON.parse(atob(c)));save();location.reload()}catch(e){toast('Invalid save code')}};
$('#rs').onclick=()=>{if(confirm('Delete everything, including Starlight?')){wipe=true;localStorage.removeItem(K);location.reload()}};
$$('aside nav button').forEach(b=>b.onclick=()=>{
  $$('aside nav button,aside section').forEach(e=>e.classList.remove('on'));
  b.classList.add('on');$('#'+b.dataset.t).classList.add('on');
});
$('#heroes').addEventListener('click',e=>{
  const b=e.target.closest('[data-m]');if(!b)return;
  mode=b.dataset.m==='max'?'max':+b.dataset.m;
  $$('#heroes [data-m]').forEach(x=>x.classList.toggle('on',x===b));
});

// ---------- hero art ----------
function showArt(h){const d=$('#artview'),i=d.querySelector('img');i.src='art/'+h.id+'.webp';i.alt=h.n;d.showModal()}
$('#artview').onclick=()=>$('#artview').close();

// ---------- build lists once ----------
HEROES.forEach(h=>{
  const d=document.createElement('div');d.className='card';d.id='h-'+h.id;d.style.setProperty('--hc',h.c);
  d.innerHTML='<canvas width="24" height="28"></canvas><div><b>'+h.n+'</b> <span class="role">'+h.role+'</span><small>'+h.q+'</small><small class="st"></small></div><button></button>';
  if(h.art){ // painted portrait replaces the drawn one; tap it to see the full picture
    const b=document.createElement('img');b.className='face';b.src='art/'+h.id+'-face16.png';b.alt=h.n+', '+h.role;b.tabIndex=0;b.setAttribute('role','button');
    b.onclick=()=>showArt(h);b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showArt(h)}};
    d.querySelector('canvas').replaceWith(b);
  }else avatar(d.querySelector('canvas'),h.c,h.id);
  d.querySelector('button').onclick=()=>{const n=qty(h),c=costN(h,n);if(S.ore>=c){S.ore-=c;S.own[h.id]=own(h.id)+n;S.bought=(S.bought||0)+n}};
  $('#hl').appendChild(d);
});
FORGE.forEach(f=>{
  const d=document.createElement('div');d.className='card f';d.id='f-'+f.id;
  d.innerHTML='<div><b>'+f.n+'</b><small>'+f.d+'</small></div><button></button>';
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
  const zn=zone(),z=ZONES[zn],nx=ZONES[zn+1];
  $('#zone').textContent=z.n+' x'+fmt(zmult());
  $('#ore').textContent=fmt(S.ore)+' ore';
  $('#rate').textContent=fmt(cps())+'/s · '+fmt(tap())+' per tap';
  $('#hint').hidden=S.taps>=5;
  $('#zbar').style.width=(nx?Math.min(100,(S.run-z.at)/(nx.at-z.at)*100):100)+'%';
  $('#znext').textContent=nx?'Next: '+nx.n+' at '+fmt(nx.at)+' ore this run':'Deepest zone reached';
  HEROES.forEach(h=>{
    const d=$('#h-'+h.id),u=own(h.id),n=qty(h),c=costN(h,n),m=MS.find(k=>k>u);
    d.hidden=!(u||S.all>=h.b*.5);
    d.querySelector('.st').textContent='Lv '+u+(m?' · x2 at '+m:'')+' · '+fmt(heroRate(h))+'/s';
    const b=d.querySelector('button');b.innerHTML='Buy '+n+'<br>'+fmt(c);b.disabled=S.ore<c;
  });
  let shown=0;
  FORGE.forEach(f=>{
    const d=$('#f-'+f.id);d.hidden=!!S.forge[f.id]||S.all<f.b*.3;if(!d.hidden)shown++;
    const b=d.querySelector('button');b.textContent=fmt(f.b);b.disabled=S.ore<f.b;
  });
  $('#fe').textContent=shown?'':'Nothing to forge yet. Keep mining.';
  const g=gain();
  $('#ai').textContent='Starlight: '+S.sp+' to spend ('+S.sl+' earned, +'+S.sl*10+'% to everything)\nAscensions: '+S.asc+'\nOre this run: '+fmt(S.run)+'\nNext Starlight at '+fmt((g+1)**2*2e6)+' ore'+(g?'':'\nFirst Ascension needs 2M ore this run');
  const a=$('#asc');a.textContent='Ascend +'+g;a.disabled=g<1;
  STARS.forEach(s=>{
    const d=$('#s-'+s.id),l=lv(s.id),b=d.querySelector('button');
    d.querySelector('.role').textContent=l+'/'+s.max;
    if(l>=s.max){b.textContent='Max';b.disabled=true}else{b.textContent=starCost(s)+' Starlight';b.disabled=S.sp<starCost(s)}
  });
}

// ---------- main loop ----------
function tick(){
  const n=Date.now();let dt=(n-S.t)/1e3;S.t=n;
  if(dt>10){rallyUntil=0;const g=cps()*Math.min(dt,28800+7200*tl('t4'))*(.5+.1*lv('s3')+relA('off'));earn(g);toast('Away '+(dt>3600?(dt/3600).toFixed(1)+'h':Math.round(dt/60)+'m')+': +'+fmt(g)+' ore')}
  else earn(cps()*dt);
  const z=zone();if(z!==zi){applyZone(zi<0||z<zi);zi=z}
  const v=$('#vein');
  if(!v.hidden&&n>veinOff){v.hidden=true;veinAt=n+veinDelay()}
  else if(v.hidden&&n>=veinAt){v.style.left=(10+Math.random()*70)+'%';v.style.top=(10+Math.random()*60)+'%';v.hidden=false;veinOff=n+12e3}
  ui();
}
sceneInit();
veinAt=Date.now()+veinDelay();
setInterval(tick,100);setInterval(save,3000);
addEventListener('beforeunload',save);
document.addEventListener('visibilitychange',save);
tick();
