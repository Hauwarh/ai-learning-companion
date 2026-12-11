# AI Learning Companion (V0.1)

A personal, phone-friendly web app for learning AI and machine learning, one day at a time.
V0.1 is the basic app: navigation, the dashboard, a welcome screen that asks your name, and
progress saved on your device. There is no backend and no AI yet.

If you are learning how this was built, start with [LEARNING_NOTES.md](LEARNING_NOTES.md).

## What's in V0.1

- **Welcome screen** on first open that asks your name (no sign-in).
- **Dashboard**: greeting by time of day, Continue Learning card, tickable Today's Learning Plan,
  roadmap progress bars, and a "Need help?" box that leads to the AI Tutor.
- **Placeholder pages** for My Roadmap (V0.2), Resources and My Progress (V0.3), and AI Tutor (V0.4).
- **Back up my progress / Restore progress** on the My Progress page (download and upload a JSON file).
- **Installable** as an app on your phone's home screen (PWA).

## Run it on a computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install      # download the libraries the app uses (only needed the first time)
npm run dev      # start the development server, then open the link it prints
```

Other commands:

```bash
npm run build    # check the TypeScript and build the app into dist/
npm run preview  # serve the built app (the installable PWA works here)
npm run lint     # check the code for common mistakes
```

## Tech

React, Vite, TypeScript, Tailwind CSS, React Router and vite-plugin-pwa.
All data is stored in the browser with localStorage.

## Project layout

```
src/
  data/curriculum.ts     modules, today's plan and sample progress
  store/                 the app's saved state (name, ticks, progress)
  components/            layout, navigation, welcome screen, progress bar, icons
  pages/                 Dashboard, My Progress, placeholder pages
  App.tsx                routes (which URL shows which page)
public/                  app icons
```
