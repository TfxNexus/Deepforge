// Draws the link preview picture (art/og.jpg, 1200x630). There is nothing to install:
// open the game, paste this whole file into the browser console, and put the downloaded og.jpg in art/.
(async()=>{
  const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');
  const pic=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
  const front=['iris','moss','brindle','tamsin','vex'],back=['kael','orrin','nyx','sora'];
  const [bg,gem]=await Promise.all(['art/bg-5.webp','art/ui/i-gem.png'].map(pic));
  const face={};for(const id of [...front,...back])face[id]=await pic('art/'+id+'-face.webp');
  await Promise.all(['700 80px Head','800 30px Body'].map(f=>document.fonts.load(f)));
  x.imageSmoothingEnabled=false;x.drawImage(bg,0,120,576,302,0,0,1200,630);
  const g=x.createLinearGradient(0,0,0,630);g.addColorStop(0,'#140b1ee0');g.addColorStop(1,'#140b1e90');x.fillStyle=g;x.fillRect(0,0,1200,630);
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  const card=(id,a,b,w)=>{const h=w*7/6;x.fillStyle='#140b1e';x.fillRect(a-9,b-9,w+18,h+18);x.fillStyle=HEROES.find(v=>v.id===id).c;x.fillRect(a-5,b-5,w+10,h+10);x.drawImage(face[id],a,b,w,h)};
  back.forEach((id,i)=>card(id,146+i*242,216,182));
  front.forEach((id,i)=>card(id,30+i*238,372+Math.abs(i-2)*5,186));
  const text=(t,b,size,color,f='Head')=>{x.font='700 '+size+'px '+f;x.textAlign='center';x.fillStyle='#140b1e';x.fillText(t,600+size/18,b+size/18);x.fillStyle=color;x.fillText(t,600,b)};
  x.font='700 124px Head';x.textAlign='center';x.fillStyle='#140b1e';x.fillText('Deepforge',612,132);x.fillStyle='#ff5f98';x.fillText('Deepforge',606,126);x.fillStyle='#fff4e0';x.fillText('Deepforge',600,120);
  x.imageSmoothingEnabled=false;for(const a of [180,936])x.drawImage(gem,a,46,84,84);
  text('Nine anime miners. One endless mine. Free in your browser.',184,34,'#ffd34d');
  x.strokeStyle='#140b1e';x.lineWidth=20;x.strokeRect(0,0,1200,630);x.strokeStyle='#ffd34d';x.lineWidth=5;x.strokeRect(12,12,1176,606);
  const a=document.createElement('a');a.href=c.toDataURL('image/jpeg',.88);a.download='og.jpg';
  a.click();
})();
