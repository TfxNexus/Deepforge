# Decision log

Add an entry for every meaningful choice. Don't delete entries; mark them *Superseded by D-xxx*.

D-001 onward were **reconstructed from the code and README** on 2026-12-22. The choices are real, but the stated reasons may be inferred. Owner: correct anything wrong.

## D-001: Plain HTML, CSS and JS
- **Decision:** No framework or build step.
- **Consequences:** Easy to edit and host; script order and globals need care.

## D-002: Content as data
- **Decision:** Game content lives in `js/data.js`.
- **Consequences:** Add rows instead of new logic where possible.

## D-003: Firebase free plan, optional
- **Decision:** Auth and Firestore; the game works without them.
- **Consequences:** Cloud code must never block gameplay.

## D-004: Network-first service worker
- **Decision:** Fresh files when online, cache when offline.
- **Consequences:** Version strings are bumped on release.

## D-005: Client-side game
- **Decision:** All progress is calculated in the browser.
- **Consequences:** The leaderboard can be cheated; rules only limit ranges. Don't attach rewards to rank.
