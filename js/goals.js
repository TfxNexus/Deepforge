'use strict';
// The goals board and the weekend event, both on the Quests tab. Content is in data.js (GOALS, EVENTS), rules in rules.js.
(()=>{
  const cards=[0,1,2].map(()=>{ // only the three closest goals are shown
    const d=document.createElement('div');d.className='card f ic goal';
    d.innerHTML='<img alt=""><div><b></b><small></small><div class="meter"><i></i></div></div><button>Claim</button>';
    d.querySelector('button').onclick=()=>{
      const id=d.dataset.goal,ore=claimGoal(id);if(!ore)return;
      rollRelic();toast('Goal reached! +'+fmt(ore)+' ore and '+$('#toast').textContent.replace('Relic: ',''));save();draw();ui();
    };
    $('#goals').appendChild(d);return d;
  });
  const put=(e,text)=>{if(e.textContent!==text)e.textContent=text};
  function draw(){
    const list=goalList();
    cards.forEach((d,n)=>{
      const s=list[n];d.hidden=!s;if(!s)return;
      d.dataset.goal=s.q.id;d.classList.toggle('done',s.ready);
      const im=d.querySelector('img'),src='art/ui/i-'+s.q.i+'.png';if(im.getAttribute('src')!==src)im.src=src;
      put(d.querySelector('b'),s.q.n+' '+(s.i+1));
      put(d.querySelector('small'),s.q.t(s.need)+' ('+fmt(Math.min(s.have,s.need))+' of '+fmt(s.need)+')');
      d.querySelector('i').style.width=s.p*100+'%';d.querySelector('button').hidden=!s.ready;
    });
    const ev=eventAt(Date.now()),box=$('#event'),left=eta((ev.ends-Date.now())/1e3,0,1);
    box.classList.toggle('done',ev.on);
    put(box.querySelector('b'),(ev.on?'':'This weekend: ')+ev.e.n);put(box.querySelector('small'),ev.e.d);
    put(box.querySelector('.role'),ev.on?left+' left':'In '+left);
    $('#festival').hidden=!ev.on;put($('#festival'),ev.e.n);
    if(ev.on&&S.ev!==ev.week&&!document.hidden&&!$('dialog[open]')&&(S.tut||0)>=GUIDE_STEPS.length){ // announced once each weekend
      S.ev=ev.week;banner(ev.e.n+'!');toast('Weekend event: '+ev.e.d);
    }
  }
  draw();setInterval(draw,1000);
})();
