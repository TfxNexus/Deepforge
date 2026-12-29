'use strict';
// The ability bar. Cooldowns live in S.cd so reloading the page can't skip them.
// at = lifetime ore needed to unlock, cd = cooldown in ms, use() returns false if it could not fire.
const ABIL=[
  {id:'oc',n:'Overcharge',at:0,cd:()=>Math.max(2e4,6e4-4e3*lv('s7')),dur:()=>1e4+2e3*lv('s7'),
    d:'Taps hit '+TUNE.overTap+' times harder',until:()=>overUntil,
    use(n){overUntil=n+this.dur();S.oc=(S.oc||0)+1;toast('Overcharge! Taps x'+TUNE.overTap);beep(300,.4,'sawtooth',.06,3)}},
  {id:'rally',n:'Crew Rally',at:1e3,cd:()=>12e4,d:'Heroes work 3 times faster for 15s',until:()=>rallyUntil,dur:()=>15e3+boss('nyx',0),
    use(n){rallyUntil=n+this.dur();toast('Crew Rally! Heroes x3');chat('rally');[523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.12,'square',.04),i*80))}},
  {id:'blast',n:'Dynamite',at:5e4,cd:()=>18e4,d:'Get 2 minutes of crew ore plus 20 taps at once',
    use(){const g=(steadyCps()*120+tap()*20)*boss('tamsin',1);earn(g);sceneBlast();toast('Dynamite! +'+fmt(g)+' ore');strike(g);beep(90,.6,'sawtooth',.1,.3)}},
  {id:'vein',n:'Vein Finder',at:5e5,cd:()=>15e4,d:'Uncover a lucky vein right now',
    use(){if(!$('#vein').hidden){toast('A vein is already showing. Tap it!');return false}veinAt=0;toast('Vein Finder: tap the vein!');beep(880,.2,'triangle',.06,1.5)}}
];
function useAbility(a){
  const n=Date.now();S.cd=S.cd||{};
  if(S.all<a.at||n<(S.cd[a.id]||0)||a.use(n)===false)return;
  S.cd[a.id]=n+a.cd();save();drawAbilities();
}
function drawAbilities(){
  const n=Date.now();
  ABIL.forEach(a=>{
    const b=$('#ab-'+a.id),locked=S.all<a.at,left=Math.max(0,Math.min(a.cd(),((S.cd||{})[a.id]||0)-n)),on=a.until&&n<a.until();
    b.className='slot'+(locked?' locked':on?' active':left?' wait':' ready');
    b.disabled=locked||(!on&&left>0);
    b.style.setProperty('--p',(left/a.cd()*360)+'deg');
    b.querySelector('small').textContent=locked?'At '+fmt(a.at)+' ore':on?'Active '+Math.ceil((a.until()-n)/1e3)+'s':left?Math.ceil(left/1e3)+'s':'Ready';
  });
}
ABIL.forEach((a,i)=>{
  const b=document.createElement('button');b.id='ab-'+a.id;b.title=a.d+' (key '+(i+1)+')';
  b.innerHTML='<span class="ico"><img src="art/ui/i-'+a.id+'48.png" alt=""><kbd>'+(i+1)+'</kbd></span><b>'+a.n+'</b><small></small>';
  b.onclick=()=>useAbility(a);$('#slots').appendChild(b);
});
addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||$('dialog[open]'))return;
  const a=ABIL[+e.key-1];if(a)useAbility(a);
});
drawAbilities();setInterval(drawAbilities,250);
