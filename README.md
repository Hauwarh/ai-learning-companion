# AI Learning Companion (V1.0)

A personal, phone-friendly web app for learning AI and machine learning, one day at a time.
V0.3 colours lesson code, plays a YouTube link only after you tap it, and replaces the
progress placeholder with real counts. The Code screen still runs Python on the phone.
V0.4 adds an AI tutor, simple explanations at four levels, and video summaries, through a small backend that keeps the Gemini key on the server.

If you are learning how this was built, start with [LEARNING_NOTES.md](LEARNING_NOTES.md).

Picking this project up, or handing it to another AI? Start with [HANDOFF.md](HANDOFF.md).

V0.5 adds visual learning: diagrams and graphs in lessons, and "Draw it" buttons in the tutor.

## What's in V1.0

- Dashboard **Practise and review** shortcuts (tutor, next lesson quiz, progress, reflection) and a Revise next suggestion.
- Tests: `npm test` (Vitest) and `npm run build && npm run test:e2e` (Playwright phone smoke test).
- The tutor, diagrams, quizzes and progress work together. The one remaining setup step is putting the backend on Render (see [backend/README.md](backend/README.md)).

## What's in V0.6

- **Lesson quizzes** (three questions each, every lesson in modules 1 to 4) and **module quizzes**, with multiple choice, scenarios, short answers, maths problems and "explain in your own words".
- Hints before answering, and an explanation after every answer.
- **My Progress**: scores over time, average, strong and weak topics, repeated mistakes, exercises passed, projects done, and recommended revision.
- **Session reflection** and one **beginner project** per module, with steps, a checklist and a link to your work.
- **Save format version 7** stores quiz attempts, passed exercises and projects. Versions 1 to 6 still restore.

## What's in V0.5

- **See it visually** in many lessons: Mermaid flowcharts, small SVG graphs (gradient descent, the bell curve, sigmoid, overfitting) and a structured neural network diagram. These work offline.
- **Tutor visual buttons**: Draw it, Show me visually, Make a flowchart, Turn this into a summary. The backend route `POST /api/diagram` returns a diagram spec as JSON, which the app checks before drawing. Broken diagrams show a calm message.
- **Save to lesson** keeps a tutor visual on the current lesson. Mermaid is downloaded only when a flowchart is shown.
- **Save format version 6** stores visuals as text. Versions 1 to 5 still restore.
- AI image generation was skipped on purpose: structured diagrams are more accurate.

## What's in V0.4

- **AI Tutor chat** with four levels (Simple, Beginner, Intermediate, Advanced), streamed answers, "Explain it again, differently", "Quiz me on this" and Clear chat. Code in answers uses the coloured code style.
- **Explain simply** and **Ask the tutor** on every lesson. The Dashboard question box sends your question to the tutor.
- **Summarise this video** under each lesson video, with an honest label when the summary came from the lesson text instead of the video. Copy it into My notes.
- **Backend** in `backend/` (FastAPI + Gemini). The key is an environment variable on the server. See [backend/README.md](backend/README.md).
- **Save format version 5** keeps chats and summaries, and old saves still restore. They are in the backup file too.

The backend address can be set at build time with `VITE_API_URL`. Without a backend, everything else in the app still works.

## What's in V0.3

- **Coloured Python** in lessons, using the same highlighter as the Code tab, with icon buttons to copy a sample or open it in the scratchpad.
- **YouTube inside the lesson**: a thumbnail until you tap, then a player from youtube-nocookie.com, plus an Open on YouTube link if the embed cannot load.
- **My notes** and **Code along** under each video, closed until you open one. Notes and code-along text are in the backup file.
- **Resources**: search, and filters for module, category (video, article, docs, course, book, repo, Kaggle), and difficulty. Each link can be Saved or Done.
- **My Progress**: lessons, topics, bars, days studied, streak, resources done, notes, and lessons flagged Revise this. Assessment scores arrived in V0.6.
- **Settings**: version V0.3 with the build date and short git id, and Check for updates. A toast appears when a new version is ready.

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
