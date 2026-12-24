# Status

_Last reviewed: 2026-12-23 (cache v33)._

## Verified (v33)
- `node --test`: 31 tests pass.
- Expeditions (v33): sent, finished while the page was closed and collected once, in headless Chromium at 320 and 1366 px.
- Foreman (v32): picked, locked for 10 minutes and kept after reload, in headless Chromium at 320 and 1366 px. The new bonuses have not been simulated.
- Help book (v31): opens at the current tab and closes, in headless Chromium at 320 and 1366 px.
- Sora, the winter coat (locked, worn, kept after reload) and zones 7 to 9 in headless Chromium at 390 and 1366 px, with no errors or missing files.
- Time to afford (v29): shown, updating and hidden when affordable, in headless Chromium at 360 px.
- Tutorial (v28): finished, skipped and replayed in headless Chromium at 360 and 1366 px; the bubble never covered its target.
- Headless Chromium (v27): all tabs at 320, 360, 768, 1100, 1366 and 1920 px wide with no script errors or sideways scrolling; offline reload works.
- The guardian strip takes no layout space on desktop or phone sizes; win, loss, reset mid-fight and old saves behave.
- Music is off by default, starts after a tap, and goes silent on mute, volume 0 and toggle off.
- Clock set backwards no longer reduces ore.
- `node tools/sim.js`: 150 h with no overflow (rerun in v30 with Sora).

## Confirmed by the owner
- M4: sign-in, cloud save, Ranks and a real phone (before v25).
- M6: walk frames.

## Not tested
v33 on a real phone or with real Firebase. The new icons have not been seen installed. The cloud comparison fix is covered by a unit test only. The pacing has only been simulated, and nobody has reported listening to the music.

## Known issues
1. **Saves made before v26** keep everything but earn more slowly, and next hero levels cost more.
2. **Old saves with much Starlight get far more Cores** from their next Transcend (about 14 times), because `coreAt` went from 20,000 to 100.
3. Offline earnings can exceed 100% with high relic levels. This is intended (D-012).
4. **Reset keeps the cloud copy.** While signed in, the game offers it again after a reset.
5. Tap power on advanced saves dropped in v19, when a double multiplier was fixed.
6. The leaderboard can be cheated (D-005/D-007).

## Next up
M21: auto-hire.

## Session log

| Date | What happened |
|---|---|
| 2026-12-24 | Expeditions (M20), v33. |
| 2026-12-24 | Foreman (M19), v32. |
| 2026-12-24 | Help book (M18), v31. |
| 2026-12-23 | Sora, winter coat, three zones (M25 to M27), v30. |
| 2026-12-23 | Time to afford (M17), v29. |
| 2026-12-23 | New roadmap; icons (M15) and Brindle's guide (M16), v28. |
| 2026-12-23 | Audit and bug fixes (v27), all documents updated. |
| 2026-12-23 | Slower, more idle pacing (M5) and zone guardians (M14), v26. |
| 2026-12-23 | Music and ambience, M13 (v25), plus small sound, settings and offline cache fixes. |
| 2026-12-23 | Hero stories, M12 (v24). Story text is a first draft for the owner to edit. |
| 2026-12-23 | Rare boulders, M11 (v23). |
| 2026-12-23 | Hold to hire, M10 (v22). |
| 2026-12-23 | Welcome back window, M9 (v21). |
| 2026-12-23 | Detail pass on cave and UI, boulder shatter, roadmap M9 to M14 (v20). |
| 2026-12-22 | Added sprites for the other seven heroes and zone scenery (cache v16). |
| 2026-12-22 | Added Brindle portrait art (see `ART.md`). |
| 2026-12-22 | Added portraits and chibi mine sprites for all heroes. |
| 2026-12-22 | Anime pixel UI, detailed mine, PixAI sprite for Brindle. Next: PixAI sprites for the other seven. |
| 2026-12-22 | Added AI handoff documentation. No code changed. |
| 2026-12-22 | 16-bit art pass, camp board (v17). Abilities, settings, live leaderboard, arm swing (v18). |
| 2026-12-22 | Roadmap M1 to M3: text fixes, tap() balance fix, shared rules.js, tests (v19). |
