'use strict';
// The mine cutaway: lit tunnels, working heroes, drifting particles and the big rock.
const SW=144,SH=116,LANES=[[4,20],[4,44],[4,68],[4,92],[92,20],[92,44],[92,68],[92,92]]; // tunnel [x, top y] per hero
const noise=Array.from({length:SW*SH},Math.random),rn=Array.from({length:576},Math.random);
const DRIFT=[.04,-.03,-.14,0,-.02,-.07];
const parts=Array.from({length:40},()=>({x:Math.random()*SW,y:Math.random()*SH,s:Math.random()*6.28,v:.4+Math.random()}));
let sx,lx,bg,lc,rockc,shake=0,flash=0,chips=[];const sprites={},chibi={};

const HAIR=['#ff8a4c','#7ed0a0','#f6d365','#5b6ee1','#ff6f9c','#a9e4ff','#d9534f','#c9a7ff'],EYE=['#2e9e6b','#8a5a2b','#3b82f6','#f2a900','#7c3aed','#e0487a','#2bb3b3','#d6336c'];
const mix=(c,m,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-t)+m*t).toString(16).padStart(2,'0')).join('');
// 24x28 anime-style miner. k picks hair style and accessory, f is the walk frame.
function heroSprite(x,col,f,k){
  k%=8;x.clearRect(0,0,24,28);
  const h=HAIR[k],hd=mix(h,0,.28),hl=mix(h,255,.5),od=mix(col,0,.4),skin='#ffd9c0',gold='#ffcf4a',pink='#ff8fb1';
  const R=(c,a,b,w,d)=>{x.fillStyle=c;x.fillRect(a,b,w,d)},all=(c,l)=>l.forEach(r=>R(c,...r));
  all(hd,[[[2,9,4,13],[18,9,4,13]],[[4,8,16,17]],[[4,8,16,11]],[[17,7,5,15],[18,22,3,2]],[[3,2,5,5],[16,2,5,5],[5,9,14,8]],[[17,12,3,4],[18,16,3,4],[17,20,3,4],[18,24,2,2]],[[3,9,18,8],[2,16,5,8],[17,16,5,8]],[[4,8,16,19]]][k]);
  R(col,8,19,8,5);R(col,6,19,2,4);R(col,16,19,2,4);R(mix(col,255,.6),10,19,4,1);R('#6b4226',8,23,8,1);R(gold,11,23,2,1);R(od,7,24,10,2);
  R(skin,6,23,2,1);R(skin,16,23,2,1);R(skin,11,18,2,1);
  all(skin,f?[[10,26,2,1],[12,26,2,1]]:[[9,26,2,1],[13,26,2,1]]);all('#4a2c3d',f?[[9,27,3,1],[12,27,3,1]]:[[8,27,3,1],[13,27,3,1]]);
  R(skin,7,8,10,9);R(skin,8,17,8,1);
  all(h,[[6,5,12,5],[8,3,8,2],[6,10,2,6],[16,10,2,6],[8,10,2,1],[11,10,2,2],[15,10,1,1]]);R(hl,8,5,5,1);R(hl,7,6,2,1);
  for(const e of [8,14]){R('#2a1430',e,12,2,1);R(EYE[k],e,13,2,2);R('#fff',e,13,1,1)}
  R(pink,7,15,2,1);R(pink,15,15,2,1);R('#b84a62',11,16,2,1);
  [()=>{R(gold,6,3,12,3);R(gold,8,2,8,1);R('#fff',11,3,2,2)},
   ()=>{R(pink,16,3,1,3);R(pink,15,4,3,1);R(gold,16,4,1,1)},
   ()=>{R('#4a2c3d',6,7,12,1);for(const g of [7,13]){R('#4a2c3d',g,5,4,4);R('#7fe7ff',g+1,6,2,2)}},
   ()=>{for(const [a,b] of [[6,7],[16,15]]){R(h,a,1,2,4);R(h,b,2,2,3);R(pink,b,3,1,2)}},
   ()=>{R('#ff4d6d',5,6,3,2);R('#ff4d6d',16,6,3,2)},
   ()=>{R('#3a3550',7,2,10,1);for(const a of [4,17]){R('#3a3550',a,9,3,5);R(col,a+1,10,1,3)}},
   ()=>{R(od,6,2,13,3);R(od,11,1,2,1);R(gold,8,4,2,1)},
   ()=>{R(gold,8,4,8,1);R(gold,8,3,1,1);R(gold,11,2,2,2);R(gold,15,3,1,1);R('#7fe7ff',11,3,2,1)}][k]();
  R('#8a5a2b',20,15,1,10);R('#cfd8e6',18,14,5,1);R('#cfd8e6',18,15,1,1);R('#cfd8e6',22,15,1,1);
  // dark outline around the whole silhouette
  const d=x.getImageData(0,0,24,28).data,on=(a,b)=>a>=0&&a<24&&b>=0&&b<28&&d[(b*24+a)*4+3]>0;
  for(let b=0;b<28;b++)for(let a=0;a<24;a++)if(!on(a,b)&&(on(a-1,b)||on(a+1,b)||on(a,b-1)||on(a,b+1)))R('#1d0f24',a,b,1,1);
}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function sceneInit(){
  sx=$('#sc').getContext('2d');sx.setTransform(4,0,0,4,0,0);sx.imageSmoothingEnabled=false;bg=mk(SW,SH);lc=mk(SW,SH);lx=lc.getContext('2d');rockc=mk(24,24);
  HEROES.forEach((h,i)=>{sprites[h.id]=[0,1].map(f=>{const c=mk(24,28);heroSprite(c.getContext('2d'),h.c,f,i);return c})});
  // anime chibi sheets: two 144x176 walk frames side by side; the drawn sprite shows until one loads
  HEROES.forEach(h=>{const i=new Image();i.src='art/'+h.id+'-chibi.webp';chibi[h.id]=i});
  sceneBg();requestAnimationFrame(sceneFrame);
}
function sceneBg(){
  const x=bg.getContext('2d'),z=ZONES[zone()],r=rockc.getContext('2d'),px=(c,i,j)=>{x.fillStyle=c;x.fillRect(i,j,1,1)};
  x.fillStyle=z.c[2];x.fillRect(0,0,SW,SH);
  noise.forEach((n,i)=>{const a=i%SW,b=i/SW|0;if(n<.18)px('#0003',a,b);else if(n>.985)px(z.c[1],a,b);else if(n>.93)px('#fff1',a,b)});
  for(let y=24;y<SH;y+=14){x.fillStyle='#0002';x.fillRect(0,y,SW,1)}
  x.fillStyle='#0006';x.fillRect(0,0,SW,SH);
  x.fillStyle=z.c[0];x.fillRect(0,0,SW,10);x.fillStyle=z.c[1]+'33';x.fillRect(0,0,SW,10);
  x.fillStyle=z.c[1];x.fillRect(0,9,SW,1);
  x.fillStyle=z.c[0];x.fillRect(68,10,8,7);x.fillRect(52,16,40,92);
  LANES.forEach(l=>{x.fillStyle=z.c[0];x.fillRect(l[0],l[1],48,12);x.fillStyle='#ffffff18';x.fillRect(l[0],l[1]+11,48,1)});
  r.clearRect(0,0,24,24);
  for(let j=0;j<24;j++)for(let i=0;i<24;i++){
    const k=j*24+i,n=rn[k],d=((i-11.5)/10)**2+((j-12.5)/9)**2;if(d>1+n*.12)continue;
    r.fillStyle=z.c[2];r.fillRect(i,j,1,1);
    r.fillStyle=n<.3?'#0003':n>.92?z.c[1]:n>.8?'#fff2':j<7?'#fff1':'#0000';r.fillRect(i,j,1,1);
  }
}
function sceneTap(){
  shake=2.5;
  for(let i=0;i<5;i++)chips.push({x:72,y:58,vx:Math.random()*2-1,vy:-Math.random()*1.6-.4,l:22});
}
function sceneFrame(ms){
  const t=ms/1e3,zn=zone(),z=ZONES[zn],L=[[72,60,34],[72,6,26]];
  sx.drawImage(bg,0,0);
  if(zn===2){sx.fillStyle='rgba(255,122,61,'+(.5+.3*Math.sin(t*2))+')';sx.fillRect(52,104,40,4)}
  HEROES.forEach((h,i)=>{
    const u=own(h.id),l=LANES[i];if(!l)return;
    sx.globalAlpha=u?1:.55;
    for(let k=0;k<(u?Math.min(u,3):1);k++){
      const p=(t*(.5+i*.06+k*.09)+k*.4)%2,f=p<1?p:2-p,dir=p<1||!u;
      const px=u?l[0]+1+f*28:l[0]+15,py=l[1]-10-(u&&Math.sin(t*8+k)>0?1:0);
      const fr=u?(t*6+k|0)%2:0,c=chibi[h.id];
      sx.save();sx.translate(px+(dir?0:18),py);sx.scale(dir?1:-1,1);
      if(c.complete&&c.naturalWidth){sx.imageSmoothingEnabled=true;sx.imageSmoothingQuality='high';sx.drawImage(c,fr*144,0,144,176,0,0,18,22)}
      else sx.drawImage(sprites[h.id][fr],3,8,12,14);
      sx.restore();
      if(u)L.push([px+9,py+11,18]);
    }
    sx.globalAlpha=1;
    const qx=l[0]+(i<4?1:44),fl=Math.sin(t*9+i);
    sx.fillStyle=fl>-.3?'#ffd27a':z.c[1];sx.fillRect(qx,l[1]+4,2,3);
    L.push([qx+1,l[1]+5,26+3*fl]);
  });
  parts.forEach(p=>{
    p.y+=DRIFT[zn%6]*p.v;p.x+=Math.sin(t+p.s)*.05;if(p.y<0)p.y=SH;if(p.y>SH)p.y=0;
    sx.globalAlpha=.25+.5*Math.abs(Math.sin(t*1.5+p.s));sx.fillStyle=z.c[1];sx.fillRect(p.x|0,p.y|0,1,1);
  });
  sx.globalAlpha=1;
  const o=shake>.1?(Math.random()*2-1)*shake:0;shake*=.8;
  if(Date.now()<overUntil){
    const g=sx.createRadialGradient(72,60,2,72,60,28);g.addColorStop(0,z.c[1]+'bb');g.addColorStop(1,z.c[1]+'00');
    sx.fillStyle=g;sx.fillRect(40,30,64,60);
  }
  sx.fillStyle='#0006';sx.fillRect(62,72,20,2);
  sx.drawImage(rockc,60+o,48+o);
  chips=chips.filter(c=>c.l>0);
  sx.fillStyle=z.c[1];
  chips.forEach(c=>{c.x+=c.vx;c.y+=c.vy;c.vy+=.15;c.l--;sx.fillRect(c.x|0,c.y|0,1,1)});
  lx.globalCompositeOperation='source-over';lx.clearRect(0,0,SW,SH);lx.fillStyle='rgba(4,3,10,.52)';lx.fillRect(0,0,SW,SH);
  lx.globalCompositeOperation='destination-out';
  L.forEach(a=>{
    const g=lx.createRadialGradient(a[0],a[1],1,a[0],a[1],a[2]);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');
    lx.fillStyle=g;lx.fillRect(a[0]-a[2],a[1]-a[2],a[2]*2,a[2]*2);
  });
  sx.drawImage(lc,0,0);
  if(flash>.02){sx.fillStyle='rgba(255,255,255,'+flash*.6+')';sx.fillRect(0,0,SW,SH);flash*=.92}
  requestAnimationFrame(sceneFrame);
}
