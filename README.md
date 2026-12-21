# Deepforge

A phone-friendly idle mining game. Plain HTML, CSS and JavaScript, no build step.

- Lit mine scene with 8 walking heroes, drifting particles and 6 zones
- Forge upgrades, lucky veins, the Overcharge ability and daily crates
- Ascension with a Starlight shop, plus 16 Awards worth +2% each
- Sound effects with a mute toggle
- Installable on phones (PWA), playable offline, optional accounts and cloud saves (Firebase free Spark plan)

## Run locally

Open the folder in VS Code and click Go Live (Live Server extension).

## Host it

Push to GitHub, then Settings, Pages, deploy from the `main` branch, root folder.

## Where things live

- `js/data.js`: zones, heroes, forge upgrades and the Starlight shop
- `js/scene.js`: the mine scene and lighting
- `js/fx.js`: sound, Overcharge and the daily crate
- `js/achievements.js`: Awards
- `js/cloud.js` and `js/firebase-config.js`: accounts and cloud saves
