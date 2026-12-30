# Get Right — Max Capacity Training (MCT) Tracker

A zero-dependency, offline-first single-page web app for the **12-week / 36-day Max Capacity Training (MCT)** bodyweight workout program. Built with pure HTML, CSS, and vanilla JavaScript for iPhone Safari and GitHub Pages.

## Deploy to GitHub Pages (3 steps)

1. Create a new GitHub repository (e.g., `get-right`).
2. Upload all files in this folder directly to the repository root and commit them.
3. Open **Settings → Pages**, set **Source** to `Deploy from a branch`, choose `main` / `/ (root)`, and save. Your app will be live at `https://<your-username>.github.io/<repo-name>/`.

All asset paths are strictly relative (`./styles.css`, `./app.js`, `./sw.js`, `./manifest.json`), so it works at both root domains and `/repo-name/` subpaths.

## Install on iPhone (Add to Home Screen)

1. Open your deployed GitHub Pages URL in **Safari** on iPhone.
2. Tap the **Share** button (square with arrow pointing up).
3. Scroll down and tap **Add to Home Screen** → **Add**.

It launches full-screen in standalone mode with offline support after the first load.

## Multi-User Storage & Backup

Because GitHub Pages is static hosting (no backend database/Node server), all data is stored **locally in the browser via `localStorage`**, keyed by user profile name (no passwords). Each device/browser stores its own profiles.

Use the **Export JSON** and **Import JSON** buttons on the **Progress** screen to back up your logs or move them between devices.

### Export / Backup Schema (`get-right-backup.json` / `data/users.json` shape)

```json
{
  "version": 1,
  "exportedAt": "2026-12-30T12:00:00.000Z",
  "activeUser": "Alex",
  "users": {
    "Alex": {
      "name": "Alex",
      "createdAt": "2026-12-30T12:00:00.000Z",
      "currentRun": {
        "id": "run_1",
        "startDate": "2026-12-30",
        "endDate": "2027-03-21",
        "logs": {
          "1": {
            "completedAt": "2026-12-30T12:18:00.000Z",
            "scores": { "squats": 30, "push-ups": 29, "lunges": 22, "plank-bridge": 50 },
            "time": "16:00"
          }
        }
      },
      "archivedRuns": []
    }
  }
}
```

## Program Notes

- **Schedule:** 12 weeks, 3 workouts/week + 4 rest days/week (81 calendar days from Monday Week 1 to Friday Week 12).
- **Protocols:** Fifty Ten (`50s / 10s × 4 rounds = 16:00`), Tabata (`20s / 10s × 8 rounds per exercise = 16:00`), and Time Attack (`(Week 1 + Week 2) × 3`, count-up stopwatch).
- **Offline Images:** Exercise illustrations load from `maxcapacitytraining.com` and are cached opportunistically by the service worker; if offline or blocked, the app displays a crisp vector placeholder plus complete form instructions.
- **Data Accuracy:** Includes all 48 exercises across all 36 days, corrected `Air Force Crunches` spelling, and consistent `(Week 1 + Week 2) × 3` Time Attack calculations for every workout.
