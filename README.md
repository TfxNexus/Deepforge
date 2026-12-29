# Deepforge

A phone-friendly idle mining game. Plain HTML, CSS and JavaScript, no build step.

Hire a crew of nine anime miners, let them dig while you are away, plan your upgrades and resets, and go deeper.

## Features

- **Outfits:** earn awards to unlock a winter coat for Brindle (tap her portrait).
- **Crew:** nine heroes with painted portraits, chibi sprites and three unlockable story chapters each. Hold Buy to keep hiring.
- **Mine:** a lit pixel cave with a boulder that cracks and shatters for a bonus, with rare gold and gem rocks.
- **Zones:** six handcrafted, then new ones generated forever, starting with the Sunken Garden, Clockwork Deep and Starfall Abyss. Each new zone has an optional 30 second guardian fight for a relic.
- **Progression:** Forge upgrades, Ascension (Starlight) and Transcend (Cores), 12 relics, 18 awards (+2% each), 3 daily quests and a daily crate.
- **Abilities:** Overcharge, Crew Rally, Dynamite and Vein Finder (keys 1-4), plus lucky veins.
- **Bonds and chatter:** the crew talk in the mine, and pairs who grow closer make each other stronger.
- **Goals and events:** a goals board, a different event every weekend, statistics and a share card.
- **Foreman:** put one hero in charge for their own bonus.
- **Expeditions:** send a hero away for hours to bring back ore and relics.
- **Planning:** buttons show how long until you can afford them, and auto-hire can do the shopping later on.
- **Idle friendly:** offline earnings at 75% or more, for up to 8 hours (longer with Time Dilation), with a welcome back window.
- **Sound:** effects, plus optional music and ambience for each zone (off by default).
- **Online (optional):** accounts, cloud saves and a live leaderboard on the Firebase free plan.
- **Installable:** works as a PWA and offline.

A guide, Brindle, walks new players through the first minutes and gives a tip when something new appears. Settings has her help book, and lets you turn tips off or replay the tutorial.

## How to play

1. Tap the rock until you can hire Brindle. After that your crew earns on its own.
2. Spend ore on heroes and Forge upgrades. Every 10, 25, 50, 100 (and more) levels doubles a hero's output.
3. When progress slows, **Ascend**: ore, heroes and Forge reset, and you gain Starlight for permanent boosts.
4. Much later, **Transcend** for Cores, which also resets Starlight.
5. For a guardian, have Crew Rally or Dynamite ready. Your crew alone is too slow, and losing costs nothing.

## Run locally

Open the folder in VS Code and click **Go Live** (Live Server extension).

## Host it

Push to GitHub, then Settings, Pages, deploy from the `main` branch, root folder. If you use your own Firebase project, see `docs/WORKFLOW.md`.

## Saves

Progress is stored in the browser. Use **Settings, Back up** to keep a code or a file, and **Restore** to load it. Signing in also keeps a cloud copy.
**Reset** asks whether to delete only this device or the cloud copy too.

## Test and tune

```bash
node --test          # automated tests
node tools/sim.js    # pacing estimate, 150 hours of play
```

Pacing lives in `TUNE` at the top of `js/data.js`.

## Where things live

| Path | What it holds |
|---|---|
| `js/data.js` | Tuning, zones, heroes, stories, forge, shops, relics, quests |
| `js/rules.js` | Game formulas and save loading |
| `js/game.js` | Actions, screen updates, guardians, main loop |
| `js/scene.js` | Mine scene, sprites and lighting |
| `js/fx.js`, `js/music.js` | Sound, daily crate, zone loops |
| `js/crew.js`, `js/goals.js` | Chatter, bonds, auto-hire; goals and events |
| `js/stats.js`, `js/safety.js` | Statistics and share card; backup, restore, reset |
| `js/guide.js` | Tutorial and tips (words are in `data.js`) |
| `tools/make_icons.py` | Builds the app icons |
| `js/abilities.js`, `js/settings.js` | Ability bar, device preferences |
| `js/achievements.js`, `js/layers.js`, `js/camp.js` | Awards; Transcend, relics and quests; camp board |
| `js/cloud.js`, `js/firebase-config.js` | Accounts, cloud saves, leaderboard |

Full details are in `docs/ARCHITECTURE.md`. AI assistants should start with `AGENTS.md`.

## Art

See `docs/ART.md`. The plan is in `docs/ROADMAP.md`. Portraits are in `art/`, fonts (Fredoka, Nunito and Jersey 15, SIL OFL) in `fonts/`.

## Adding content

Add a row in `js/data.js` for a zone, hero, forge upgrade, shop item (`STARS`, `TSHOP`), relic (`RELICS`) or quest (`QUESTS`). Awards go in `js/achievements.js`. A tenth hero also needs a place to stand in `js/scene.js` (see `docs/ART.md`).
