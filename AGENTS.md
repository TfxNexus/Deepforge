# AGENTS.md: Start here (humans and AI assistants)

> If you are an AI chatbot or coding assistant: **read this file fully, then follow the read order below before suggesting or writing any code.** These docs let you pick up the project at any point.

## 1. What this project is

**Deepforge** is a phone-friendly idle mining game in plain HTML, CSS and JavaScript. No build step, no npm. It is an installable PWA with optional Firebase accounts, cloud saves and a leaderboard.

- Owner: TfxNexus (Johnny Tran), solo developer and IT student. Explain steps clearly.
- Repo: https://github.com/TfxNexus/Deepforge
- Raw link to this file: https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/AGENTS.md

## 2. Read order

| # | File | Why |
|---|------|-----|
| 1 | `AGENTS.md` | Rules, gotchas, how to work |
| 2 | `docs/STATUS.md` | What works, known issues, what is next |
| 3 | `docs/ROADMAP.md` | Candidate tasks with acceptance criteria |
| 4 | `docs/ARCHITECTURE.md` | How the code works |
| 5 | `docs/PROJECT_SCOPE.md` | Vision, scope, non-goals |
| 6 | `docs/DECISIONS.md` | Why things are the way they are |
| 7 | `docs/WORKFLOW.md` | Setup, testing, git, deploy |
| 8 | `CHANGELOG.md` | History from the date these docs were added |

If the code and these docs disagree, **the code is the truth**. Tell the owner and fix the docs.

## 3. Environment

- Editor: VS Code with the Live Server extension (**Go Live**).
- Node is only needed for `tools/sim.js` and `node --test`. Python with Pillow only to regenerate art.
- Hosting (per README): GitHub Pages, from the root of `main`.

## 4. Hard rules

- **No frameworks, bundlers or build step.**
- **Never break existing saves.** The `localStorage` key is `deepforge-v1`. New state fields need a safe default. Never rename or reuse an existing `id`.
- **On every release, bump the cache version** in both places: `?v=N` in `index.html` and `deepforge-vN` in `sw.js`.
- **One task at a time.** Finish, test, commit, then start the next.
- **Make the smallest change** that meets the task. Don't rewrite working code for style.
- **Don't add dependencies** without asking the owner and recording it in `docs/DECISIONS.md`.
- **Never claim something works** unless you ran it. Otherwise say it is untested.
- **Never commit secrets** (tokens, API keys, `.env` files).

## 5. Gotchas

1. **Script order matters.** Classic scripts share one global scope: `data, settings, rules, scene, achievements, layers, game, fx, music, camp, abilities, crew, goals, stats, safety, guide, pwa`, then `cloud.js` as a module. Changing the order can break startup.
2. A new file must be added to `index.html` **and** the file list in `sw.js`.
3. A 9th hero needs a new tunnel in `LANES` (`js/scene.js`) and three images in `art/` (see `docs/ART.md`).
4. Game formulas live in `js/rules.js`, with no screen code. The simulator and tests load that file, so don't copy formulas elsewhere.
5. `firestore.rules` is not deployed by pushing. Publish it in the Firebase console. New saved or leaderboard fields must be allowed there.
6. Cloud save data must stay under 20,000 characters (rule limit).
7. `fx.js` picks sounds by the **start of the toast text** (`Award`, `Ascended`, `Transcended`, `Guardian beaten`, `Bond`, `Lucky`, `Daily`, `Entered`) or by `shattered!` anywhere in it. Rewording a toast can silence it.
8. `js/firebase-config.js` values are public by design. Security comes from the Firestore rules.
9. All classic scripts share names: `disc` and `crate` are already taken. `node --test` catches duplicates.
10. The `border-image` slice numbers in `css/style.css` must match the frame sizes in `tools/make_ui.py`.
11. `#guard` and `#vein` sit inside `#scene`. Taps on them must not count as mining (see the `pointerdown` handlers in `game.js` and `fx.js`).
12. Compare saves with `cmpSave` in `rules.js`. Starlight alone is wrong, because Transcend resets it.
13. The guide points at elements by selector (`GUIDE_STEPS`, `GUIDE_TIPS` in `data.js`). Renaming an id or tab breaks a step. `HELP` needs an entry for every tab, and its text must be updated when a rule changes.
14. `tick()` runs once at the end of `game.js`, before later scripts load. It must not call anything from `crew.js` onwards (such as `chat()`) without a click or a later tick.
15. Weekend events must not change crew income (D-020). Tests run with no event, so set `E.eventId` to test one.

## 6. How to work on a task

1. Read `docs/STATUS.md`, then take the task the owner names or the top item in `docs/ROADMAP.md`.
2. Say the plan in a few sentences and list the files that will change.
3. Give complete contents for new files and clear before/after edits for existing ones, with exact paths.
4. Run `node --test` and the checks in `docs/WORKFLOW.md`, or give the owner the commands and a short manual test list.
5. Suggest a conventional commit message.
6. **Handoff (required):** update `docs/STATUS.md` and `CHANGELOG.md`, plus `ARCHITECTURE.md`, `ROADMAP.md` or `DECISIONS.md` if affected.

## 7. Definition of done

- [ ] Game loads with no console errors
- [ ] An old save still loads
- [ ] Looks right on a phone-width screen
- [ ] Cache version bumped if shipped files changed
- [ ] `docs/STATUS.md` and `CHANGELOG.md` updated
- [ ] Committed with a conventional commit message and pushed

## 8. Quick facts

| Thing | Value |
|---|---|
| Save key | `deepforge-v1` (device settings: `df-set`, mute flag: `df-mute`) |
| Heroes / forge upgrades | 8 / 8 |
| Relics / awards / daily quests | 12 / 18 / 3 |
| Zones | 6 handcrafted, then generated forever (the first 9 zones have painted scenery) |
| Pacing knobs | `TUNE` in `js/data.js` |

## 9. Starter prompt for a new AI chat

```
I'm working on Deepforge: https://github.com/TfxNexus/Deepforge
Read AGENTS.md first (https://raw.githubusercontent.com/TfxNexus/Deepforge/HEAD/AGENTS.md),
then docs/STATUS.md and docs/ROADMAP.md, and follow the rules there.
Then tell me the next task and walk me through it.
If you can't open links, tell me which files to paste.
```
