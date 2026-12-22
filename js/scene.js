'use strict';
// The mine cutaway: lit tunnels, working heroes, drifting particles and the big rock.
const SW=144,SH=142,LANES=[[4,14],[4,46],[4,78],[4,110],[92,14],[92,46],[92,78],[92,110]]; // tunnel [x, top y] per hero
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
// Painted scenery, one pair per handcrafted zone (endless zones reuse them in order).
const scenery=[1,2,3,4,5,6].map(n=>['bg','tun'].map(k=>{const i=new Image();i.onload=()=>{if(sx)sceneBg()};i.src='art/'+k+'-'+n+'.webp';return i}));
function sceneInit(){
  sx=$('#sc').getContext('2d');sx.setTransform(8,0,0,8,0,0);sx.imageSmoothingEnabled=false;bg=mk(SW*4,SH*4);lc=mk(SW,SH);lx=lc.getContext('2d');rockc=mk(24,24);
  HEROES.forEach((h,i)=>{sprites[h.id]=[0,1].map(f=>{const c=mk(24,28);heroSprite(c.getContext('2d'),h.c,f,i);return c})});
  // anime chibi sheets: two 48x60 pixel-art walk frames side by side; the drawn sprite shows until one loads
  HEROES.forEach(h=>{const i=new Image();i.src='art/'+h.id+'-chibi.webp';chibi[h.id]=i});
  sceneBg();requestAnimationFrame(sceneFrame);
}
function sceneBg(){
  const x=bg.getContext('2d'),z=ZONES[zone()],r=rockc.getContext('2d');
  x.setTransform(4,0,0,4,0,0); // background is painted at 4x the scene size to keep the art sharp
  const [back,tun]=scenery[zone()%scenery.length],ready=i=>i.complete&&i.naturalWidth;
  const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
  const gem=(a,b,c)=>{R('#0008',a-2,b+1,6,1);R(c,a,b-3,2,4);R(c,a-2,b-1,1.5,2);R(c,a+2.5,b-2,1.5,3);R('#fff',a,b-2.5,.5,2)};
  R(z.c[2],0,0,SW,SH);
  // stone blocks with lit top edges, then speckles and ore flecks
  for(let y=10,row=0;y<SH;y+=7,row++)for(let i=-(row%2)*6,k=0;i<SW;i+=12,k++){
    const n=rn[(row*13+k)%576];
    R(n>.5?'#ffffff0a':'#0000001c',i,y,11.5,6.5);R('#ffffff14',i+.5,y,10.5,.5);R('#0006',i,y+6.5,12,.5);R('#0005',i+11.5,y,.5,7);
    if(n>.9){R(z.c[1],i+3,y+3,1,1);R('#fff9',i+3,y+3,.5,.5);R(z.c[1],i+5,y+4,.5,.5)}
  }
  noise.forEach((n,i)=>{if(n<.08)R('#0004',i%SW,i/SW|0,.5,.5);else if(n>.97)R('#fff2',i%SW,i/SW|0,.5,.5)});
  R('#0005',0,0,SW,SH);
  if(ready(back)){x.drawImage(back,0,0,SW,SH);R('#0003',0,0,SW,SH)}
  // surface: night sky, stars, hills, cabin and grass
  R('#1a1440',0,0,SW,10);R('#3b2a6b',0,6,SW,4);
  for(let i=0;i<28;i++)R(rn[i+40]>.6?'#fff':'#ffd1e0',rn[i]*SW,rn[i+90]*6,.5,.5);
  R('#fff3c4',126,1.5,3,3);R('#1a1440',127.5,1,2.5,2.5);
  for(let i=0;i<SW;i+=2)R('#2a2458',i,7-Math.abs(Math.sin(i/13))*3,2,4);
  R('#8a4a5a',20,5,11,5);R('#d9667f',19,3.5,13,2);R('#ffd27a',23,6.5,2,2);R('#3a1f30',27,6.5,2,3.5);
  R('#3f8f66',0,9.5,SW,1.5);for(let i=1;i<SW;i+=3)R('#72c98c',i,9-rn[i],.5,1.5);
  [8,42,103,118,137].forEach(a=>{R('#ff8fb1',a,8,1,1);R('#fff',a+.5,8.5,.5,.5)});
  // shaft with rails, ladder and hanging rope
  R(z.c[0],68,10,8,7);R('#0004',52,16,40,SH-18);R(z.c[0]+(ready(back)?'40':'cc'),54,16,36,SH-18);
  for(const a of [52,90]){R('#6b4430',a,16,2,SH-18);R('#a5714a',a,16,.5,SH-18)}
  for(const a of [68,75])R('#8a6040',a,96,1,SH-96);
  for(let y=98;y<SH-2;y+=4)R('#a5714a',68,y,8,1);
  R('#c9a36a',71.5,16,1,44);
  // tunnels: back wall, timber frame, plank floor, mine rails and props
  LANES.forEach((l,i)=>{
    const [a,b]=l;
    R(z.c[0],a,b,48,28);R('#0004',a,b,48,6);
    for(let k=0;k<10;k++){const n=rn[i*17+k];R('#ffffff0c',a+n*42,b+5+rn[i*31+k]*16,4,2.5)}
    const art=ready(tun),posts=art?[a,a+46]:[a+1,a+23,a+45];
    if(art){x.drawImage(tun,a,b,48,28);R('#0004',a,b,48,28)} // darkened so the miners stand out
    for(const p of posts){R('#5a3826',p,b,2,27);R('#8a5c3c',p,b,.5,27);R('#2a1830',p+2,b,1,27)}
    R('#6b4430',a,b,48,2.5);R('#a5714a',a,b,48,.5);for(const p of posts){R('#c9d3e0',p+.5,b+1,.5,.5)}
    R('#7a5034',a,b+27,48,2.5);R('#b47e52',a,b+27,48,.5);
    for(let p=a+2;p<a+48;p+=6)R('#3a2230',p,b+27.5,.5,2);
    R('#9aa3b8',a,b+26,48,.5);
    if(art)return;
    if(i%2){R('#6b4430',a+5,b+21,6,5);R('#a5714a',a+5,b+21,6,.5);R('#4a2c22',a+7.5,b+21,.5,5)}
    else{R('#59607a',a+33,b+21,9,4);R(z.c[1],a+34,b+20,7,1.5);R('#222',a+34,b+25,2,1.5);R('#222',a+39,b+25,2,1.5)}
    gem(a+15+rn[i]*4,b+26,z.c[1]);
  });
  // stalactites and crystal pedestal under the rock
  for(let i=54;i<90;i+=4){const h=2+rn[i]*5;R('#0007',i,16,2,h);R('#0005',i+.5,16+h,1,2)}
  R('#4a3560',58,90,28,3);R('#7a5c96',58,90,28,.5);R('#32223f',62,93,20,3);
  [[58,90],[86,90],[55,SH-3],[89,SH-3]].forEach(([a,b])=>gem(a,b,z.c[1]));
  r.clearRect(0,0,24,24);
  for(let j=0;j<24;j++)for(let i=0;i<24;i++){
    const k=j*24+i,n=rn[k],d=((i-11.5)/10)**2+((j-12.5)/9)**2;if(d>1+n*.12)continue;
    r.fillStyle=d>.82?'#1d0f24':z.c[2];r.fillRect(i,j,1,1);if(d>.82)continue;
    r.fillStyle=i+j<17?'#fff3':i+j>29?'#0006':n>.9?z.c[1]:'#0000';r.fillRect(i,j,1,1);
    if(Math.abs(i-j*.6-4-n*2)<.8){r.fillStyle=z.c[1];r.fillRect(i,j,1,1)}
  }
}
function sceneTap(){
  shake=2.5;
  for(let i=0;i<5;i++)chips.push({x:72,y:76,vx:Math.random()*2-1,vy:-Math.random()*1.6-.4,l:22});
}
function sceneFrame(ms){
  const t=ms/1e3,zn=zone(),z=ZONES[zn],L=[[72,78,34],[72,6,26]];
  sx.drawImage(bg,0,0,SW,SH);
  if(zn===2){sx.fillStyle='rgba(255,122,61,'+(.5+.3*Math.sin(t*2))+')';sx.fillRect(52,SH-12,40,4)}
  HEROES.forEach((h,i)=>{
    const u=own(h.id),l=LANES[i];if(!l)return;
    sx.globalAlpha=u?1:.55;
    for(let k=0;k<(u?Math.min(u,2):1);k++){
      const c=chibi[h.id],hd=c.naturalHeight===256; // HD sheet, 256x256 frames: 6 side walk, 6 side mine, front blink, front idle
      let f,dir,fr,mining=false;
      if(hd&&u){
        const q=(t*.45+k*2.3)%4,half=q%2,back=q>=2;mining=half>=1.3;
        const g=Math.min(half/1.3,1);f=back?1-g:g;dir=!back;
        const m=((half-1.3)/.6)%1; // one swing: slow wind-up, fast strike, short hold
        fr=half>=1.9?((half*20|0)===39?12:13):mining?6+[.16,.27,.56,.62,.87,1].findIndex(v=>m<v):Math.floor(t*9+k*2)%6;
      }else{
        const p=(t*(.5+i*.06+k*.09)+k*.4)%2;f=p<1?p:2-p;dir=p<1||!u;
        fr=hd?13:u?(t*6+k|0)%2:0;
      }
      const px=Math.round((u?l[0]+f*24:l[0]+12)*2)/2,py=l[1]-2-(!hd&&u&&Math.sin(t*8+k)>0?1:0);
      if(hd&&c.complete&&c.naturalWidth){ // turns by squeezing through the middle instead of snapping
        const turn=u?Math.min(1,((t*.45+k*2.3)%2)/.14):1,s=(dir?1:-1)*(turn*2-1),w=Math.abs(s)<.08?.08:s;
        sx.save();sx.translate(px+12,l[1]-6);sx.scale(w,1);sx.imageSmoothingEnabled=true;sx.imageSmoothingQuality='high';
        sx.drawImage(c,fr*256,0,256,256,-17,0,34,34);
      }else{
        sx.save();sx.translate(px+(dir?0:24),py);sx.scale(dir?1:-1,1);
        if(c.complete&&c.naturalWidth)sx.drawImage(c,fr*48,0,48,60,0,0,24,30);
        else sx.drawImage(sprites[h.id][fr%2],6,16,12,14);
      }
      sx.restore();
      if(u)L.push([px+12,py+16,22]);
    }
    sx.globalAlpha=1;
    const qx=l[0]+(i<4?1:44),fl=Math.sin(t*9+i);
    sx.fillStyle=fl>-.3?'#ffd27a':z.c[1];sx.fillRect(qx,l[1]+10,2,3);
    L.push([qx+1,l[1]+11,26+3*fl]);
  });
  parts.forEach(p=>{
    p.y+=DRIFT[zn%6]*p.v;p.x+=Math.sin(t+p.s)*.05;if(p.y<0)p.y=SH;if(p.y>SH)p.y=0;
    sx.globalAlpha=.25+.5*Math.abs(Math.sin(t*1.5+p.s));sx.fillStyle=z.c[1];sx.fillRect(p.x|0,p.y|0,1,1);
  });
  sx.globalAlpha=1;
  const o=shake>.1?(Math.random()*2-1)*shake:0;shake*=.8;
  if(Date.now()<overUntil){
    const g=sx.createRadialGradient(72,78,2,72,78,28);g.addColorStop(0,z.c[1]+'bb');g.addColorStop(1,z.c[1]+'00');
    sx.fillStyle=g;sx.fillRect(40,48,64,60);
  }
  sx.fillStyle='#0006';sx.fillRect(62,90,20,2);
  sx.drawImage(rockc,60+o,66+o);
  chips=chips.filter(c=>c.l>0);
  sx.fillStyle=z.c[1];
  chips.forEach(c=>{c.x+=c.vx;c.y+=c.vy;c.vy+=.15;c.l--;sx.fillRect(c.x|0,c.y|0,1,1)});
  lx.globalCompositeOperation='source-over';lx.clearRect(0,0,SW,SH);lx.fillStyle='rgba(4,3,10,.38)';lx.fillRect(0,0,SW,SH);
  lx.globalCompositeOperation='destination-out';
  L.forEach(a=>{
    const g=lx.createRadialGradient(a[0],a[1],1,a[0],a[1],a[2]);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');
    lx.fillStyle=g;lx.fillRect(a[0]-a[2],a[1]-a[2],a[2]*2,a[2]*2);
  });
  sx.drawImage(lc,0,0);
  if(flash>.02){sx.fillStyle='rgba(255,255,255,'+flash*.6+')';sx.fillRect(0,0,SW,SH);flash*=.92}
  requestAnimationFrame(sceneFrame);
}
