# Roadmap (proposed)

Suggested by a code review on 2026-12-22. The owner can reorder or delete anything.

## M1: Accuracy fixes
- [ ] Ascend tab shows the real requirement. **Done when:** the text uses `TUNE.starAt` instead of the hardcoded `2e6` / "2M".
- [ ] README says 18 awards, not 16.

## M2: Late-game balance
- [ ] Stop the runaway economy. **Done when:** `node tools/sim.js` finishes 150 h without reporting overflow.
- [ ] Make the simulator cover relics, awards, quests and Overcharge.

## M3: Safety net
- [ ] Small Node tests for cost, zone, prestige formulas and save loading.
- [ ] GitHub Action that runs them.

## Ideas (not committed)
Settings screen, number format option, more endless zone variety, server-side leaderboard validation.
