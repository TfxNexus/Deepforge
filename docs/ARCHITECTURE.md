# Architecture

Read `AGENTS.md` first. This file: save fields, mechanics, and how to add content.

## Save fields (`S`)
Made by `fresh()`, merged over the stored JSON by `loadSave()`. Fields not in `fresh()` are optional: read them as `S.x||0`.

| Fields | Meaning |
|---|---|
| `ore` `run` `all` | Ore now, this ascension, lifetime |
| `own` `best` `forge` | Hero levels, highest level ever per hero, forge upgrades |
| `sl` `sp` `st` `asc` | Starlight earned, unspent, shop levels, ascensions |
| `cores` `cp` `tst` | Cores earned, unspent, shop levels |
| `rel` `ach` `outfit` | Relic levels, awards, outfit worn per hero |
| `q` `goals` `trips` | Today's quests, goal steps claimed, expeditions finished |
| `taps` `oc` `veins` `bought` `broken` `rare` | Lifetime counters |
| `rock` `kind` | Hits on this boulder, its type (`''`, `gold`, `gem`) |
| `boss` `bossAt` | Foreman, time they can change |
| `trip` | `{id,h,end}` expedition under way |
| `auto` | `{on,keep}` auto-hire; keep = seconds of income |
| `guard` | Deepest zone whose guardian is beaten |
| `tut` `tips` | Tutorial step (99 = done), tips seen |
| `hist` `play` | `[minute,depth]` chart points, seconds played |
| `ev` `bk` `bkAsk` | Last event announced, last backup, reminder put off |
| `cd` `t` `day` `streak` | Ability cooldowns, last tick, daily crate |
| `nick` `hide` | Leaderboard name, hidden |

Not saved: `fight`, `overUntil`, `rallyUntil`, `eventId`.

## Mechanics
- **Income:** `heroRate` = base x `TUNE.rate` x level x milestones (`MS`, x2 each) x bonds x forge x `smul()` (Starlight, awards, Cores, relics) x zone x Rally. `tap()` applies multipliers to the hand part only; the crew share already has them.
- **Hire cost:** base x `TUNE.growth`^level x `disc()`.
- **Away:** 75% speed plus Deep Memory, relics and Vex as foreman; up to 8 h plus 2 h per Time Dilation. Not capped at 100%.
- **Zones:** by `S.run`. Six handcrafted, then `genZone()` forever (x100 ore, x3 bonus each).
- **Guardian:** optional 30 s fight per new zone. Health = `TUNE.guardNeed` seconds of crew work, so Rally or Dynamite is needed. Win = relic; losing is free.
- **Ascend:** resets ore, run, heroes, forge. Starlight = (run / `starAt`)^`starPow` x boosts.
- **Transcend:** also resets Starlight, its shop and `asc`. Cores = sqrt(Starlight / `coreAt`).
- **Bonds:** pairs, from `S.best`, at levels 25/50/100, +10% each to both, permanent.
- **Auto-hire:** opens at 3 ascensions or any Core. Buys `bestHire()` while the reserve stays intact.
- **Weekend event:** `eventAt(now)` from the local date; `tick()` sets `eventId`; `during(id)` = its multiplier, or 1.
- **Goals:** `goalList()` sorts by closeness, three are shown. Each step pays ore and a relic.
- **Depth** (leaderboard score): `floor(log10(lifetime ore + 1) x 100)`.
- **Guide:** `GUIDE_STEPS[S.tut]`, then unseen `GUIDE_TIPS`. A tip with `repeat` returns; `act` and `later` are its buttons.
- **Cloud:** Firestore `users/{uid}` = save, `board/{uid}` = leaderboard row (at most one write per 30 s). A cloud save is offered if `cmpSave` says it is ahead. The game must work if cloud fails.

## Adding content
Copy the shape of the row above it. Ids are permanent.

| Add | Where |
|---|---|
| Zone balance, pacing | `TUNE`, `BASE_ZONES` in `data.js` |
| Forge, shop item, relic | Row in `FORGE`, `STARS`, `TSHOP`, `RELICS`. Shop items need their effect in `rules.js`. Icon `i` = `art/ui/i-<i>.png` |
| Quest | Row in `QUESTS`; `k` = a counter in `S` |
| Goal | Row in `GOALS`; `g(i)` = target of step i, undefined = finished |
| Award | Row in `ACH` (`achievements.js`) |
| Bond, chatter line | `BONDS`, `CHATTER`, `CHAT_FOR`. A new `CHAT_FOR` key needs a `chat('key')` call |
| Weekend event | Row in `EVENTS`, plus `during('id')` in the formula it changes |
| Ability | Row in `ABIL` (`abilities.js`), icon `i-<id>48.png`; a fifth needs CSS room (`#slots` has 4 columns) |
| Outfit | Row in `OUTFITS` (one per hero now) and four images, see `ART.md` |
| Hero | Rows in `HEROES`, `STORIES`, `FOREMEN`, `CHATTER`; images; card colour in `style.css`; a place to stand in `scene.js` (all are taken) |
| Setting | Default in `SET` (`settings.js`), an input with `data-set="key"` in `index.html`, read `SET.key` |
| Save field | Use `S.x||default`, add it to the table above |
| Tab | `<button data-t="x">` and `<section id="x">` in `index.html`, an entry in `HELP`; the phone nav has 8 columns |
| Formula used by a test | Export its name in `tools/engine.js` |

## Tools
`tools/sim.js` pacing simulator. `make_ui.py` frames, icons, small portraits. `make_icons.py` app icons. `make_og.js` link preview (`art/og.jpg`), run in the browser console. `rig_new.py`, `fix_walk.py` sprite sheets. The Python tools need Pillow.
