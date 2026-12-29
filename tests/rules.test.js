// Run: node --test
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const engine=require('../tools/engine');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');

test('hero cost grows by TUNE.growth per level, and buying ten costs the sum of ten buys',()=>{
  const E=engine(),h=E.HEROES[0];
  assert.equal(E.costN(h,1),h.b);
  E.S.own[h.id]=10;
  assert.equal(E.costN(h,1),Math.ceil(h.b*E.TUNE.growth**10));
  const ten=E.costN(h,10);let sum=0;
  for(let i=0;i<10;i++){sum+=E.costN(h,1);E.S.own[h.id]++}
  assert.ok(Math.abs(ten-sum)<=10);
});

test('"Max" never buys more than you can pay for',()=>{
  const E=engine(),h=E.HEROES[2];
  for(const ore of [0,h.b-1,h.b,5e6,3e12]){
    E.S.ore=ore;const n=E.maxN(h);
    if(n)assert.ok(E.costN(h,n)<=ore+1);
    assert.ok(E.costN(h,n+1)>ore);
  }
});

test('zones change at their thresholds and carry on past the handcrafted ones',()=>{
  const E=engine();
  for(let i=1;i<6;i++){
    E.S.run=E.ZONES[i].at-1;assert.equal(E.zone(),i-1);
    E.S.run=E.ZONES[i].at;assert.equal(E.zone(),i);
  }
  E.S.run=E.ZONES[5].at*100;assert.equal(E.zone(),6);
  assert.equal(E.ZONES[6].m,E.ZONES[5].m*3);
});

test('Starlight: the ore target shown on screen is the ore that pays out',()=>{
  const E=engine();
  for(const magnet of [0,7]){
    E.S.tst={t2:magnet};
    for(const g of [1,2,25,400]){
      E.S.run=E.oreForStars(g)*1.000001;assert.equal(E.gain(),g);
      E.S.run=E.oreForStars(g)*.999;assert.equal(E.gain(),g-1);
    }
  }
});

test('Cores need 20,000 Starlight for the first one',()=>{
  const E=engine();
  E.S.sl=E.TUNE.coreAt-1;assert.equal(E.coreGain(),0);
  E.S.sl=E.TUNE.coreAt;assert.equal(E.coreGain(),1);
});

test('tap power counts the multipliers once (guards against the runaway economy)',()=>{
  const E=engine();
  const before=E.tap();
  E.S.sl=1000;                                   // a big Starlight multiplier on everything
  const x=1+E.TUNE.starBonus*1000;assert.ok(Math.abs(E.tap()/before-x)<1e-9);  // not squared
  E.S.own={tamsin:100};
  const hand=E.smul()*E.zmult();
  assert.ok(Math.abs(E.tap()-(hand+E.cps()*E.TUNE.tapShare))<1e-6*E.tap());
});

test('the boulder shatters on the last hit, pays once and starts over',()=>{
  const E=engine(),n=E.TUNE.rockHits,pay=E.tap()*E.TUNE.rockPay;
  for(let i=1;i<n;i++)assert.equal(E.rockHit(),0);
  assert.equal(E.rockHit(),pay);
  assert.equal(E.S.rock,0);assert.equal(E.S.broken,1);assert.equal(E.S.ore,pay);
});

test('a rare boulder pays its multiple once, then a new rock is rolled',()=>{
  for(const [roll,next] of [[0,'gold'],[.0799,'gold'],[.0801,'gem'],[.0999,'gem'],[.1001,''],[.99,'']]){
    const E=engine(()=>roll);assert.equal(E.rollRock(),next,'roll '+roll);
  }
  const E=engine(()=>.99),n=E.TUNE.rockHits,plain=E.tap()*E.TUNE.rockPay;
  E.S.kind='gem';E.S.rock=n-1;
  assert.equal(E.rockHit(),plain*E.TUNE.rare.gem.mult);
  assert.equal(E.S.kind,'');assert.equal(E.S.rare,1);
  E.S.kind='something-old';assert.equal(E.rockMult(E.S.kind),1); // an unknown kind in a save is just a plain rock
  assert.ok(Math.abs(E.rockAvg()-(1+.08*3+.02*9))<1e-12);
});

