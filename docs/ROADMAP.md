# Roadmap

Reviewed 2026-12-22. The owner can reorder or delete anything.

## Done
- [x] **M1: Accuracy fixes.** The Ascend tab shows the real requirement; README says 18 awards.
- [x] **M2: Late-game balance.** `tap()` no longer applies the multipliers twice. `node tools/sim.js` finishes 150 h without overflow, and covers relics, awards, quests, crates, lucky veins and all four abilities.
- [x] **M3: Safety net.** `node --test` covers costs, zones, prestige formulas, offline cap and save loading. `.github/workflows/test.yml` runs it on each push.
- [x] Settings window and number formats; ability bar; live leaderboard; 16-bit art pass.

## Next (needs the owner, cannot be checked without a real device or project)
- [ ] **M4: Real-world check.** **Done when:** Google and email sign-in, cloud save and the Ranks tab work on the deployed site; the game has been played on a real phone; the `tests` Action is green on GitHub.

## Proposed (owner to decide)
- [ ] **M5: Pacing.** The economy no longer overflows but still inflates fast: the simulator's keen player first Ascends after about 40 minutes and passes 1e47 lifetime ore in 10 hours. **Done when:** the owner picks targets (time to first Ascension, ore after 10 h) and `tools/sim.js` hits them by changing `TUNE`.
- [ ] **M6: Art polish.** Hand-clean the walk frames where the arm was cut out (Iris's coat most).

## Ideas (not committed)
More endless zone names and scenery. Server-side leaderboard validation (needs paid Firebase, which `PROJECT_SCOPE.md` rules out).
