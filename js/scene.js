'use strict';
// The mine cutaway, drawn on one pixel grid (SW x SH) and scaled up 2x, fine enough to match the miners.
const SW=576,SH=608,RW=224,RH=136,LANES=[0,1,2,3,4,5,6,7].map(i=>[i<4?8:344,60+(i%4)*136]); // room [x, y] per hero
const SHAFT=[222,470,36]; // the ninth hero stands at the foot of the shaft: [x, y, walking distance]
const SPR=120,FEET=Math.round(249*SPR/256); // one hero frame in scene pixels, and where her boots end
const ROCKX=224,ROCKY=302,ROCKW=128,ROCKH=114; // where the boulder sits in the shaft
const rn=Array.from({length:4096},Math.random),R4=i=>rn[((i%4096)+4096)%4096];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const DRIFT=[.16,-.12,-.56,0,-.08,-.28];
const parts=Array.from({length:70},()=>({x:Math.random()*SW,y:Math.random()*SH,s:Math.random()*6.28,v:.4+Math.random()}));
let sx,fx,fb,bg,rockc,rockKind='',cracks=[],shake=0,flash=0,chips=[],bgQueued=false;const sprites={},chibi={},smallArt=new Map();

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
const rect=(x,c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
// ---------- pixel drawing helpers (no smoothing, so edges stay crisp) ----------
const OUT='#140b1e';
function poly(x,c,pts){
  x.fillStyle=c;
  const ys=pts.map(p=>p[1]),top=Math.floor(Math.min(...ys)),end=Math.ceil(Math.max(...ys));
  for(let y=top;y<end;y++){
    const m=y+.5,cut=[];
    pts.forEach(([a,b],i)=>{const [d,e]=pts[(i+1)%pts.length];if((b<=m&&e>m)||(e<=m&&b>m))cut.push(a+(m-b)/(e-b)*(d-a))});
    cut.sort((p,q)=>p-q);
    for(let i=0;i+1<cut.length;i+=2){const a=Math.round(cut[i]),w=Math.round(cut[i+1])-a;if(w>0)x.fillRect(a,y,w,1)}
  }
}
function line(x,c,a,b,d,e,w=1){
  const n=Math.max(Math.abs(d-a),Math.abs(e-b),1);x.fillStyle=c;
  for(let i=0;i<=n;i++)x.fillRect(Math.round(a+(d-a)*i/n),Math.round(b+(e-b)*i/n),w,w);
}
const loop=(x,c,pts)=>pts.forEach(([a,b],i)=>{const [d,e]=pts[(i+1)%pts.length];line(x,c,a,b,d,e)});
function dot(x,c,cx,cy,r){x.fillStyle=c;for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r+r*.6-j*j));x.fillRect(cx-w,cy+j,w*2+1,1)}}
// Five shades of a colour: shadows lean purple, highlights lean warm white.
const shades=c=>[mix2(c,'#1c0f33',.62),mix2(c,'#1c0f33',.34),c,mix2(c,'#fff8e8',.32),mix2(c,'#fff8e8',.68)];
function mix2(a,b,t){return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')}

// Snap an image to 15-bit colour with hard (dithered) edges and a dark outline, like a console sprite.
function retro(c,cell,sharp){
  const x=c.getContext('2d');
  try{
    const im=x.getImageData(0,0,c.width,c.height),d=im.data,w=c.width,h=c.height,solid=new Uint8Array(w*h);
    if(sharp){ // shrinking blurs eyes and linework, so push each pixel away from its neighbours' average
      const o=d.slice();
      for(let i=w;i<w*h-w;i++){if(o[i*4+3]<200)continue;
        const n=[i-1,i+1,i-w,i+w].filter(j=>o[j*4+3]>=200);
        for(let k=0;k<3;k++)if(n.length)d[i*4+k]=o[i*4+k]+.45*(o[i*4+k]-n.reduce((a,j)=>a+o[j*4+k],0)/n.length);
      }
    }
    for(let i=0;i<w*h;i++){
      const a=d[i*4+3],on=a>=120||(a>=40&&(i%w+(i/w|0))%2===0);
      if(on){solid[i]=1;d[i*4+3]=255;for(let k=0;k<3;k++)d[i*4+k]=Math.min(255,Math.round(d[i*4+k]/12)*12)}else d[i*4+3]=0;
    }
    if(cell)for(let i=0;i<w*h;i++){
      if(solid[i])continue;const px=i%w;
      if((px%cell&&solid[i-1])||((px+1)%cell&&solid[i+1])||solid[i-w]||solid[i+w])d.set([29,15,36,255],i*4);
    }
    x.putImageData(im,0,0);
  }catch(e){} // opened from file://: keep the unfiltered picture
  return c;
}
// Painted scenery, one pair per zone for the first nine zones; deeper ones reuse them in order.
const scenery=Array.from({length:ART_ZONES},(_,i)=>i+1).map(n=>['bg','tun'].map(k=>{const i=new Image();i.onload=()=>queueBg();i.src='art/'+k+'-'+n+'.webp';return i}));
// Redrawing the cave is the expensive step, so pictures that arrive together share one redraw.
function queueBg(){if(!sx||bgQueued)return;bgQueued=true;setTimeout(()=>{bgQueued=false;sceneBg()},60)}
// chibi sheets hold 14 frames of 256x256; they are redrawn at scene resolution once loaded
const sheetName={};
function loadSheet(id){
  const name=sheetName[id]=heroArt(id),im=new Image();
  im.onload=()=>{
    if(sheetName[id]!==name)return; // the outfit changed again while this was loading
    const c=mk(SPR*14,SPR),x=c.getContext('2d');x.imageSmoothingQuality='high';
    for(let f=0;f<14;f++)x.drawImage(im,f*256,0,256,256,f*SPR,0,SPR,SPR);
    chibi[id]=retro(c,SPR,true);
  };im.src='art/'+name+'-chibi.webp';
}
function sceneInit(){
  sx=$('#sc').getContext('2d');sx.imageSmoothingEnabled=false;fb=mk(SW,SH);fx=fb.getContext('2d');bg=mk(SW,SH);rockc=mk(ROCKW,ROCKH);
  HEROES.forEach((h,i)=>{
    sprites[h.id]=[0,1].map(f=>{const c=mk(24,28);heroSprite(c.getContext('2d'),h.c,f,i);return c});
    loadSheet(h.id);
  });
  sceneBg();requestAnimationFrame(sceneFrame);
}
// ---------- room pieces ----------
function timber(x,a,b,w,h){
  const flat=w>h,len=flat?w:h,thick=flat?h:w;
  // draw in "along / across" coordinates so beams and posts share the same grain
  const R=(c,p,q,l=1,t=1)=>flat?rect(x,c,a+p,b+q,l,t):rect(x,c,a+q,b+p,t,l);
  rect(x,OUT,a-1,b-1,w+2,h+2);R('#7a4a2e',0,0,len,thick);
  R('#c98d58',0,0,len,1);R('#a86a3f',0,1,len,2);R('#5a3424',0,thick-3,len,2);R('#3a2028',0,thick-1,len,1);
  for(let p=2;p<len-4;p+=7){ // grain
    const r=R4(a*3+b+p),q=3+(R4(p+a)*Math.max(1,thick-7)|0),l=Math.min(len-p-2,3+(r*9|0));
    R('#55301f',p,q,l,1);R('#96603c',p+1,q+1,Math.max(1,l-2),1);
  }
  for(let p=19;p<len-12;p+=47){R('#3a2028',p,thick/2-2|0,5,4);R('#96603c',p+1,(thick/2|0)-1,3,2);R('#55301f',p+2,(thick/2|0)-1)}
  for(const p of [1,len-4]){R(OUT,p,thick/2-1|0,3,3);R('#c9d3e0',p,(thick/2|0)-1,2,2)} // end nails
}
function iron(x,a,b,w=16,h=14){
  rect(x,OUT,a-1,b-1,w+2,h+2);rect(x,'#6d7694',a,b,w,h);
  rect(x,'#c9d3e0',a,b,w,1);rect(x,'#a5aec6',a,b+1,w,2);rect(x,'#a5aec6',a,b,2,h);
  rect(x,'#4a5170',a,b+h-3,w,3);rect(x,'#4a5170',a+w-2,b+1,2,h-1);rect(x,'#353a56',a,b+h-1,w,1);
  rect(x,'#7d86a3',a+4,b+4,w-8,h-8);rect(x,'#565d7d',a+4,b+4,w-8,1);
  for(const [p,q] of [[2,2],[w-5,2],[2,h-5],[w-5,h-5]]){rect(x,OUT,a+p,b+q,3,3);rect(x,'#eef3ff',a+p,b+q,2,2);rect(x,'#8d96b0',a+p+1,b+q+1)}
}
// A rough-cut block of rock.
function stone(x,a,b,w,h,base,k){
  const c=mix2(base,'#140b1e',.22+R4(k)*.26),r=shades(c);
  rect(x,OUT,a,b,w,h);
  poly(x,r[2],[[a+3,b+1],[a+w-3,b+1],[a+w-1,b+3],[a+w-1,b+h-3],[a+w-3,b+h-1],[a+3,b+h-1],[a+1,b+h-3],[a+1,b+3]]);
  rect(x,r[3],a+3,b+1,w-6,2);rect(x,r[3],a+1,b+3,2,h-7);rect(x,r[4],a+3,b+1,3,1);
  rect(x,r[1],a+3,b+h-4,w-5,3);rect(x,r[1],a+w-3,b+4,2,h-7);rect(x,r[0],a+4,b+h-2,w-7,1);
  for(let i=0;i<w*h/22;i++){const p=a+3+(R4(k+i*7)*(w-6)|0),q=b+3+(R4(k+i*11+3)*(h-7)|0);rect(x,R4(k+i)>.6?r[3]:r[1],p,q,R4(i+k)>.8?2:1,1)}
  if(R4(k+9)>.55){let p=a+5+(R4(k+1)*(w-10)|0);for(let q=b+2;q<b+h-4;q++){rect(x,r[0],p,q);rect(x,r[3],p+1,q);p+=(R4(k+q)*3|0)-1}}
}
// One faceted crystal growing from (a,b), leaning by 'lean' pixels.
function prism(x,a,b,lean,len,w,c){
  const r=shades(c),tx=a+lean,ty=b-len,nx=a+lean*.75,ny=b-len*.72;
  const L=[a-w,b],R=[a+w,b],SL=[nx-w,ny],SR=[nx+w,ny],T=[tx,ty],M=[nx-w*.15,ny+w*.7],B=[a-w*.15,b];
  poly(x,r[3],[L,SL,M,B]);poly(x,r[1],[B,M,SR,R]);poly(x,r[4],[SL,T,M]);poly(x,r[2],[M,T,SR]);
  loop(x,OUT,[L,SL,T,SR,R]);
  line(x,r[4],a-w*.15,b-2,M[0],M[1]);line(x,'#ffffff',a-w*.6,b-len*.2,nx-w*.6,ny+2);
}
function crystal(x,a,b,c,s=1){ // a cluster standing on row b, leftmost edge near a
  if(s>0){prism(x,a+5,b,-4,13,3,c);prism(x,a+18,b,6,15,3,c);prism(x,a+11,b,1,22,4,c)}
  else{prism(x,a+6,b,-4,10,3,c);prism(x,a+14,b,4,13,3,c)}
  for(let i=0;i<7;i++){const p=a+i*3+(R4(a+i)*3|0),q=b-2+(R4(b+i)*2|0);const w=2+(R4(a+i*3)*3|0);rect(x,OUT,p,q-1,w,1);rect(x,OUT,p-1,q,w+2,2);rect(x,'#6d6682',p,q,w,2);rect(x,'#a59ebc',p,q,w-1,1)}
}
function barrel(x,a,b){ // 20 x 24, standing on row b+23
  const rows=[[3,14],[2,16],[1,18],[1,18],[0,20],[0,20],[0,20],[0,20],[0,20],[0,20],[0,20],[0,20],[0,20],[0,20],[0,20],[0,20],[0,20],[0,20],[1,18],[1,18],[2,16],[3,14]];
  rows.forEach(([p,w],j)=>{rect(x,OUT,a+p-1,b+j+1,w+2,1);rect(x,'#94603a',a+p,b+j+1,w,1);rect(x,'#c98d58',a+p+2,b+j+1,3,1);rect(x,'#5a3626',a+p+w-4,b+j+1,4,1)});
  rect(x,OUT,a+3,b,14,1);rect(x,OUT,a+3,b+23,14,1);rect(x,'#d8a470',a+4,b+1,12,2);rect(x,'#7a4a2e',a+6,b+2,8,1);
  for(const p of [5,10,15])rect(x,'#6b3f28',a+p,b+4,1,18);
  for(const q of [5,17]){rect(x,OUT,a,b+q-1,20,5);rect(x,'#8d96b0',a,b+q,20,3);rect(x,'#d5dcea',a+2,b+q,6,1);rect(x,'#4a5170',a,b+q+2,20,1);for(const p of [3,9,16])rect(x,'#eef3ff',a+p,b+q+1)}
}
function woodCrate(x,a,b){ // 24 x 24
  rect(x,OUT,a-1,b-1,26,26);rect(x,'#94603a',a,b,24,24);
  for(let q=4;q<20;q+=5){rect(x,'#6b4028',a+4,b+q+4,16,1);rect(x,'#b9784a',a+4,b+q+1,16,1)}
  line(x,OUT,a+4,b+18,a+17,b+4,3);line(x,'#c98d58',a+4,b+17,a+17,b+4,2);
  for(const [p,q,w,h] of [[0,0,24,4],[0,20,24,4],[0,4,4,16],[20,4,4,16]]){rect(x,'#b9784a',a+p,b+q,w,h);rect(x,'#e0a870',a+p,b+q,w,1);rect(x,'#5a3626',a+p,b+q+h-1,w,1)}
  for(const [p,q] of [[1,1],[20,1],[1,20],[20,20]]){rect(x,OUT,a+p,b+q,3,3);rect(x,'#c9d3e0',a+p,b+q,2,2)}
}
function sack(x,a,b){ // 22 x 24
  const body=[[7,3],[15,3],[14,7],[19,11],[21,17],[20,22],[17,24],[5,24],[2,22],[1,17],[3,11],[8,7]].map(([p,q])=>[a+p,b+q]);
  poly(x,'#b9925e',body);loop(x,OUT,body);
  poly(x,'#d8b27a',[[a+4,b+12],[a+9,b+8],[a+11,b+9],[a+7,b+19],[a+3,b+17]]);
  poly(x,'#8a6840',[[a+17,b+12],[a+20,b+18],[a+18,b+22],[a+11,b+23],[a+16,b+19]]);
  rect(x,OUT,a+7,b+6,9,3);rect(x,'#e0487a',a+8,b+7,7,1);
  for(const [p,q] of [[9,14],[12,12],[13,16]]){rect(x,OUT,a+p-1,b+q-1,5,5);rect(x,'#ffcf4a',a+p,b+q,3,3);rect(x,'#fff0a8',a+p,b+q,2,1)}
  for(let i=0;i<14;i++)rect(x,'#a07c4c',a+4+(R4(i*5+a)*14|0),b+10+(R4(i*9+b)*12|0));
}
function lantern(x,a,b){ // hangs from the beam; flame centre is at (a+7, b+15)
  for(let q=0;q<6;q+=3){rect(x,OUT,a+5,b+q,4,3);rect(x,'#8d96b0',a+6,b+q,2,2)}
  poly(x,'#7d86a3',[[a+3,b+6],[a+11,b+6],[a+14,b+10],[a,b+10]]);loop(x,OUT,[[a+3,b+5],[a+11,b+5],[a+14,b+10],[a,b+10]]);
  rect(x,'#c9d3e0',a+4,b+6,5,1);
  rect(x,OUT,a,b+10,15,12);rect(x,'#e8862a',a+1,b+11,13,10);rect(x,'#ffcf4a',a+3,b+11,9,10);rect(x,'#fff6c9',a+5,b+13,5,6);
  poly(x,'#ffffff',[[a+7,b+13],[a+10,b+18],[a+5,b+18]]);
  for(const p of [1,7,13])rect(x,'#4a3a4a',a+p,b+11,1,10);
  rect(x,OUT,a,b+21,15,5);rect(x,'#7d86a3',a+1,b+22,13,3);rect(x,'#c9d3e0',a+1,b+22,13,1);rect(x,'#ffcf4a',a+6,b+23,3,1);
}
function room(x,l,i,z,tun){
  const [a,b]=l,left=a<SW/2;
  rect(x,OUT,a,b,RW,RH);
  if(tun)x.drawImage(tun,a+12,b+14);else rect(x,z.c[0],a+12,b+14,RW-24,110);
  rect(x,'#0b051444',a+12,b+14,RW-24,110);
  for(let k=0;k<5;k++)rect(x,'#0b051444',a+12,b+14,RW-24,3+k*3); // soft shadow under the beam
  // floor: plank deck with a mine rail on sleepers
  for(let p=a+16;p<a+RW-20;p+=15){rect(x,OUT,p-1,b+117,10,7);rect(x,'#6b4028',p,b+118,8,5);rect(x,'#96603c',p,b+118,8,1)}
  rect(x,OUT,a+12,b+115,RW-24,5);rect(x,'#eef3ff',a+12,b+116,RW-24,1);rect(x,'#8d96b0',a+12,b+117,RW-24,1);rect(x,'#4a5170',a+12,b+118,RW-24,1);
  for(let p=a+20;p<a+RW-20;p+=31){rect(x,'#c9d3e0',p,b+117,2,2)}
  timber(x,a+2,b+124,RW-4,10);
  for(let p=a+30;p<a+RW-14;p+=34){rect(x,OUT,p,b+124,1,10);rect(x,'#e8b98a',p+1,b+125,1,8)}
  // posts, braces and the overhead beam
  timber(x,a+2,b+14,10,110);timber(x,a+RW-12,b+14,10,110);
  for(const [px,dir] of [[a+12,1],[a+RW-12,-1]]){
    const P=(p,q)=>[px+p*dir,b+q],brace=[P(0,32),P(20,13),P(27,13),P(0,39)];
    poly(x,'#94603a',brace);line(x,'#d8a470',...P(0,32),...P(20,13));line(x,'#5a3626',...P(1,37),...P(25,14),2);loop(x,OUT,brace);
    rect(x,'#c9d3e0',px+4*dir-1,b+30,2,2);rect(x,'#c9d3e0',px+19*dir-1,b+16,2,2);
  }
  timber(x,a+2,b+2,RW-4,12);
  for(const p of [1,RW/2-8,RW-17]){iron(x,a+p,b+1);}
  iron(x,a+1,b+121);iron(x,a+RW-17,b+121);
  // props standing on the deck, and a lantern hanging from the beam
  const at=(wd,near)=>near===left?a+15:a+RW-15-wd;
  [()=>barrel(x,at(20,true),b+91),()=>woodCrate(x,at(24,true)+(left?1:-1),b+91),()=>sack(x,at(22,true),b+91),()=>crystal(x,at(24,true),b+115,z.c[1])][(i+(i>>2))%4]();
  crystal(x,at(22,false),b+115,z.c[1],-1);
  lantern(x,left?a+156:a+54,b+14);
}
// Rare rocks have their own colours in every zone, so they can't be mistaken for a plain one.
const RARE_LOOK={
  gold:{stone:'#d99a2b',accent:'#ffe566',gems:['#ffe566','#ffd23a','#fff3a8']},
  gem:{stone:'#3b2d6e',accent:'#ff8fd0',gems:['#ff5f98','#4fd6ff','#7dea7a','#c58bff']}
};
const rockLook=(z,kind)=>RARE_LOOK[kind]||{stone:mix2(z.c[2],'#2a2438',.34),accent:z.c[1],gems:[z.c[1]]};
// A heavy boulder: many lit facets, crevices, ore seams and crystals.
function boulder(z){
  rockKind=S.kind||'';const look=rockLook(z,rockKind),gem=n=>look.gems[n%look.gems.length];
  const x=rockc.getContext('2d'),W=ROCKW,H=ROCKH,cx=63.5,cy=62,base=look.stone;
  const dk='#160c26',ramp=[mix2(base,dk,.8),mix2(base,dk,.64),mix2(base,dk,.48),mix2(base,dk,.3),mix2(base,dk,.13),base,mix2(base,'#fff2dc',.2),mix2(base,'#fff2dc',.4),mix2(base,'#fff2dc',.66)];
  const inside=(i,j)=>{const u=(i-cx)/60,v=(j-cy)/(j>cy?47:56),an=Math.atan2(v,u);return Math.hypot(u,v)<.91+.06*Math.sin(an*5+1)+.04*Math.sin(an*9+2)+.025*Math.sin(an*17)};
  // facet seeds on a jittered grid; each gets its own tilt on a dome
  const seeds=[];
  for(let q=0;q<5;q++)for(let p=0;p<5;p++){
    const k=q*5+p,a=10+p*25+(q%2)*12+(R4(k+200)-.5)*14,b=12+q*25+(R4(k+300)-.5)*14;
    seeds.push({a,b,nx:(a-cx)/70+(R4(k+400)-.5)*1.15,ny:(b-cy)/66+(R4(k+500)-.5)*1.15,t:R4(k+600)});
  }
  const near=(i,j)=>{ // nearest facet, plus how close the pixel is to a border
    const u=i+Math.sin(j/5)*1.6+R4(i*3+j*131)*1.2,v=j+Math.sin(i/6)*1.6;
    let d1=1e9,d2=1e9,k=0;
    seeds.forEach((s,n)=>{const d=Math.hypot(u-s.a,v-s.b)*.6+(Math.abs(u-s.a)+Math.abs(v-s.b))*.4;if(d<d1){d2=d1;d1=d;k=n}else if(d<d2)d2=d});
    return [k,d2-d1];
  };
  const cell=[],gapAt=[];
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const [k,g]=near(i,j);cell[j*W+i]=k;gapAt[j*W+i]=g}
  const at=(i,j)=>i<0||j<0||i>=W||j>=H?-1:cell[j*W+i];
  x.clearRect(0,0,W,H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    if(!inside(i,j))continue;
    const out=![[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]].every(([p,q])=>inside(i+p,j+q));
    if(!inside(i+1,j)||!inside(i-1,j)||!inside(i,j+1)||!inside(i,j-1)){rect(x,OUT,i,j);continue}
    const s=seeds[cell[j*W+i]],nx=s.nx+(i-s.a)/150,ny=s.ny+(j-s.b)/150,nz=Math.sqrt(Math.max(.08,1-nx*nx-ny*ny));
    let v=.7+6.4*Math.max(0,-.52*nx-.66*ny+.54*nz)+(s.t-.5)*1.2;
    v+=(BAYER[(j%4)*4+i%4]-.5)*.7+(R4((i>>1)*57+(j>>1)*13)-.5)*.7;
    const k=cell[j*W+i];
    if((at(i+1,j+1)!==k||at(i+2,j+2)!==k)&&gapAt[j*W+i]<2.6)v-=2.8;                        // crevice
    else if(at(i-1,j-1)!==k||at(i-2,j-2)!==k)v+=1.9;                       // lit ridge
    else if(at(i+3,j+3)!==k)v-=.9;                                       // shading down into the crevice
    v-=Math.max(0,(j-78)/14);                                            // the underside sits in shadow
    if(out)v-=1.2;
    rect(x,ramp[Math.max(0,Math.min(8,Math.round(v)))],i,j);
  }
  // pits, chips and grit
  for(let n=0;n<150;n++){
    const i=R4(n*3+700)*W|0,j=R4(n*3+701)*H|0;if(!inside(i-3,j)||!inside(i+3,j)||!inside(i,j+3)||!inside(i,j-3))continue;
    if(n%5){rect(x,ramp[1],i,j,2,1);rect(x,ramp[7],i,j+1,2,1)}
    else{rect(x,ramp[0],i,j,3,2);rect(x,ramp[0],i+1,j-1);rect(x,ramp[6],i,j+2,3,1)}
  }
  // glittering ore seams
  
  [[20,58,1,.45],[62,34,1,.8],[50,88,1,-.25],[84,66,1,.5]].forEach(([a,b,dx,dy],n)=>{
    let p=a,q=b;const ore=shades(gem(n));
    for(let t=0;t<20;t++){
      p+=dx;q+=dy+(R4(n*31+t)-.5)*1.6;const i=p|0,j=q|0;if(!inside(i,j+3))break;
      rect(x,ramp[0],i,j-1,1,4);rect(x,ore[2],i,j,1,2);rect(x,ore[t%6<2?4:3],i,j);
    }
  });
  // warm rim of light from the ore below
  for(let j=60;j<H;j++)for(let i=40;i<W;i++)if(inside(i,j)&&inside(i+1,j+1)&&!inside(i+3,j+3)&&BAYER[(j%4)*4+i%4]<.6)rect(x,mix2(look.accent,base,.4),i,j);
  // crystal clusters pushing out of the rock
  const socket=(a,b,w)=>{
    for(let n=-w;n<=w;n+=5){
      const h=4+(R4(a+n*3)*5|0),q=b+3,p=a+n,pt=[[p-5,q],[p-2+(R4(n+b)*4|0),q-h],[p+5,q-1],[p+2,q+3]];
      poly(x,ramp[3],pt);poly(x,ramp[6],[pt[0],pt[1],[p,q]]);loop(x,OUT,pt);
    }
  };
  [[31,30,19],[96,29,14],[92,72,17],[39,82,13]].forEach(([p,q,r],n)=>{ // crystal light spilling onto the rock
    const c=gem(n);x.globalCompositeOperation='source-atop';x.globalAlpha=.16;dot(x,c,p,q,r);dot(x,c,p,q,r*.6|0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  });
  // each row is a cluster of crystals [x, base, lean, length, width] and the rubble around its foot [x, base, width]
  [[[[22,45,-12,24,5],[32,42,0,30,6],[40,47,9,18,4]],[31,45,12]],
   [[[92,40,3,20,4],[101,45,13,22,5]],[96,43,9]],
   [[[82,86,-5,17,4],[93,85,7,26,6],[102,88,12,14,4]],[92,87,12]],
   [[[33,94,-9,15,4],[42,95,2,20,5]],[39,95,10]],
   [[[62,61,2,13,3],[68,62,7,9,3]],[64,62,6]]
  ].forEach(([crystals,foot],n)=>{
    crystals.forEach(([a,b,lean,len,w],k)=>prism(x,a,b,lean,len,w,gem(n+k)));socket(...foot);
  });
  if(rockKind==='gem')[[60,24,-2,17,4,1],[16,70,-9,15,4,2],[110,66,9,14,3,0],[66,98,3,15,4,3]].forEach(([a,b,lean,len,w,n])=>{prism(x,a,b,lean,len,w,gem(n));socket(a,b,6)});
  if(rockKind==='gold')[[56,28,6],[75,52,8],[20,66,7],[48,76,9],[108,70,5],[72,98,6],[80,24,4]].forEach(([a,b,r])=>{ // nuggets
    const c=shades('#ffcf3a');dot(x,OUT,a,b,r+1);dot(x,c[1],a,b,r);dot(x,c[2],a-1,b-1,r-1);dot(x,c[3],a-2,b-2,r>>1);rect(x,'#fff',a-(r>>1)-1,b-(r>>1)-1,3,2);
  });
  [[47,22],[24,66],[70,43],[104,66],[58,101]].forEach(([i,j])=>{rect(x,'#fff',i-1,j,4,1);rect(x,'#fff',i,j-1,2,3)});
  // crack paths, revealed as the rock is worn down (see sceneFrame)
  cracks=[[-1,-.8],[1,-.35],[-.75,.75],[.35,1],[.1,-1],[1,.55],[-1,.1]].map(([dx,dy],n)=>{
    const pts=[];let p=60+(n%3)*3,q=56+(n%2)*5;
    for(let t=0;t<62;t++){p+=dx*.8+(R4(n*97+t)-.5)*1.8;q+=dy*.8+(R4(n*89+t+40)-.5)*1.8;if(!inside(p|0,(q|0)+4)||!inside((p|0)+3,q|0))break;pts.push([p|0,q|0])}
    return pts;
  });
}
// Banded, dithered lamp light baked into the scenery.
function light(x,L){
  try{
    const im=x.getImageData(0,0,SW,SH),d=im.data;
    for(let j=56;j<SH;j++)for(let i=0;i<SW;i++){
      let v=0;for(const [a,b,r] of L){const dx=i-a,dy=j-b;if(dx<r&&dx>-r&&dy<r&&dy>-r){const q=1-Math.sqrt(dx*dx+dy*dy)/r;if(q>v)v=q}}
      const band=Math.floor(Math.min(1,v*1.7)*4+BAYER[(j%4)*4+i%4]),m=[.55,.68,.82,.95,1.06,1.06][band],p=(j*SW+i)*4;
      d[p]*=m;d[p+1]*=m;d[p+2]*=m+(band<2?.08:0);
    }
    x.putImageData(im,0,0);
  }catch(e){}
}
function surface(x,z){
  ['#120c2c','#18113c','#1f174a','#2a1e58','#372765','#463072','#573b7c'].forEach((c,i)=>{
    rect(x,c,0,i*7,SW,8);for(let j=0;j<3;j++)for(let p=(i+j)%2;p<SW;p+=2+j*2)rect(x,c,p,i*7-1-j);
  });
  for(let i=0;i<110;i++){const a=R4(i)*SW|0,b=R4(i+90)*30|0;rect(x,i%3?'#ffd1e0':'#fff',a,b);if(i%13===0){rect(x,'#bba8e8',a-2,b,5,1);rect(x,'#bba8e8',a,b-2,1,5);rect(x,'#fff',a,b)}}
  dot(x,'#4a3a72',510,16,13);dot(x,'#fff3c4',510,16,11);dot(x,'#31245e',516,12,9);
  for(const [a,b] of [[503,16],[506,23],[501,21]]){rect(x,'#e8cf9a',a,b,3,2);rect(x,'#fffbe6',a,b+2,3,1)}
  // two ridges of mountains
  for(let i=0;i<SW;i++){const h=14+Math.abs(Math.sin(i/61))*11+Math.abs(Math.sin(i/17))*4|0;rect(x,'#342a66',i,48-h,1,h);rect(x,'#6a58a8',i,48-h,1,1);if(h>24)rect(x,'#c9c0f0',i,48-h,1,h-23+(i%3))}
  for(let i=0;i<SW;i++){const h=8+Math.abs(Math.sin(i/37+2))*11+Math.abs(Math.sin(i/9))*3|0;rect(x,'#251f50',i,46-h,1,h);rect(x,'#453c80',i,46-h,1,1)}
  const pine=(a,h)=>{rect(x,'#3a2430',a-1,42,3,4);for(let t=0;t<3;t++){const w=h/2.6-t*2+2,q=44-t*h/4;
    const tri=[[a-w,q],[a+.5,q-h/2.2],[a+w+1,q]];poly(x,'#1d4a4a',tri);poly(x,'#2a6a5c',[[a-w+2,q-1],[a+.5,q-h/2.2+1],[a,q-1]]);loop(x,'#0f2430',tri)}};
  for(const [a,h] of [[28,20],[46,28],[140,22],[158,16],[398,18],[420,30],[442,22],[540,26],[560,18]])pine(a,h);
  // the cabin
  rect(x,OUT,79,23,58,23);rect(x,'#94603a',80,24,56,21);for(let q=28;q<45;q+=4){rect(x,'#6b4028',80,q,56,1);rect(x,'#b9784a',80,q+1,56,1)}
  rect(x,OUT,120,4,9,14);rect(x,'#8d8a99',121,5,7,12);rect(x,'#c9c5d8',121,5,7,2);
  const roof=[[73,26],[90,9],[126,9],[143,26]];poly(x,'#c0506a',roof);
  for(let q=12;q<26;q+=4){const w=26-q;rect(x,'#8a3050',73+w,q+2,70-w*2,1);for(let p=75+w+(q%8?3:0);p<141-w;p+=6)rect(x,'#e87890',p,q,3,1)}
  loop(x,OUT,roof);rect(x,'#ffb0c0',91,10,35,1);
  for(const a of [86,118]){rect(x,OUT,a-1,29,13,11);rect(x,'#ffd27a',a,30,11,9);rect(x,'#fff3b0',a+1,31,4,3);rect(x,'#7a4a2e',a+5,30,1,9);rect(x,'#7a4a2e',a,34,11,1)}
  rect(x,OUT,101,30,13,16);rect(x,'#5a2e38',102,31,11,14);rect(x,'#7a4448',103,32,4,13);rect(x,'#ffcf4a',110,38,2,2);
  // grass, soil and flowers
  rect(x,'#1f5a46',0,45,SW,11);rect(x,'#2f7355',0,45,SW,6);rect(x,'#62c288',0,44,SW,2);
  for(let i=1;i<SW;i+=3){const h=2+(R4(i)*5|0);line(x,R4(i+5)>.5?'#8fe0a8':'#62c288',i,45,i+(R4(i+9)*3|0)-1,45-h)}
  for(let i=0;i<SW;i+=4)rect(x,'#2f7355',i,51+(R4(i)*3|0),2,3);
  for(const a of [20,66,172,214,372,462,520]){rect(x,'#2f7355',a+1,40,1,6);for(const [p,q] of [[0,-1],[-1,0],[1,0],[0,1]])rect(x,a%4?'#ff8fb1':'#c9a7ff',a+p*2,38+q*2,2,2);rect(x,'#fff0a8',a,38,2,2)}
  for(let i=0;i<SW;i+=26)stone(x,i-(i%3)*2,52,28,12,z.c[2],i);
}
function sceneBg(){
  const x=bg.getContext('2d'),zn=zone(),z=ZONES[zn],ready=i=>i.complete&&i.naturalWidth;
  const [back,tunArt]=scenery[zn%scenery.length];
  const small=(im,w,h)=>{let c=smallArt.get(im.src);if(!c){c=mk(w,h);const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(im,0,0,w,h);smallArt.set(im.src,retro(c))}return c};
  const tun=ready(tunArt)?small(tunArt,RW-24,110):null;
  x.imageSmoothingEnabled=false;rect(x,z.c[0],0,0,SW,SH);
  if(ready(back))x.drawImage(small(back,SW,SW),0,SH-SW);
  rect(x,'#0b051444',0,0,SW,SH);
  // rock walls down both sides and between the rooms
  for(let y=56,r=0;y<SH;y+=16,r++)for(const [from,to] of [[-10,14],[228,246],[330,348],[562,590]])
    stone(x,from+(r%2?4:0),y,to-from,17,z.c[2],r*7+from);
  surface(x,z);
  // shaft: dark drop, ladder, winch and the boulder ledge
  rect(x,'#0b0514aa',244,64,88,SH-64);
  for(const a of [266,304])timber(x,a,428,6,SH-428);
  for(let y=436;y<SH;y+=16){rect(x,OUT,271,y-1,34,7);rect(x,'#b9784a',272,y,32,4);rect(x,'#e0a870',272,y,32,1);rect(x,'#5a3626',272,y+3,32,1)}
  for(let y=78;y<306;y+=6){rect(x,OUT,285,y,6,6);rect(x,'#c9a36a',286,y,3,4);rect(x,'#8a6a40',288,y+2,2,4)}
  timber(x,244,60,88,10);
  dot(x,OUT,287,76,11);dot(x,'#8d96b0',287,76,9);dot(x,'#4a5170',287,76,6);dot(x,'#c9d3e0',287,76,2);
  for(const [p,q] of [[0,-8],[8,0],[0,8],[-8,0]])rect(x,'#eef3ff',286+p,75+q,2,2);
  timber(x,232,414,112,13);iron(x,232,413);iron(x,328,413);iron(x,280,413);
  for(const a of [250,322]){for(let y=428;y<446;y+=5){rect(x,OUT,a,y,5,6);rect(x,'#8d96b0',a+1,y+1,3,3)}}
  crystal(x,234,413,z.c[1],-1);crystal(x,320,413,z.c[1],-1);
  LANES.forEach((l,i)=>room(x,l,i,z,tun));
  const L=[[288,368,160],[288,40,140]];
  LANES.forEach(([a,b],i)=>{L.push([a+(i<4?163:61),b+29,116],[a+RW/2,b+84,124])});
  timber(x,244,590,88,10); // the ledge the ninth hero stands on
  L.push([288,556,100]);
  light(x,L);
  boulder(z);
}
function burst(n,power,look=rockLook(ZONES[zone()],rockKind)){
  for(let i=0;i<n;i++)chips.push({x:288+Math.random()*40-20,y:364+Math.random()*30-15,vx:(Math.random()*8-4)*power,vy:(-Math.random()*6-1.6)*power,l:26+(Math.random()*16|0),s:3+(Math.random()*3|0),
    c:Math.random()<.4?look.gems[Math.random()*look.gems.length|0]:look.stone});
}
function sceneTap(){shake=9;burst(8,1)}
function sceneBlast(){for(let i=0;i<5;i++)sceneTap();shake=24;flash=1}
// kind = the rock that broke; rare ones throw more pieces
function sceneShatter(kind){burst(RARE_LOOK[kind]?110:60,RARE_LOOK[kind]?1.8:1.5,rockLook(ZONES[zone()],kind));shake=22;flash=.6}
let lastDraw=0;
function sceneFrame(ms){
  if(SET.battery&&ms-lastDraw<32){requestAnimationFrame(sceneFrame);return} // about 30 frames a second
  lastDraw=ms;
  const t=ms/1e3,zn=zone(),z=ZONES[zn],x=fx;
  x.imageSmoothingEnabled=false;x.drawImage(bg,0,0);
  if(zn%ART_ZONES===2){x.globalAlpha=.5+.3*Math.sin(t*2);rect(x,'#ff7a3d',244,SH-16,88,16);x.globalAlpha=1}
  for(let i=0;i<4;i++){const q=(t*7+i*9)%34;x.globalAlpha=.45*(1-q/34);dot(x,'#c9c0e8',125+(Math.sin(t+i*2)*3|0)+(q/3|0),5-(q/6|0)+2,2+(q/11|0));x.globalAlpha=1} // chimney smoke
  HEROES.forEach((h,i)=>{
    const u=own(h.id),l=LANES[i]||SHAFT,inRoom=!!LANES[i];
    if(sheetName[h.id]!==heroArt(h.id))loadSheet(h.id);
    x.globalAlpha=u?1:.45;
    for(let k=0;k<(S.trip&&S.trip.id===h.id?0:u&&inRoom?Math.min(u,2):1);k++){
      let f,dir,fr;
      if(u){
        const q=(t*.45+k*2.3)%4,half=q%2,back=q>=2,mining=half>=1.3;
        const g=Math.min(half/1.3,1);f=back?1-g:g;dir=!back;
        const m=((half-1.3)/.6)%1; // one swing: slow wind-up, fast strike, short hold
        fr=half>=1.9?((half*20|0)===39?12:13):mining?6+[.16,.27,.56,.62,.87,1].findIndex(v=>m<v):Math.floor(t*(Date.now()<rallyUntil?18:9)+k*2)%6;
      }else{f=.5;dir=true;fr=13}
      const cx=Math.round(l[0]+48+f*(l[2]||128)),floor=l[1]+120,c=chibi[h.id];
      x.save();x.translate(cx,floor);x.scale(dir?1:-1,1);
      rect(x,'#0b051444',-20,-3,40,6);rect(x,'#0b051466',-14,-2,28,4);
      if(c)x.drawImage(c,fr*SPR,0,SPR,SPR,-SPR/2,-FEET,SPR,SPR);
      else x.drawImage(sprites[h.id][0],-24,-56,48,56);
      x.restore();
    }
    x.globalAlpha=1;
    if(!inRoom)return;
    const lx=l[0]+(i<4?163:61),step=Math.floor(t*6+i*3)%4; // lantern flicker
    x.globalAlpha=[0,.12,.05,.18][step];dot(x,'#ffd27a',lx,l[1]+29,14);dot(x,'#fff6c9',lx,l[1]+29,7);x.globalAlpha=1;
  });
  if(Date.now()<rallyUntil)LANES.forEach(([a,b],i)=>{ // gold sparks in every room while the crew is rallying
    if(!own(HEROES[i].id))return;
    for(let k=0;k<4;k++){const q=(t*1.4+k*.27+i*.13)%1,px=a+28+((k*58+i*34)%168),py=b+116-q*88|0;rect(x,k%2?'#fff':'#ffd34d',px,py,2,10);rect(x,k%2?'#fff':'#ffd34d',px-4,py+4,10,2)}
  });
  if(SET.parts)parts.forEach(p=>{
    p.y+=DRIFT[zn%ART_ZONES%DRIFT.length]*p.v;p.x+=Math.sin(t+p.s)*.2;if(p.y<60)p.y=SH;if(p.y>SH)p.y=60;
    const s=Math.sin(t*1.5+p.s);
    if(s>-.3){rect(x,z.c[1],p.x|0,p.y|0,2,2);if(s>.8){rect(x,z.c[1],(p.x|0)-2,p.y|0,6,2);rect(x,'#fff',p.x|0,p.y|0,2,2)}}
  });
  const o=SET.shake&&shake>1.2?Math.round((Math.random()*2-1)*shake):0;shake*=.8;
  if((S.kind||'')!==rockKind)boulder(z); // a new rock rolled, or a save was loaded
  const look=rockLook(z,rockKind),rare=!!RARE_LOOK[rockKind];
  // a soft pulse around the rock, stronger for a rare one
  const halo=rockKind==='gem'?look.gems[Math.floor(t*1.5)%look.gems.length]:look.accent;
  x.globalAlpha=(rare?.2:.09)+(rare?.08:.04)*Math.sin(t*(rare?4:2));dot(x,halo,288,362,rare?78:70);dot(x,halo,288,362,54);x.globalAlpha=1;
  if(Date.now()<overUntil)for(let i=0;i<28;i++){
    const an=i/28*6.283+t*3,r=72+(i%2)*7,px=288+Math.cos(an)*r|0,py=362+Math.sin(an)*r*.85|0,c=i%2?'#fff':z.c[1];
    rect(x,c,px-1,py-4,3,9);rect(x,c,px-4,py-1,9,3);
  }
  x.drawImage(rockc,ROCKX+o,ROCKY+o);
  const worn=(S.rock||0)/TUNE.rockHits; // cracks spread as the rock takes hits
  if(worn>0)cracks.forEach((pts,n)=>{
    const len=Math.floor(pts.length*Math.min(1,Math.max(0,worn*1.7-n*.11)));
    for(let k=0;k<len;k++){const [a,b]=pts[k],w=k<len*.45?2:1;rect(x,'#fff4d8',ROCKX+o+a+w,ROCKY+o+b+1);rect(x,OUT,ROCKX+o+a,ROCKY+o+b,w,w)}
  });
  const gl=Math.floor(t*6)%18; // a glint walks across the crystals
  if(gl<5){
    const [a,b]=[[32,13],[113,23],[99,60],[44,76],[64,49]][Math.floor(t/3)%5],s=[2,4,7,4,2][gl],p=ROCKX+a+o,q=ROCKY+b+o;
    rect(x,'#fff',p-s,q,s*2+2,2);rect(x,'#fff',p,q-s,2,s*2+2);rect(x,'#fff',p-1,q-1,4,4);
  }
  if(rare)for(let i=0;i<7;i++){ // twinkles drifting around a rare rock
    const q=(t*.9+i*.37)%1,an=i*2.4+Math.floor(t*.9+i*.37),r=Math.sin(q*Math.PI)*5|0,p=288+Math.cos(an)*(48+i*4)|0,v=360+Math.sin(an)*(40+i*3)|0;
    if(r){rect(x,look.gems[i%look.gems.length],p-r,v,r*2+2,2);rect(x,look.gems[i%look.gems.length],p,v-r,2,r*2+2);rect(x,'#fff',p,v,2,2)}
  }
  chips=chips.filter(c=>c.l>0);
  chips.forEach(c=>{
    c.x+=c.vx;c.y+=c.vy;c.vy+=.6;c.l--;const a=c.x|0,b=c.y|0,n=c.s;
    rect(x,OUT,a-1,b,n+2,n);rect(x,OUT,a,b-1,n,n+2);rect(x,c.c,a,b,n,n);rect(x,mix2(c.c,'#ffffff',.55),a,b,n-1,1);
  });
  if(!SET.flash)flash=0;
  if(flash>.05){x.globalAlpha=Math.ceil(flash*4)/8;rect(x,'#fff',0,0,SW,SH);x.globalAlpha=1;flash*=.92}
  sx.imageSmoothingEnabled=false;sx.drawImage(fb,0,0,SW*2,SH*2);
  requestAnimationFrame(sceneFrame);
}