test('every hero has a chapter for each story level',()=>{
  const E=engine();
  for(const h of E.HEROES){
    assert.equal(E.STORIES[h.id].length,E.STORY_AT.length,h.id);
    for(const s of E.STORIES[h.id])assert.ok(s.t&&s.x,h.id);
  }
});

test('a story opens once and stays open after the hero is reset',()=>{
  const E=engine();
  E.S.own={moss:24};assert.equal(E.noteLevels().length,0);
  E.S.own.moss=30;assert.equal(E.noteLevels()[0].id,'moss');
  assert.equal(E.noteLevels().length,0);
  E.S.own={};E.noteLevels();assert.equal(E.bestLv('moss'),30);
  E.S.own={moss:26};assert.equal(E.noteLevels().length,0); // re-hiring is not news
});

test('offline gains are capped at 8 hours plus Time Dilation',()=>{
  const E=engine();E.S.own={moss:5};
  assert.equal(E.offlineGain(1e9),E.offlineGain(8*3600));
  E.S.tst={t4:2};
  assert.equal(E.offlineGain(1e9),E.offlineGain(12*3600));
  assert.equal(E.offlineCap(),12*3600); // the welcome back window quotes these two
  assert.ok(Math.abs(E.offlineGain(3600)-E.cps()*3600*E.offlineRate())<1e-9);
});

test('an old save loads, keeps its progress and gets defaults for new fields',()=>{
  const E=engine();
  const S=E.loadSave(JSON.stringify({ore:123,own:{brindle:4},sl:2}));
  assert.equal(S.ore,123);assert.equal(S.own.brindle,4);assert.equal(S.sl,2);
  assert.equal(S.asc,0);assert.equal(Object.keys(S.forge).length,0);
  E.S=S;assert.ok(E.cps()>0&&Number.isFinite(E.tap()));
  assert.equal(E.loadSave(null).ore,0);
});

test('damaged save text is refused instead of silently replaced',()=>{
  const E=engine();
  for(const bad of ['{"ore":','42','[1]','null'])assert.throws(()=>E.loadSave(bad),bad);
});

test('every id is unique (saves are keyed by id)',()=>{
  const E=engine();
  for(const k of ['HEROES','FORGE','STARS','TSHOP','RELICS','ACH']){
    const ids=Array.from(E[k],x=>x.id);assert.equal(new Set(ids).size,ids.length,k);
  }
});

test('the offline file list and index.html match the files and cache version',()=>{
  const sw=read('sw.js'),html=read('index.html');
  const listed=[...sw.matchAll(/'([^']+\.(?:png|webp|js|css|html|woff2|webmanifest))'/g)].map(m=>m[1]);
  for(const f of listed)assert.ok(fs.existsSync(path.join(root,f)),'sw.js lists a missing file: '+f);
  const version=sw.match(/deepforge-v(\d+)/)[1];
  for(const m of html.matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)\?v=(\d+)"/g)){
    assert.equal(m[2],version,m[1]+' has a different version from sw.js');
    assert.ok(listed.includes(m[1]),m[1]+' is not cached by sw.js');
  }
});

test('every script parses',()=>{
  for(const f of fs.readdirSync(path.join(root,'js'))){
    const src=read('js/'+f).replace(/^import .*$/m,'').replace(/^export /gm,''); // two files are modules
    assert.doesNotThrow(()=>new vm.Script(src,{filename:f}),f);
  }
});

test('the classic scripts can share one global scope (no name is declared twice)',()=>{
  const files=[...read('index.html').matchAll(/<script src="(js\/[^"?]+)/g)].map(m=>m[1]);
  const all=files.map(f=>read(f).replace(/^'use strict';/,'')).join('\n;\n');
  assert.doesNotThrow(()=>new vm.Script(all));
});

