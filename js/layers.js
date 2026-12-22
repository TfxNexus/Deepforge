'use strict';
// Layers beyond Ascension: Transcend (Cores), Relics and daily Quests.
// This file only declares things up front so game.js can call them; the UI is built on DOMContentLoaded.
const tl=id=>(S.tst&&S.tst[id])||0;
const coreMul=()=>Math.pow(1+(S.cores||0),TUNE.corePow)*(1+.2*tl('t1'));
const coreGain=()=>Math.floor(Math.sqrt((S.sl||0)/TUNE.coreAt));
const relLv=id=>(S.rel&&S.rel[id])||0;
const relA=type=>RELICS.reduce((a,r)=>a+(r.type===type?r.v*Math.pow(relLv(r.id),.8):0),0);
const relB=type=>1+relA(type);
const relChance=()=>.2+.05*tl('t3');
const coreCost=s=>Math.ceil(s.b*s.g**tl(s.id));

function rollRelic(){
  const tot=RELICS.reduce((a,r)=>a+r.w,0);let x=Math.random()*tot,pick=RELICS[0];
  for(const r of RELICS){x-=r.w;if(x<=0){pick=r;break}}
  S.rel=S.rel||{};S.rel[pick.id]=relLv(pick.id)+1;toast('Relic: '+pick.n+' (Lv '+S.rel[pick.id]+')');
}
function transcend(){
  const g=coreGain();
  if(g<1||SET.confirm&&!confirm('Transcend for '+g+' Cores? This resets Starlight, its shop, ore, heroes and forge upgrades. Cores, relics and awards stay.'))return;
  S.cores=(S.cores||0)+g;S.cp=(S.cp||0)+g;S.sl=0;S.sp=0;S.asc=0;S.st={};S.ore=0;S.run=0;S.own={};S.forge={};
  rollRelic();toast('Transcended! +'+g+' Cores');save();
}
function questTick(){
  const d=new Date().toDateString();
  if(!S.q||S.q.d!==d){
    const pick=[...QUESTS].sort(()=>Math.random()-.5).slice(0,3);
    S.q={d,l:pick.map(q=>({k:q.k,t:q.t,g:Math.ceil(q.g()),b:S[q.k]||0,done:0}))};
  }
  S.q.l.forEach(q=>{
    if(!q.done&&(S[q.k]||0)-q.b>=q.g){q.done=1;const r=1e3+steadyCps()*900;earn(r);rollRelic();toast('Quest done: '+q.t+' +'+fmt(r)+' ore')}
  });
}
addEventListener('DOMContentLoaded',()=>{
  const cls={Common:'rc',Rare:'rr',Epic:'re',Legendary:'rl'};
  RELICS.forEach(r=>{
    const d=document.createElement('div');d.className='card f '+cls[r.r];d.id='rl-'+r.id;
    d.innerHTML='<div><b>'+r.n+'</b> <span class="role">'+r.r+'</span><small>'+r.d+' per level</small></div><span class="lvl"></span>';
    $('#rl').appendChild(d);
  });
  TSHOP.forEach(s=>{
    const d=document.createElement('div');d.className='card s';d.id='t-'+s.id;
    d.innerHTML='<div><b>'+s.n+'</b> <span class="role"></span><small>'+s.d+'</small></div><button></button>';
    d.querySelector('button').onclick=()=>{if(tl(s.id)<s.max&&(S.cp||0)>=coreCost(s)){S.cp-=coreCost(s);S.tst=S.tst||{};S.tst[s.id]=tl(s.id)+1}};
    $('#tl').appendChild(d);
  });
  $('#tr').onclick=transcend;
  const run=()=>{
    questTick();
    const g=coreGain();
    $('#ti').textContent='Cores: '+(S.cp||0)+' to spend ('+(S.cores||0)+' earned, x'+coreMul().toFixed(2)+' to everything)\nNext Core at '+fmt((g+1)**2*TUNE.coreAt)+' Starlight (you have '+fmt(S.sl||0)+')';
    const b=$('#tr');b.textContent='Transcend +'+g;b.disabled=g<1;
    TSHOP.forEach(s=>{
      const d=$('#t-'+s.id),l=tl(s.id),bt=d.querySelector('button');
      d.querySelector('.role').textContent=l+'/'+s.max;
      if(l>=s.max){bt.textContent='Max';bt.disabled=true}else{bt.textContent=coreCost(s)+' Cores';bt.disabled=(S.cp||0)<coreCost(s)}
    });
    let n=0;
    RELICS.forEach(r=>{
      const l=relLv(r.id),d=$('#rl-'+r.id);if(l)n++;
      d.classList.toggle('off',!l);d.querySelector('.lvl').textContent=l?'Lv '+l:'Not found';
    });
    $('#rb').textContent=n+'/'+RELICS.length+' relics found\nDrops from lucky veins, quests, Ascension and Transcend. Duplicates level a relic up.';
    $('#ql').innerHTML=S.q.l.map(q=>{
      const p=Math.min(q.g,Math.max(0,(S[q.k]||0)-q.b));
      return '<div class="card f'+(q.done?' done':'')+'"><div><b>'+q.t+' '+fmt(q.g)+'</b><small>Reward: ore and a relic roll</small></div><span class="role">'+(q.done?'Done':fmt(p)+'/'+fmt(q.g))+'</span></div>';
    }).join('')+'<p class="pre">New quests every day.</p>';
  };
  run();setInterval(run,500);
});
