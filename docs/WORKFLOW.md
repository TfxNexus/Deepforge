# Workflow

Everyday steps are in `AGENTS.md`. This file: manual tests, simulator, Firebase.

## Run
VS Code, **Go Live**. Opening `index.html` as a file does not start the service worker.

## Manual test list (pick what the change touches)
- [ ] Tap, hire, forge; refresh keeps progress
- [ ] Private window: finish the tutorial; replay and skip it from Settings
- [ ] Back up to a file, then restore it
- [ ] New zone: lose a guardian fight, then win with Crew Rally or Dynamite
- [ ] Music on, then mute
- [ ] Every tab at phone width, no console errors

## Simulator
`node tools/sim.js "{starAt:3e8}" 50`: optional `TUNE` override, then hours (default 150, about a minute). Players: default (keen), `notap`, `idle`:
```powershell
$env:PLAYER="idle"; node tools/sim.js "{}" 50
```

## Deploy
Push to `main`. If `firestore.rules` changed, also paste it into Firebase console, Firestore, Rules, Publish. This repository pushes with the TfxNexus GitHub account.

## New Firebase project
Spark plan; enable Email/Password and Google sign-in; create Firestore; publish `firestore.rules`; add the Pages domain to Authorized domains; put the web config in `js/firebase-config.js`.
