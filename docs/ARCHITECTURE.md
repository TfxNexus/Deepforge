# Architecture

## Files
| Path | Role |
|---|---|
| `index.html` | All markup and tabs, loads scripts |
| `css/style.css` | Styling; zone colours come from CSS variables |
| `js/data.js` | `TUNE`, zones, heroes, forge, shops, relics, quests |
| `js/scene.js` | Canvas mine scene (576x608 grid scaled 2x), chibi sheets redrawn at scene resolution; code-drawn sprites are only a loading fallback |
| `js/camp.js` | Camp board on wide screens: crew output, next hire, quests, records |
| `art/ui/`, `tools/make_ui.py` | Generated frames, buttons, icons, wall tile and pixel portraits |
| `tools/fix_walk.py` | Rebuilds walk frames for the rigged chibi sheets |
| `js/achievements.js` | Awards list and Awards tab |
| `js/layers.js` | Transcend, relics, daily quests |
| `js/game.js` | State `S`, formulas, actions, UI refresh, main loop |
| `js/fx.js` | Sound, daily crate, banners |
| `js/music.js` | Zone music and ambience (WebAudio, shares the `fx.js` audio context) |
| `js/rules.js` | All game formulas and save loading; no screen code |
| `tools/engine.js`, `tools/sim.js`, `tests/` | Run the real formulas in Node |
| `js/abilities.js` | Ability bar; cooldowns saved in `S.cd` |
| `js/settings.js` | Preferences in `localStorage` key `df-set` (not part of the save) |
| `js/pwa.js`, `sw.js`, `manifest.webmanifest` | Install and offline support |
| `js/cloud.js` | Firebase auth, cloud save, leaderboard |
| `js/firebase-config.js`, `firestore.rules` | Firebase setup and security |
| `tools/sim.js` | Headless pacing simulator |

## State
One global object `S`, created by `fresh()` and merged over the saved JSON. Main fields: `ore`, `run` (this ascension), `all` (lifetime), `taps`, `own` (hero levels), `forge`, `st` (Starlight shop), `sl`/`sp` (Starlight earned/unspent), `asc`, `t` (last tick). Later features add fields such as `cores`, `cp`, `tst`, `rel`, `ach`, `q`, `nick`, `day`, `streak`.

## Loop
`tick()` runs every 100 ms and adds income by elapsed time. A gap over 10 seconds counts as offline earnings (capped at 8 h, plus 2 h per Time Dilation level). The game saves every 3 s and on tab hide or close. The canvas draws with `requestAnimationFrame`.

## Reset layers
| Layer | Resets | Gives |
|---|---|---|
| Ascend | ore, run, heroes, forge | Starlight = floor(sqrt(run / `starAt`)), boosted by shop |
| Transcend | the above plus Starlight and its shop | Cores = floor(sqrt(Starlight / `coreAt`)) |

## Cloud
`cloud.js` loads Firebase 10.14.1 from gstatic at runtime. Collections: `users/{uid}` (save), `board/{uid}` (leaderboard; every signed-in player unless `S.hide`; writes at most every 30s; live listener while Ranks is open; score = floor(log10(lifetime ore + 1) x 100)). If loading fails, the game keeps working locally.
