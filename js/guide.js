'use strict';
// Brindle's guide: the tutorial, then one-off tips. Steps and words are in data.js (GUIDE_STEPS, GUIDE_TIPS).
// It only points and talks: the game stays playable underneath the whole time.
(()=>{
  const box=document.createElement('div'),ring=document.createElement('div');
  box.id='guide';box.hidden=true;box.setAttribute('role','region');box.setAttribute('aria-label','Guide');
  box.innerHTML='<img src="art/brindle-face.webp" alt=""><div><b>Brindle</b><p aria-live="polite"></p><div class="row"><button id="gskip"></button><button id="gnext"></button></div></div>';
  ring.id='gring';ring.hidden=true;document.body.append(ring,box);
  const next=$('#gnext'),skip=$('#gskip');
  let shown=null,tip=null;
  const touring=()=>(S.tut||0)<GUIDE_STEPS.length;
  const openTab=t=>$('aside nav [data-t='+t+']').click();
  const finished=s=>s.open?$('#'+s.open).classList.contains('on'):!!(s.done&&s.done());

  function current(){
    if(touring()){
      while(touring()&&finished(GUIDE_STEPS[S.tut||0]))S.tut=(S.tut||0)+1;
      if(touring())return GUIDE_STEPS[S.tut||0];
    }
    if(!SET.guide){tip=null;return null}
    S.tips=S.tips||{};
    if(tip&&!tip.when()){if(!tip.repeat)S.tips[tip.id]=1;tip=null} // the moment passed, or the player already did it
    if(!tip)tip=GUIDE_TIPS.find(t=>!S.tips[t.id]&&t.when())||null;
    return tip;
  }

  // Put the bubble under the thing being pointed at, or above it, without covering it.
  function place(target){
    const h=box.offsetHeight,w=box.offsetWidth,vw=document.documentElement.clientWidth,vh=innerHeight;
    let x=(vw-w)/2,y=vh-h-90;
    ring.hidden=!target;
    if(target){
      const r=target.getBoundingClientRect();
      Object.assign(ring.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'});
      x=r.left+r.width/2-w/2;
      y=r.bottom+12+h<vh-8?r.bottom+12:r.top-12-h>8?r.top-12-h:8;
    }
    box.style.left=Math.max(8,Math.min(vw-w-8,x))+'px';box.style.top=Math.max(8,y)+'px';
  }

  function draw(){
    const s=$('dialog[open]')?null:current();
    if(!s){box.hidden=ring.hidden=true;shown=null;return}
    const fresh=s!==shown;
    if(fresh){
      shown=s;
      if(s.tab)openTab(s.tab);
      box.querySelector('p').textContent=s.say;
      const tour=touring();
      next.hidden=!(s.next||!tour);next.textContent=s.next||'Got it';
      skip.hidden=!(tour||s.later);skip.textContent=tour?'Skip tutorial':'Later';
    }
    box.hidden=false;
    let target=s.at?$(s.at):null;
    if(target&&!target.getClientRects().length)target=null; // hidden right now
    if(fresh&&target){
      const r=target.getBoundingClientRect();
      if(r.top<0||r.bottom>innerHeight)target.scrollIntoView({block:'center'});
    }
    place(target);
  }

  next.onclick=()=>{
    if(touring())S.tut=(S.tut||0)+1;else if(tip){const t=tip;tip=null;if(!t.repeat)S.tips[t.id]=1;if(t.act)t.act()}
    save();draw();
  };
  skip.onclick=()=>{if(touring())S.tut=GUIDE_STEPS.length;else if(tip){tip.later();tip=null}save();draw()};
  $('#replay').onclick=()=>{S.tut=0;S.tips={};tip=shown=null;openTab('heroes');$('#settings').close();save();draw()};
  // the help book: the same guide, readable any time. It opens at the tab you were on.
  const book=$('#help');
  $('#helplist').replaceChildren(...HELP.map(h=>{
    const d=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('p');
    d.id='help-'+h.id;s.textContent=h.t;p.textContent=h.x;d.append(s,p);return d;
  }));
  $('#helpopen').onclick=()=>{
    const tab=$('aside nav button.on').dataset.t;
    HELP.forEach(h=>$('#help-'+h.id).open=h.id===tab);
    $('#settings').close();book.showModal();
  };
  $('#helpclose').onclick=()=>book.close();
  book.addEventListener('click',e=>{if(e.target===book)book.close()});
  addEventListener('resize',draw);addEventListener('scroll',draw,true);
  setInterval(draw,200);
})();