test('there is one song per handcrafted zone, and music is off by default',()=>{
  const E=engine(),ctx=vm.createContext({SET:{},AC:null,document:{addEventListener(){}},addEventListener(){},setInterval(){}});
  const songs=vm.runInContext(read('js/music.js').replace(/^'use strict';/,'')+';SONGS',ctx);
  assert.equal(songs.length,E.ZONES.length);
  for(const s of songs){
    assert.equal(s.tune.length,16);
    for(const n of s.tune)assert.ok(n===null||(Number.isInteger(n)&&n>=0));
  }
  assert.match(read('js/settings.js'),/music:false/);
});

test('guardians are fought one zone at a time, and losing costs nothing',()=>{
  const E=engine();E.S.own={moss:10};
  assert.equal(E.guardNext(),0);
  E.S.run=E.ZONES[3].at;assert.equal(E.guardNext(),1);
  const lost=E.guardFight(0),before=JSON.stringify(E.S);
  assert.equal(E.guardHit(lost,lost.hp,E.TUNE.guardSecs*1e3+1),'lose');
  assert.equal(JSON.stringify(E.S),before);
  const f=E.guardFight(0);
  assert.equal(E.guardHit(f,f.hp/2,1000),'');assert.equal(E.guardHit(f,f.hp,2000),'win');
  assert.equal(E.S.guard,1);assert.equal(E.guardNext(),2);
});

test('the crew alone is too slow, but one Crew Rally or Dynamite is enough',()=>{
  const E=engine(),T=E.TUNE,crew=T.guardSecs;
  assert.ok(crew<T.guardNeed);
  assert.ok(crew+15*2>=T.guardNeed); // Rally: 15s at three times the speed
  assert.ok(crew+120>=T.guardNeed);  // Dynamite: 2 minutes of crew work at once
});

test('an old save is not asked to fight for zones it already reached',()=>{
  const E=engine();
  E.S=E.loadSave(JSON.stringify({all:6e6,run:6e6}));assert.equal(E.S.guard,2);assert.equal(E.guardNext(),0);
  E.S=E.loadSave(null);assert.equal(E.S.guard,0);
});

test('a save made after Transcend counts as further ahead than the one before it',()=>{
  const E=engine(),before={sl:500,all:1e9},after={cores:2,sl:0,all:1e9};
  assert.ok(E.cmpSave(after,before)>0);assert.ok(E.cmpSave(before,after)<0);
  assert.ok(E.cmpSave({sl:2},{sl:1,all:9})>0);assert.equal(E.cmpSave(before,{...before}),0);
});

test('new players get the tutorial and existing players do not',()=>{
  const E=engine();
  assert.equal(E.loadSave(null).tut,0);
  assert.ok(E.loadSave(JSON.stringify({all:500,taps:40})).tut>=E.GUIDE_STEPS.length);
  assert.equal(E.loadSave(JSON.stringify({tut:3,all:500})).tut,3);
});

test('every guide step can be finished, and every tip has its own id',()=>{
  const E=engine();
  for(const s of E.GUIDE_STEPS)assert.ok(s.say&&(s.next||s.done||s.open));
  assert.equal(new Set(E.GUIDE_TIPS.map(t=>t.id)).size,E.GUIDE_TIPS.length);
  for(const s of [...E.GUIDE_STEPS,...E.GUIDE_TIPS]){
    const tab=s.tab||s.open;if(tab)assert.ok(read('index.html').includes('data-t="'+tab+'"'),tab);
  }
});

test('time to afford: rounds up, and is empty when affordable or nothing comes in',()=>{
  const {eta}=engine();
  assert.equal(eta(100,100,5),'');assert.equal(eta(100,0,0),'');
  assert.equal(eta(100,41,1),'59s');assert.equal(eta(61,0,1),'2m');
  assert.equal(eta(3600,0,1),'1h 0m');assert.equal(eta(90000,0,1),'1d 1h');assert.equal(eta(1e30,0,1),'99d+');
});

test('every hero has stories and every picture the game asks for exists',()=>{
  const E=engine(),has=f=>assert.ok(fs.existsSync(path.join(__dirname,'..',f)),f);
  for(const h of E.HEROES){
    assert.equal(E.STORIES[h.id].length,3,h.id);
    for(const n of [h.id,...(E.OUTFITS[h.id]?[h.id+'-'+E.OUTFITS[h.id].id]:[])])
      for(const f of ['.webp','-face16.png','-chibi.webp'])has('art/'+n+f);
  }
  for(let n=1;n<=E.ART_ZONES;n++){has('art/bg-'+n+'.webp');has('art/tun-'+n+'.webp')}
});

