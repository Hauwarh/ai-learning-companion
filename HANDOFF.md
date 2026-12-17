# HANDOFF: AI Learning Companion

This guide lets anyone (Hauwa, or any AI coding assistant such as Cursor, ChatGPT, Claude or Gemini) pick up this project from zero context. Read it top to bottom once, then follow the plan in "What is left".

- **Live app:** https://hauwarh.github.io/ai-learning-companion/
- **Repo:** https://github.com/Hauwarh/ai-learning-companion
- **Current version:** V1.0 is built on the branch `feat/v1.0-mvp` (stacked on the V0.6 and V0.5 branches) and is waiting for Hauwa's review. The live site is still **V0.4** until she approves.
- **Next step:** Hauwa reviews the V0.5, V0.6 and V1.0 pull requests. Then the **Render backend setup** (see "What remains" in section 7), so the tutor can answer on the live site.
- **Owner:** Hauwa Ibrahim (GitHub: Hauwarh), a university student in Kano, Nigeria, working from an Android phone

---

## How to hand this to another AI (for Hauwa, on a phone)

1. Pick an AI that can work on code in a GitHub repo. Good choices: **Cursor** (cloud agents, works from the phone browser), **Claude Code** or Claude with GitHub connected, **ChatGPT** with Codex / GitHub connected, or **Gemini** with a coding agent such as Jules. Give it access to the repo `Hauwarh/ai-learning-companion`.
2. Send it this link (the raw text version of this file):
   `https://raw.githubusercontent.com/Hauwarh/ai-learning-companion/main/HANDOFF.md`
   If the AI cannot open links, open that link yourself, copy everything, and paste it into the chat.
3. Then say: **"Read HANDOFF.md, then continue from V0.4."** A longer ready-made prompt is at the bottom of this file ("Starter prompt for the next AI").
4. Your Gemini API key: **never paste it into a chat or commit it to GitHub.** Put it only in the backend host's "environment variables" page (see V0.4 below). If a key ever leaks, delete it in Google AI Studio and make a new one.
5. The AI should work in a branch and open a pull request. You can look at its screenshots, then tap **Merge** in the GitHub app or website when you are happy.

---

## 1. What the app is

AI Learning Companion is a personal, phone-first web app for learning AI and machine learning, one day at a time. It follows Hauwa's **PRD v1.2** (product requirements document) and a **roadmap** of versions V0.1 to V1.0. The idea: a structured learning path, good free resources, an AI tutor that explains things simply, visual explanations, practice and quizzes, and progress tracking, all in one place.

PRD v1.2 in brief (the PRD file itself is not stored in this repo, so Hauwa should paste it to the AI if she still has it):

- **Learner:** intermediate Python, basic SQL and data analysis, intro ML, maths that needs strengthening.
- **Curriculum (11 modules):** Programming Foundations, Mathematics for ML, Data Science and Analysis, Classical ML, Deep Learning, NLP, LLMs, Generative AI, AI Engineering, Agentic AI, Research.
- **Five main screens:** Dashboard, Learning Roadmap, Daily Learning Workspace (lessons, videos, tutor, exercises), AI Tutor, Progress Dashboard.
- **AI tutor (PRD section 4):** explains in simple everyday language, four levels (1 simple, 2 beginner, 3 intermediate, 4 advanced with the maths), asks questions and checks understanding, gives hints before answers, helps with code (explain line by line, debug, review), and remembers the learner's path, completed topics and weak spots.
- **Visual learning (PRD section 5):** diagrams, flowcharts, concept illustrations, graphs, infographics. Use structured tools (Mermaid, Plotly) for anything that must be accurate. Use AI image generation only for illustrations. Technical accuracy beats looks.
- **Assessment (PRD section 6):** multiple choice, conceptual questions, maths problems, coding exercises, real-world scenarios, "explain in your own words", projects. Explain wrong answers and track performance.
- **Product principles (PRD section 13):** understanding over memorising, practice over passive watching, quality over quantity of resources, consistency over big schedules, demonstrated knowledge over ticking boxes, independent thinking over leaning on AI, technical accuracy over pretty-but-misleading.
- **Deferred past the MVP:** advanced adaptive learning, knowledge-gap prediction, advanced spaced repetition, multi-agent AI. (Python running in the browser was added early because it works well on a phone.)
- **Choice made while building:** the PRD lists Supabase auth and a database, but Hauwa wanted **no sign-in**. Progress is saved on the device. Keep it that way unless she asks for accounts.

