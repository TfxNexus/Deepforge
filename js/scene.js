'use strict';
// The mine cutaway: strata, tunnels, working heroes, the big rock and flying ore chips.
const SW=144,SH=90,LANES=[[4,20],[4,44],[4,68],[92,20],[92,44],[92,68]]; // tunnel [x, top y] per hero, 48 wide, 12 tall
const noise=Array.from({length:SW*SH},Math.random),rn=Array.from({length:576},Math.random);
let sx,bg,rockc,shake=0,chips=[];const sprites={};

function sceneInit(){
  sx=$('#sc').getContext('2d');
  bg=document.createElement('canvas');bg.width=SW;bg.height=SH;
  rockc=document.createElement('canvas');rockc.width=rockc.height=24;
  HEROES.forEach(h=>{const c=document.createElement('canvas');c.width=c.height=8;avatar(c,h.c,h.id);sprites[h.id]=c});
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
  x.fillStyle=z.c[0];x.fillRect(68,10,8,7);x.fillRect(52,16,40,68);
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
  for(let i=0;i<5;i++)chips.push({x:72,y:52,vx:Math.random()*2-1,vy:-Math.random()*1.6-.4,l:22});
}

function sceneFrame(ms){
  const t=ms/1e3,z=ZONES[zone()];
  sx.drawImage(bg,0,0);
  HEROES.forEach((h,i)=>{
    const u=own(h.id),l=LANES[i];
    sx.globalAlpha=u?1:.18;
    for(let k=0;k<(u?Math.min(u,3):1);k++){
      const p=(t*(.5+i*.07+k*.09)+k*.4)%2,f=p<1?p:2-p,dir=p<1;
      const px=u?l[0]+4+f*32:l[0]+20,py=l[1]+3-(u&&Math.sin(t*8+k)>0?1:0);
      sx.save();sx.translate(px+(dir||!u?0:8),py);sx.scale(dir||!u?1:-1,1);sx.drawImage(sprites[h.id],0,0);sx.restore();
    }
    sx.globalAlpha=1;
    sx.fillStyle=Math.sin(t*9+i)>-.3?'#ffd27a':z.c[1];sx.fillRect(l[0]+(i<3?1:44),l[1]+4,2,3);
  });
  const o=shake>.1?(Math.random()*2-1)*shake:0;shake*=.8;
  sx.fillStyle='#0006';sx.fillRect(62,70,20,2);
  sx.drawImage(rockc,60+o,46+o);
  chips=chips.filter(c=>c.l>0);
  sx.fillStyle=z.c[1];
  chips.forEach(c=>{c.x+=c.vx;c.y+=c.vy;c.vy+=.15;c.l--;sx.fillRect(c.x|0,c.y|0,1,1)});
  requestAnimationFrame(sceneFrame);
}
