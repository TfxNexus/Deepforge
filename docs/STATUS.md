# Status

Version: cache v34, live since 2026-12-30. Roadmap M1 to M34 done. Version history: `CHANGELOG.md`.

## Tested (v34)
- `node --test`: 43 pass.
- Desktop app browser, 320 to 1920 px: every tab and window, no sideways scrolling, no script errors.
- Old save loads; back up, restore and reset work; new features clicked through.
- `node tools/sim.js`: 150 h, no overflow. First Ascension about 44 min (active) or 3 h (idle).
- Text contrast at least 4.6:1.

## Not tested
- v34 on a real phone, or signed in to real Firebase (sign-in, cloud save and Ranks were confirmed by the owner before v25).
- Deleting the cloud copy (only with a stand-in). The needed `firestore.rules` were published on 2026-12-29.
- Offline on the live site: the service worker did not register in the desktop app's browser, but did on localhost. Check in Chrome.
- A real notification, the phone share sheet, a screen reader, the installed icon, how the music sounds.

## Known issues
1. New players see the whole Crew bonds list before hiring anyone. Suggested: hide it until two heroes are hired (`drawBonds` in `js/crew.js`).
2. Saves from before v26 earn more slowly than they did, and those with much Starlight get many Cores at the next Transcend.
3. Older saves can claim several goal steps at once.
4. The leaderboard can be cheated: the game runs in the browser (D-005).
5. Notifications work only while the game is open in the background (D-023).

Intended, not bugs: offline earnings above 100% with strong relics (D-012).
