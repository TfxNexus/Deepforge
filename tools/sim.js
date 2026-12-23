// Pacing simulator. Run: node tools/sim.js   (optional: node tools/sim.js '{"starAt":5e7}' 150)
// Plays the real formulas from js/ with a very keen player: 2 taps a second without stopping, every ability
// on cooldown, every lucky vein, all quests and the crate each day. A real player will be slower.
// Other players: PLAYER=notap (stops tapping after the first hire) or PLAYER=idle (also no abilities or veins).
// Guardians are not simulated.
const engine=require('./engine');
let seed=+process.env.SEED||1;
const random=()=>(seed=(seed*48271)%2147483647)/2147483647; // repeatable runs
const E=engine(random);
Object.assign(E.TUNE,eval('('+(process.argv[2]||'{}')+')'));
const IDLE=process.env.PLAYER==='idle',NOTAP=process.env.PLAYER==='notap'; // notap: uses abilities and veins, stops tapping once hired // taps only until the first hire, no abilities or veins
const HOURS=+process.argv[3]||150,DT=10,H=3600;
let t=0,lastAsc=0,lastTr=0,first=null,transcends=0,peak=0;

const lower=(list,level,cost,budget)=>{ // cheapest shop item that is affordable and not maxed
  let best=null;for(const s of list){const c=cost(s);if(level(s.id)<s.max&&c<=budget&&(!best||c<best.c))best={s,c}}return best;
};
function buy(){
  const S=E.S;
  for(const f of E.FORGE)if(!S.forge[f.id]&&f.b<=S.ore){S.ore-=f.b;S.forge[f.id]=1}
  for(let n=0;n<30;n++){
    let best=null,score=0;
    for(const h of E.HEROES){
      const c=E.costN(h,1);if(c>S.ore)continue;
      const u=E.own(h.id),doubled=E.MS.includes(u+1)?2:1;
      const add=h.r*E.ms(h)*(doubled*(u+1)-u); // gain before the multipliers every hero shares
      if(add/c>score){score=add/c;best={h,c}}
    }
    if(!best)break;
    S.ore-=best.c;S.own[best.h.id]=E.own(best.h.id)+1;S.bought=(S.bought||0)+1;
  }
}
function extras(){ // taps, abilities, veins, quests, crate, awards
  const S=E.S,cps=E.cps();
  const overDur=10+2*E.lv('s7'),overCd=Math.max(20,60-4*E.lv('s7'));
  if(IDLE){
    if(!E.cps()){S.taps+=2*DT;E.earn(2*DT*E.tap())}
    E.earn(cps*DT);
  }else{
  const taps=(NOTAP&&E.cps()?0:1)*2*DT*(1+9*overDur/overCd)*(1+E.TUNE.rockPay*E.rockAvg()/E.TUNE.rockHits); // includes the boulder shatter bonus, rare rocks at their average
  S.taps+=NOTAP&&E.cps()?0:2*DT;
  E.earn(taps*E.tap()+cps*DT);
  if(S.all>=1e3)E.earn(cps*DT*2*15/120);                                   // Crew Rally
  if(S.all>=5e4)E.earn((cps*120+E.tap()*20)*DT/180);                       // Dynamite
  const veins=DT/(E.veinDelay()/1e3+2)+(S.all>=5e5?DT/150:0);              // natural and Vein Finder
  E.earn(Math.max(cps*E.TUNE.veinSecs,E.tap()*30)*veins);S.veins=(S.veins||0)+veins;
  if(random()<veins*E.relChance())E.rollRelic();
  S.oc=(S.oc||0)+DT/overCd;
  }
  if(t%(24*H)===H){ // once a day of play: three quests and the crate
    for(let q=0;q<3;q++){E.earn(1e3+cps*900);E.rollRelic()}
    S.streak=(S.streak||0)+1;E.earn(Math.max(500*S.streak,cps*900*Math.min(S.streak,7))*(1+.25*E.lv('s8')+E.relA('crate')));
  }
  S.ach=S.ach||{};for(const a of E.ACH)if(a.ok())S.ach[a.id]=1;
}
function prestige(){
  const S=E.S;
  for(let b;(b=lower(E.STARS,E.lv,E.starCost,S.sp));){S.sp-=b.c;S.st[b.s.id]=E.lv(b.s.id)+1}
  for(let b;(b=lower(E.TSHOP,E.tl,E.coreCost,S.cp||0));){S.cp-=b.c;S.tst=S.tst||{};S.tst[b.s.id]=E.tl(b.s.id)+1}
  const g=E.gain();
  if(g>=S.sl+1&&t-lastAsc>1200){ // ascend once it doubles your Starlight
    S.sl+=g;S.sp+=g;S.asc++;S.ore=1e3*E.lv('s1');S.run=0;S.own={};S.forge={};lastAsc=t;E.rollRelic();
    if(first===null)first=t;
  }
  const c=E.coreGain();
  if(c>=Math.max(1,S.cores||0)&&t-lastTr>8*H){
    lastTr=t;transcends++;S.cores=(S.cores||0)+c;S.cp=(S.cp||0)+c;S.sl=0;S.sp=0;S.asc=0;S.st={};S.ore=0;S.run=0;S.own={};S.forge={};E.rollRelic();
  }
}

console.log(JSON.stringify(E.TUNE));
const overflow=()=>{console.log('overflow at '+(t/H).toFixed(1)+'h (the economy runs away)');process.exit(1)};
for(t=0;t<=HOURS*H;t+=DT){
  try{extras();buy();prestige()}catch(e){if(peak>1e200)overflow();throw e} // numbers past Infinity break zone()
  peak=Math.max(peak,E.S.all);
  if(!(peak<1e290))overflow();
  if(t===H||t===3*H)console.log((t/H)+'h: lifetime 1e'+Math.log10(E.S.all+1).toFixed(1)+', zone '+E.zone()+', ascensions '+E.S.asc);
  if(t&&t%(10*H)===0){
    const S=E.S;
    console.log((t/H)+'h: lifetime 1e'+Math.log10(S.all+1).toFixed(1)+', ascensions '+S.asc+', starlight '+S.sl+', cores '+(S.cores||0)+', zone '+E.zone()+', relics '+Object.keys(S.rel||{}).length+', awards '+Object.keys(S.ach).length);
  }
}
console.log('first ascension after '+(first/60|0)+' min, '+transcends+' transcends. Finished '+HOURS+'h with no overflow.');
