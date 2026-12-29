'use strict';
// Crew life: bonds, auto-hire and the short lines heroes say in the mine. Words are in data.js (BONDS, CHATTER, CHAT_FOR).

// ---------- chatter ----------
const SAY_MS=3600,SAY_EVERY=()=>24e3+Math.random()*2e4;
let sayNext=Date.now()+12e3,sayQueue=[],sayOff=0;
// A hero can talk when they are hired, at home, and not hidden behind the guardian strip.
const canSay=id=>{
  const i=HEROES.findIndex(h=>h.id===id);
  return own(id)>0&&!(S.trip&&S.trip.id===id)&&!(!$('#guard').hidden&&LANES[i]&&LANES[i][1]<100);
};
const anyOf=list=>list[Math.floor(Math.random()*list.length)];
// Something happened (a key of CHAT_FOR): one of the crew answers it.
function chat(kind){
  const lines=CHAT_FOR[kind].filter(([id])=>canSay(id));
  if(SET.chatter&&lines.length){sayQueue=[anyOf(lines)];sayOff=0}
}
function sayTick(){
  const now=Date.now(),box=$('#say');
  if(!SET.chatter||(S.tut||0)<GUIDE_STEPS.length||document.hidden){sayQueue=[];box.classList.remove('on');return}
  if(now<sayOff)return;
  if(!sayQueue.length){
    box.classList.remove('on');if(now<sayNext)return;
    const pairs=BONDS.filter(b=>bondRank(b)&&canSay(b.a)&&canSay(b.b)),solo=HEROES.filter(h=>canSay(h.id));
    if(pairs.length&&Math.random()<.35)sayQueue=[...anyOf(pairs).talk];
    else if(solo.length){const h=anyOf(solo);sayQueue=[[h.id,anyOf(CHATTER[h.id])]]}
    sayNext=now+SAY_EVERY();if(!sayQueue.length)return;
  }
  const [id,words]=sayQueue.shift(),i=HEROES.findIndex(h=>h.id===id);
  if(!canSay(id)){sayQueue=[];return} // sent away in the middle of a conversation
  const lane=LANES[i],right=lane&&lane[0]>SW/2,y=lane?lane[1]+52:SHAFT[1]+64;
  box.className='on '+(lane?right?'r':'l':'m');box.style.bottom=(1-y/SH)*100+'%';
  box.style.setProperty('--hc',HEROES[i].c);
  box.querySelector('b').textContent=HEROES[i].n;box.querySelector('span').textContent=words;
  sayOff=now+SAY_MS;
}
setInterval(sayTick,300);

// ---------- bonds ----------
const bondSeen={};
BONDS.forEach(b=>{
  bondSeen[b.id]=bondRank(b); // bonds already earned are not announced again
  const d=document.createElement('div');d.className='card f bond';d.id='bond-'+b.id;
  d.innerHTML='<div class="pair"><img alt=""><img alt=""></div><div><b>'+b.n+'</b><small class="who"></small><small class="st"></small></div><span class="role"></span>';
  $('#bonds').appendChild(d);
});
$('#bondinfo').textContent='Some of the crew work better together. Each step makes both heroes '+BOND_ADD*100+'% stronger, and bonds stay when you Ascend.';
function drawBonds(){
  BONDS.forEach(b=>{
    const d=$('#bond-'+b.id),r=bondRank(b),next=BOND_AT[r],[p,q]=d.querySelectorAll('img');
    for(const [im,id] of [[p,b.a],[q,b.b]]){const src='art/'+heroArt(id)+'-face16.png';if(im.getAttribute('src')!==src)im.src=src}
    d.classList.toggle('done',r===BOND_AT.length);d.classList.toggle('off',!r);
    d.querySelector('.who').textContent=heroName(b.a)+' and '+heroName(b.b);
    d.querySelector('.st').textContent=(r?'Both +'+Math.round(r*BOND_ADD*100)+'%. ':'')+(next?'Next: both at level '+next+' (best so far '+bestLv(b.a)+' and '+bestLv(b.b)+')':'As close as can be.');
    d.querySelector('.role').textContent='♥'.repeat(r)+'♡'.repeat(BOND_AT.length-r);
    if(r>bondSeen[b.id]){toast('Bond grew: '+heroName(b.a)+' and '+heroName(b.b)+', both +'+Math.round(r*BOND_ADD*100)+'%');if(SET.chatter){sayQueue=[...b.talk];sayOff=0}}
    bondSeen[b.id]=r;
  });
}

// ---------- auto-hire ----------
$('#aon').onchange=$('#akeep').onchange=()=>{S.auto={on:$('#aon').checked?1:0,keep:+$('#akeep').value};save();drawAuto()};
function drawAuto(){
  const box=$('#auto');box.hidden=!autoOpen();if(box.hidden)return;
  const a=S.auto||{on:0,keep:300};
  $('#aon').checked=!!a.on;if(document.activeElement!==$('#akeep'))$('#akeep').value=a.keep;
  $('#ainfo').textContent=a.on?'Hiring the best value hero, keeping '+fmt(steadyCps()*a.keep)+' ore.':'Off. Brindle can pick the best value hero for you.';
}
// waits while a window is open, so the welcome back report shows what you can really afford
setInterval(()=>{if(!$('dialog[open]')&&!held)autoHire();drawAuto();drawBonds()},1000);
drawAuto();drawBonds();