## 2. Working rules (please keep following them)

1. **Each version must be usable before moving on.** Small, working steps. Do not build V0.5 on a broken V0.4.
2. **Keep the PRD as written.** Do not rewrite or drop requirements. If something must change, tell Hauwa why and let her decide.
3. **No sign-in, but progress is saved** on the device (localStorage), with backup and restore.
4. **Update `LEARNING_NOTES.md` for every step**, in beginner terms. Hauwa is learning from this project. Explain what each new idea is and why it was used, with short, friendly sentences.
5. **Hauwa reviews screenshots and approves before anything is merged or deployed.** Take phone-size screenshots (390 x 844) of every new or changed screen, light and dark mode, and show them to her. Wait for an explicit yes.
6. **Work in branches and pull requests.** Never push app changes straight to main. (Docs-only changes like this file may go straight to main.)
7. **Be careful with her usage and credit.** She may have limited AI credit. Prefer cheaper routes, bundle small updates into one PR, and avoid needless re-work.
8. **Plain, friendly English.** She is learning. Avoid jargon without explaining it.
9. **Never commit secrets** (API keys, tokens). See "Known issues and safety".
10. **Her phone network blocks some sites** (see "Known issues"). Check that new features work with the VPN on, and note anything that might not work without it.

## 3. Stack and architecture

| Part | What is used |
| --- | --- |
| UI | React 19, TypeScript, Vite 8 |
| Styling | Tailwind CSS v4 (design tokens in `src/index.css`) |
| Routing | React Router 7, `basename` = Vite base `/ai-learning-companion/` |
| Installable app | PWA through `vite-plugin-pwa` with `registerType: 'autoUpdate'`. The app shows a "tap to reload" toast when a new version is ready |
| Deep links on GitHub Pages | `npm run build` copies `dist/index.html` to `dist/404.html`, so opening e.g. `/roadmap` directly works |
| Saved progress | `localStorage`, key `ai-learning-companion:v1`, **save format version 7** (was 4 at V0.3.1). Versions 1 to 3 are still read and upgraded (see `migrateState` in `src/store/storage.ts`) |
| Backup and restore | Buttons on the Progress screen download and load a JSON file |
| Python in the browser | Pyodide (Python compiled to WebAssembly) in a **Web Worker** (`public/pyodide-worker.js`), loaded from the jsDelivr CDN only when the Code tab opens. Editor is CodeMirror 6 with a Lezer Python highlighter |
| Fonts | Self-hosted through `@fontsource` packages (Instrument Sans, JetBrains Mono, Caveat) |
| Backend | Small FastAPI service in `backend/` (V0.4), with diagram (V0.5) and grading (V0.6) routes. Meant for Render; not set up yet |
| Hosting | GitHub Pages, served from the `gh-pages` branch |

How data flows today: the curriculum lives in TypeScript files (`src/data/`). Screens read it. The store (`src/store/appStore.tsx`) holds the learner's state, and saves it to localStorage on every change. Percentages and "next lesson" are **counted from completed lesson ids** when a screen draws, not stored.

### Folder map

```text
ai-learning-companion/
├── README.md                  Overview and run instructions (has a link to this file)
├── HANDOFF.md                 This guide
├── LEARNING_NOTES.md          Beginner explanations of every step (keep updating!)
├── index.html                 App entry page
├── vite.config.ts             Base path, PWA setup, version number (__APP_VERSION__)
├── package.json               Scripts and dependencies
├── scripts/deploy-gh-pages.sh Builds and publishes dist/ to the gh-pages branch
├── public/                    Icons for the installed app, and pyodide-worker.js
├── docs/design/notebook/      Approved design mockups (HTML + PNG), fonts, generator scripts
└── src/
    ├── main.tsx, App.tsx      Start-up and the route list
    ├── index.css              Design tokens (colours, fonts, paper look), light and dark
    ├── pages/                 Dashboard, Roadmap, Lesson, CodeSession, Tutor, Resources,
    │                          Progress, Settings, Placeholder
    ├── components/            Layout (header + tabs), CodeFrame, CodeEditor, CodeAlong,
    │                          LessonProse, LessonVideo, ResourceCard, WeekStreak, ProgressBar,
    │                          Welcome, SymbolKeys, icons, nav.ts, moduleAccent.ts
    ├── data/                  curriculum.ts (module list + lookups), types.ts,
    │                          modules/ (the lesson content), exercises.ts (Python exercises),
    │                          youtube.ts, explanation.ts, resource.ts, formats.ts
    ├── store/                 appStore.tsx, storeContext.ts, storage.ts (save shape + migrations)
    ├── py/usePythonSession.ts Talks to the Python web worker
    ├── highlight/python.ts    Colours Python code
    ├── pwa/                   Update toast and service-worker registration
    └── hooks/useDark.ts       Light / Dark / Match device
```