test('an outfit needs awards, and endless names line up with their scenery',()=>{
  const E=engine();
  assert.equal(E.outfitOpen('brindle'),false);assert.equal(E.heroArt('brindle'),'brindle');
  E.S.ach={a:1,b:1,c:1,d:1,e:1};assert.equal(E.outfitOpen('brindle'),true);
  E.S.outfit={brindle:'winter'};assert.equal(E.heroArt('brindle'),'brindle-winter');assert.equal(E.heroArt('moss'),'moss');
  assert.equal(E.ENDLESS.length,E.ART_ZONES);
  assert.equal(E.ZONES[6].n,'Sunken Garden');assert.equal(E.ZONES[15].n,'Sunken Garden 2');
});

test('the help book has an entry for every tab',()=>{
  const E=engine(),tabs=[...read('index.html').matchAll(/data-t="(\w+)"/g)].map(m=>m[1]);
  assert.equal(tabs.length,8);
  for(const t of tabs)assert.ok(E.HELP.some(h=>h.id===t&&h.x),t);
});

test('foreman: must be hired, waits before changing, and the bonus stops while they are not hired',()=>{
  const E=engine(),cd=E.TUNE.bossCd;
  assert.deepEqual(Object.keys(E.FOREMEN).sort(),E.HEROES.map(h=>h.id).sort());
  assert.equal(E.setBoss('orrin',0),false);
  E.S.own={orrin:1,iris:1,sora:1};const full=E.disc();
  assert.equal(E.setBoss('orrin',0),true);assert.ok(Math.abs(E.disc()-full*.92)<1e-9);
  assert.equal(E.setBoss('iris',cd-1),false);assert.equal(E.setBoss('iris',cd),true);assert.equal(E.disc(),full);
  E.S.run=E.oreForStars(10)*1.000001;assert.equal(E.gain(),10);
  E.S.own={};assert.equal(E.boss('iris',1),1);assert.equal(E.S.boss,'iris');
  E.S.own={sora:1};E.setBoss('sora',cd*3);assert.equal(E.guardTime(),E.TUNE.guardSecs+10);
});

test('expedition: one at a time, finishes by the clock, pays once',()=>{
  const E=engine();
  assert.equal(E.startTrip('moss',1,0),false);
  E.S.own={moss:10};
  assert.equal(E.startTrip('moss',2,0),false);assert.equal(E.startTrip('moss',4,0),true);assert.equal(E.startTrip('moss',1,0),false);
  assert.equal(E.endTrip(4*36e5-1),null);assert.equal(E.tripLeft(-1e9),4*36e5);
  const expect=E.tripOre('moss',4),had=E.S.ore,r=E.endTrip(4*36e5);
  assert.equal(r.relics,1);assert.ok(Math.abs(E.S.ore-had-expect)<1e-6);assert.equal(E.endTrip(9e9),null);
});

test('longer expeditions bring more in total, with less per hour',()=>{
  const {TRIPS}=engine();
  for(let i=1;i<TRIPS.length;i++){
    assert.ok(TRIPS[i].h*TRIPS[i].share>TRIPS[i-1].h*TRIPS[i-1].share);assert.ok(TRIPS[i].share<TRIPS[i-1].share);
  }
});

test('auto-hire: a late unlock that can be off and never touches the reserve',()=>{
  const E=engine();
  E.S.own={moss:10};E.S.all=1e6;E.S.ore=1e5;E.S.auto={on:1,keep:0};
  assert.equal(E.autoHire(),0); // still locked
  E.S.asc=3;E.S.auto.on=0;assert.equal(E.autoHire(),0);
  E.S.auto={on:1,keep:600};
  for(let i=0;i<50;i++)E.autoHire();
  assert.ok(E.own('moss')>10||E.own('tamsin')>0);assert.ok(E.S.ore>=E.steadyCps()*600);
  const E2=engine();E2.S.asc=3;E2.S.own={moss:10};E2.S.auto={on:1,keep:600};E2.S.ore=E2.steadyCps()*600; // exactly the reserve
  assert.equal(E2.autoHire(),0);
  E2.S.ore+=1e4;assert.ok(E2.autoHire()>0);assert.ok(E2.S.ore>=E2.steadyCps()*600);
  E2.S.asc=0;E2.S.cores=1;assert.equal(E2.autoOpen(),true); // Transcend resets asc, the unlock stays
});

