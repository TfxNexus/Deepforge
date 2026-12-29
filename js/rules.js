'use strict';
// Game formulas with no screen code, shared by the game, tools/sim.js and tests/.
// They read the globals S (the save), overUntil and rallyUntil, which js/game.js declares.
const fresh=()=>({ore:0,run:0,all:0,taps:0,own:{},forge:{},st:{},sl:0,sp:0,asc:0,t:Date.now()});
// Turns stored text into a save. Fields added in later versions get their default. Throws on damaged text.
const loadSave=text=>{const v=JSON.parse(text||'{}');if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('not a save');const s=Object.assign(fresh(),v);
  // saves from before guardians existed are not asked to fight for zones they may already have reached
  if(s.guard===undefined)s.guard=zoneAt(s.all);
  // someone who has already played is not put through the tutorial (99 = finished)
  if(s.tut===undefined)s.tut=v.all||v.taps?99:0;
  return s};

const lv=id=>S.st[id]||0,own=id=>S.own[id]||0;
const tl=id=>(S.tst&&S.tst[id])||0;
const earn=x=>{S.ore+=x;S.run+=x;S.all+=x};
// The weekend event. eventId is '' on other days; js/game.js keeps it up to date from the clock.
const during=id=>eventId===id?EVENTS.find(e=>e.id===id).v:1;
// Saturday and Sunday belong to one event; on other days this names the next one. ends = when that changes.
const eventAt=now=>{
  const d=new Date(now),y=d.getFullYear(),m=d.getMonth(),date=d.getDate();
  const n=Date.UTC(y,m,date)/864e5-2,since=((n%7)+7)%7,on=since<2,week=Math.floor(n/7)+(on?0:1); // day 2 of 1970 was a Saturday
  return {e:EVENTS[((week%EVENTS.length)+EVENTS.length)%EVENTS.length],on,week,ends:new Date(y,m,date+(on?2:7)-since).getTime()};
};
// The boulder wears down with each hit. When it shatters it pays a bonus worth rockPay taps and starts again.
// S.kind is the rock on the ledge now: '' (plain) or a key of TUNE.rare.
const rockMult=kind=>TUNE.rare[kind]?TUNE.rare[kind].mult:1;
const rollRock=()=>{let x=Math.random();for(const [kind,r] of Object.entries(TUNE.rare)){const odds=r.odds*during('gold');if(x<odds)return kind;x-=odds}return ''};
const rockAvg=()=>Object.values(TUNE.rare).reduce((a,r)=>a+r.odds*(r.mult-1),1); // average payout, in plain rocks
const rockHit=()=>{
  S.rock=(S.rock||0)+1;if(S.rock<TUNE.rockHits)return 0;
  S.rock=0;S.broken=(S.broken||0)+1;if(TUNE.rare[S.kind])S.rare=(S.rare||0)+1;
  const g=tap()*TUNE.rockPay*rockMult(S.kind)*boss('kael',1);earn(g);S.kind=rollRock();return g;
};
// S.best keeps the highest level each hero ever reached, so stories stay open after Ascension.
const bestLv=id=>Math.max((S.best||{})[id]||0,own(id));
const noteLevels=()=>{ // returns the heroes who have just opened a new chapter
  S.best=S.best||{};
  return HEROES.filter(h=>{
    const was=S.best[h.id]||0,now=own(h.id);if(now<=was)return false;
    S.best[h.id]=now;return STORY_AT.some(n=>was<n&&now>=n);
  });
};
const zoneAt=ore=>{const L=ZONES.length-1,a=ZONES[L].at;return ore<a?ZONES.reduce((x,z,i)=>ore>=z.at?i:x,0):L+Math.floor(Math.log(ore/a)/Math.log(100)+1e-9)};
const zone=()=>zoneAt(S.run);
const zmult=()=>1+(ZONES[zone()].m**TUNE.zonePow-1)*(1+.2*lv('s6')+.1*tl('t5'));

// The foreman's bonus counts only while that hero is hired (Ascension keeps the choice; hire them again).
const boss=(id,otherwise)=>S.boss===id&&own(id)>0?FOREMEN[id].v:otherwise;
const bossWait=now=>Math.max(0,Math.min(TUNE.bossCd,(S.bossAt||0)-now)); // ms until it can change
const setBoss=(id,now)=>{
  if(!FOREMEN[id]||!own(id)||S.boss===id||bossWait(now))return false;
  S.boss=id;S.bossAt=now+TUNE.bossCd;return true;
};

