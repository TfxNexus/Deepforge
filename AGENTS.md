# Deepforge: AI guide

Written for AI assistants. **This file is enough to start.** Open other files only when the task needs them. If docs and code disagree, the code is right: say so and fix the doc.

## Project
Phone-first idle mining game with anime heroes and pixel art. Plain HTML, CSS and JS: no framework, build step or npm. Installable PWA. Optional Firebase login, cloud save and leaderboard.
- Owner: TfxNexus, solo developer and IT student. Explain steps clearly.
- Live: https://tfxnexus.github.io/Deepforge/ (GitHub Pages, deploys on push to `main`). Version: cache name in `sw.js`.
- Loop: tap, hire heroes, buy Forge upgrades, reach deeper zones, **Ascend** (reset for Starlight), **Transcend** (reset Starlight for Cores).
- Design: idling and planning beat fast tapping. Guests are first class. Content is rows in `js/data.js`.
- Not wanted: ads, purchases, paid backend, multiplayer, a framework.

## Rules
1. Never break saves. `localStorage` key `deepforge-v1`. New fields need a default. Never rename or reuse an `id`.
2. Smallest change that does the task, one task at a time. No restyling of working code. No new dependencies without asking.
3. Formulas go in `js/rules.js` only (no DOM there); the tests and simulator load it.
4. If a shipped file changes, bump the version in **both** `index.html` (every `?v=N`) and `sw.js` (`deepforge-vN`). Docs and tests don't need it.
5. New JS file: add it to `index.html` **and** the list in `sw.js`. New image: add it to `sw.js`.
6. Never say something works unless it was run. Say "untested".
7. No secrets in commits. (`js/firebase-config.js` is public by design; `firestore.rules` protects the data.)
8. **Every reply that changes code ends with a `Docs:` line**, so the owner can see the docs were checked. Update the docs in the same change, then write one of:
   - `Docs: updated docs/STATUS.md, CHANGELOG.md` (list every doc really edited)
   - `Docs: none needed, <reason>` (small changes only)

   A new or changed feature, mechanic, save field, file, formula or balance value always needs a doc update. Never list a doc you did not edit.

## If you are a chat without file or terminal access
- Ask for only the file you need (table below), or one function. Don't ask for the whole project.
- Reply with exact find/replace edits: file, the old lines, the new lines. Give whole files only when they are new. Never reprint a large file.
- Finish in as few messages as possible: edits, then what to run (`node --test`), what to click, a commit message, and the `Docs:` line. Include the doc edits as find/replace too.
- The owner uses VS Code with Live Server (**Go Live**) on Windows PowerShell.

## Files (KB = cost to read)
Scripts load in this order and share one global scope, so every top-level name must be unique.

| File | KB | Holds |
|---|---|---|
| `js/data.js` | 26 | All content and words: `TUNE` (pacing), zones, heroes, stories, bonds, chatter, shops, relics, quests, goals, events, guide, help |
| `js/settings.js` | 2 | `SET`, device preferences (`df-set`) |
| `js/rules.js` | 11 | All formulas, save loading, prestige maths |
| `js/scene.js` | 31 | Canvas mine: rooms, rock, sprites |
| `js/achievements.js` | 2 | `ACH`, awards |
| `js/layers.js` | 4 | Transcend, relic drops, daily quests |
| `js/game.js` | 20 | State `S`, helpers, taps, hiring, guardians, foreman, expeditions, `ui()`, `tick()` |
| `js/fx.js` | 3 | Sounds, banner, daily crate |
| `js/music.js` | 4 | Generated music per zone |
| `js/camp.js` | 2 | Left board on wide screens, `records()` |
| `js/abilities.js` | 3 | `ABIL`, the four abilities |
| `js/crew.js` | 4 | Chatter, bonds, auto-hire |
| `js/goals.js` | 2 | Goals board, weekend event card |
| `js/stats.js` | 8 | Statistics, depth chart, share card |
| `js/safety.js` | 4 | Back up, restore, reset, notification permission |
| `js/guide.js` | 4 | Tutorial, tips, help book |
| `js/pwa.js` | 1 | Install, service worker |
| `js/cloud.js` | 7 | ES module, loads last: login, cloud save, leaderboard |
| `index.html` | 14 | All markup: tabs, dialogs, script tags |
| `css/style.css` | 26 | All styles; phone rules are `max-width:899px` |
| `sw.js` | 4 | Offline file list |
| `tests/rules.test.js` | 19 | Tests; `tools/engine.js` exports what they use |

Common needs: new content = `data.js`. Balance = `TUNE` in `data.js` plus `rules.js`. Layout = `index.html` plus `style.css`. A button's behaviour = search its `id` in `js/`.

## Core names
`S` save state. `S.ore`, `S.run`, `S.all` = ore now, this run, lifetime. `own(id)` hero level. `cps()` crew ore per second, `steadyCps()` the same without Crew Rally. `tap()` ore per tap. `earn(x)` adds ore. `zone()` zone index. `fmt(n)` short number. `toast(text)`, `banner(text)`, `chat(kind)` messages. `save()`. `$()`, `$$()` query selectors.
`tick()` runs every 100 ms (income, zone, UI); `save()` every 3 s; a gap over 10 s counts as time away.

## Traps
- `fx.js` picks the sound from the **toast text** (starts with `Award`, `Ascended`, `Transcended`, `Guardian beaten`, `Lucky`, `Daily`, `Bond`, `Entered`, or contains `shattered!` or `expedition`). Rewording can silence it.
- `tick()` first runs before the scripts after `game.js` load, so it must not call them directly.
- `#guard` and `#vein` are inside `#scene`: taps on them must not mine.
- Compare saves with `cmpSave()`, never Starlight alone (Transcend resets it).
- The guide points at elements by selector: renaming an id or tab breaks a step. Changed a rule? Update `HELP`.
- Buttons redraw only when their label changes, or taps get lost.
- Weekend events must not change crew income: offline ore would be paid at the event rate.
- Save data must stay under 20,000 characters.
- `firestore.rules` is published by hand in the Firebase console, not by pushing.
- `border-image` slices in `style.css` must match `tools/make_ui.py`.

## Check and finish
1. `node --test` (GitHub runs it on push too). After balance changes: `node tools/sim.js "{}" 50`.
2. Look at it at 375 px wide and on desktop, with no console errors; an old save still loads.
3. Update `docs/STATUS.md` if facts changed, add a short `CHANGELOG.md` entry, and record real design choices in `docs/DECISIONS.md`. New file, trap or core name: update this file. New save field or mechanic: `docs/ARCHITECTURE.md`.
4. Commit as `type: summary` (feat, fix, docs, refactor, test, chore) and push to `main`.
5. End the reply with the `Docs:` line (rule 8).

## Other docs (only if needed)
- https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/docs/STATUS.md : untested parts, known issues
- https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/docs/ROADMAP.md : what to build next
- https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/docs/ARCHITECTURE.md : save fields, mechanics, how to add each kind of content
- https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/docs/DECISIONS.md : why; read before changing balance or a mechanic
- https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/docs/ART.md : image sizes and names
- https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/docs/WORKFLOW.md : manual test list, simulator options, Firebase setup

Most used code: https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/js/data.js https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/js/rules.js https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/js/game.js https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/index.html https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/css/style.css

## Prompt for a new chat (owner copies this)
```
Read https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/AGENTS.md and follow it.
Task: <what you want>
Open only the files this task needs. If a link won't open, tell me which file to paste.
```