test('best hire stays within the budget and never suggests a hero not seen yet',()=>{
  const E=engine();assert.equal(E.bestHire(Infinity),null);
  E.S.all=10;assert.equal(E.bestHire(14),null);assert.equal(E.bestHire(15).id,'brindle');
});

test('bonds: both heroes must reach the level, both get stronger, and Ascension keeps it',()=>{
  const E=engine(),b=E.BONDS.find(b=>b.id==='fuse'),moss=E.HEROES.find(h=>h.id==='moss');
  for(const x of E.BONDS)for(const id of [x.a,x.b,...x.talk.map(t=>t[0])])assert.ok(E.HEROES.some(h=>h.id===id),id);
  E.S.own={moss:25,tamsin:24};E.noteLevels();assert.equal(E.bondRank(b),0);const before=E.heroRate(moss);
  E.S.own.tamsin=25;assert.equal(E.bondRank(b),1);assert.ok(Math.abs(E.heroRate(moss)/before-1.1)<1e-9);
  E.noteLevels();E.S.own={};assert.equal(E.bondRank(b),1);
});

test('every hero has something to say',()=>{
  const E=engine();for(const h of E.HEROES)assert.ok(E.CHATTER[h.id].length>=3,h.id);
  for(const k in E.CHAT_FOR)for(const [id,t] of E.CHAT_FOR[k])assert.ok(t&&E.CHATTER[id],k);
});

test('goals: the closest comes first, each step pays once, and finished goals disappear',()=>{
  const E=engine();
  assert.equal(E.goalList().length,E.GOALS.length);assert.equal(E.claimGoal('ore'),0);assert.equal(E.claimGoal('nope'),0);
  E.S.all=1e6;assert.equal(E.goalList()[0].q.id,'ore');
  const had=E.S.ore;assert.ok(E.claimGoal('ore')>0);assert.ok(E.S.ore>had);assert.equal(E.claimGoal('ore'),0);
  assert.equal(E.goalNow(E.GOALS[0]).need,1e9);
  E.S.goals.bonds=4;assert.equal(E.goalNow(E.GOALS.find(q=>q.id==='bonds')),null);
  for(const q of E.GOALS){assert.ok(fs.existsSync(path.join(root,'art/ui/i-'+q.i+'.png')),q.i);for(let i=1;i<4;i++)assert.ok(q.g(i)>q.g(i-1),q.id)}
});

test('weekend events: Saturday and Sunday share one, weekdays name the next, and each takes a turn',()=>{
  const E=engine(),at=(d,h=12)=>E.eventAt(new Date(2027,0,d,h).getTime()); // 2 January 2027 is a Saturday
  assert.equal(at(1,23).on,false);assert.equal(at(2,0).on,true);assert.equal(at(3,23).on,true);assert.equal(at(4,0).on,false);
  assert.equal(at(1).e.id,at(2).e.id);assert.equal(at(2).e.id,at(3).e.id);assert.equal(at(4).e.id,at(9).e.id);
  assert.equal(at(2).ends,new Date(2027,0,4).getTime());assert.equal(at(1).ends,new Date(2027,0,2).getTime());assert.equal(at(4).ends,new Date(2027,0,9).getTime());
  assert.equal(new Set([2,9,16,23].map(d=>at(d).e.id)).size,E.EVENTS.length);
});

