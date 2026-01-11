# Supermall-MS

Small frontend project (Firebase-hosted) for the Supermall microservices demo.

## Overview
- Static site served from the `public/` directory.
- Uses Firebase Hosting and includes Firestore rules and indexes in the repo.

## Important files
- `public/` — frontend files (HTML, CSS, JS)
- `public/js/firebase-config.js` — Firebase app config used by the frontend
- `firebase.json` — Firebase Hosting configuration
- `firestore.rules` — Firestore security rules
- `firestore.indexes.json` — Firestore indexes
- `dataset.json` — sample dataset

## Run locally
Option A — open directly
- Open `public/index.html` in your browser for quick local testing.

Option B — with Firebase CLI (recommended for hosting behavior)
1. Install Firebase CLI (if not installed):

```bash
npm install -g firebase-tools
```

2. From the project root, run the hosting emulator:

```bash
firebase emulators:start --only hosting
```

3. Open the local URL shown by the emulator (typically http://localhost:5000).

## Deploy to Firebase Hosting
From the project root:

```bash
firebase deploy --only hosting
```

## Notes
- Hosting uses the `public/` folder configured in `firebase.json`.
- If you need to change Firebase project, edit or reinitialize with `firebase init`.

If you'd like, I can also add a short contributing section, add badges, or commit these changes.```