**The screens (routes):** `/` Dashboard, `/roadmap`, `/lesson/:id`, `/code/:exerciseId?`, `/tutor`, `/resources`, `/progress`, `/settings`. The phone tab bar is Home, Roadmap, Code, Resources, Progress (five tabs; six do not fit). Settings is the gear in the header. The AI Tutor is on the desktop sidebar and reachable from the Dashboard question box. **When V0.4 ships, give the tutor a proper way in on the phone** (for example a button in each lesson and on the Dashboard, or swap a tab).

**Current content:** modules 1 to 4 are filled in: Programming Foundations, Mathematics for ML, Data Science and Analysis, Classical ML. That is 29 lessons, each with objectives, a short explanation, a time estimate and free resources (video, another explanation, reading, practice). There are 36 checked YouTube links and 10 Python exercises. Modules 5 to 11 are locked "coming up" entries. Lesson text is plain paragraphs. A fenced python block becomes coloured code, and lines that all start with "- " become a bullet list.

## 4. Run, build and deploy

You need Node.js 20 or newer (a recent LTS is fine) and git. On a computer or a cloud coding agent:

```bash
git clone https://github.com/Hauwarh/ai-learning-companion.git
cd ai-learning-companion
npm ci              # install exact dependencies
npm run dev         # local dev server, open the printed URL (it ends in /ai-learning-companion/)
npm run lint        # oxlint
npm run build       # type-check, build to dist/, copy index.html to 404.html
npm run preview     # try the built app locally
npm run deploy      # build, then publish dist/ to the gh-pages branch
```

- **Deploy:** `npm run deploy` runs `scripts/deploy-gh-pages.sh`. It builds, then commits the build into a separate git worktree and pushes it to the **gh-pages** branch, which GitHub Pages serves. It never changes main. There is **no GitHub Actions workflow** (an early attempt could not add one, because the access used did not allow it). Adding one later is possible if the account allows it. Whoever deploys needs push access to the repo.
- **Normal flow:** branch, change, `npm run lint` and `npm run build`, open a PR with phone screenshots, Hauwa says yes, **squash-merge** the PR, run `npm run deploy` from the updated main, then check the live site (Settings shows the version and build date).
- **Version number:** change `__APP_VERSION__` in `vite.config.ts` for each release. Settings shows it. Also update the version in README.
- **Commits from a machine with no git identity** can use: `git -c user.name="Hauwarh" -c user.email="101065854+Hauwarh@users.noreply.github.com" commit ...`
- **After each deploy,** Hauwa opens the app once with her VPN on and checks that Settings shows the new version (her network blocks github.io, see below).

## 5. Design system: the "refined study notebook"

Hauwa chose this look on purpose. She said an earlier cream-and-teal guide "looks like every AI project", so **do not restyle it into a generic AI look**. The approved mockups are in `docs/design/notebook/` (PNG and HTML). The real tokens are in `src/index.css`.

**Feel:** a calm notebook. Faint dot paper, a subtle pink margin line, white cards, navy actions, and highlighter-style marks.

**Fonts (all self-hosted, no Google Fonts requests):**
- **Instrument Sans** for the interface.
- **JetBrains Mono** for code.
- **Caveat** (handwriting) **only for tiny accents**, such as "almost there!", "4 days in a row", "nice!". Never for body text or headings.

