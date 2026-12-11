# AI Learning Companion (V0.2)

A personal, phone-friendly web app for learning AI and machine learning, one day at a time.
V0.2 is the learning roadmap: real lessons for the first four modules, progress counted from
the lessons you finish, and a dark mode that follows your phone until you choose otherwise.
The Code screen runs Python on the phone itself. There is no backend. The AI tutor keeps your
question and does not answer yet (that is V0.4).

If you are learning how this was built, start with [LEARNING_NOTES.md](LEARNING_NOTES.md).

## What's in V0.2

- **Welcome screen** on first open that asks your name (no sign-in).
- **Dashboard**: greeting, a day streak, Continue Learning pointed at your next lesson,
  a Today's Learning Plan built from that lesson, roadmap bars counted from finished lessons,
  and a box that carries your question to the AI Tutor page.
- **My Roadmap**: modules with progress, topics you can expand, prerequisites, and a recommended
  next lesson. Later modules are locked and marked "coming up".
- **Lesson page** (`/lesson/:id`): objectives, a short explanation, resource cards that open in a
  new tab, mark complete, and previous / next lesson.
- **Resources**: every lesson resource, filtered by module and by type (video, another explanation,
  reading, practice).
- **AI Tutor**: shows the question you typed. It does not answer yet.
- **Dark mode** in the header. It follows the phone's setting until you switch it, then the choice
  is saved on this device.
- **Back up my progress / Restore progress** on the My Progress page. A V0.1 backup still restores
  your name. Old sample percentages are not kept.
- **Installable** as an app on your phone's home screen (PWA).

A small celebration plays when you tick the last item in today's plan.

## Python on this phone

**Code** is an editor and a Run button. Python runs in the browser with [Pyodide](https://pyodide.org/)
(Python compiled to WebAssembly). Nothing is sent to a server.

- The editor is sized for a phone: line numbers, a readable font, and a row of keys for symbols that
  are awkward to type (`Tab`, `:`, brackets, quotes, `=`, `#`). Run sits above the bottom bar.
- Python runs in a background thread, so a long loop does not freeze the page. Stop halts it, and a
  run that lasts more than 15 seconds is halted on its own.
- Pyodide is downloaded only when you open Code, from the public jsDelivr CDN. NumPy, pandas,
  scikit-learn, and Matplotlib are downloaded when your program imports them. Charts show up under
  the output.
- Lessons with a coding exercise have **Try it in the code session**. That opens the editor with a
  starter for that lesson. Your code is saved per exercise, plus a scratchpad, and it is included
  in Back up my progress.
- On a phone the bottom bar is Home, Roadmap, Code, Resources, and Progress. The AI Tutor is not on
  that bar (it does not answer yet, and six tabs do not fit). The desktop sidebar still has it, and
  the dashboard question box still opens it.
- The rest of the app works offline. The Pyodide files are not stored by the service worker, because
  they are large and only Code needs them.

## Run it on a computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install      # download the libraries the app uses (only needed the first time)
npm run dev      # start the development server, then open the link it prints
```

The dev server uses the same `/ai-learning-companion/` base path as the live site, so open the
address the terminal prints (it includes that path).

Other commands:

```bash
npm run build    # check the TypeScript and build the app into dist/
npm run preview  # serve the built app (the installable PWA works here)
npm run lint     # check the code for common mistakes
```

## Tech

React, Vite, TypeScript, Tailwind CSS, React Router, CodeMirror, and vite-plugin-pwa.
Python in the Code screen is Pyodide, loaded from a CDN when that screen opens, inside a web worker.
All data is stored in the browser with localStorage. Lesson text and links live in `src/data/`.

## Project layout

```
src/
  data/curriculum.ts       the path, and lookups (next lesson, progress, resources)
  data/modules/            lessons for modules 1–4
  store/                   saved state, and migration from the V0.1 save shape
  components/              layout, navigation, welcome, progress bar, lesson text, code editor, icons
  pages/                   Dashboard, Roadmap, Lesson, Code, Resources, AI Tutor, My Progress
  py/                      the hook that talks to the Python worker
  App.tsx                  routes (which URL shows which page)
public/                    app icons, and pyodide-worker.js (loads Python from the CDN)
```

## The first four modules

1. Programming Foundations
2. Mathematics for Machine Learning
3. Data Science and Analysis
4. Classical Machine Learning

Deep Learning, NLP, LLMs, Generative AI, AI Engineering, Agentic AI, and Research are listed on
the roadmap and locked until a later version.
