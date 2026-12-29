# Changelog

History before these docs were added is in `git log`.

## Crew life, goals and care (cache v34)
- **Auto-hire:** after 3 Ascensions (or a Transcend), Brindle can hire the best value hero for you and keep a reserve you choose.
- **Welcome back** also lists the expedition, quests, what you can afford, Ascension and the daily crate.
- **Crew chatter:** heroes talk in the mine and react to rare rocks, guardians and Crew Rally. Can be turned off.
- **Crew bonds:** six pairs grow closer at levels 25, 50 and 100. Each step makes both 10% stronger for good, with a short scene in the mine. Levels already reached count.
- **Goals board:** the three closest long-term goals, each step paying ore and a relic.
- **Statistics:** records and a chart of depth over time. History starts with this version.
- **Weekend events:** Gold Rush, Vein Festival, Meteor Shower and Trade Winds, in turn.
- **Share card:** a picture of your depth and crew to save or share, and a preview picture when the site is linked.
- **Saves:** back up as a code or a file, see what a backup holds before restoring it, a weekly reminder for guests, and Reset can delete the cloud copy too.
- **Notifications** when an expedition is back, if you turn them on (only while the game is open in the background).
- **Accessibility:** dig with Enter or Space, names for screen readers on every control, and no shaking or flashing by default if the device asks for less motion.

## Expeditions (cache v33)
- Send one hired hero away for 1, 4 or 8 hours, from the Quests tab. They finish while the game is closed and bring ore and relics.

## Foreman (cache v32)
- Pick one hired hero to lead, at the top of the Heroes tab. Each gives a different bonus, and changing has a 10 minute wait.

## Help book (cache v31)
- Brindle's explanations of the mine and every tab, under Settings, Guide. It opens at the tab you were on.

## Sora, a winter coat and new zones (cache v30)
- Sora, the ninth hero, with her own stories. The "Full crew" award now needs her too, for players who don't have it yet.
- A winter coat for Brindle, unlocked at 5 awards.
- The first three endless zones are now the Sunken Garden, Clockwork Deep and Starfall Abyss, with their own scenery. Deeper zone names changed to match.

## Time to afford (cache v29)
- Hero and Forge buttons, and the Ascend card, show how long your crew needs before you can pay. Taps and Crew Rally are not counted.

## Guide, icon and new roadmap (cache v28)
- Brindle's tutorial for new players, one-off tips, and Settings controls to turn tips off or replay.
- New app icons, including a browser tab icon, and a page description.
- Pop-up messages no longer block taps on what is under them.
- New roadmap, M15 to M34.

## Bug fixes (cache v27)
- Fixed: a device clock set backwards could drive ore negative.
- Fixed: after Transcend, an older cloud save could be offered as further ahead.
- Fixed: a waiting guardian pushed the ability bar off screen on desktop. It is now a strip at the top of the mine.
- Lucky veins appear lower, clear of that strip.
- All documents brought up to date; roadmap M6 marked done.

## Slower pacing and zone guardians (cache v26)
- Much slower for active players, quicker to get going without tapping. Tapping, Overcharge, lucky veins and boulder bonuses are weaker; hero levels cost more; Starlight and zone bonuses are smaller; offline earnings are higher (75%).
- Each new zone has an optional guardian: a 30 second fight won with your crew and a well-timed ability, for one relic. Losing costs nothing.

## Music and ambience (cache v25)
- A quiet loop for each zone, made with WebAudio (no sound files). Turn it on under Settings, Sound. It is off by default and follows the mute button and volume.
- Fixed: Transcend played no sound; volume 0 still played faintly; a damaged settings entry stopped the game; the offline cache could store error pages.

## Hero stories (cache v24)
- Each hero has three short chapters in her picture view, opening at levels 25, 100 and 250. They stay open after Ascension.

## Rare boulders (cache v23)
- A new rock is sometimes a gold rock (8%, pays 4x) or a gem rock (2%, pays 10x), each with its own look.
- Records show how many rare rocks you have broken.

## Hold to hire (cache v22)
- Holding a hero's Buy button keeps hiring until you let go, scroll or run out of ore.
- Buy buttons only redraw when their label changes, so quick taps are not lost.

## Welcome back (cache v21)
- After a minute or more away, a window shows how long you were gone and the ore your crew earned. Shorter gaps still get a one-line message.

## Detail pass (cache v20)
- Cave redrawn at twice the resolution: timber, rock walls, props, sky and cabin.
- New faceted boulder with crystals. It cracks as you hit it and shatters every 100 hits for a bonus.
- New frames, buttons, ability slots and hand-shaded 32px and 48px icons; icons for forge upgrades and relics.
- Sharper, larger hero portraits.
- Records show rocks shattered. Roadmap extended.

## Balance and tests (cache v19)
- Fixed tap power applying multipliers twice, which made the economy overflow.
- Fixed the Ascend tab showing 2M instead of 50M; large Starlight numbers are now shortened.
- A damaged save is kept aside instead of stopping the game.
- Added `node --test`, a GitHub Action, and a fuller simulator.

## Abilities and settings (cache v18)
- Arms swing in the walk animation.
- Ability bar: Overcharge, Crew Rally, Dynamite, Vein Finder.
- Settings window; save export, import and reset moved there.
- Leaderboard lists every account and updates by itself.
- Google icon on the sign-in button; portraits open as the original paintings.
- New fonts and frames.

## 16-bit pass (cache v17)
- Fixed duplicated legs in the walk animation of seven heroes.
- Fixed heroes overlapping tunnel ceilings.
- New 16-bit cave, boulder, UI frames, icons, fonts sizing and portraits.
- Added a camp board that fills wide screens.

## Art and docs (up to cache v16)

### Changed
- PixAI sprites with walk and work animations for the other seven miners.
- Painted backdrop and tunnel scenery for all six zones.
- Anime pixel UI with self-hosted pixel fonts and a custom scrollbar.
- More detailed mine background.
- Brindle has front and side PixAI sprites with walk, turn and mining animation.

### Added
- Painted portraits for all eight heroes, with a tap-to-view full picture.
- Anime chibi sprites for the miners in the mine.
- AI handoff documentation (`AGENTS.md`, `docs/`).