// Expeditions run on the clock, so they finish while the game is closed. S.trip = {id, h, end}.
const tripType=h=>TRIPS.find(t=>t.h===h);
const tripLeft=now=>S.trip?Math.max(0,Math.min(S.trip.h*36e5,S.trip.end-now)):0; // ms
const tripDone=now=>!!S.trip&&!tripLeft(now);
// paid at the crew's speed at the time of collecting, so nothing is carried over an Ascension
const tripOre=(id,h)=>Math.max(500,steadyCps()*h*3600*tripType(h).share*(1+Math.min(1,own(id)/100)))*during('trip');
const startTrip=(id,h,now)=>{if(S.trip||!own(id)||!tripType(h))return false;S.trip={id,h,end:now+h*36e5};return true};
// Ends a finished trip and pays the ore. Returns {id, ore, relics}, or null if there is nothing to collect.
const endTrip=now=>{
  if(!tripDone(now))return null;
  const {id,h}=S.trip,t=tripType(h),ore=tripOre(id,h);earn(ore);S.trip=null;S.trips=(S.trips||0)+1;
  return {id,ore,relics:t.relics+(Math.random()<t.chance?1:0)};
};

// relics, awards, prestige multipliers
const relLv=id=>(S.rel&&S.rel[id])||0;
const relA=type=>RELICS.reduce((a,r)=>a+(r.type===type?r.v*Math.pow(relLv(r.id),.8):0),0);
const relB=type=>1+relA(type);
const relChance=()=>.2+.05*tl('t3');
const achBonus=()=>.02*Object.keys(S.ach||{}).length;
const coreMul=()=>Math.pow(1+(S.cores||0),TUNE.corePow)*(1+.2*tl('t1'));
const coreGain=()=>Math.floor(Math.sqrt((S.sl||0)/TUNE.coreAt));
const coreCost=s=>Math.ceil(s.b*s.g**tl(s.id));
const smul=()=>(1+TUNE.starBonus*S.sl+achBonus())*coreMul()*relB('all');

// Crew bonds. They use the highest level ever reached, so they survive Ascension.
const bondRank=b=>{const l=Math.min(bestLv(b.a),bestLv(b.b));return BOND_AT.filter(n=>l>=n).length};
const bondMul=id=>1+BOND_ADD*BONDS.reduce((a,b)=>a+(b.a===id||b.b===id?bondRank(b):0),0);

// income
const fmul=t=>FORGE.reduce((a,f)=>a*(S.forge[f.id]&&f.t===t?f.v:1),1);
const ms=h=>2**MS.filter(n=>own(h.id)>=n).length;
const heroRate=h=>h.r*TUNE.rate*own(h.id)*ms(h)*bondMul(h.id)*fmul('all')*smul()*zmult()*(Date.now()<rallyUntil?3:1);
const cps=()=>HEROES.reduce((a,h)=>a+heroRate(h),0);
const steadyCps=()=>cps()/(Date.now()<rallyUntil?3:1); // income without the Crew Rally boost
// Your hand gets the multipliers once. The 0.5% crew share already includes them.
const tap=()=>((1+TUNE.hand*own('brindle'))*fmul('tap')*(1+.5*lv('s4'))*smul()*zmult()+cps()*TUNE.tapShare)*(Date.now()<overUntil?TUNE.overTap:1)*relB('tap')*boss('brindle',1);
const offlineCap=()=>28800+7200*tl('t4'); // longest time away that pays, in seconds
const offlineRate=()=>.75+.05*lv('s3')+relA('off')+boss('vex',0); // share of normal crew speed while away
const offlineGain=seconds=>cps()*Math.min(seconds,offlineCap())*offlineRate();

// Zone guardians. S.guard = the deepest zone whose guardian is beaten; they are fought one at a time, in order.
const guardNext=()=>zone()>(S.guard||0)?(S.guard||0)+1:0; // 0 = nobody to fight
const guardTime=()=>TUNE.guardSecs+boss('sora',0); // seconds
const guardFight=now=>{const hp=Math.max(steadyCps()*TUNE.guardNeed,tap()*20);return {zone:guardNext(),hp,max:hp,end:now+guardTime()*1e3}};
// Applies damage to a fight. Returns 'win', 'lose' (out of time) or '' while it goes on.
const guardHit=(f,damage,now)=>{if(now>f.end)return 'lose';f.hp=Math.max(0,f.hp-damage);if(f.hp>0)return '';S.guard=f.zone;return 'win'};

// Goals board. S.goals = steps already claimed per goal.
const goalNow=q=>{
  const i=(S.goals||{})[q.id]||0,need=q.g(i),have=q.v();
  return need?{q,i,need,have,ready:have>=need,p:Math.min(1,q.log?Math.log10(have+1)/Math.log10(need+1):have/need)}:null;
};
const goalList=()=>GOALS.map(goalNow).filter(Boolean).sort((a,b)=>b.ready-a.ready||b.p-a.p); // closest first
const claimGoal=id=>{ // pays the ore and returns it (0 = not ready); the caller adds the relic
  const q=GOALS.find(q=>q.id===id),s=q&&goalNow(q);if(!s||!s.ready)return 0;
  S.goals=S.goals||{};S.goals[id]=s.i+1;const ore=1e3+steadyCps()*GOAL_PAY;earn(ore);return ore;
};

