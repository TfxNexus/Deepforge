'use strict';
// Camp board (wide screens): crew output, next hire, today's quests and records, so the tabs need less switching.
// Lifetime numbers, also shown in the statistics window.
const records=()=>[['Ore this run',fmt(S.run)],['Ore all time',fmt(S.all)],['Taps',fmt(S.taps)],['Lucky veins',S.veins||0],['Overcharges',S.oc||0],['Heroes hired',fmt(S.bought||0)],['Rocks shattered',fmt(S.broken||0)],['Rare rocks',fmt(S.rare||0)],['Crate streak',(S.streak||0)+' days'],['Starlight',fmt(S.sl)],['Cores',fmt(S.cores||0)],['Ascensions',S.asc],
  ['Relics',Object.keys(S.rel||{}).length+'/'+RELICS.length],['Awards',Object.keys(S.ach||{}).length+'/'+ACH.length]];
(()=>{
  const el=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls||'';if(html)e.innerHTML=html;return e};
  const crew=HEROES.map(h=>{
    const d=el('div','crew','<img src="art/'+h.id+'-face16.png" alt="'+h.n+'"><div class="meter"><i></i></div><span></span>');
    d.style.setProperty('--hc',h.c);$('#crew').appendChild(d);return d;
  });
  let pick=null;
  $('#best').onclick=()=>{if(pick&&hireHero(pick,1)){beep(520,.1,'triangle',.06,1.6);draw()}};
  function draw(){
    const total=cps();
    HEROES.forEach((h,i)=>{
      const share=total?heroRate(h)/total*100:0;
      crew[i].querySelector('i').style.width=share+'%';
      crew[i].querySelector('span').textContent=own(h.id)?(share<1?'<1%':Math.round(share)+'%'):'-';
      crew[i].title=h.n+', level '+own(h.id);
      const img=crew[i].querySelector('img'),src='art/'+heroArt(h.id)+'-face16.png';if(img.getAttribute('src')!==src)img.src=src;
    });
    pick=bestHire(S.ore)||bestHire(Infinity);
    const b=$('#best'),c=pick?costN(pick,1):0;
    b.textContent=pick?'Hire '+pick.n+' for '+fmt(c):'Tap the rock first';b.disabled=!pick||S.ore<c;
    $('#cq').innerHTML=((S.q&&S.q.l)||[]).map(q=>{
      const p=Math.min(q.g,Math.max(0,(S[q.k]||0)-q.b));
      return '<div class="quest"><div class="row"><span>'+q.t+'</span><b>'+(q.done?'Done':fmt(p)+'/'+fmt(q.g))+'</b></div><div class="meter"><i style="width:'+(q.done?100:p/q.g*100)+'%"></i></div></div>';
    }).join('');
    const a=ACH.find(a=>!(S.ach||{})[a.id]);
    $('#ca').textContent=a?a.n+': '+a.d:'Every award earned.';
    $('#cr').innerHTML=records()
      .map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('');
  }
  addEventListener('DOMContentLoaded',()=>{draw();setInterval(draw,500)});
})();
