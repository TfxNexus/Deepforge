// All game content lives here. Edit numbers to rebalance, add entries to grow the world.
// Heroes use the tunnels in js/scene.js (LANES), so a 9th hero also needs a new lane there.

// World: zones unlock by ore earned this run. c = [background, accent, rock]. m = ore multiplier.
const BASE_ZONES=[
  {n:'Sunless Quarry',at:0,m:1,c:['#2b2a33','#e0a458','#8d8a99'],l:'Old tools hum in the dark. Every vein starts here.'},
  {n:'Glowcap Caves',at:5e4,m:2,c:['#10283a','#58d6c4','#5f8fb4'],l:'Pale mushrooms light the way. Ore runs twice as rich.'},
  {n:'Magma Core',at:5e6,m:5,c:['#2e1410','#ff7a3d','#b5654d'],l:'The stone sweats. Mind where you swing.'},
  {n:'Void Rift',at:5e8,m:15,c:['#150f2b','#b28dff','#6e5aa8'],l:'Something far below is mining back.'},
  {n:'Crystal Vault',at:5e10,m:40,c:['#0b2a2e','#7ff0ff','#4aa3b0'],l:'Every wall sings. Every swing rings for miles.'},
  {n:'World Heart',at:5e12,m:120,c:['#2a0f1f','#ff6fa3','#a8527a'],l:'The stone beats like a pulse. You are almost there.'}
];

// Endless zones: past the last handcrafted zone, new ones are generated forever (x100 ore needed, x3 bonus each).
const ENDLESS=['Obsidian Reach','Aether Shelf','Bone Orchard','Mirror Deep','Ash Cathedral','Stormroot','Hollow Sun','Tidal Core'];
function hx(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
function genZone(i,t){
  const j=i-t.length,k=j+1,b=t[t.length-1],h=(i*47)%360;
  return {n:ENDLESS[j%ENDLESS.length]+(j>=ENDLESS.length?' '+(Math.floor(j/ENDLESS.length)+1):''),at:b.at*100**k,m:b.m*3**k,c:[hx(h,45,12),hx(h,85,66),hx(h,35,45)],l:'Depth '+(i+1)+'. Nobody has been this deep before.'};
}
const ZONES=new Proxy(BASE_ZONES,{get(t,p,r){return typeof p==='string'&&/^\d+$/.test(p)&&+p>=t.length?genZone(+p,t):Reflect.get(t,p,r)}});

// Tuning knobs. Change these first when the game feels too fast or too slow (run tools/sim.js to check pacing).
const TUNE={rate:.05,starAt:5e7,starBonus:.1,coreAt:20000,corePow:.5,rockHits:100,rockPay:25,
  // rare boulders: odds = chance that a new rock is this kind, mult = how much more it pays than a plain one
  rare:{gold:{odds:.08,mult:4},gem:{odds:.02,mult:10}}};
// Hero milestones: owning this many doubles that hero's output.
const MS=[10,25,50,100,150,200,250,300,400,500,600,700,800,900,1000];

// Characters: b = base cost, r = ore per second each. Milestones at 10/25/50/100 owned double a hero's output.
const HEROES=[
  {id:'brindle',art:true,n:'Brindle',role:'Digger',b:15,r:.2,c:'#e0a458',q:'Toughens your hands: +0.5 ore per tap per level.'},
  {id:'moss',art:true,n:'Moss',role:'Scout',b:120,r:1.5,c:'#58d6c4',q:'Spots lucky veins: each level shortens the wait by 3%.'},
  {id:'tamsin',art:true,n:'Tamsin',role:'Blaster',b:1100,r:9,c:'#ff7a3d',q:'Believes every wall is a door.'},
  {id:'orrin',art:true,n:'Orrin',role:'Smith',b:12e3,r:60,c:'#9fb4c8',q:'Forges tools out of scrap and spite.'},
  {id:'vex',art:true,n:'Vex',role:'Rift Walker',b:130e3,r:420,c:'#b28dff',q:'Walks between layers of stone.'},
  {id:'iris',art:true,n:'Iris',role:'Star Caller',b:1.4e6,r:3000,c:'#ffe29a',q:'Calls down starlight to do the digging.'},
  {id:'kael',art:true,n:'Kael',role:'Crystal Singer',b:15e6,r:22e3,c:'#7ff0ff',q:'Hums at the stone until it cracks.'},
  {id:'nyx',art:true,n:'Nyx',role:'Heart Delver',b:2.2e8,r:18e4,c:'#ff6fa3',q:'Digs where the world still beats.'}
];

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
  {id:'s3',n:'Deep Memory',d:'Offline gains +10% per level',b:3,g:2,max:5},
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
