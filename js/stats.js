'use strict';
// The statistics window (records and a depth chart) and the share card. Nothing here changes the game.
(()=>{
  // ---------- statistics ----------
  const box=$('#stats'),day=m=>new Date(m*6e4).toLocaleDateString(undefined,{month:'short',day:'numeric'});
  const moment=m=>new Date(m*6e4).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  const SVG='http://www.w3.org/2000/svg';
  const node=(tag,attrs,text)=>{const e=document.createElementNS(SVG,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!==undefined)e.textContent=text;return e};
  function chart(){
    const now=Math.floor(Date.now()/6e4),pts=[...(S.hist||[]).filter(p=>p[0]<now),[now,depthOf(S.all)]],holder=$('#chart');
    holder.replaceChildren();
    $('#chartnote').textContent=pts.length<2?'Your line starts here. Come back in a while to see it grow.'
      :'Depth rises by 100 each time your lifetime ore grows tenfold. Recorded since '+moment(pts[0][0])+'.';
    const head=document.createElement('tr');head.innerHTML='<th>When</th><th>Depth</th>';
    $('#charttable').replaceChildren(head,...pts.map(p=>{const r=document.createElement('tr');for(const v of [moment(p[0]),p[1]]){const c=document.createElement('td');c.textContent=v;r.append(c)}return r}).reverse());
    if(pts.length<2)return;
    const W=Math.max(240,holder.clientWidth),H=200,L=40,R=14,T=14,B=26,x0=pts[0][0],x1=now;
    let lo=Math.min(...pts.map(p=>p[1])),hi=Math.max(...pts.map(p=>p[1]));
    const step=[10,25,50,100,200,250,500,1000,2500].find(s=>(hi-lo)/s<=4)||5000;
    lo=Math.floor(lo/step)*step;hi=Math.max(lo+step,Math.ceil(hi/step)*step);
    const X=m=>L+(m-x0)/Math.max(1,x1-x0)*(W-L-R),Y=v=>H-B-(v-lo)/(hi-lo)*(H-T-B);
    const s=node('svg',{width:W,height:H,viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Line chart: depth went from '+pts[0][1]+' to '+pts[pts.length-1][1]});
    for(let v=lo;v<=hi;v+=step)s.append(node('line',{x1:L,x2:W-R,y1:Y(v),y2:Y(v),class:'grid'}),node('text',{x:L-6,y:Y(v)+4,'text-anchor':'end'},v));
    const label=x1-x0>2880?day:m=>new Date(m*6e4).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
    s.append(node('text',{x:L,y:H-6},label(x0)),node('text',{x:W-R,y:H-6,'text-anchor':'end'},'Now'));
    s.append(node('path',{class:'line',d:pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')}));
    const cross=node('line',{class:'cross',y1:T,y2:H-B,visibility:'hidden'}),spot=node('circle',{class:'spot',r:5}),tip=document.createElement('div');
    tip.className='tip';tip.hidden=true;
    const point=p=>{spot.setAttribute('cx',X(p[0]));spot.setAttribute('cy',Y(p[1]))};
    point(pts[pts.length-1]);s.append(cross,spot);holder.append(s,tip);
    s.addEventListener('pointermove',e=>{
      const at=e.clientX-s.getBoundingClientRect().left,p=pts.reduce((a,b)=>Math.abs(X(b[0])-at)<Math.abs(X(a[0])-at)?b:a);
      point(p);cross.setAttribute('x1',X(p[0]));cross.setAttribute('x2',X(p[0]));cross.setAttribute('visibility','visible');
      tip.hidden=false;tip.textContent='Depth '+p[1]+', '+moment(p[0]);
      tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,X(p[0])-tip.offsetWidth/2))+'px';
    });
    s.addEventListener('pointerleave',()=>{cross.setAttribute('visibility','hidden');tip.hidden=true;point(pts[pts.length-1])});
  }
  function list(){
    const hearts=BONDS.reduce((a,b)=>a+bondRank(b),0);
    $('#statlist').innerHTML=[['Depth',depthOf(S.all)],['Time played (since v34)',span(S.play||0)],...records(),['Guardians passed',S.guard||0],['Expeditions (since v34)',S.trips||0],
      ['Bond hearts',hearts+'/'+BONDS.length*BOND_AT.length],['Goal steps claimed',Object.values(S.goals||{}).reduce((a,b)=>a+b,0)]]
      .map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('');
  }
  $('#statopen').onclick=()=>{list();box.showModal();chart()};
  $('#statclose').onclick=()=>box.close();
  box.addEventListener('click',e=>{if(e.target===box)box.close()});
  addEventListener('resize',()=>{if(box.open)chart()});

  // ---------- share card ----------
  const win=$('#share'),canvas=$('#card');
  const picture=src=>new Promise(done=>{const i=new Image();i.onload=()=>done(i);i.onerror=()=>done(null);i.src=src});
  let blob=null,turn=0;
  async function paint(){
    const mine=++turn,x=canvas.getContext('2d'),W=1200,H=630,z=ZONES[zone()];blob=null;$('#cardshare').hidden=true;$('#cardsave').disabled=true;
    const [bg,gem,...faces]=await Promise.all(['art/bg-'+(zone()%ART_ZONES+1)+'.webp','art/ui/i-gem.png',...HEROES.map(h=>'art/'+heroArt(h.id)+'-face.webp')].map(picture));
    await Promise.all(['700 80px Head','800 30px Body'].map(f=>document.fonts.load(f)));
    if(mine!==turn)return; // opened again meanwhile
    const text=(t,a,b,size,color,face='Head',align='left')=>{
      x.font=(face==='Head'?'700 ':'800 ')+size+'px '+face;x.textAlign=align;x.fillStyle='#140b1e';x.fillText(t,a+size/16,b+size/16);x.fillStyle=color;x.fillText(t,a,b);
    };
    x.fillStyle=z.c[0];x.fillRect(0,0,W,H);
    x.imageSmoothingEnabled=false;if(bg)x.drawImage(bg,0,bg.height*.22,bg.width,bg.width*H/W,0,0,W,H);
    const shade=x.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#140b1ecc');shade.addColorStop(.5,'#140b1e88');shade.addColorStop(1,'#140b1ef2');x.fillStyle=shade;x.fillRect(0,0,W,H);
    x.strokeStyle='#140b1e';x.lineWidth=28;x.strokeRect(0,0,W,H);x.strokeStyle='#ffd34d';x.lineWidth=5;x.strokeRect(17,17,W-34,H-34);
    if(gem)x.drawImage(gem,54,56,72,72);
    text('Deepforge',142,118,68,'#ff5f98');text('Deepforge',138,114,68,'#fff4e0');
    text('Depth '+depthOf(S.all),54,252,112,'#ffd34d');
    text(z.n,58,312,40,z.c[1]);
    if(S.nick&&!S.hide)text(S.nick,W-54,108,38,'#fff4e0','Head','right');
    [[fmt(S.all),'ore dug in all'],[Object.keys(S.ach||{}).length+' of '+ACH.length,'awards'],[S.cores?fmt(S.cores):fmt(S.sl||0),S.cores?'Cores':'Starlight']].forEach(([a,b],i)=>{
      text(a,W-54,186+i*66,38,'#ffd34d','Head','right');text(b,W-54,212+i*66,22,'#c3b8e6','Body','right');
    });
    const w=108,gap=(W-108-w*HEROES.length)/(HEROES.length-1);
    HEROES.forEach((h,i)=>{
      const a=54+i*(w+gap),b=400,level=bestLv(h.id);
      x.fillStyle='#140b1e';x.fillRect(a-7,b-7,w+14,w*7/6+14);x.fillStyle=level?h.c:'#4a4066';x.fillRect(a-4,b-4,w+8,w*7/6+8);
      x.fillStyle='#2a1f47';x.fillRect(a,b,w,w*7/6);
      if(faces[i]){x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';if(!level)x.filter='brightness(.12)';x.drawImage(faces[i],a,b,w,w*7/6);x.filter='none'}
      text(level?'Lv '+level:'?',a+w/2,b+w*7/6+40,26,level?'#fff4e0':'#9e93c4','Head','center');
    });
    canvas.setAttribute('aria-label','Deepforge, depth '+depthOf(S.all)+', '+z.n+', with your crew of '+HEROES.filter(h=>bestLv(h.id)).length+' heroes');
    canvas.toBlob(b=>{
      if(mine!==turn||!b)return;blob=b;$('#cardsave').disabled=false;
      $('#cardshare').hidden=!(navigator.canShare&&navigator.canShare({files:[file()]}));
    },'image/png');
  }
  const file=()=>new File([blob],'deepforge-depth-'+depthOf(S.all)+'.png',{type:'image/png'});
  const open=()=>{win.showModal();paint()};
  $('#cardopen').onclick=$('#cardrank').onclick=open;
  $('#shareclose').onclick=()=>win.close();
  win.addEventListener('click',e=>{if(e.target===win)win.close()});
  $('#cardsave').onclick=()=>{
    if(!blob)return;const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=file().name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1e4);
  };
  $('#cardshare').onclick=()=>{if(blob)navigator.share({files:[file()],title:'Deepforge',text:'I reached depth '+depthOf(S.all)+' in Deepforge!'}).catch(()=>{})}; // closing the share sheet is not an error
})();