**Colours (light):** paper `#fcfcfa`, white cards `#ffffff`, ink `#1c2033`, muted `#5b6180`, navy primary `#232c6b`, margin pink `rgba(226,120,140,0.28)`. Highlighters are **yellow, pink, green and sky**, used like a marker on key words. In dark mode the paper becomes ink blue (`#121622` canvas, `#1c2436` cards). Use the existing Tailwind colour names (`bg-brand`, `text-muted`, `border-line`, and so on) rather than hard-coding hex values.

**Streak:** seven day markers. Days studied are soft **green** with a check, **today has a navy outline**, missed days stay empty. **Never use red** or any guilt colour for a missed day.

**Code theme (used by lessons, the Code tab and code-along):**

| Part | Colour |
| --- | --- |
| Background | `#14213D` |
| Top bar | `#1B2A4A` |
| Text | `#E6EAF2` |
| Keywords | `#FFA8CF` |
| Functions | `#FFD866` |
| Strings | `#9BE3A6` |
| Numbers | `#86CEFB` |
| Built-ins | `#7FE3DC` |
| Comments | `#93A3C6` (italic) |
| Operators | `#C5CEE3` |
| Punctuation | `#AEB9D3` |
| Line numbers | `#7C8DB3` |

**Long code lines wrap** (the block can still scroll sideways if needed). **Dark mode** is a Settings choice: **Light, Dark or Match device**. Check every new screen in both modes at 390 px wide, with no page-wide sideways scrolling, and with text that stays readable (WCAG AA contrast). The header is a navy book tile with "Learn Companion" and the gear. New AI features must use this same look: the tutor chat, summaries and diagrams all sit on paper cards with the same fonts and highlighters.

## 6. Done so far