// Statistics. Depth is the leaderboard score: +100 each time lifetime ore grows tenfold.
const depthOf=all=>Math.floor(Math.log10((all||0)+1)*100);
// S.hist = [minute, depth] points for the chart. When it is full every second point goes, so old times get coarser and the save stays small.
const HIST_MAX=120,HIST_GAP=10;
const noteHistory=now=>{
  const m=Math.floor(now/6e4),h=S.hist=S.hist||[];
  while(h.length&&h[h.length-1][0]>m)h.pop(); // the clock was set back
  if(h.length&&m-h[h.length-1][0]<HIST_GAP)return false;
  h.push([m,depthOf(S.all)]);
  if(h.length>HIST_MAX)S.hist=h.filter((p,i)=>i%2===0||i===h.length-1);
  return true;
};

// Backup reminder: guests with real progress, a week after the last backup or the last time they said later.
const BACKUP_AFTER=7*864e5;
const backupDue=now=>S.all>=1e6&&now-Math.max(S.bk||0,S.bkAsk||0)>=BACKUP_AFTER;

// Which of two saves is further ahead (positive = a). Cores come first, because Transcend sets Starlight back to 0.
const cmpSave=(a,b)=>(a.cores||0)-(b.cores||0)||(a.sl||0)-(b.sl||0)||(a.all||0)-(b.all||0);

// "how long until I can pay": '' when already affordable or nothing is coming in. Crew income only, without Rally or taps.
const eta=(cost,have,rate)=>{
  if(have>=cost||!(rate>0))return '';
  const s=Math.ceil((cost-have)/rate),m=Math.ceil(s/60),h=Math.floor(m/60),d=Math.floor(h/24);
  return s<60?s+'s':m<60?m+'m':h<24?h+'h '+m%60+'m':d<100?d+'d '+h%24+'h':'99d+';
};

// Which art a hero wears: their id, or <id>-<outfit> once they have one on.
const outfitOpen=id=>!!OUTFITS[id]&&Object.keys(S.ach||{}).length>=OUTFITS[id].need;
const heroArt=id=>S.outfit&&OUTFITS[id]&&S.outfit[id]===OUTFITS[id].id?id+'-'+OUTFITS[id].id:id;

// costs and rewards
const disc=()=>Math.max(.2,1-.03*lv('s2')-relA('cost'))*boss('orrin',1);
const costN=(h,n)=>Math.ceil(h.b*TUNE.growth**own(h.id)*((TUNE.growth**n-1)/(TUNE.growth-1))*disc());
const maxN=h=>Math.max(0,Math.floor(Math.log(S.ore*(TUNE.growth-1)/(h.b*TUNE.growth**own(h.id)*disc())+1)/Math.log(TUNE.growth)));
// hiring
const seen=h=>own(h.id)>0||S.all>=h.b*.5; // heroes stay off the list until you are halfway to affording them
const hireHero=(h,n)=>{const c=costN(h,n);if(S.ore<c)return false;S.ore-=c;S.own[h.id]=own(h.id)+n;S.bought=(S.bought||0)+n;return true};
// the hire costing at most budget that adds the most ore per second for each ore spent, or null
const bestHire=budget=>{
  let best=null,score=0;
  for(const h of HEROES){
    const c=costN(h,1);if(!seen(h)||c>budget)continue;
    const u=own(h.id),next=2**MS.filter(n=>u+1>=n).length,s=h.r*bondMul(h.id)*(next*(u+1)-ms(h)*u)/c;
    if(s>score){score=s;best=h}
  }
  return best;
};
// Auto-hire, a late unlock. S.auto = {on, keep}: keep = seconds of crew income that must stay in the bank.
const autoOpen=()=>(S.cores||0)>0||S.asc>=3;
const autoHire=()=>{
  if(!autoOpen()||!S.auto||!S.auto.on)return 0;
  const keep=S.auto.keep||0;let n=0;
  for(let h;n<25&&(h=bestHire(S.ore-steadyCps()*keep));n++){
    const c=costN(h,1);hireHero(h,1);
    if(S.ore<steadyCps()*keep){S.ore+=c;S.own[h.id]--;S.bought--;break} // the new hire raised the reserve too far: undo it
  }
  return n;
};
const starBoost=()=>(1+.1*tl('t2'))*boss('iris',1)*during('star');
const gain=()=>Math.floor((S.run/TUNE.starAt)**TUNE.starPow*starBoost());
const oreForStars=g=>(g/starBoost())**(1/TUNE.starPow)*TUNE.starAt; // ore needed this run for gain() to reach g
const starCost=s=>Math.ceil(s.b*s.g**lv(s.id));
const veinDelay=()=>(45+Math.random()*45)*1e3*Math.max(.3,1-.1*lv('s5')-relA('vein'))*Math.max(.4,.97**own('moss'))*boss('moss',1)*during('vein');
