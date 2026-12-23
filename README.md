# Deepforge

A phone-friendly idle mining game. Plain HTML, CSS and JavaScript, no build step.

- Anime pixel style: eight anime miners with painted portraits, chibi sprites, pixel fonts and UI
- Detailed lit mine with timber tunnels, rails, crystals and drifting particles
- A boulder that cracks as you hit it and shatters for a bonus
- Endless zones: 6 handcrafted, then new ones are generated forever
- Two prestige layers: Ascension (Starlight) and Transcend (Cores)
- Live leaderboard (Ranks tab) by lifetime depth; every account is listed and can hide itself
- 12 collectible Relics and 3 daily Quests
- Forge upgrades, lucky veins, four abilities (keys 1-4), daily crates and a Settings window
- Ascension with a Starlight shop, plus 18 Awards worth +2% each
- Sound effects with a mute toggle, and optional music and ambience for each zone
- Installable on phones (PWA), playable offline, optional accounts and cloud saves (Firebase free Spark plan)

## Run locally

Open the folder in VS Code and click Go Live (Live Server extension).

## Host it

Push to GitHub, then Settings, Pages, deploy from the `main` branch, root folder.

## Where things live

- `js/data.js`: zones, heroes, forge upgrades and the Starlight shop
- `js/scene.js`: the mine scene, sprite animation and lighting
- `js/rules.js`: game formulas (run `node --test` after changing them)
- `js/fx.js`: sound and the daily crate
- `js/music.js`: the zone loops
- `js/abilities.js`, `js/settings.js`: ability bar and device preferences
- `js/achievements.js`: Awards
- `js/cloud.js` and `js/firebase-config.js`: accounts and cloud saves

## Art

See `docs/ART.md` for the prompts, sprite sheet format and how to add a hero. Portraits are in `art/`, fonts (Fredoka, Nunito and Jersey 15, SIL OFL) in `fonts/`.

## Expanding the game

Everything is data in `js/data.js`. To add content, add a row:
- a zone, hero, forge upgrade or Starlight shop item (heroes beyond 8 also need a tunnel in `LANES` in `js/scene.js`)
- a relic in `RELICS`, a Core shop item in `TSHOP`, or a daily quest in `QUESTS`
- awards go in `js/achievements.js`

Pacing lives in `TUNE` at the top of `data.js`. Run `node tools/sim.js` to estimate how long the game takes, and pass overrides like `node tools/sim.js "{rate:.03}"`.
