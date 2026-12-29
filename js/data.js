// All game content lives here. Edit numbers to rebalance, add entries to grow the world.
// Heroes use the tunnels in js/scene.js (LANES), so a 9th hero also needs a new lane there.

// World: zones unlock by ore earned this run. c = [background, accent, rock]. m = ore multiplier.
const BASE_ZONES=[
  {n:'Sunless Quarry',at:0,m:1,c:['#2b2a33','#e0a458','#8d8a99'],l:'Old tools hum in the dark. Every vein starts here.'},
  {n:'Glowcap Caves',at:5e4,m:2,c:['#10283a','#58d6c4','#5f8fb4'],l:'Pale mushrooms light the way. Ore runs richer here.'},
  {n:'Magma Core',at:5e6,m:5,c:['#2e1410','#ff7a3d','#b5654d'],l:'The stone sweats. Mind where you swing.'},
  {n:'Void Rift',at:5e8,m:15,c:['#150f2b','#b28dff','#6e5aa8'],l:'Something far below is mining back.'},
  {n:'Crystal Vault',at:5e10,m:40,c:['#0b2a2e','#7ff0ff','#4aa3b0'],l:'Every wall sings. Every swing rings for miles.'},
  {n:'World Heart',at:5e12,m:120,c:['#2a0f1f','#ff6fa3','#a8527a'],l:'The stone beats like a pulse. You are almost there.'}
];

