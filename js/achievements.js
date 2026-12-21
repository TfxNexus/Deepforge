'use strict';
// Awards: permanent goals worth +2% to everything each. Unlocks live in S.ach, so they save and sync like the rest.
const ACH=[
  {id:'a1',n:'First swing',d:'Tap the rock once',ok:()=>S.taps>=1},
  {id:'a2',n:'Calloused hands',d:'Tap 500 times',ok:()=>S.taps>=500},
  {id:'a3',n:'Rock breaker',d:'Tap 5,000 times',ok:()=>S.taps>=5000},
  {id:'a4',n:'Pocketful',d:'Earn 10k ore in total',ok:()=>S.all>=1e4},
  {id:'a5',n:'Into the glow',d:'Earn 50k ore in total',ok:()=>S.all>=5e4},
  {id:'a6',n:'Full crew',d:'Hire every hero',ok:()=>HEROES.every(h=>own(h.id)>0)},
  {id:'a7',n:'Veteran crew',d:'Own 25 of one hero',ok:()=>HEROES.some(h=>own(h.id)>=25)},
  {id:'a8',n:'Ore baron',d:'Earn 100M ore in total',ok:()=>S.all>=1e8},
  {id:'a9',n:'Ascended',d:'Ascend for the first time',ok:()=>S.asc>=1},
  {id:'a10',n:'Seasoned',d:'Ascend 5 times',ok:()=>S.asc>=5},
  {id:'a11',n:'Starbound',d:'Earn 25 Starlight in total',ok:()=>S.sl>=25},
  {id:'a12',n:'Overcharged',d:'Use Overcharge 10 times',ok:()=>(S.oc||0)>=10},
  {id:'a13',n:'Regular',d:'Claim the daily crate 3 days in a row',ok:()=>(S.streak||0)>=3},
  {id:'a14',n:'Crystal gaze',d:'Earn 50B ore in total',ok:()=>S.all>=5e10},
  {id:'a15',n:'Heartbeat',d:'Earn 5T ore in total',ok:()=>S.all>=5e12},
  {id:'a17',n:'Collector',d:'Find 6 different relics',ok:()=>Object.keys(S.rel||{}).length>=6},
  {id:'a18',n:'Transcended',d:'Transcend for the first time',ok:()=>(S.cores||0)>=1},
  {id:'a16',n:'Legend',d:'Ascend 25 times',ok:()=>S.asc>=25}
];
function achBonus(){return .02*Object.keys(S.ach||{}).length}
addEventListener('DOMContentLoaded',()=>{
  ACH.forEach(a=>{
    const d=document.createElement('div');d.className='card f';d.id='w-'+a.id;
    d.innerHTML='<div><b>'+a.n+'</b><small>'+a.d+'</small></div><span class="role"></span>';
    $('#al').appendChild(d);
  });
  const run=()=>{
    S.ach=S.ach||{};
    ACH.forEach(a=>{
      if(!S.ach[a.id]&&a.ok()){S.ach[a.id]=1;toast('Award: '+a.n)}
      const d=$('#w-'+a.id);d.classList.toggle('done',!!S.ach[a.id]);d.querySelector('.role').textContent=S.ach[a.id]?'Done':'Locked';
    });
    $('#ab').textContent=Object.keys(S.ach).length+'/'+ACH.length+' awards · +'+Math.round(achBonus()*100)+'% to everything';
  };
  run();setInterval(run,1000);
});
