# Deepforge

A phone-friendly idle mining game. Plain HTML, CSS and JavaScript, no build step.

- Live mine scene with walking heroes, 4 zones, forge upgrades, lucky veins
- Ascension with a Starlight shop, plus Awards worth +2% each
- Installable on phones (PWA) and playable offline
- Optional accounts and cloud saves (Firebase free Spark plan)

## Run locally

Open the folder in VS Code and click Go Live (Live Server extension).

## Host it

Push to GitHub, then Settings, Pages, deploy from the `main` branch, root folder.

## Turn on accounts

1. Create a Firebase project, add a Web app, enable Authentication (Email/Password and Google) and Firestore.
2. Paste the web app config into `js/firebase-config.js`.
3. Paste `firestore.rules` into Firestore, Rules, then Publish.
4. Authentication, Settings, Authorized domains: add `YOURNAME.github.io`.

Content and balance live in `js/data.js` and `js/achievements.js`.
