// Pacing simulator. Run: node tools/sim.js   (optional: node tools/sim.js '{"starAt":5e6}')
// It mirrors the formulas in js/game.js so you can tune js/data.js without playing for hours.
const fs=require('fs'),vm=require('vm');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/../js/data.js','utf8')+';this.D={ZONES,HEROES,FORGE,STARS,TUNE,MS}',ctx);
const {ZONES,HEROES,FORGE,STARS,TUNE,MS}=ctx.D;Object.assign(TUNE,eval('('+(process.argv[2]||'{}')+')'));
let S={ore:0,run:0,all:0,own:{},forge:{},st:{},sl:0,sp:0,asc:0,cores:0};
const lv=id=>S.st[id]||0,own=id=>S.own[id]||0;
const zone=()=>{const L=ZONES.length-1,a=ZONES[L].at;return S.run<a?ZONES.reduce((x,z,i)=>S.run>=z.at?i:x,0):L+Math.floor(Math.log(S.run/a)/Math.log(100)+1e-9)};
const zmult=()=>1+(ZONES[zone()].m-1)*(1+.2*lv('s6'));
const fmul=t=>FORGE.reduce((a,f)=>a*(S.forge[f.id]&&f.t===t?f.v:1),1);
const smul=()=>(1+TUNE.starBonus*S.sl)*Math.pow(1+S.cores,TUNE.corePow);
const ms=h=>2**MS.filter(n=>own(h.id)>=n).length;
const rate=(h,n)=>h.r*TUNE.rate*n*ms({id:h.id,n})*fmul('all')*smul()*zmult();
const cps=()=>HEROES.reduce((a,h)=>a+h.r*TUNE.rate*own(h.id)*ms(h)*fmul('all')*smul()*zmult(),0);
const disc=()=>1-.03*lv('s2');
const cost=h=>Math.ceil(h.b*1.15**own(h.id)*disc());
const gain=()=>Math.floor(Math.sqrt(S.run/TUNE.starAt));
const cgain=()=>Math.floor(Math.sqrt(S.sl/TUNE.coreAt));
let t=0,lastAsc=0,lastTr=0,log=[];const H=3600;
try{for(;t<150*H;t+=10){
  const inc=(cps()+2*((1+.5*own('brindle'))*fmul('tap')+cps()*.005)*smul()*zmult())*10;S.ore+=inc;S.run+=inc;S.all+=inc;
  for(let n=0;n<30;n++){
    let best=null,bv=1e300;
    HEROES.forEach(h=>{const c=cost(h);if(c>S.ore)return;S.own[h.id]=own(h.id)+1;const d=cps();S.own[h.id]--;const v=c/Math.max(1e-9,d-cps());if(v<bv){bv=v;best=['h',h,c]}});
    FORGE.forEach(f=>{if(S.forge[f.id]||f.b>S.ore)return;best=best||['f',f,f.b];if(f.b<bv*cps()*.3){bv=0;best=['f',f,f.b]}});
    if(!best)break;S.ore-=best[2];if(best[0]==='h')S.own[best[1].id]=own(best[1].id)+1;else S.forge[best[1].id]=1;
  }
  while(S.sp>0){let b=null;STARS.forEach(s=>{const c=Math.ceil(s.b*s.g**lv(s.id));if(lv(s.id)<s.max&&c<=S.sp&&(!b||c<b.c))b={s,c}});if(!b)break;S.sp-=b.c;S.st[b.s.id]=lv(b.s.id)+1}
  if(gain()>=S.sl+1&&t-lastAsc>1200){const g=gain();S.sl+=g;S.sp+=g;S.asc++;S.ore=1e3*lv('s1');S.run=0;S.own={};S.forge={};lastAsc=t;if(S.asc==1)log.push('first ascension at '+(t/60|0)+' min')}
  if(cgain()>=Math.max(1,S.cores)&&t-lastTr>8*H){lastTr=t;S.cores+=cgain();S.sl=0;S.sp=0;S.asc=0;S.st={};S.ore=0;S.run=0;S.own={};S.forge={};log.push('transcend #'+S.cores+' cores at '+(t/H).toFixed(1)+' h')}
  if(t%(H*10)===0&&t)log.push((t/H)+'h: asc '+S.asc+', starlight '+S.sl+', cores '+S.cores+', zone '+zone()+', ore/s 1e'+Math.log10(cps()+1).toFixed(1));
}
}catch(e){log.push('overflow at '+(t/H).toFixed(1)+'h (economy runs away, lower TUNE.rate or raise starAt/coreAt)')}
console.log(JSON.stringify(TUNE));console.log(log.join('\n'));