| Version | PR | What it delivered |
| --- | --- | --- |
| **V0.1** | (direct commits) | Basic app: navigation, dashboard, welcome screen asking her name (no sign-in), progress saved on the device with backup and restore, installable PWA, GitHub Pages setup and the `npm run deploy` script. |
| **V0.2** | #1 | Real learning path: modules 1 to 4 with topics and lessons, My Roadmap (progress, expandable topics, prerequisites, recommended next lesson), the lesson page `/lesson/:id`, Dashboard driven by that data (Continue Learning, today's plan, progress bars, day streak), and the save format moved to version 2. A question typed on the Dashboard is kept for the Tutor page. |
| **V0.2 add-on** | #2 | **Code tab**: Python runs on the phone with Pyodide in a web worker (NumPy, pandas, scikit-learn, Matplotlib load on demand). CodeMirror editor, symbol keys, Stop button, 15 second run limit. "Try it in the code session" on lessons with exercises. Save format 3 stores code. |
| **V0.3** | #3 | Coloured lesson code with copy and open-in-scratchpad buttons. YouTube stays a thumbnail until tapped, then plays through youtube-nocookie.com (with an Open on YouTube link). **My notes** and **Code along** under each video. Resources screen with search and filters (module, category, difficulty), plus Saved and Done marks. Real My Progress counts, streak, days studied, and "Revise this" flags. Settings with version, build date and Check for updates. Save format 4. |
| **V0.4** | #5 | AI tutor chat with four levels, Explain simply and Ask the tutor on lessons, video summaries, FastAPI backend in `backend/`, save format 5. Live. The backend is not on Render yet, so the live tutor shows its "waking up" message. |
| **V0.5** | #6 | Visual learning: lesson diagrams (Mermaid flowcharts, SVG graphs, neural network), tutor Draw it buttons, `/api/diagram`, save format 6. Built, awaiting review. |
| **V0.6** | #7 | Lesson and module quizzes with explained feedback, save format 7, analytics and weak topics, revision suggestions, session reflection, module projects. Built, awaiting review. |
| **V1.0** | (stacked on #7) | Dashboard links to tutor, quizzes, progress and reflection; Vitest unit tests; Playwright phone smoke test; docs. Built, awaiting review. |
| **V0.3.1** | #4 | The refined study-notebook redesign (section 5), self-hosted fonts, a navy code theme, wrapping code lines, the 7-day streak markers, and Light/Dark/Match device in Settings. No behaviour or save-format changes. |

PRs are at https://github.com/Hauwarh/ai-learning-companion/pulls?q=is%3Apr. Each PR description lists what was checked.



## 7. What is left (step by step)

The plan follows the PRD roadmap. Do the versions in order. Each one ends with a working app, phone screenshots for Hauwa, updated LEARNING_NOTES, a PR, her yes, then merge and deploy.

### V0.4: AI tutor and simplified explanations (the big one)

**Goal:** Hauwa can ask the tutor anything, get simple explanations at four levels, and get help with code. It knows what she is studying. Her API key is never in the app.

**Architecture decision: use a small backend.** A key placed in the frontend can be read by anyone who opens the site, so **the Gemini API key lives only on the server** as an environment variable. The app talks to the backend, and the backend talks to Gemini.

Steps:

1. **Backend (new folder `backend/` in this repo):** a small **FastAPI** (Python) app.
   - `POST /api/tutor`: takes the question, the explanation level (1 to 4), recent chat messages, and a compact learning context. Returns the tutor's answer, streamed if possible so text appears as it is written.
   - `POST /api/video-summary`: see "AI video summaries" below.
   - `GET /api/health`: so the app can tell if the server is awake.
   - Use the official Google Gemini API (the `google-genai` Python package). Read the key from `GEMINI_API_KEY` and the model name from `GEMINI_MODEL` (pick a current, fast Gemini "Flash" model from Google AI Studio, which has a free tier, and keep it in config so it is easy to change).
   - Use `ALLOWED_ORIGINS` for CORS. Allow only the frontend's address(es), for example `https://hauwarh.github.io` and any new host and `http://localhost:5173` for development.
   - Protect her free quota: limit message length, limit requests per minute per visitor, and return friendly errors when Gemini says the quota is used up.
   - Add `backend/requirements.txt`, `backend/README.md` and a `.env.example` with empty values. **Never commit a real `.env`** (add it to `.gitignore`).
2. **Tutor system prompt (follow PRD section 4):** explain simply and accurately, define terms before using them, use everyday analogies, go step by step, ask a short question to check understanding, give hints before answers, ask her to explain back in her own words, and suggest a resource or revision if she struggles. Levels: **1 Simple** ("explain as if I am completely new"), **2 Beginner**, **3 Intermediate**, **4 Advanced** (the maths, architecture and implementation). Code help: explain line by line, help debug, review her code, and encourage understanding rather than copying.
3. **Learning context ("learning continuity", PRD 4.5):** the app sends a compact summary on each request: the current lesson title and objectives, completed lessons, lessons flagged "Revise this", and the learner's name. Keep it short to save tokens. The server must not store her data.
4. **Frontend:**
   - Replace `Tutor.tsx` with a chat screen: message list, input, a level picker (Simple, Beginner, Intermediate, Advanced), a "Explain it again, differently" button, and a "Quiz me on this" button. Render code in the existing coloured code block.
   - Add a **"Ask the tutor"** button on every lesson (pre-filled with the lesson context), and make the Dashboard question box send its question to the tutor.
   - Add the tutor to the phone navigation (see section 3).
   - Save chats in the store. This needs **save format version 5** (add `tutorChats` and keep the migration so versions 1 to 4 still restore). Include chats in backup and restore. Allow "Clear chat".
   - The backend address comes from a build-time setting `VITE_API_URL` (not a secret). If the server is asleep or unreachable, show a calm message such as "The tutor is waking up, try again in a moment" with a Retry button. Everything else in the app must keep working offline and without the backend.
5. **AI video summaries (agreed with Hauwa):** on each lesson video, a **Summarise this video** button that returns a short summary: key ideas, important terms, and "what to do next". Try, in this order: (a) give Gemini the YouTube link (the Gemini API can read public YouTube videos), (b) fetch the transcript on the server if the video has captions (cloud servers are sometimes blocked by YouTube, so this may fail), (c) fall back to a summary of the lesson text and the video's title and description, **clearly labelled as such**. Never present a guess as if the video was watched. Cache summaries in the saved state so the same video is not summarised twice (this also saves her quota). Allow copying the summary into "My notes".
6. **Host the backend (free):** suggested **Render** (free web service). Others: Google Cloud Run, Fly.io, Railway, or Vercel/Netlify functions if the code is adapted. Hauwa adds `GEMINI_API_KEY` herself in the host's "Environment" page, and `ALLOWED_ORIGINS`. Free hosts sleep when unused and the first request can take about a minute. Say so in the app and in LEARNING_NOTES.
7. **Optional but recommended: move the frontend off github.io.** Her phone network cannot reach github.io without a VPN. Netlify, Cloudflare Pages or Vercel can serve the same `dist/` folder from a different address. If this is done: set the Vite `base` to `/`, update the PWA `id`, `start_url`, `scope` in `vite.config.ts`, add the new address to `ALLOWED_ORIGINS`, add a redirect rule that serves `index.html` for unknown paths, and **tell Hauwa**. Her saved progress is stored per web address, so she must use **Back up my progress** on the old address and **Restore** on the new one. Test the new address from her network first (ask her to open a test copy before switching).
8. **Docs:** update LEARNING_NOTES (what an API is, why a key must stay on the server, what an environment variable is, what CORS is, what streaming is, why free servers sleep), README, and Settings version to **V0.4**. Add a short "How to run the backend locally" section.

**Acceptance criteria for V0.4:**
- Asking a question returns a useful answer in the chat, at each of the four levels, on the phone.
- A code question gets a line-by-line explanation in the coloured code style.
- The tutor reflects the current lesson and her progress without her re-explaining.
- The Gemini key appears nowhere in the repo, the built files, or network requests from the browser (check by searching `dist/` and the git history).
- If the backend is down, the rest of the app still works and the tutor shows a calm retry message.
- Video summaries work, with the honest fallback label.
- Old saves (versions 1 to 4) still restore. Chats and summaries appear in backup and restore.
- `npm run lint` and `npm run build` pass. Screenshots in light and dark at 390 x 844 were shown to Hauwa and she said yes.

### V0.5: Visual learning and generation

**Goal (PRD section 5):** the tutor can show a diagram, flowchart, graph or picture next to its explanation, and she can ask follow-ups about it. Technical accuracy comes first.

1. **Flowcharts and architecture diagrams:** use **Mermaid** (load it lazily so the main app stays small). The tutor returns Mermaid text in a fenced block, and the app renders it. Validate the text and show the code with an error message if it will not render, and let the tutor retry once.
2. **Graphs and maths visuals:** use **Plotly** (plotly.js in the browser, loaded lazily) for charts such as gradient descent, distributions, and training versus validation curves. The tutor returns a small structured spec (JSON) that the app draws, rather than free-form code. Python plots through Pyodide and Matplotlib already work in the Code tab and can be reused for "show me with code".
3. **Neural-network and transformer visuals:** start with a few hand-built, structured diagrams (SVG or Mermaid), such as a small neural network, attention, and gradient descent, reused from templates and filled in by the tutor.
4. **Concept illustrations and infographics:** use an AI **image generation** API through the same backend (key still server-side only). Treat it as optional and quota-limited. Label generated images as AI illustrations, not exact diagrams. Infographics and visual summaries can be structured cards (title, key points, comparison table) built from the tutor's answer.
5. **Interaction:** quick buttons "Draw it", "Show me visually", "Make a flowchart", "Turn this into a summary". Visuals appear in the chat beside the explanation, can be saved to the lesson's notes, and can be followed up ("explain the second box").
6. Save the visuals' source (Mermaid text, Plotly spec, or image reference) in the store with **save format version 6** if needed. Do not store large images in localStorage (it fills up). Prefer re-generating from the source text.
7. Docs: LEARNING_NOTES (what Mermaid and Plotly are, why structured diagrams beat AI-drawn ones for accuracy), README, version **V0.5**.

**Acceptance criteria:** "Draw a neural network", "Show me gradient descent visually" and "Create a flowchart of how RAG works" each produce an accurate, readable visual on a 390 px screen, in light and dark. A broken diagram fails gracefully. Everything else still works if the backend is off. Screenshots approved by Hauwa.

### V0.6: Exercises, assessments and learning analytics

**Goal (PRD sections 6 and 8, and 3.5 to 3.7):** she can practise, be tested, get feedback, and see how she is doing.

1. **Question types:** multiple choice, short conceptual questions, maths problems, "explain in your own words" (graded by the tutor against a rubric), real-world scenarios, and the existing Python exercises (extend `src/data/exercises.ts` beyond the current 10). Keep question data in `src/data/` next to the lessons, with a checked answer and an explanation for each.
2. **Quizzes:** a short quiz at the end of each lesson and a larger one per module. The tutor can also generate extra practice, but the built-in questions must work without the backend.
3. **Feedback:** after each answer, explain why it was right or wrong, show the correct approach, and give a hint before the answer where it makes sense. Spot repeated mistakes and recommend extra practice.
4. **Assessment records:** store each attempt (lesson, score, date, wrong topics) in the saved state (a new save version, with migration and backup support). Progress should reflect **demonstrated understanding**, not only ticks.
5. **Analytics on My Progress:** scores over time, strong and weak topics ("knowledge gaps"), exercises completed, and projects done. The Progress screen already has a spot saying assessment scores arrive later.
6. **Revision:** a simple revision recommendation based on score, difficulty and time since last study (full spaced repetition is for after the MVP). Connect it to the existing "Revise this" flag.
7. **Session reflection (PRD 3.7):** at the end of a lesson or day, show topics covered, concepts understood, what needs work, exercises done, recommended revision and the suggested next lesson.
8. **Practical projects:** add one beginner project per finished module (for example an exploratory data analysis project), with steps, a checklist and a place to save a link to her own work.
9. Docs and version **V0.6**.

**Acceptance criteria:** each lesson in modules 1 to 4 has at least one quiz. Scores and weak topics show on My Progress and survive backup and restore. Wrong answers always get an explanation. The end-of-session reflection appears. Screenshots approved.

### V1.0: Integrated, tested and deployed MVP

1. **Join it all up:** the tutor, visuals, quizzes and progress should feel like one app. Check that the Dashboard, Roadmap, lessons, tutor and progress all point to each other correctly.
2. **Test it properly:** there are no automated tests yet. Add a small set (Vitest for logic such as the save migrations and progress counting, and Playwright for key phone journeys, since Playwright is already a dev dependency). Test the migration from every older save version.
3. **Phone checks:** every screen at 390 x 844 and a small phone (360 wide), light and dark, no sideways page scrolling, tap targets of at least 44 px, readable contrast, and offline behaviour.
4. **Speed and cost:** check the build size, keep the heavy libraries (Pyodide, Mermaid, Plotly) lazy-loaded, and make sure AI calls are rate-limited and cached.
5. **Safety:** re-check that no key or secret is in the repo or the built files, CORS allows only the real front-end addresses, and error messages do not leak details.
6. **Content:** the curriculum still has modules 5 to 11 locked. Ask Hauwa whether to fill in Deep Learning (and later modules) before calling it done. The PRD's MVP only needs the foundation working, so more modules can be a later step.
7. **Docs:** update README (current features, run, deploy), LEARNING_NOTES, and this HANDOFF.md (status, next ideas from PRD section 12: spaced repetition, research-paper analysis, project mentorship).
8. **Release:** set the version to **V1.0**, deploy, and verify the live site end to end, including the backend, from her phone with and without the VPN.

**Acceptance criteria:** all earlier acceptance criteria still hold, tests pass, nothing is broken on a phone, the live site and backend work, and Hauwa has used it for a real study session and approved it.

### Status after building V0.5 to V1.0 (17 December 2026)

**Done (built, in pull requests, waiting for Hauwa's screenshots review):**
- V0.5 visual learning, V0.6 quizzes and analytics, V1.0 integration and tests. See the table in section 6.
- Save format is version 7. Versions 1 to 6 still restore.
- Tests: `npm test` (Vitest) and, after `npm run build`, `npm run test:e2e` (Playwright phone smoke test, including offline).

**What remains:**
1. **Render backend setup.** Hauwa has signed up to Render. Steps are in `backend/README.md` ("Put it online on Render"): New > Blueprint, pick this repo, paste `GEMINI_API_KEY` on Render's page, deploy, then check `<address>/api/health` says `"ready": true`. If the address is not `https://ai-learning-companion-api.onrender.com`, set `VITE_API_URL` at build time or change the default in `src/lib/api.ts`. `backend/requirements.txt` now includes `httpx`, which the first Render deploy needed. New backend routes since V0.4: `/api/diagram` and `/api/grade`.
2. Hauwa's yes on each pull request, then merge in order (V0.5, then V0.6, then V1.0) and deploy.
3. Check the live site and the backend end to end from her phone, with and without the VPN.
4. Ask Hauwa whether to fill in modules 5 to 11 (Deep Learning onwards). The MVP only needs the foundation.
5. Optional ideas from PRD section 12 for after the MVP: spaced repetition, research-paper analysis, project mentorship. Also AI image generation for illustrations, which V0.5 skipped.

## 8. Known issues and safety notes

- **Her network blocks github.io** (and possibly other sites) without a VPN. After each deploy she opens the app once with the VPN on so the new version installs. Moving the frontend to Netlify, Cloudflare Pages or Vercel (V0.4 step 7) may remove this problem. Test from her network before switching.
- **Pyodide and YouTube may also be blocked** without a VPN. Pyodide loads from `cdn.jsdelivr.net` (set in `public/pyodide-worker.js`), and videos load from youtube-nocookie.com. If she reports the Code tab or videos failing without the VPN, consider hosting the Pyodide files on the same site (they are large) and keep the "Open on YouTube" fallback. Do not fix this unless it is reported or the new host makes it easy.
- **Never commit API keys or tokens.** Keep `GEMINI_API_KEY` only in the backend host's environment settings, and `.env` files out of git. The frontend may hold only non-secret settings such as `VITE_API_URL`. If a key was ever pasted anywhere public, revoke it and create a new one.
- **Progress lives on the phone.** Clearing the browser data, switching browser, or changing the web address loses it unless she used **Back up my progress**. Remind her to back up before a move. Any new saved data must keep the old save versions restorable and be part of the backup file.
- **Stop button in the Code tab** works by closing and restarting the worker. A safer in-page interrupt needs headers GitHub Pages cannot send.
- **Deploy workflow:** early commits mention a deploy workflow that was left pending (the access used could not create it). Deploys are done by `npm run deploy`. If Hauwa can add a GitHub Actions workflow with proper permission, automatic deploys on merge would be a nice improvement.
- **Leftover branches** on GitHub (for example `design/notebook-mockups` and the old `cursor/...` PR branches) are finished work and safe to ignore or delete.
- **Free AI quota is limited.** Gemini's free tier has daily and per-minute limits. Keep prompts compact, cache summaries, and tell her kindly when the quota is used.
- **Accuracy:** AI answers can be wrong. The tutor should say when it is unsure, avoid inventing links or facts, and for resources use only checked links.

## 9. Starter prompt for the next AI

Copy everything in the box and paste it as your first message (along with the contents or raw link of this file):

```text
You are taking over a project called AI Learning Companion for Hauwa Ibrahim. She works only from an Android phone, so explain things in plain, friendly English and keep steps short.

Repo: https://github.com/Hauwarh/ai-learning-companion
Live app: https://hauwarh.github.io/ai-learning-companion/ (currently V0.3.1)

First read HANDOFF.md at the root of the repo (raw link:
https://raw.githubusercontent.com/Hauwarh/ai-learning-companion/main/HANDOFF.md), then README.md and LEARNING_NOTES.md.

Continue from the next unfinished step in section 7 (the Render backend setup, unless the versions above are not yet merged). The original next step was V0.4, the AI tutor and simplified explanations, with a small FastAPI backend that calls the Gemini API, plus AI video summaries). Follow the V0.4 plan and acceptance criteria in HANDOFF.md section 7.

Rules:
- Work in a new branch and open a pull request. Do not push app changes straight to main and do not deploy until Hauwa has approved.
- Keep the PRD as written. Keep the refined study-notebook design in HANDOFF.md section 5.
- Never put the Gemini API key in the code, the chat or the repo. Hauwa will add it herself as an environment variable on the backend host.
- Keep progress saved on the device, with backup and restore, and keep old save versions restorable.
- Update LEARNING_NOTES.md in beginner terms for every step.
- Test on a 390 x 844 phone screen in light and dark mode, and include screenshots in the pull request.
- Run npm run lint and npm run build before opening the PR.
- Be careful with my limited AI usage: bundle small changes and avoid unnecessary re-work.

Start by telling me, in a few short lines, what you understood and what you will do first. Then ask me for anything you need (for example, which backend host I prefer).
```

---

*Written on 15 December 2026, at the end of V0.3.1. If you finish a version, please update the "Done so far" and "What is left" sections of this file in the same PR.*
