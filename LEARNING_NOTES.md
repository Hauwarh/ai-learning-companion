# Learning Notes: V0.1

## What V0.1 is

V0.1 is the "skeleton" of AI Learning Companion: navigation, the dashboard, a welcome screen that
asks your name, and saved progress. There is no server and no AI yet. The goal is a small app
that works well on your phone.

## Why it is built this way

**React components.** The screen is split into small pieces called components, such as the header,
the progress bar and the welcome screen. Each is a function that returns what to show. When data
changes, React updates only what needs it.

**Routing (React Router).** Each screen has its own address, like `/roadmap` or `/tutor`. The
router shows the matching page inside the shared layout. The phone tab bar and the desktop sidebar
use the same list of links.

**Tailwind CSS.** Styles are short class names on each element, such as `rounded-2xl bg-brand p-5`.
Colours are named once in `src/index.css` to keep the look consistent. The design is
*mobile-first*: made for phones, with `md:` classes adjusting wider screens.

**localStorage.** The browser can save small amounts of text. Your name, ticked plan items and
module progress live in one *store*, saved to localStorage whenever it changes. That is how the
app knows it is you without a sign-in. The catch: clearing browser data deletes it, so My Progress
has **Back up my progress** (downloads a JSON file) and **Restore progress** (loads that file back).

**PWA (Progressive Web App).** A manifest file gives the app's name, colours and icons, and a
service worker saves the app's files on your device. Together they let you add it to your home
screen like a normal app.

## Key files to look at

| File | What it does |
| --- | --- |
| `src/App.tsx` | The routes, and the welcome screen if no name is saved |
| `src/components/Layout.tsx` | Header, desktop sidebar, phone tab bar |
| `src/pages/Dashboard.tsx` | The dashboard sections from your wireframe |
| `src/pages/Progress.tsx` | Backup and restore buttons |
| `src/data/curriculum.ts` | Modules 1-4, "coming up" modules, today's plan, sample progress |
| `src/store/` | The saved state and localStorage logic |
| `vite.config.ts` | Project setup, including the PWA manifest |

## Try this

Change a sample progress number in `src/data/curriculum.ts` and reload. The dashboard changes
without touching the dashboard code: that is why data is kept separate from screens.
