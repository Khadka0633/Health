# Nexus Fitness

Offline-first PWA: diet plan tracker, weight tracker (with a Three.js 3D progress orb), and gym attendance tracker. Built with React, Vite, Tailwind, IndexedDB, and Three.js.

## Local development

```bash
npm install
npm run dev
```

Open the printed local URL in your browser. To test on your iPhone during development, use the "Network" URL shown by Vite (same Wi-Fi).

## Build

```bash
npm run build
npm run preview   # serves the production build locally
```

## Deploying (required for "Add to Home Screen" on iOS)

iOS Safari needs HTTPS (or localhost) for full PWA install + offline support. Easiest free options:

### Vercel (recommended)
1. Push this project to a GitHub repo.
2. Go to vercel.com, "Add New Project", import the repo.
3. Framework preset: Vite. Build command: `npm run build`. Output dir: `dist`.
4. Deploy — you'll get a URL like `nexus-fitness.vercel.app`.

### Netlify
1. Push to GitHub.
2. New site from Git, build command `npm run build`, publish directory `dist`.

## Installing on iPhone

1. Open your deployed URL in Safari.
2. Tap the Share icon → "Add to Home Screen".
3. Open the app from your home screen — it now works fully offline.

## Data & backups

All data (weight logs, gym attendance, meal checks) is stored locally on-device using IndexedDB. Nothing is sent to a server.

- Go to **Settings** → **Export backup** to download a JSON file. Save it to Files/iCloud Drive.
- **Import backup** restores from that file (replaces current data).
- The app shows a reminder banner if it's been 30+ days since your last export.

## Project structure

```
src/
  components/
    DietPlan.jsx       - 4-week diet plan with checkboxes
    WeightTracker.jsx  - weight log, chart, goal
    WeightOrb.jsx      - Three.js 3D progress visualization
    GymTracker.jsx     - calendar-based attendance + streak
    Settings.jsx       - export/import
    BackupReminder.jsx - monthly backup nudge
  data/
    dietPlan.js        - all diet plan data (edit here to change meals)
  db/
    database.js        - IndexedDB layer (idb wrapper)
  App.jsx               - routing + bottom nav
  main.jsx
```

## Customizing the diet plan

Edit `src/data/dietPlan.js` — everything (breakfast, office meals, snacks, dinners, Saturday meals, notes) is defined there as plain data, no UI changes needed.

## Notes on iOS PWA storage

IndexedDB is generally persistent on installed home-screen PWAs, but no on-device storage is 100% guaranteed across OS updates or app deletion. Use the export/import backup feature periodically.