// Endless zones: past the last handcrafted zone, new ones are generated forever (x100 ore needed, x3 bonus each).
// The first three have painted scenery of their own (ART_ZONES), so the list length matches the number of pictures.
const ENDLESS=['Sunken Garden','Clockwork Deep','Starfall Abyss','Obsidian Reach','Aether Shelf','Bone Orchard','Mirror Deep','Ash Cathedral','Stormroot'];
const ART_ZONES=9,ART_COLORS=[['#0b2440','#ff8fb1','#2f8f9d'],['#2b1a0a','#ffc14d','#9c7440'],['#10143a','#ffe27a','#5a5fb0']];
function hx(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
function genZone(i,t){
  const j=i-t.length,k=j+1,b=t[t.length-1],h=(i*47)%360;
  return {n:ENDLESS[j%ENDLESS.length]+(j>=ENDLESS.length?' '+(Math.floor(j/ENDLESS.length)+1):''),at:b.at*100**k,m:b.m*3**k,c:ART_COLORS[j%ART_ZONES]||[hx(h,45,12),hx(h,85,66),hx(h,35,45)],l:'Depth '+(i+1)+'. Nobody has been this deep before.'};
}
const ZONES=new Proxy(BASE_ZONES,{get(t,p,r){return typeof p==='string'&&/^\d+$/.test(p)&&+p>=t.length?genZone(+p,t):Reflect.get(t,p,r)}});

// Tuning knobs. Change these first when the game feels too fast or too slow (run tools/sim.js to check pacing).
const TUNE={rate:.35,growth:1.22,   // hero output, and how much dearer each level gets
  hand:.1,tapShare:.001,overTap:3,  // tapping: ore per Brindle level, share of crew output per tap, Overcharge multiplier
  veinSecs:30,zonePow:.5,           // a lucky vein pays this many seconds of crew work; zone bonuses are softened by this power
  starAt:1e8,starPow:.25,starBonus:.03,coreAt:100,corePow:.5,bossCd:6e5,             // how long before the foreman can be changed again
  guardSecs:30,guardNeed:55, // zone guardians: time limit, and how many seconds of normal crew work they take
  rockHits:100,rockPay:10,
  // rare boulders: odds = chance that a new rock is this kind, mult = how much more it pays than a plain one
  rare:{gold:{odds:.08,mult:4},gem:{odds:.02,mult:10}}};
// Hero milestones: owning this many doubles that hero's output.
const MS=[10,25,50,100,150,200,250,300,400,500,600,700,800,900,1000];

// Characters: b = base cost, r = ore per second each. Milestones at 10/25/50/100 owned double a hero's output.
const HEROES=[
  {id:'brindle',art:true,n:'Brindle',role:'Digger',b:15,r:.2,c:'#e0a458',q:'Toughens your hands: +0.1 ore per tap per level.'},
  {id:'moss',art:true,n:'Moss',role:'Scout',b:120,r:1.5,c:'#58d6c4',q:'Spots lucky veins: each level shortens the wait by 3%.'},
  {id:'tamsin',art:true,n:'Tamsin',role:'Blaster',b:1100,r:9,c:'#ff7a3d',q:'Believes every wall is a door.'},
  {id:'orrin',art:true,n:'Orrin',role:'Smith',b:12e3,r:60,c:'#9fb4c8',q:'Forges tools out of scrap and spite.'},
  {id:'vex',art:true,n:'Vex',role:'Rift Walker',b:130e3,r:420,c:'#b28dff',q:'Walks between layers of stone.'},
  {id:'iris',art:true,n:'Iris',role:'Star Caller',b:1.4e6,r:3000,c:'#ffe29a',q:'Calls down starlight to do the digging.'},
  {id:'kael',art:true,n:'Kael',role:'Crystal Singer',b:15e6,r:22e3,c:'#7ff0ff',q:'Hums at the stone until it cracks.'},
  {id:'nyx',art:true,n:'Nyx',role:'Heart Delver',b:2.2e8,r:18e4,c:'#ff6fa3',q:'Digs where the world still beats.'},
  {id:'sora',art:true,n:'Sora',role:'Cartographer',b:3.5e9,r:1.5e6,c:'#e8586a',q:'Maps the depths, so no swing is wasted.'}
];

// Expeditions: one hero at a time. share = part of the crew's income for those hours that they bring home,
// relics = relics for sure, chance = odds of one more.
const TRIPS=[{h:1,share:.2,relics:0,chance:.25},{h:4,share:.15,relics:1,chance:0},{h:8,share:.12,relics:2,chance:0}];

// The foreman: one hired hero leads the crew and adds their own bonus. Numbers are used in js/rules.js.
const FOREMEN={
  brindle:{v:2,d:'Tap power doubled'},
  moss:{v:.75,d:'Lucky veins come 25% sooner'},
  tamsin:{v:1.5,d:'Dynamite pays 50% more'},
  orrin:{v:.92,d:'Heroes cost 8% less'},
  vex:{v:.25,d:'Offline gains +25%'},
  iris:{v:1.2,d:'20% more Starlight when you Ascend'},
  kael:{v:2,d:'Shattered boulders pay double'},
  nyx:{v:1e4,d:'Crew Rally lasts 10s longer'},
  sora:{v:10,d:'Guardian fights last 10s longer'}
};

// Crew bonds: pairs who work better together. A bond grows when both have ever reached the next level in BOND_AT,
// and each step makes both of them BOND_ADD stronger for good. talk = what they say in the mine once the bond has formed.
const BOND_AT=[25,50,100],BOND_ADD=.1;
const BONDS=[
  {id:'tape',a:'brindle',b:'orrin',n:'The taped handle',talk:[['orrin','Who re-taped this handle?'],['brindle','You did. Last night.'],['orrin','...I was sharpening something.']]},
  {id:'fuse',a:'moss',b:'tamsin',n:'Look first',talk:[['tamsin','Fire in the hole!'],['moss','I am in the hole.'],['tamsin','Fire in the OTHER hole!']]},
  {id:'song',a:'brindle',b:'kael',n:'Off key',talk:[['kael','Sing that part again?'],['brindle','So you DO like it!'],['kael','The rock likes it.']]},
  {id:'star',a:'iris',b:'orrin',n:'Say please',talk:[['iris','Did you thank the anvil?'],['orrin','It is an anvil.'],['iris','It looks a little sad.']]},
  {id:'toast',a:'vex',b:'nyx',n:'Toast and pickles',talk:[['nyx','You smell like toast.'],['vex','It is the rift.'],['nyx','Bring me some next time.']]},
  {id:'maps',a:'moss',b:'sora',n:'Two maps',talk:[['sora','Your map has no names.'],['moss','Yours has no beetles.'],['sora','...Show me the beetles.']]}
];

// Crew chatter: short lines over the mine. Each hero has their own; CHAT_FOR lines answer something that just happened.
const CHATTER={
  brindle:['Lunch is in the blue tin!','One more swing!','Watch your toes!','I love this rock.'],
  moss:['Shh. Hear that?','Drip. Drip. Drip.','A beetle went that way.','Look first.'],
  tamsin:['Can I blow it up? Please?','Every wall is a door!','One, two... all here!','Hee hee. Fuse.'],
  orrin:['That pick needs an edge.','NO BUDGET. No problem.','Hm. Acceptable.','Who took my hammer?'],
  vex:['Was I here already?','Smells like toast again.','This layer is thin.','Back in a blink.'],
  iris:['Thank you, little star.','It is always noon somewhere.','Please and thank you.','I can see one from here!'],
  kael:['Hmmm... there it is.','The crystal says hello.','Almost in tune.','Listen. Three notes.'],
  nyx:['It is beating slower today.','Gently now.','The deep is warm.','Did you eat yet?'],
  sora:['Page forty-one!','You are here. Probably.','I will draw it tomorrow.','Mind the ink.']
};
const CHAT_FOR={
  rare:[['tamsin','Shiny! SHINY!'],['moss','Told you. Sit still.'],['brindle','Ooh, that one is mine!']],
  guard:[['nyx','Rest well, big one.'],['brindle','We did it! Lunch!'],['tamsin','Best. Door. Ever.']],
  rally:[['brindle','All together now!'],['kael','On my note!'],['tamsin','GO GO GO!']],
  back:[['orrin','You are late. Sit. Eat.'],['nyx','Welcome home.'],['sora','Tell me everything!']]
};

// Alternative looks, one per hero. need = awards earned before it can be worn. Art: <hero>-<id> files in art/.
const OUTFITS={brindle:{id:'winter',n:'Winter coat',need:5}};

// Hero stories, shown with the portrait. Chapter i opens when that hero has reached level STORY_AT[i].
const STORY_AT=[25,100,250];
const STORIES={
  sora:[
    {t:'The blank page',x:'Sora came to Deepforge with a lantern and a book of empty maps. The others asked where she had mapped before. "Nowhere yet," she said. "That is why there is room."'},
    {t:'Paper and oil',x:'She trims the lantern wick every morning and counts her pages twice. When the light runs low she does not guess the last corridor. She walks back tomorrow and draws it properly.'},
    {t:'You are here',x:'On the newest page there is a small mark for each of the crew, drawn where they like to work. Under the entrance she has written one more word in neat letters: home.'}
  ],
  brindle:[
    {t:'Blisters',x:'Brindle still keeps her first pickaxe, the one with the handle wrapped in tape. It gave her blisters for a month. "Good," she says. "Now my hands know something." She checks yours, nods, and passes you the tape.'},
    {t:'Lunch for eight',x:'Somebody has to remember the crew eats. Brindle packs eight tins every morning and pretends it is no trouble. Nyx gets extra pickles. Orrin gets no pickles. Get them the wrong way round and you will hear about it all shift.'},
    {t:'The first tunnel',x:'The quarry was closed when Brindle arrived. Everyone said the ore was gone. She dug one more metre to be sure, then one more. "It was never gone," she tells the new hands. "People just stopped one swing early."'}
  ],
  moss:[
    {t:'Quiet feet',x:'Moss walks so softly that Tamsin once lit a fuse right beside her without noticing. Moss pinched it out, wrote "look first" on the barrel, and left. Tamsin has kept the barrel lid. She has not yet started looking first.'},
    {t:'The map',x:'Her map has no names on it, only notes. Drips here. Smells of rain. Vex sneezed. When asked why, Moss shrugs. "Names tell you what someone hoped to find. Notes tell you what is there."'},
    {t:'Lucky',x:'People call her lucky. Moss calls it sitting still. She once watched one wall for three hours until a beetle walked into a crack and did not come out. Behind the crack was the richest vein of the year. The beetle was fine.'}
  ],
  tamsin:[
    {t:'Every wall',x:'"Every wall is a door" started as a joke. Then Tamsin found her own village well had run dry, and the water was one wall away. She has not thought of it as a joke since. She still says it in a silly voice.'},
    {t:'Counting',x:'The goggles are not for show. Before every blast Tamsin counts her crew twice, out loud, by name. If anyone interrupts, she starts again. It is the only time she is slow about anything.'},
    {t:'The one she left',x:'There is one wall Tamsin will not blast. Behind it something hums, low and patient. Kael says it is only crystal. Tamsin chalked a little door on it, and under that, smaller: "please knock".'}
  ],
  orrin:[
    {t:'Scrap',x:'Orrin was told the forge had no budget. She built the bellows from a broken cart and the anvil from a length of rail. The first thing she forged on it was a small sign reading NO BUDGET, which still hangs above the door.'},
    {t:'Spite',x:'The city smiths said her picks would snap within a week. That was four years ago. Every spring she mails them one of the snapped-off cart pins she replaced, with no note. They know.'},
    {t:'Soft work',x:'Late at night the hammering stops and something quieter starts. Orrin is mending Brindle\'s taped handle, again, without removing the tape. If you mention it, she will say she was sharpening something else.'}
  ],
  vex:[
    {t:'Between',x:'Between one layer of stone and the next there is a thin grey place. Vex cuts through it to save time. It is very quiet in there and, she reports, smells faintly of toast. Nobody has been able to explain the toast.'},
    {t:'Late',x:'Vex is always either early or late, because time runs oddly between layers. She once arrived for breakfast before she had left for it. She and herself split the toast, which may explain something.'},
    {t:'The way back',x:'On long walks she listens for the crew. Picks ringing, Kael humming, Tamsin counting. She follows the noise home. "The rift has no up," she says. "You have to bring your own."'}
  ],
  iris:[
    {t:'Daylight',x:'Iris grew up under a sky so bright with lamps that she had never seen a star. She saw her first one from the bottom of a mine shaft, at noon, a single point in a small round window. She has been digging toward the sky ever since.'},
    {t:'Asking politely',x:'Starlight does not take orders. Iris asks. She says please, waits, and says thank you afterwards, even when nothing comes. Orrin finds this a poor way to run a tool. Iris finds Orrin a poor way to greet a star.'},
    {t:'One for each',x:'She has named eight stars, one for each of the crew. She will not say which is whose. But on bad days someone always finds the shaft window uncovered at just the right hour.'}
  ],
  kael:[
    {t:'The note',x:'Every stone has a note it cannot stand. Kael hums up and down until she finds it, then holds it, smiling, while the rock splits along a perfect line. Finding it can take a minute. Once it took until Thursday.'},
    {t:'Off key',x:'Brindle sings while she digs, loudly and nowhere near the tune. Kael used to flinch. Then one day a stubborn seam cracked on exactly the wrong note. She now asks Brindle to sing, and will not admit why.'},
    {t:'Answer',x:'Deep in the vault Kael stopped to breathe and the crystal kept humming without her. Three notes, then a pause. She sang three back. They have been at it for weeks. So far she believes they are talking about the weather.'}
  ],
  nyx:[
    {t:'The beat',x:'Nyx sleeps with one ear to the floor. She says the deep rock beats about twice a minute. When the rest of the crew cannot hear it, she taps it on the table for them, and forgets to stop through dinner.'},
    {t:'Gently',x:'She digs more slowly than anyone expects. "You would not swing hard near a heart," she says. The ore comes loose for her anyway, as if it had been waiting for someone to be careful.'},
    {t:'What is below',x:'Asked what she is looking for, Nyx thinks a long while. "I don\'t want to take it," she says at last. "I want to see if it is all right." Then she packs eight lunches, because Brindle overslept, and goes down.'}
  ]
};

// Forge: one-time upgrades per run. t = what it boosts ('tap' or 'all' heroes).
const FORGE=[
  {id:'f1',n:'Iron Pick',d:'Taps x2',b:100,t:'tap',v:2,i:'pick'},
  {id:'f2',i:'lamp',n:'Lantern Oil',d:'All heroes +25%',b:1e4,t:'all',v:1.25},
  {id:'f3',i:'pick',n:'Steel Pick',d:'Taps x3',b:5e4,t:'tap',v:3},
  {id:'f4',i:'cart',n:'Minecarts',d:'All heroes +50%',b:3e5,t:'all',v:1.5},
  {id:'f5',i:'anvil',n:'Rune Anvil',d:'All heroes x2',b:2e7,t:'all',v:2},
  {id:'f6',i:'pick',n:'Star Pick',d:'Taps x5',b:5e8,t:'tap',v:5},
  {id:'f7',i:'lens',n:'Void Lens',d:'All heroes x2',b:5e9,t:'all',v:2},
  {id:'f8',i:'globe',n:'World Anvil',d:'All heroes x3',b:5e11,t:'all',v:3}
];

// Starlight shop: permanent. Cost = b * g^level.
const STARS=[
  {id:'s1',n:'Head Start',d:'Begin each run with +1k ore per level',b:1,g:1.8,max:20},
  {id:'s2',n:'Bargain Hunter',d:'Hero costs -3% per level',b:2,g:1.9,max:10},
  {id:'s3',n:'Deep Memory',d:'Offline gains +5% per level',b:3,g:2,max:5},
  {id:'s4',n:'Star Tapper',d:'Tap power +50% per level',b:3,g:1.9,max:10},
  {id:'s5',n:'Vein Seeker',d:'Lucky veins arrive 10% sooner per level',b:5,g:2.1,max:5},
  {id:'s6',n:'Zone Echo',d:'Zone bonuses +20% per level',b:8,g:2.2,max:10},
  {id:'s7',n:'Overcharge Mastery',d:'Overcharge lasts 2s longer and recharges 4s faster per level',b:4,g:2,max:10},
  {id:'s8',n:'Crate Quality',d:'Daily crates give +25% more per level',b:3,g:1.9,max:8}
];

// Core shop (second prestige layer, Transcend): permanent. Cost = b * g^level.
const TSHOP=[
  {id:'t1',n:'Hero Training',d:'All heroes +20% per level',b:1,g:1.6,max:50},
  {id:'t2',n:'Starlight Magnet',d:'+10% Starlight gain per level',b:1,g:1.7,max:30},
  {id:'t3',n:'Relic Finder',d:'+5% relic drop chance per level',b:2,g:1.8,max:12},
  {id:'t4',n:'Time Dilation',d:'Offline cap +2h per level',b:2,g:1.9,max:10},
  {id:'t5',n:'Deep Delver',d:'Zone bonuses +10% per level',b:3,g:1.9,max:30}
];

// Relics: permanent collectibles. Duplicates level them up. type: all, tap, cost, off, vein, crate (v = bonus per level, softened by level^0.8).
// w = drop weight. Add a row to add a relic.
const RELICS=[
  {id:'r1',i:'lantern-old',n:'Cracked Lantern',r:'Common',w:60,type:'all',v:.03,d:'All ore +3%'},
  {id:'r2',i:'pickhead',n:'Rusty Pick Head',r:'Common',w:60,type:'tap',v:.10,d:'Tap power +10%'},
  {id:'r3',i:'dullgem',n:'Dull Gemstone',r:'Common',w:60,type:'crate',v:.10,d:'Daily crates +10%'},
  {id:'r4',i:'charm',n:'Miner\'s Charm',r:'Rare',w:28,type:'cost',v:.01,d:'Hero costs -1%'},
  {id:'r5',i:'spore',n:'Glowcap Spore',r:'Rare',w:28,type:'vein',v:.03,d:'Lucky veins 3% sooner'},
  {id:'r6',i:'echo',n:'Echo Stone',r:'Rare',w:28,type:'off',v:.04,d:'Offline gains +4%'},
  {id:'r7',i:'shard',n:'Smith\'s Anvil Shard',r:'Rare',w:28,type:'all',v:.06,d:'All ore +6%'},
  {id:'r8',i:'heart',n:'Magma Heart',r:'Epic',w:10,type:'all',v:.12,d:'All ore +12%'},
  {id:'r9',i:'compass',n:'Void Compass',r:'Epic',w:10,type:'tap',v:.40,d:'Tap power +40%'},
  {id:'r10',i:'crown',n:'Starforged Crown',r:'Epic',w:10,type:'cost',v:.02,d:'Hero costs -2%'},
  {id:'r11',i:'seed',n:'World Seed',r:'Legendary',w:2,type:'all',v:.30,d:'All ore +30%'},
  {id:'r12',i:'hourglass',n:'Eternal Hourglass',r:'Legendary',w:2,type:'off',v:.15,d:'Offline gains +15%'}
];

// Daily quests: 3 are picked each day. k = stat tracked, g = goal (a number or a function), t = text.
const QUESTS=[
  {k:'taps',g:()=>300,t:'Tap the rock'},
  {k:'all',g:()=>Math.max(5e3,steadyCps()*1800),t:'Earn ore'},
  {k:'oc',g:()=>3,t:'Use Overcharge'},
  {k:'veins',g:()=>2,t:'Grab lucky veins'},
  {k:'bought',g:()=>25,t:'Hire heroes'}
];

// Goals board: long targets, each with step after step. v = progress now, g(i) = target of step i (undefined = no more),
// t = words for a target, log = progress is measured in powers of ten. Every step pays GOAL_PAY seconds of crew ore and a relic.
const GOAL_PAY=900;
const GOALS=[
  {id:'ore',i:'gem',n:'Mother lode',v:()=>S.all,g:i=>1e6*1000**i,log:true,t:g=>'Dig '+fmt(g)+' ore in all'},
  {id:'crew',i:'heroes',n:'Seasoned crew',v:()=>HEROES.reduce((a,h)=>a+bestLv(h.id),0),g:i=>100*(i+1),t:g=>'Best hero levels add up to '+g},
  {id:'zones',i:'globe',n:'Zone keeper',v:()=>S.guard||0,g:i=>i?3*i:1,t:g=>'Pass the guardian'+(g>1?'s of '+g+' zones':' of a new zone')},
  {id:'rocks',i:'pick',n:'Stone breaker',v:()=>S.broken||0,g:i=>20*(i+1)**2,t:g=>'Shatter '+g+' boulders'},
  {id:'veins',i:'vein',n:'Lucky streak',v:()=>S.veins||0,g:i=>10*(i+1)**2,t:g=>'Grab '+g+' lucky veins'},
  {id:'trips',i:'compass',n:'Well travelled',v:()=>S.trips||0,g:i=>3*(i+1)*(i+2)/2,t:g=>'Finish '+g+' expeditions'},
  {id:'bonds',i:'heart',n:'Found family',v:()=>BONDS.reduce((a,b)=>a+bondRank(b),0),g:i=>[2,6,12,18][i],t:g=>'Fill '+g+' bond hearts'},
  {id:'tales',i:'quests',n:'Story time',v:()=>HEROES.reduce((a,h)=>a+STORY_AT.filter(n=>bestLv(h.id)>=n).length,0),g:i=>[3,9,18,27][i],t:g=>'Open '+g+' story chapters'}
];

// Weekend events: one each Saturday and Sunday (the player's own clock), in turn. v = the multiplier used in js/rules.js.
const EVENTS=[
  {id:'gold',n:'Gold Rush',v:3,d:'Gold and gem rocks turn up 3 times as often.'},
  {id:'vein',n:'Vein Festival',v:.5,d:'Lucky veins come twice as fast.'},
  {id:'star',n:'Meteor Shower',v:1.25,d:'Ascending gives 25% more Starlight.'},
  {id:'trip',n:'Trade Winds',v:1.5,d:'Expeditions bring back 50% more ore.'}
];

// Brindle's tutorial, in order (js/guide.js). at = what to point at, tab = panel to open for this step.
// A step moves on by its button (next), when done() is true, or when the panel named in open is showing.
const GUIDE_STEPS=[
  {say:"Hi, I'm Brindle! Welcome to Deepforge. I'll show you around. It only takes a minute.",next:'Show me'},
  {say:'Tap the rock to dig some ore. You need 15 to hire me.',at:'#scene',done:()=>own('brindle')>0||S.ore>=15},
  {say:'That will do. Press Buy to hire me.',at:'#h-brindle button',tab:'heroes',done:()=>own('brindle')>0},
  {say:'Your crew digs on its own, even while you are away. This shows how fast.',at:'#rate',next:'Nice'},
  {say:'Now get me to level 2. Holding Buy keeps buying, and each hero doubles their work at level 10.',at:'#h-brindle button',tab:'heroes',done:()=>own('brindle')>=2},
  {say:'The Forge sells one-time upgrades. Open it.',at:'aside nav [data-t=forge]',open:'forge'},
  {say:'Abilities are strongest when you save them for the right moment. Tap one, or press 1 to 4.',at:'#abil',next:'Got it'},
  {say:'When progress slows, Ascend: you start again with permanent boosts. Open Ascend to see how far off it is.',at:'aside nav [data-t=ascend]',open:'ascend'},
  {say:'Quests give ore and relics every day. Have a look.',at:'aside nav [data-t=quests]',open:'quests'},
  {say:"That's the basics. I'll pop up when something new happens. My help book and this tour are in Settings.",next:'Start digging'}
];
// One-off tips after the tutorial: each shows the first time when() is true.
const GUIDE_TIPS=[
  {id:'guard',at:'#guard',when:()=>guardNext()>0,say:'A guardian! Your crew is too slow alone, so start the fight when Rally or Dynamite is ready. Losing costs nothing.'},
  {id:'boss',at:'#boss',when:()=>!S.boss&&HEROES.filter(h=>own(h.id)).length>=2,say:'You have a crew now. Pick a foreman at the top of the Heroes tab: each of us brings a different bonus.'},
  {id:'trip',at:'aside nav [data-t=quests]',when:()=>tripDone(Date.now()),say:'Your expedition is back! Collect it on the Quests tab.'},
  {id:'vein',at:'#vein',when:()=>!$('#vein').hidden,say:'A lucky vein! Tap it before it disappears.'},
  {id:'asc',at:'aside nav [data-t=ascend]',when:()=>!S.asc&&gain()>=1,say:'You can Ascend now. Ore, heroes and forge reset, and the Starlight you gain stays forever. There is no rush.'},
  {id:'auto',at:'#auto',when:()=>autoOpen(),say:'I can do the hiring for you now. Turn on Auto-hire on the Heroes tab and tell me how much ore to keep.'},
  {id:'star',at:'aside nav [data-t=ascend]',when:()=>S.asc>0&&S.sp>=1,say:'You have Starlight to spend. The shop is under the Ascend button.'},
  {id:'crate',at:'#crate',when:()=>!$('#crate').hidden,say:'Your daily crate is here. Come back each day to keep the streak.'},
  // comes back every week, unlike the others: repeat keeps it from being ticked off, act and later are its two buttons
  {id:'backup',repeat:true,when:()=>backupDue(Date.now())&&performance.now()>2e4&&!cloudOn(),say:'Your save only lives on this device. Let me make you a copy, just in case.',next:'Back up',
    act:()=>{S.bkAsk=Date.now();openBackup()},later:()=>{S.bkAsk=Date.now()}},
  {id:'core',at:'aside nav [data-t=ascend]',when:()=>!S.cores&&coreGain()>=1,say:'You can Transcend for Cores. It also resets Starlight, so read the card first.'}
];

// The help book (Settings, Help book). One entry per tab (id = its data-t), plus 'mine' for the left side.
const HELP=[
  {id:'mine',t:'The mine',x:`Tap the rock to dig. Every ${TUNE.rockHits} hits it shatters for a bonus, and gold or gem rocks pay more. Tap lucky veins before they vanish. The four abilities (keys 1 to 4) are best saved for the right moment. A new zone brings a guardian: your crew does the fighting, so have Crew Rally or Dynamite ready. Losing costs nothing.`},
  {id:'heroes',t:'Heroes',x:'We dig on our own, even while you are away (at least 75% speed, for 8 hours or more). Hold Buy to keep hiring. Make one of us foreman for a bonus; you can change again after 10 minutes. Some levels, starting at 10, double that hero\'s work. Pairs of us form bonds at levels 25, 50 and 100, which make both stronger for good. After 3 Ascensions you can let me hire for you, and keep some ore back. "in 4m" means how long until you can pay. Tap a portrait for the full picture and our stories.'},
  {id:'forge',t:'Forge',x:'One-time upgrades for your taps or the whole crew. They last until you Ascend.'},
  {id:'ascend',t:'Ascend',x:'Ascending restarts ore, heroes and Forge. You gain Starlight, which makes everything stronger and buys permanent upgrades. Much later, Transcend trades Starlight and its shop for Cores, which are stronger still.'},
  {id:'relics',t:'Relics',x:'Relics give permanent bonuses. They come from lucky veins, quests, guardians, Ascension and Transcend. A duplicate levels the relic up.'},
  {id:'quests',t:'Quests',x:'Three new quests each day. Each pays ore and a relic. You can also send one hired hero on a 1, 4 or 8 hour expedition. The crew keeps its full speed, a higher hero level brings home more, and the ore is counted when you collect. The goals board shows the three long-term goals you are closest to: claim each step for ore and a relic. Every weekend has an event with one rule change. There is also a daily crate at the top of the screen, bigger for every day in a row.'},
  {id:'ranks',t:'Ranks',x:'Compare depth with other players. You need an account. Depth comes from all the ore you have ever dug, and you can hide yourself.'},
  {id:'awards',t:'Awards',x:'Lasting achievements, plus your statistics and a card to share. Each award adds 2% to everything for good, and 5 of them unlock a winter coat for me.'},
  {id:'account',t:'Account',x:'Your game saves on this device. Sign in to keep a cloud copy too. Settings can make a backup, as a code or a file. Reset asks whether to clear only this device or the cloud copy too.'}
];
