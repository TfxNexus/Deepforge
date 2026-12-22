'use strict';
// The mine cutaway, drawn on one low-resolution grid (SW x SH) and scaled up 4x, so every pixel matches.
const SW=288,SH=304,RW=112,RH=68,LANES=[0,1,2,3,4,5,6,7].map(i=>[i<4?4:172,30+(i%4)*68]); // room [x, y] per hero
const SPR=60,FEET=Math.round(249*SPR/256); // one hero frame in scene pixels, and where her boots end
const rn=Array.from({length:4096},Math.random),R4=i=>rn[((i%4096)+4096)%4096];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const DRIFT=[.08,-.06,-.28,0,-.04,-.14];
const parts=Array.from({length:40},()=>({x:Math.random()*SW,y:Math.random()*SH,s:Math.random()*6.28,v:.4+Math.random()}));
let sx,fx,fb,bg,rockc,shake=0,flash=0,chips=[];const sprites={},chibi={};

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
// Small props drawn from text maps: one letter per pixel, looked up in the palette.
function art(x,a,b,rows,pal){rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(pal[ch])rect(x,pal[ch],a+i,b+j)}))}
// Snap an image to 15-bit colour with hard (dithered) edges and a dark outline, like a console sprite.
function retro(c,cell,sharp){
  const x=c.getContext('2d');
  try{
    const im=x.getImageData(0,0,c.width,c.height),d=im.data,w=c.width,h=c.height,solid=new Uint8Array(w*h);
    if(sharp){ // shrinking blurs eyes and linework, so push each pixel away from its neighbours' average
      const o=d.slice();
      for(let i=w;i<w*h-w;i++){if(o[i*4+3]<200)continue;
        const n=[i-1,i+1,i-w,i+w].filter(j=>o[j*4+3]>=200);
        for(let k=0;k<3;k++)if(n.length)d[i*4+k]=o[i*4+k]+.8*(o[i*4+k]-n.reduce((a,j)=>a+o[j*4+k],0)/n.length);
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
// Painted scenery, one pair per handcrafted zone (endless zones reuse them in order).
const scenery=[1,2,3,4,5,6].map(n=>['bg','tun'].map(k=>{const i=new Image();i.onload=()=>{if(sx)sceneBg()};i.src='art/'+k+'-'+n+'.webp';return i}));
function sceneInit(){
  sx=$('#sc').getContext('2d');sx.imageSmoothingEnabled=false;fb=mk(SW,SH);fx=fb.getContext('2d');bg=mk(SW,SH);rockc=mk(56,50);
  HEROES.forEach((h,i)=>{
    sprites[h.id]=[0,1].map(f=>{const c=mk(24,28);heroSprite(c.getContext('2d'),h.c,f,i);return c});
    // chibi sheets hold 14 frames of 256x256; they are redrawn at scene resolution once loaded
    const im=new Image();im.onload=()=>{
      const c=mk(SPR*14,SPR),x=c.getContext('2d');x.imageSmoothingQuality='high';
      for(let f=0;f<14;f++)x.drawImage(im,f*256,0,256,256,f*SPR,0,SPR,SPR);
      chibi[h.id]=retro(c,SPR,true);
    };im.src='art/'+h.id+'-chibi.webp';
  });
  sceneBg();requestAnimationFrame(sceneFrame);
}
// ---------- room pieces ----------
function timber(x,a,b,w,h){
  const flat=w>h;rect(x,'#1d0f24',a-1,b-1,w+2,h+2);rect(x,'#7a4a2e',a,b,w,h);
  rect(x,'#b9784a',a,b,flat?w:2,flat?2:h);rect(x,'#4a2a24',flat?a:a+w-2,flat?b+h-2:b,flat?w:2,flat?2:h);
  for(let i=0;i<(flat?w:h)-6;i+=9){const o=2+(R4(a+i+b)*((flat?h:w)-4)|0);rect(x,'#55301f',flat?a+i+2:a+o,flat?b+o:b+i+2,flat?5:1,flat?1:5)}
}
function iron(x,a,b){art(x,a,b,['oooooooo','ohhhhhmo','ohrmmrdo','ohmmmmdo','ohrmmrdo','omddddDo','oooooooo'],{o:'#1d0f24',h:'#c9d3e0',m:'#7d86a3',r:'#eef3ff',d:'#535a78',D:'#3a3f5c'})}
function stone(x,a,b,w,h,base,k){
  rect(x,'#140b1e',a,b,w,h);rect(x,mix(base,0,.25+R4(k)*.25),a+1,b+1,w-2,h-2);
  rect(x,mix(base,255,.2),a+1,b+1,w-3,1);rect(x,mix(base,255,.08),a+1,b+2,1,h-4);rect(x,mix(base,0,.6),a+2,b+h-2,w-3,1);
  if(R4(k+9)>.6)rect(x,mix(base,0,.55),a+3+(R4(k+1)*(w-6)|0),b+2,1,2);
}
function crystal(x,a,b,c,s=1){ // a cluster standing on row b
  const pal={o:'#1d0f24',w:'#fff',h:mix(c,255,.45),m:c,d:mix(c,0,.45)};
  art(x,a,b-10,s>0?['....oo.....','...owho....','...owhmo...','.o.ohmmo...','owoohmmdo.o','ohmohmmdoho','ohmdhmmdhmo','omddmmddmdo','omdmmmddmdo','ooooooooooo']:['...........','...........','...........','...........','....oo.....','...owho....','.o.ohmdo...','owoohmdooo.','ohdmhmdmhdo','ooooooooooo'],pal);
}
const LANTERN=['...c...','...c...','.ooooo.','.ogggo.','oyywyyo','oywwyyo','oyywyeo','oeyyyeo','.ogggo.','.ooooo.'];
const BARREL=['.ooooooo.','ohhhhhhdo','oiiiiiiio','ohwwwwwdo','ohwwwwwdo','ohwwwwwdo','oiiiiiiio','ohwwwwwdo','.ooooooo.'];
const CRATE=['ooooooooooo','ohhhhhhhhdo','ohdwwwwwdwo','ohwdwwwdwwo','ohwwdwdwwwo','ohwwwdwwwwo','ohwwdwdwwwo','ohwdwwwdwwo','odddddddddo','ooooooooooo'];
const SACK=['....oo....','...oggo...','..ooooo...','.ohhwwwo..','ohhwwwwdo.','ohwwkwwdo.','ohwwwwwdo.','oddddddddo','.oooooooo.'];
const WOOD={o:'#1d0f24',h:'#c98d58',w:'#94603a',d:'#5a3626',i:'#8d96b0',g:'#ffcf4a',k:'#ffcf4a'};
function room(x,l,i,z,tun){
  const [a,b]=l,left=a<SW/2;
  rect(x,'#140b1e',a,b,RW,RH);
  if(tun){x.drawImage(tun,0,0,tun.width,tun.height,a+6,b+7,RW-12,55)}else rect(x,z.c[0],a+6,b+7,RW-12,55);
  rect(x,'#0b051455',a+6,b+7,RW-12,55);rect(x,'#0b051488',a+6,b+7,RW-12,4);
  // floor: plank deck with a mine rail
  timber(x,a+1,b+62,RW-2,5);for(let p=a+14;p<a+RW-6;p+=17){rect(x,'#3a2028',p,b+62,1,5);rect(x,'#e8b98a',p+2,b+63)}
  for(let p=a+9;p<a+RW-9;p+=8)rect(x,'#3a2230',p,b+60,4,2);
  rect(x,'#d5dcea',a+6,b+59,RW-12,1);rect(x,'#5d6480',a+6,b+60,RW-12,1);
  // posts, braces and the overhead beam
  timber(x,a+1,b+7,5,55);timber(x,a+RW-6,b+7,5,55);
  for(let k=0;k<10;k++)for(const [px,dir] of [[a+6,1],[a+RW-7,-1]]){
    const q=px+k*dir;rect(x,'#1d0f24',q,b+16-k,1,4);rect(x,'#94603a',q,b+16-k,1,2);rect(x,'#c98d58',q,b+16-k);
  }
  timber(x,a+1,b+1,RW-2,6);iron(x,a,b);iron(x,a+RW-8,b);iron(x,a+RW/2-4,b);
  iron(x,a,b+61);iron(x,a+RW-8,b+61);
  // props and a lantern hanging from the beam
  const px=left?a+8:a+RW-19;
  [()=>art(x,px,b+50,BARREL,WOOD),()=>art(x,px,b+49,CRATE,WOOD),()=>art(x,px,b+50,SACK,WOOD),()=>crystal(x,px,b+59,z.c[1])][(i+(i>>2))%4]();
  crystal(x,left?a+RW-19:a+8,b+59,z.c[1],-1);
  art(x,left?a+78:a+27,b+7,LANTERN,{c:'#8d96b0',o:'#1d0f24',g:'#7d86a3',y:'#ffcf4a',w:'#fff6c9',e:'#e8862a'});
}
// A faceted boulder with ore crystals pushing out of it.
function boulder(z){
  const x=rockc.getContext('2d'),W=56,H=50,cx=27.5,cy=27,base=z.c[2];
  const ramp=[mix(base,0,.72),mix(base,0,.5),mix(base,0,.28),base,mix(base,255,.24),mix(base,255,.5)];
  const seeds=[[18,14],[33,11],[44,20],[12,26],[27,23],[39,31],[49,33],[17,38],[30,39],[43,43],[24,31],[8,37]];
  const inside=(i,j)=>{const u=(i-cx)/26,v=(j-cy)/(j>cy?19:22),an=Math.atan2(v,u);return Math.hypot(u,v)<.93+.07*Math.sin(an*5+1)+.05*Math.sin(an*11)};
  const cell=(i,j)=>seeds.reduce((m,s,k)=>{const d=Math.abs(i-s[0])*.9+Math.abs(j-s[1])+Math.hypot(i-s[0],j-s[1]);return d<m[0]?[d,k]:m},[1e9,0])[1];
  x.clearRect(0,0,W,H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    if(!inside(i,j))continue;
    if(![[1,0],[-1,0],[0,1],[0,-1]].every(([p,q])=>inside(i+p,j+q))){rect(x,'#140b1e',i,j);continue}
    const k=cell(i,j),s=seeds[k];
    let v=3.1-(s[0]-cx)/13-(s[1]-cy)/9+((cx-i)+(cy-j))/34+(BAYER[(j%4)*4+i%4]-.5)*.9+(R4(k*31)-.5);
    if(cell(i+1,j+1)!==k)v-=1.6;else if(cell(i-1,j-1)!==k)v+=1.3;
    if(R4(i*57+j*13)>.965)v-=1;
    rect(x,ramp[Math.max(0,Math.min(5,Math.round(v)))],i,j);
  }
  crystal(x,9,22,z.c[1]);crystal(x,33,19,z.c[1],-1);crystal(x,36,39,z.c[1]);crystal(x,14,44,z.c[1],-1);
  [[22,9],[13,20],[31,26]].forEach(([i,j])=>rect(x,'#fff',i,j,2,1));
}
// Banded, dithered lamp light baked into the scenery.
function light(x,L){
  try{
    const im=x.getImageData(0,0,SW,SH),d=im.data;
    for(let j=28;j<SH;j++)for(let i=0;i<SW;i++){
      let v=0;for(const [a,b,r] of L){const q=1-Math.hypot(i-a,j-b)/r;if(q>v)v=q}
      const band=Math.floor(Math.min(1,v*1.7)*3+BAYER[(j%4)*4+i%4]),m=[.55,.72,.88,1.04,1.04][band],p=(j*SW+i)*4;
      d[p]*=m;d[p+1]*=m;d[p+2]*=m+(band<2?.08:0);
    }
    x.putImageData(im,0,0);
  }catch(e){}
}
function sceneBg(){
  const x=bg.getContext('2d'),z=ZONES[zone()],ready=i=>i.complete&&i.naturalWidth;
  const [back,tunArt]=scenery[zone()%scenery.length];
  const small=(im,w,h)=>{const c=mk(w,h),q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(im,0,0,w,h);return retro(c)};
  const tun=ready(tunArt)?small(tunArt,RW-12,55):null;
  x.imageSmoothingEnabled=false;rect(x,z.c[0],0,0,SW,SH);
  if(ready(back))x.drawImage(small(back,SW,SW),0,SH-SW);
  rect(x,'#0b051444',0,0,SW,SH);
  // rock walls down both sides and between the rooms
  for(let y=26,r=0;y<SH;y+=10,r++)for(const [from,to] of [[-6,8],[110,122],[166,178],[280,292]])
    stone(x,from+(r%2?3:0),y,to-from,11,z.c[2],r*7+from);
  // surface: banded night sky, moon, hills, cabin and grass
  ['#140f33','#1d1747','#2b205a','#3f2d70'].forEach((c,i)=>{rect(x,c,0,i*6,SW,7);for(let p=i%2;p<SW;p+=2)rect(x,c,p,i*6-1)});
  for(let i=0;i<44;i++)rect(x,i%3?'#ffd1e0':'#fff',R4(i)*SW|0,R4(i+90)*14|0);
  art(x,252,3,['..oooo..','.oooo...','ooow....','oooo....','oooo....','ooooo..o','.oooooo.','..oooo..'],{o:'#fff3c4',w:'#fff'});
  for(let i=0;i<SW;i++){const h=5+Math.abs(Math.sin(i/27))*7+Math.abs(Math.sin(i/11))*2|0;rect(x,'#2c2660',i,23-h,1,h);rect(x,'#4a4290',i,23-h)}
  art(x,38,8,['.........oo.........','......ooorrooo...c..','...ooorrrrrrrrooocc.','oorrrrrrrrrrrrrrrrooo','.owwwwwwwwwwwwwwwwo','.owyyowwwdddwwyyowo','.owyyowwwdkdwwyyowo','.owwwwwwwdddwwwwwwo','.owwwwwwwdddwwwwwwo','.owwwwwwwdddwwwwwwo','.ooooooooooooooooooo'],{o:'#1d0f24',r:'#d9667f',c:'#8d96b0',w:'#94603a',y:'#ffd27a',d:'#3a1f30',k:'#ffcf4a'});
  rect(x,'#2f7355',0,22,SW,6);rect(x,'#62c288',0,22,SW,2);for(let i=1;i<SW;i+=3)rect(x,'#8fe0a8',i,20+(R4(i)*2|0),1,2);
  for(let i=0;i<SW;i+=14)stone(x,i,26,14,6,z.c[2],i);
  [16,86,196,232,270].forEach(a=>art(x,a,18,['.p.','pwp','.p.','.g.'],{p:'#ff8fb1',w:'#fff',g:'#2f7355'}));
  // shaft: dark drop, ladder, winch rope and the boulder ledge
  rect(x,'#0b0514aa',122,32,44,SH-32);
  for(const a of [133,152])timber(x,a,214,3,SH-214);
  for(let y=218;y<SH;y+=8){rect(x,'#1d0f24',136,y-1,16,4);rect(x,'#b9784a',136,y,16,2)}
  for(let y=30;y<150;y+=4){rect(x,'#c9a36a',143,y,2,2);rect(x,'#8a6a40',143,y+2,2,2)}
  timber(x,122,30,44,5);iron(x,140,29);
  timber(x,116,206,56,7);iron(x,116,206);iron(x,164,206);
  for(const a of [118,159])crystal(x,a,206,z.c[1]);
  LANES.forEach((l,i)=>room(x,l,i,z,tun));
  const L=[[144,184,80],[144,20,70]];
  LANES.forEach(([a,b],i)=>{L.push([a+(i<4?81:30),b+15,58],[a+RW/2,b+42,62])});
  light(x,L);
  boulder(z);
}
function sceneTap(){
  shake=5;
  for(let i=0;i<8;i++)chips.push({x:144,y:182,vx:Math.random()*4-2,vy:-Math.random()*3-.8,l:24,s:Math.random()<.5?2:3});
}
function sceneBlast(){for(let i=0;i<5;i++)sceneTap();shake=12;flash=1}
let lastDraw=0;
function sceneFrame(ms){
  if(SET.battery&&ms-lastDraw<32){requestAnimationFrame(sceneFrame);return} // about 30 frames a second
  lastDraw=ms;
  const t=ms/1e3,zn=zone(),z=ZONES[zn],x=fx;
  x.imageSmoothingEnabled=false;x.drawImage(bg,0,0);
  if(zn%6===2){x.globalAlpha=.5+.3*Math.sin(t*2);rect(x,'#ff7a3d',122,SH-8,44,8);x.globalAlpha=1}
  HEROES.forEach((h,i)=>{
    const u=own(h.id),l=LANES[i];if(!l)return;
    x.globalAlpha=u?1:.45;
    for(let k=0;k<(u?Math.min(u,2):1);k++){
      let f,dir,fr;
      if(u){
        const q=(t*.45+k*2.3)%4,half=q%2,back=q>=2,mining=half>=1.3;
        const g=Math.min(half/1.3,1);f=back?1-g:g;dir=!back;
        const m=((half-1.3)/.6)%1; // one swing: slow wind-up, fast strike, short hold
        fr=half>=1.9?((half*20|0)===39?12:13):mining?6+[.16,.27,.56,.62,.87,1].findIndex(v=>m<v):Math.floor(t*(Date.now()<rallyUntil?18:9)+k*2)%6;
      }else{f=.5;dir=true;fr=13}
      const cx=Math.round(l[0]+24+f*64),floor=l[1]+62,c=chibi[h.id];
      x.save();x.translate(cx,floor);x.scale(dir?1:-1,1);
      rect(x,'#0b051466',-9,-2,18,3);
      if(c)x.drawImage(c,fr*SPR,0,SPR,SPR,-SPR/2,-FEET,SPR,SPR);
      else x.drawImage(sprites[h.id][0],-12,-28);
      x.restore();
    }
    x.globalAlpha=1;
    const lx=l[0]+(i<4?81:30),step=Math.floor(t*6+i*3)%4; // lantern flicker
    x.globalAlpha=[.0,.25,.1,.35][step];rect(x,'#fff6c9',lx-2,l[1]+11,5,4);x.globalAlpha=1;
  });
  if(Date.now()<rallyUntil)LANES.forEach(([a,b],i)=>{ // gold sparks in every room while the crew is rallying
    if(!own(HEROES[i].id))return;
    for(let k=0;k<4;k++){const q=(t*1.4+k*.27+i*.13)%1,px=a+14+((k*29+i*17)%84),py=b+58-q*44|0;rect(x,k%2?'#fff':'#ffd34d',px,py,1,5);rect(x,k%2?'#fff':'#ffd34d',px-2,py+2,5,1)}
  });
  if(SET.parts)parts.forEach(p=>{
    p.y+=DRIFT[zn%6]*p.v;p.x+=Math.sin(t+p.s)*.1;if(p.y<30)p.y=SH;if(p.y>SH)p.y=30;
    const s=Math.sin(t*1.5+p.s);if(s>-.3)rect(x,z.c[1],p.x|0,p.y|0,s>.7?2:1,s>.7?2:1);
  });
  const o=SET.shake&&shake>.6?Math.round((Math.random()*2-1)*shake):0;shake*=.8;
  if(Date.now()<overUntil)for(let i=0;i<20;i++){
    const an=i/20*6.283+t*3,r=33+(i%2)*4;rect(x,i%2?'#fff':z.c[1],144+Math.cos(an)*r|0,182+Math.sin(an)*r*.85|0,3,3);
  }
  x.drawImage(rockc,116+o,157+o);
  const gl=Math.floor(t*4)%12; // a glint walks across the crystals
  if(gl<3){const [a,b]=[[125,172],[149,169],[152,189]][Math.floor(t/3)%3],s=gl===1?3:1;rect(x,'#fff',a-s+o,b+o,s*2+1,1);rect(x,'#fff',a+o,b-s+o,1,s*2+1)}
  chips=chips.filter(c=>c.l>0);
  chips.forEach(c=>{c.x+=c.vx;c.y+=c.vy;c.vy+=.3;c.l--;rect(x,'#140b1e',c.x|0,c.y|0,c.s+1,c.s+1);rect(x,z.c[1],c.x|0,c.y|0,c.s,c.s)});
  if(!SET.flash)flash=0;
  if(flash>.05){x.globalAlpha=Math.ceil(flash*4)/8;rect(x,'#fff',0,0,SW,SH);x.globalAlpha=1;flash*=.92}
  sx.imageSmoothingEnabled=false;sx.drawImage(fb,0,0,SW*4,SH*4);
  requestAnimationFrame(sceneFrame);
}
