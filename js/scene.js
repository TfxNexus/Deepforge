'use strict';
// The mine cutaway: lit tunnels, working heroes, drifting particles and the big rock.
const SW=144,SH=116,LANES=[[4,20],[4,44],[4,68],[4,92],[92,20],[92,44],[92,68],[92,92]]; // tunnel [x, top y] per hero
const noise=Array.from({length:SW*SH},Math.random),rn=Array.from({length:576},Math.random);
const DRIFT=[.04,-.03,-.14,0,-.02,-.07];
const parts=Array.from({length:40},()=>({x:Math.random()*SW,y:Math.random()*SH,s:Math.random()*6.28,v:.4+Math.random()}));
const HAT=['..HHHH..','..HHHH.H','HHHHHHHH','...HH...'],BODY=['.BBBBBB.','BBBBBBBB','.BBBBBB.'];
const LEGS=[['.LL..LL.','.L....L.'],['..LLLL..','..L..L..']];
let sx,lx,bg,lc,rockc,shake=0,flash=0,chips=[];const sprites={};

const dk=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.6).toString(16).padStart(2,'0')).join('');
function heroSprite(x,col,f,k){
  const rows=[HAT[k%4],'.HHHHHH.','..SSSS..','..SESE..','..SSSS..',...BODY,...LEGS[f]];
  const pal={H:col,S:'#f2c9a0',E:'#1a1820',B:dk(col),L:'#2a2430'};
  x.clearRect(0,0,8,10);
  rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(pal[ch]){x.fillStyle=pal[ch];x.fillRect(i,j,1,1)}}));
}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function sceneInit(){
  sx=$('#sc').getContext('2d');bg=mk(SW,SH);lc=mk(SW,SH);lx=lc.getContext('2d');rockc=mk(24,24);
  HEROES.forEach((h,i)=>{sprites[h.id]=[0,1].map(f=>{const c=mk(8,10);heroSprite(c.getContext('2d'),h.c,f,i);return c})});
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
    sx.globalAlpha=u?1:.18;
    for(let k=0;k<(u?Math.min(u,3):1);k++){
      const p=(t*(.5+i*.06+k*.09)+k*.4)%2,f=p<1?p:2-p,dir=p<1||!u;
      const px=u?l[0]+4+f*32:l[0]+20,py=l[1]+1-(u&&Math.sin(t*8+k)>0?1:0);
      sx.save();sx.translate(px+(dir?0:8),py);sx.scale(dir?1:-1,1);sx.drawImage(sprites[h.id][u?(t*6+k|0)%2:0],0,0);sx.restore();
      if(u)L.push([px+4,py+5,14]);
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
