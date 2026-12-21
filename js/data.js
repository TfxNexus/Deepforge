// All game content lives here. Edit numbers to rebalance, add entries to grow the world.
// Heroes use the tunnels in js/scene.js (LANES), so a 9th hero also needs a new lane there.

// World: zones unlock by ore earned this run. c = [background, accent, rock]. m = ore multiplier.
const ZONES=[
  {n:'Sunless Quarry',at:0,m:1,c:['#2b2a33','#e0a458','#8d8a99'],l:'Old tools hum in the dark. Every vein starts here.'},
  {n:'Glowcap Caves',at:5e4,m:2,c:['#10283a','#58d6c4','#5f8fb4'],l:'Pale mushrooms light the way. Ore runs twice as rich.'},
  {n:'Magma Core',at:5e6,m:5,c:['#2e1410','#ff7a3d','#b5654d'],l:'The stone sweats. Mind where you swing.'},
  {n:'Void Rift',at:5e8,m:15,c:['#150f2b','#b28dff','#6e5aa8'],l:'Something far below is mining back.'},
  {n:'Crystal Vault',at:5e10,m:40,c:['#0b2a2e','#7ff0ff','#4aa3b0'],l:'Every wall sings. Every swing rings for miles.'},
  {n:'World Heart',at:5e12,m:120,c:['#2a0f1f','#ff6fa3','#a8527a'],l:'The stone beats like a pulse. You are almost there.'}
];

// Characters: b = base cost, r = ore per second each. Milestones at 10/25/50/100 owned double a hero's output.
const HEROES=[
  {id:'brindle',n:'Brindle',role:'Digger',b:15,r:.2,c:'#e0a458',q:'Toughens your hands: +0.5 ore per tap per level.'},
  {id:'moss',n:'Moss',role:'Scout',b:120,r:1.5,c:'#58d6c4',q:'Spots lucky veins: each level shortens the wait by 3%.'},
  {id:'tamsin',n:'Tamsin',role:'Blaster',b:1100,r:9,c:'#ff7a3d',q:'Believes every wall is a door.'},
  {id:'orrin',n:'Orrin',role:'Smith',b:12e3,r:60,c:'#9fb4c8',q:'Forges tools out of scrap and spite.'},
  {id:'vex',n:'Vex',role:'Rift Walker',b:130e3,r:420,c:'#b28dff',q:'Walks between layers of stone.'},
  {id:'iris',n:'Iris',role:'Star Caller',b:1.4e6,r:3000,c:'#ffe29a',q:'Calls down starlight to do the digging.'},
  {id:'kael',n:'Kael',role:'Crystal Singer',b:15e6,r:22e3,c:'#7ff0ff',q:'Hums at the stone until it cracks.'},
  {id:'nyx',n:'Nyx',role:'Heart Delver',b:2.2e8,r:18e4,c:'#ff6fa3',q:'Digs where the world still beats.'}
];

// Forge: one-time upgrades per run. t = what it boosts ('tap' or 'all' heroes).
const FORGE=[
  {id:'f1',n:'Iron Pick',d:'Taps x2',b:100,t:'tap',v:2},
  {id:'f2',n:'Lantern Oil',d:'All heroes +25%',b:1e4,t:'all',v:1.25},
  {id:'f3',n:'Steel Pick',d:'Taps x3',b:5e4,t:'tap',v:3},
  {id:'f4',n:'Minecarts',d:'All heroes +50%',b:3e5,t:'all',v:1.5},
  {id:'f5',n:'Rune Anvil',d:'All heroes x2',b:2e7,t:'all',v:2},
  {id:'f6',n:'Star Pick',d:'Taps x5',b:5e8,t:'tap',v:5},
  {id:'f7',n:'Void Lens',d:'All heroes x2',b:5e9,t:'all',v:2},
  {id:'f8',n:'World Anvil',d:'All heroes x3',b:5e11,t:'all',v:3}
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
