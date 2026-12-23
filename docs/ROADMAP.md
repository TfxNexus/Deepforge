# Roadmap

Reviewed 2026-12-23. The owner can reorder or delete anything.

## Done
- [x] **M1: Accuracy fixes.** The Ascend tab shows the real requirement; README says 18 awards.
- [x] **M2: Late-game balance.** `tap()` no longer applies the multipliers twice. `node tools/sim.js` finishes 150 h without overflow, and covers relics, awards, quests, crates, lucky veins and all four abilities.
- [x] **M3: Safety net.** `node --test` covers costs, zones, prestige formulas, offline cap and save loading. `.github/workflows/test.yml` runs it on each push.
- [x] Settings window and number formats; ability bar; live leaderboard; 16-bit art pass.
- [x] **M7: Detail pass.** Cave drawn at 576x608, new boulder, frames, buttons, icons, wall and portraits.
- [x] **M8: Boulder shatter.** The rock cracks as it is hit and pays a bonus every 100 hits, with nothing added to the screen.

## Next (needs the owner, cannot be checked without a real device or project)
- [ ] **M4: Real-world check.** **Done when:** Google and email sign-in, cloud save and the Ranks tab work on the deployed site; the game has been played on a real phone; the `tests` Action is green on GitHub.

## Proposed (owner to decide)
- [ ] **M5: Pacing.** The economy no longer overflows but still inflates fast: the simulator's keen player first Ascends after about 40 minutes and passes 1e47 lifetime ore in 10 hours. **Done when:** the owner picks targets (time to first Ascension, ore after 10 h) and `tools/sim.js` hits them by changing `TUNE`.
- [ ] **M6: Art polish.** Hand-clean the walk frames where the arm was cut out (Iris's coat most).

## New features (proposed, in suggested order)
Each one reuses a part of the screen that already exists, to keep it uncluttered.

- [x] **M9: Welcome back.** A small window after time away, replacing the one-line message. **Done when:** it shows time away and ore earned, and closes with one tap.
- [x] **M10: Hold to hire.** **Done when:** holding a Buy button repeats the purchase, and stops on release, scroll or when ore runs out.
- [x] **M11: Rare ore boulders.** Some new rocks are gold or gem rocks that pay more when shattered. **Done when:** they look different, the odds live in `TUNE`, and `tools/sim.js` includes them.
- [x] **M12: Hero stories.** Tapping a portrait shows a short story that unlocks at hero levels 25, 100 and 250, inside the existing picture view. **Done when:** all eight heroes have three entries in `data.js`.
- [x] **M13: Music and ambience.** Quiet loop per zone made with WebAudio (no files). **Done when:** it has its own toggle in Settings and is off by default.
- [ ] **M14: Zone guardians.** An optional timed rock fight when a new zone opens, rewarding one relic. **Done when:** losing costs nothing and old saves are not asked to fight for zones already reached.

## Ideas (not committed)
More endless zone names and scenery. Server-side leaderboard validation (needs paid Firebase, which `PROJECT_SCOPE.md` rules out).
