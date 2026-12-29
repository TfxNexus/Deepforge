# Roadmap

Reviewed 2026-12-29: every milestone is done. The owner can reorder or delete anything. One milestone at a time, in order.

## Phase 1: First impression
- [x] **M15: Icon.** A real browser tab, home screen and install icon. **Done when:** the tab shows it and the manifest has a separate maskable icon.
- [x] **M16: Brindle's guide.** A tutorial and one-off tips. **Done when:** a new player is led from the first tap to Quests, can skip or replay it, and existing players are not interrupted.
- [x] **M17: Time to afford.** Each Buy button and the Ascend card say how long until you can pay. **Done when:** it updates with income and hides when already affordable.
- [x] **M18: Help book.** Brindle's explanations of every tab, readable any time. **Done when:** every tab has a short entry.

## Phase 2: Idle and planning
- [x] **M19: Foreman.** Pick one hero to lead; each gives a different bonus. **Done when:** switching has a cooldown and the choice is saved.
- [x] **M20: Expeditions.** Send a hero away for 1, 4 or 8 hours for ore and relic chances. **Done when:** they finish while the game is closed.
- [x] **M21: Auto-hire.** A late unlock that buys the best hire for you. **Done when:** it can be switched off and keeps a reserve you choose.
- [x] **M22: Offline report.** Welcome back also shows quests, expeditions and what you can now afford.

## Phase 3: Characters and world
- [x] **M23: Crew chatter.** Heroes say short lines in the mine. **Done when:** it can be turned off.
- [x] **M24: Crew bonds.** Pairs of heroes give a bonus when both reach a level.
- [x] **M25: New zone scenery and names** for the endless depths Sunken Garden, Clockwork Deep and Starfall Abyss.
- [x] **M26: Outfits.** Alternative hero looks earned through awards Brindle's winter coat, unlocked at 5 awards.
- [x] **M27: Ninth hero** Sora, the cartographer.

## Phase 4: Reasons to return
- [x] **M28: Goals board.** Long targets with rewards, showing the next three.
- [x] **M29: Statistics page.** Lifetime numbers and a chart of depth over time.
- [x] **M30: Weekend events** with one rule change, worked out from the date so no server is needed.
- [x] **M31: Share card.** An image of your depth and crew, plus a link preview for the site.

## Phase 5: Care
- [x] **M32: Save safety.** Backup reminder, and Reset can also delete the cloud copy.
- [x] **M33: Notifications** when expeditions finish, only if the player allows them.
- [x] **M34: Accessibility pass.** Keyboard order, screen reader labels and contrast.

## Done
- [x] **M1: Accuracy fixes.** The Ascend tab shows the real requirement; README says 18 awards.
- [x] **M2: Late-game balance.** `tap()` no longer applies the multipliers twice. `node tools/sim.js` finishes 150 h without overflow, and covers relics, awards, quests, crates, lucky veins and all four abilities.
- [x] **M3: Safety net.** `node --test` covers costs, zones, prestige formulas, offline cap and save loading. `.github/workflows/test.yml` runs it on each push.
- [x] Settings window and number formats; ability bar; live leaderboard; 16-bit art pass.
- [x] **M4: Real-world check.** Confirmed by the owner.
- [x] **M5: Pacing.** Slower, with tapping less important. Simulator: first Ascension after about 45 min (active) or 3 h (idle); about 1e17 and 1e9 lifetime ore at 10 h.
- [x] **M6: Art polish.** Walk frames fixed (confirmed by the owner).
- [x] **M7: Detail pass.** Cave drawn at 576x608, new boulder, frames, buttons, icons, wall and portraits.
- [x] **M8: Boulder shatter.** The rock cracks as it is hit and pays a bonus every 100 hits, with nothing added to the screen.
- [x] **M9: Welcome back.** A small window after time away, replacing the one-line message. **Done when:** it shows time away and ore earned, and closes with one tap.
- [x] **M10: Hold to hire.** **Done when:** holding a Buy button repeats the purchase, and stops on release, scroll or when ore runs out.
- [x] **M11: Rare ore boulders.** Some new rocks are gold or gem rocks that pay more when shattered. **Done when:** they look different, the odds live in `TUNE`, and `tools/sim.js` includes them.
- [x] **M12: Hero stories.** Tapping a portrait shows a short story that unlocks at hero levels 25, 100 and 250, inside the existing picture view. **Done when:** all eight heroes have three entries in `data.js`.
- [x] **M13: Music and ambience.** Quiet loop per zone made with WebAudio (no files). **Done when:** it has its own toggle in Settings and is off by default.
- [x] **M14: Zone guardians.** An optional timed rock fight when a new zone opens, rewarding one relic. **Done when:** losing costs nothing and old saves are not asked to fight for zones already reached.

## Ideas (not committed)
Outfits for the other eight heroes (needs new art), seasonal events, a sixth ability, more bond conversations, songs for the endless zones.

Server-side leaderboard validation (needs paid Firebase, which `PROJECT_SCOPE.md` rules out).
