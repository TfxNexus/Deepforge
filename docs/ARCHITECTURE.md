# Architecture

## Files
| Path | Role |
|---|---|
| `index.html` | All markup and tabs, loads scripts |
| `css/style.css` | Styling; zone colours come from CSS variables |
| `js/data.js` | `TUNE`, zones, heroes, stories, forge, shops, relics, quests |
| `js/settings.js` | Preferences in `localStorage` key `df-set` (not part of the save) |
| `js/rules.js` | All game formulas, save loading and save comparison; no screen code |
| `js/scene.js` | Canvas mine scene (576x608 grid scaled 2x), chibi sheets redrawn at scene resolution; code-drawn sprites are only a loading fallback |
| `js/achievements.js` | Awards list and Awards tab |
| `js/layers.js` | Transcend, relics, daily quests |
| `js/game.js` | State `S`, actions, guardian fights, welcome back, stories, main loop |
| `js/fx.js` | Sound effects, daily crate, banners |
| `js/music.js` | Zone music and ambience (WebAudio, shares the `fx.js` audio context) |
| `js/camp.js` | Camp board on wide screens: crew output, next hire, quests, records |
| `js/abilities.js` | Ability bar; cooldowns saved in `S.cd` |
| `js/crew.js` | Crew chatter, bonds and auto-hire (words in `data.js`) |
| `js/goals.js` | Goals board and weekend event card |
| `js/stats.js` | Statistics window, depth chart, share card |
| `js/safety.js` | Back up, restore, reset, notification permission |
| `js/guide.js` | Help book (`HELP` in `data.js`), tutorial and tips: the bubble and highlight ring; steps are data in `data.js` |
| `tools/make_icons.py`, `icons/`, `favicon.ico` | App icons, built from Brindle's portrait |
| `js/pwa.js`, `sw.js`, `manifest.webmanifest` | Install and offline support |
| `js/cloud.js` | Firebase auth, cloud save, leaderboard |
| `js/firebase-config.js`, `firestore.rules` | Firebase setup and security |
| `tools/make_og.js`, `art/og.jpg` | Link preview picture; paste the script into the browser console to rebuild it |
| `tools/engine.js`, `tools/sim.js`, `tests/` | Run the real formulas in Node |
| `art/ui/`, `tools/make_ui.py` | Generated frames, buttons, icons, wall tile and pixel portraits |
| `tools/fix_walk.py` | Rebuilds walk frames for the rigged chibi sheets |
| `tools/rig_new.py`, `art/src/` | Builds Sora's and the outfit sheets from front and side views |

## State
One global object `S`, created by `fresh()` and merged over the saved JSON by `loadSave()`.

| Fields | Meaning |
|---|---|
| `ore`, `run`, `all` | Current ore, ore this ascension, lifetime ore |
| `own`, `forge`, `best` | Hero levels, forge upgrades, highest level per hero |
| `st`, `sl`, `sp`, `asc` | Starlight shop, earned, unspent, ascensions |
| `tst`, `cores`, `cp` | Core shop, Cores earned, unspent |
| `rel`, `ach`, `q` | Relics, awards, today's quests |
| `taps`, `rock`, `kind`, `broken`, `rare` | Boulder progress and counts |
| `outfit` | Outfit each hero is wearing |
| `boss`, `bossAt` | Chosen foreman, and when it can change (bonuses are `FOREMEN` in `data.js`) |
| `trip` | Expedition under way: hero, hours and end time (`TRIPS` in `data.js`) |
| `auto` | Auto-hire: `on` and `keep` (seconds of income held back) |
| `goals`, `trips` | Goal steps claimed, expeditions finished |
| `hist`, `play` | Depth history `[minute, depth]`, seconds played |
| `ev`, `bk`, `bkAsk` | Last event announced, last backup, last time the reminder was put off |
| `guard` | Deepest zone whose guardian is beaten |
| `tut`, `tips` | Tutorial step (99 = finished) and tips already seen |
| `cd`, `t`, `day`, `streak`, `nick`, `hide` | Cooldowns, last tick, daily crate, leaderboard |

## Loop
`tick()` runs every 100 ms and adds income by elapsed time. A negative gap (clock set back) counts as zero. A gap over 10 seconds counts as offline earnings at 75% (plus 5% per Deep Memory level and relics), capped at 8 h plus 2 h per Time Dilation level. The game saves every 3 s and on tab hide or close. The canvas draws with `requestAnimationFrame`.

## Guardians
`guardNext()` names the next unbeaten zone already reached. A fight lasts `TUNE.guardSecs` and has health equal to `TUNE.guardNeed` seconds of crew work. Crew income, taps and Dynamite damage it. Fights are not saved. Saves older than guardians start at the zone their lifetime ore would reach.

## Guide
`guide.js` shows `GUIDE_STEPS[S.tut]` until the list ends, then any unseen tip in `GUIDE_TIPS`. It never blocks input and hides while a dialog is open. Saves with progress and no `tut` field start as finished.

## Events, bonds and goals
`eventAt(now)` gives this weekend's event from the date; `tick()` stores its id in `eventId`, and `during(id)` returns its multiplier (1 when it is off). `bondRank()` reads `S.best`. `goalList()` returns every open goal, closest first, and the Quests tab shows three. Tips with `repeat` come back instead of being ticked off, and can have `act` and `later` buttons.

## Reset layers
| Layer | Resets | Gives |
|---|---|---|
| Ascend | ore, run, heroes, forge | Starlight = floor((run / `starAt`) ^ `starPow`), boosted by the Core shop |
| Transcend | the above plus Starlight and its shop | Cores = floor(sqrt(Starlight / `coreAt`)) |

## Cloud
`cloud.js` loads Firebase 10.14.1 from gstatic at runtime. Collections: `users/{uid}` (save), `board/{uid}` (leaderboard; every signed-in player unless `S.hide`; writes at most every 30s; live listener while Ranks is open; score = floor(log10(lifetime ore + 1) x 100)). The cloud save is offered when `cmpSave` says it is further ahead (Cores, then Starlight, then lifetime ore). If loading fails, the game keeps working locally.
