# Status

_Last reviewed: 2026-12-23 (cache v25)._

## Verified
- `node --test`: 18 tests pass.
- Cache v20 in headless Chrome at 360, 390, 1100, 1366 and 1440 px wide: no script errors, no sideways scrolling; shatter, reload and offline load work.
- Welcome back window (v21): checked with old timestamps and a simulated hidden tab in headless Chrome; not yet on a real phone.
- Hold to hire (v22): checked with mouse, keyboard and emulated touch in headless Chrome; not yet on a real phone.
- Music (v25): in headless Chromium it is off by default, starts after a tap, changes with each zone, and goes silent on mute, volume 0 and toggle off. Nobody has listened to it yet, and it is not tried on a real phone.
- `node tools/sim.js`: 150 h with no overflow (seeds 1, 7, 99).
- Headless Chromium: loads with no script errors at phone and desktop widths; old, damaged and new saves load.
- Leaderboard auto listing, refresh and hide were checked with a stand-in for Firebase (cache v18).

## Not tested
Real Firebase and Google sign-in, a real phone, other browsers, and the GitHub Action (it runs once pushed).

## Known issues
1. **Pacing is very fast** for an active player (see M5 in `ROADMAP.md`).
2. **Tap power on advanced saves dropped** in v19, because the double multiplier was a bug. Ore, heroes and prestige are unchanged.
3. The leaderboard can be cheated (D-005/D-007).
4. Some walk frames show small repaint marks where the arm was cut out.

## Next up
M4 in `ROADMAP.md`: deploy and check on real devices.

## Session log

| Date | What happened |
|---|---|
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
