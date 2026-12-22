# Workflow

## Run
Open the folder in VS Code and click **Go Live**. The service worker does not register from `file://`.

## Check
```bash
node --test                             # automated tests (no install needed)
node tools/sim.js                       # pacing estimate, 150 h (about a minute)
node tools/sim.js "{starAt:1e8}"        # try an override
```
GitHub runs the tests on every push. Then check by hand:
- [ ] Tap, buy a hero, buy a forge upgrade
- [ ] Refresh: progress is kept
- [ ] Export then import a save code
- [ ] Every tab opens, no console errors
- [ ] Narrow (phone) layout is usable

## Deploy
1. Bump `?v=N` in `index.html` and the cache name in `sw.js`.
2. Commit and push to `main`. GitHub Pages redeploys (Settings, Pages).
3. If `firestore.rules` changed, publish it in the Firebase console.

## New Firebase project
Create a project (Spark), enable Email/Password and Google sign-in, create Firestore, publish `firestore.rules`, add your Pages domain to Authorized domains, and paste the web config into `js/firebase-config.js`.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org): `type(scope): summary`, imperative and under about 72 characters.

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`.

Small changes go straight to the default branch. Use a branch and pull request for risky work.
