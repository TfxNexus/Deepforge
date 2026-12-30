# Decisions

Why things are the way they are. Read before changing balance or a mechanic. Add one line per real choice; never delete, mark *superseded* instead. D-001 to D-005 were reconstructed from the code. D-018 to D-023 were chosen by an AI, and the owner may change them.

| ID | Decision | Why, and what follows |
|---|---|---|
| D-001 | Plain HTML, CSS, JS | Easy to edit and host. Script order and global names need care |
| D-002 | Content lives in `js/data.js` | Add rows, not logic |
| D-003 | Firebase free plan, optional | Cloud code must never block play |
| D-004 | Service worker is network first | Fresh when online, cached when offline. Bump the version on release |
| D-005 | Everything is calculated in the browser | The leaderboard can be cheated, so never reward rank |
| D-006 | One pixel grid; UI art made by `tools/make_ui.py` | Grid size superseded by D-009. Painted originals are kept |
| D-007 | Every signed-in player is on the leaderboard | Under a generated name, never the email. They can rename or hide |
| D-008 | Formulas only in `rules.js`; tap multipliers apply once | Squared multipliers overflowed the economy. Unreadable saves are copied to `deepforge-v1-broken` |
| D-009 | Cave drawn at 576x608, UI at one art pixel per CSS pixel | The owner wanted the detail of the hero sprites |
| D-010 | Slow pacing that favours idling and planning | Owner's request: active play had been far ahead of idle play |
| D-011 | Guardian strip sits over the mine view | Below it, the ability bar was pushed off screen |
| D-012 | Offline rate is not capped | Owner's choice, even above 100% |
| D-013 | Brindle is the guide; she never blocks play | Owner wanted a pop-up guide; needs no new art |
| D-014 | Ninth hero stands in the shaft | A fifth row of rooms would resize the mine |
| D-015 | Outfits come from awards and give no bonus | Looks only |
| D-016 | One foreman, 10 minutes between changes | The choice survives Ascension but works only while that hero is hired |
| D-017 | One expedition at a time; ore counted at collection | Fixed at departure, it could be carried past an Ascension |
| D-018 | Auto-hire reserve is minutes of income, checked after the hire | A share of ore shrinks with every hire and protects nothing |
| D-019 | Bonds use the highest level ever, so they are permanent | Older saves may start with some |
| D-020 | Weekend events never change crew income | Offline ore is paid on return, so it would also cover the days before |
| D-021 | Goals are separate from awards | Goals pay per step and mostly never end; awards are one-off |
| D-022 | Depth history keeps at most 120 points | The cloud save limit is 20,000 characters |
| D-023 | Notifications only while the game is open | Waking a closed game needs a push server |
