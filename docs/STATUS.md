# Status

_Last reviewed: 2026-12-22 (state of the default branch on that day)._

## Verified

- All classic scripts and `sw.js` pass `node --check` (`cloud.js` is a module and was not checked).
- `node tools/sim.js` runs.
- Gameplay was **not** tested in a browser, and Firebase was not tested.

## 16-bit pass (cache v17)

- Walk frames of the seven rigged heroes rebuilt (`tools/fix_walk.py`); no more leftover legs.
- Cave redrawn on a 288x304 pixel grid; heroes fit under the beams.
- 16-bit UI kit, pixel portraits, and a camp board on screens 1280px and wider.
- Checked in headless Chromium at 390, 1280, 1440 and 1871px wide, no script errors. Not tested on a real phone, other browsers, or with Firebase signed in.

## Cache v18

- Tested in headless Chromium with a stand-in for Firebase: auto listing, score refresh, hide/show, abilities.
- Not tested against real Firebase, real Google sign-in, a real phone or other browsers.
- New abilities speed up progress and are not covered by `tools/sim.js`.

## Known issues

1. **Wrong Ascension text.** `js/game.js` shows the next Starlight at multiples of 2e6 ore and says 2M is needed, but `TUNE.starAt` is 5e7 (50M).
2. **Economy runs away.** The simulator overflows at about 37.9 simulated hours with current `TUNE`. The simulator is greedy and skips some bonuses, so treat the timing as an estimate.
3. **First Ascension is slow** in the simulator (about 194 minutes). Check this is intended.
4. **README says 16 awards**; the code has 18.

## Next up (proposed, owner to confirm)

M1 in `ROADMAP.md`: fix the Ascension text.

## Session log

| Date | What happened |
|---|---|
| 2026-12-22 | Added sprites for the other seven heroes and zone scenery (cache v16). |
| 2026-12-22 | Added Brindle portrait art (see `ART.md`). |
| 2026-12-22 | Added portraits and chibi mine sprites for all heroes. |
| 2026-12-22 | Anime pixel UI, detailed mine, PixAI sprite for Brindle. Next: PixAI sprites for the other seven. |
| 2026-12-22 | Added AI handoff documentation. No code changed. |
