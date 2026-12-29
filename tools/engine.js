// Loads the real game files into a sandbox, without a browser. Used by tools/sim.js and tests/.
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=function engine(random){
  const math=Object.create(Math);if(random)math.random=random;
  const ctx=vm.createContext({Math:math,toast(){},addEventListener(){},$(){}});
  const src=['data','rules','achievements','layers'].map(f=>fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8').replace(/^'use strict';/,'')).join('\n');
  return vm.runInContext(`let S,overUntil=0,rallyUntil=0,eventId='',fmt=String;${src}
    S=fresh();
    ({get S(){return S},set S(v){S=v},set overUntil(v){overUntil=v},set rallyUntil(v){rallyUntil=v},
      ZONES,HEROES,STORIES,STORY_AT,bestLv,noteLevels,FORGE,STARS,TSHOP,RELICS,ACH,TUNE,MS,fresh,loadSave,lv,tl,own,earn,zone,zmult,relA,relChance,achBonus,coreMul,coreGain,coreCost,
      smul,fmul,backupDue,BACKUP_AFTER,GOALS,GOAL_PAY,goalNow,goalList,claimGoal,EVENTS,eventAt,during,set eventId(v){eventId=v},depthOf,noteHistory,HIST_MAX,BONDS,BOND_AT,BOND_ADD,bondRank,bondMul,CHATTER,CHAT_FOR,seen,hireHero,bestHire,autoOpen,autoHire,GUIDE_STEPS,GUIDE_TIPS,eta,TRIPS,startTrip,endTrip,tripOre,tripLeft,FOREMEN,boss,setBoss,bossWait,disc,gain,oreForStars,offlineRate,guardTime,HELP,OUTFITS,outfitOpen,heroArt,STORIES,ENDLESS,ART_ZONES,cmpSave,guardNext,guardFight,guardHit,zoneAt,steadyCps,rockHit,rockMult,rollRock,rockAvg,ms,heroRate,cps,tap,offlineGain,offlineCap,offlineRate,disc,costN,maxN,gain,oreForStars,starCost,veinDelay,rollRelic})`,ctx);
};