test('an event changes only its own rule, and only while it is on',()=>{
  const E=engine(()=>.2);E.S.own={moss:5};E.S.run=E.oreForStars(10)*1.0001;
  const trip=E.tripOre('moss',1),vein=E.veinDelay(),cps=E.cps();
  assert.equal(E.rollRock(),'');E.eventId='gold';assert.equal(E.rollRock(),'gold');assert.equal(E.gain(),10);
  E.eventId='star';assert.equal(E.gain(),12);assert.equal(E.cps(),cps);
  E.eventId='trip';assert.ok(Math.abs(E.tripOre('moss',1)/trip-1.5)<1e-9);
  E.eventId='vein';assert.ok(Math.abs(E.veinDelay()/vein-.5)<1e-9);
});

test('the depth history stays small, keeps its first point and survives a clock set back',()=>{
  const E=engine();
  for(let i=0;i<5000;i++){E.S.all=10**(i/500);E.noteHistory(i*10*6e4)}
  assert.ok(E.S.hist.length<=E.HIST_MAX);assert.equal(E.S.hist[0][0],0);assert.equal(E.S.hist[E.S.hist.length-1][0],49990);
  assert.equal(E.noteHistory(49991*6e4),false);assert.ok(JSON.stringify(E.S.hist).length<2500);
  E.noteHistory(100*6e4);assert.ok(E.S.hist.every(p=>p[0]<=100));
});

test('backup reminder: only with real progress, and quiet for a week after a backup or "Later"',()=>{
  const E=engine(),now=1e12;
  assert.equal(E.backupDue(now),false);
  E.S.all=1e6;assert.equal(E.backupDue(now),true);
  E.S.bk=now;assert.equal(E.backupDue(now+E.BACKUP_AFTER-1),false);assert.equal(E.backupDue(now+E.BACKUP_AFTER),true);
  E.S.bkAsk=now+E.BACKUP_AFTER;assert.equal(E.backupDue(now+E.BACKUP_AFTER),false);
});

test('a big save still fits in the cloud (20,000 characters)',()=>{
  const E=engine(),S=E.S;S.all=1e300;S.ore=S.run=1.2345678901234567e290;
  for(const h of E.HEROES)S.own[h.id]=1234;E.noteLevels();
  for(const [k,list] of [['forge',E.FORGE],['st',E.STARS],['tst',E.TSHOP],['rel',E.RELICS],['ach',E.ACH],['goals',E.GOALS]]){S[k]=S[k]||{};for(const x of list)S[k][x.id]=1234}
  for(let i=0;i<400;i++)E.noteHistory(i*864e5);
  assert.ok(JSON.stringify(S).length<8000);
});

test('every control in the page has a name, and every id is used once',()=>{
  const html=read('index.html'),ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const m of html.matchAll(/<(?:input|textarea|select)\b[^>]*>/g)){
    const id=(m[0].match(/id="([^"]+)"/)||[])[1],inside=html.slice(html.lastIndexOf('<label',m.index),m.index);
    assert.ok(/aria-label=/.test(m[0])||html.includes('for="'+id+'"')||!inside.includes('</label>'),m[0]);
  }
});

test('deleting the cloud copy: deletes both, falls back to an empty save, and gives uploads back if it fails',async()=>{
  const src=read('js/cloud.js'),part=src.slice(src.indexOf('globalThis.cloud={'),src.indexOf('async function onUser'));
  const run=async(refuse,online)=>{
    const log=[],F={doc:(db,c,id)=>c+'/'+id,deleteDoc:async d=>{if(refuse.includes(d))throw new Error('denied');log.push('delete '+d)},setDoc:async(d,v)=>{log.push('empty '+d+' '+v.data)}};
    const ctx=vm.createContext({F,db:{},navigator:{onLine:online},setTimeout:()=>{},Promise,Error,Date});
    vm.runInContext("let hold=false;const user={uid:'u'};"+part+';globalThis.held=()=>hold',ctx);
    let failed=false;await ctx.cloud.wipe().catch(()=>{failed=true});return {log,failed,held:ctx.held()};
  };
  assert.deepEqual(await run([],true),{log:['delete users/u','delete board/u'],failed:false,held:true});
  assert.deepEqual(await run(['users/u'],true),{log:['empty users/u {}','delete board/u'],failed:false,held:true});
  assert.deepEqual(await run([],false),{log:[],failed:true,held:false});
});
