# Learning Notes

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

**localStorage.** The browser can save small amounts of text. Your name and your progress live in
one *store*, saved to localStorage whenever it changes. That is how the app knows it is you without
a sign-in. The catch: clearing browser data deletes it, so My Progress has **Back up my progress**
(downloads a JSON file) and **Restore progress** (loads that file back).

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
| `src/pages/CodeSession.tsx` | The phone editor, Run, and the exercise task |
| `src/data/exercises.ts` | Starter code and the small checks |
| `public/pyodide-worker.js` | Where Python actually runs |
| `src/data/curriculum.ts` | The learning path: modules, topics, lessons, resources |
| `src/highlight/python.ts` | Shared Python colours for lessons and the Code tab |
| `src/store/` | The saved state and localStorage logic, including migration |
| `src/pwa/updates.tsx` | Service worker registration and the update check |
| `vite.config.ts` | Project setup, including the PWA manifest and the build version |

In V0.1 the dashboard used sample percentages stored in the save file. V0.2 removed those. The
section below is the one to read for how progress works now.

## What V0.2 adds

V0.2 fills in the learning roadmap. Modules 1 to 4 now contain real topics and lessons. Each lesson
has objectives, a short explanation, a time estimate, and free resources: a video, another
explanation, something to read, and something to practise. Later modules stay locked and say
"coming up".

Four ideas are worth noticing while you read the code.

**A curriculum is data.** Modules, topics, lessons, and resources are plain objects in `src/data/`.
Screens only read that data. Adding a lesson means adding an object, not redesigning a page.
Prerequisites are ids pointing at other topics or modules, the same way a row in a table can point
at another row.

**Progress is derived.** The app does not store "Mathematics is 25%". It stores which lesson ids
are complete. The percentage on the dashboard is counted from those ids whenever the screen draws.
That count is derived state: it is calculated from the source of truth, not saved beside it. When
you tick a plan item or mark a lesson complete, React state updates and the bars move immediately.
Reload the page and they are still there, because the ids were written to localStorage.

**The lesson address is a parameter.** The route `/lesson/:id` is one page for every lesson.
`:id` is a route parameter. React Router reads it from the address, and the page looks that id up
in the curriculum. Next and previous are the neighbours in the ordered list of lessons. One
component, many lessons.

**Saved data can change shape.** Version 0.1 stored sample percentages. Version 0.2 stores
completed lessons, a streak, a theme, and a tutor question. Old saves are still read. `migrateState`
in `src/store/storage.ts` looks at `version`, keeps your name, drops the fake percentages, and
fills in the new fields. That is a migration. It is why a V0.1 backup file can still be restored,
and why your name is not wiped when the shape of the save changes.

Dark mode follows your phone's setting until you tap the moon or sun in the header. That choice is
saved with everything else. The AI tutor box only keeps your question for now. Answers come in V0.4.

Try this: mark a lesson complete, go back to the dashboard, and watch that module's bar move. Then
reload. The bar is still there, because the lesson id was written to localStorage.

## Why Python runs on the phone

The Code screen does not send your program to a computer somewhere else. The phone runs it. The
code you type stays on the device, and a slow connection is not sitting in the middle of every Run.

**WebAssembly.** A browser usually runs JavaScript. WebAssembly, often called Wasm, is another kind
of program a browser can run. It is a compact format made to be fast. People compile other
languages into it. You do not write WebAssembly. You write Python, and the browser runs the
compiled engine.

**Pyodide.** Pyodide is ordinary Python, the same kind of interpreter you would install on a
laptop, compiled to WebAssembly. Opening Code downloads it from a public file host (a CDN). The
files are large, so the app waits until you open Code and shows a loading message, instead of
making every lesson page heavy. The browser keeps the files after the first download, which makes
the next visit quicker. NumPy, pandas, scikit-learn, and Matplotlib are not all loaded at the
start. If your program imports one of them, Pyodide fetches that package then. A chart is turned
into a picture and shown under your printed text.

**Web Workers.** A page normally does its work on one thread. A Python loop would then freeze the
buttons, including Stop. A web worker is a background thread. The editor stays on the main thread,
so the page still answers your taps. Python runs on the worker, and the worker sends back printed
text, error tracebacks, and chart pictures. Stop closes a stuck worker and starts a fresh one. A
15 second limit does the same thing if a loop never ends and you do not press Stop.

The service worker still saves the lessons and the rest of the app for offline use. It does not
save the Pyodide files. They are too big, and only Code needs them. The roadmap opens with no
connection. Running a library you have not used yet needs the network until that library is in the
browser's own cache.

The code you type is saved on the phone, one copy for each exercise plus a scratchpad. Back up my
progress includes it.

## What V0.3 adds

V0.3 makes a lesson useful on a phone without filling the screen. Code samples are coloured. A YouTube link stays a still picture until you tap it. Notes and a code-along editor are tucked behind two small buttons. Resources can be searched and marked. My Progress replaces the "coming soon" box. Settings can ask whether a new version of the app is waiting.

The lesson stays quiet on purpose. Under a video there is one slim row, **My notes** and **Code along**, both closed. Opening one closes the other. If you already wrote a note, one short line of it shows while the box is closed. The flag beside a lesson title means "Revise this". It is an icon, not a second heading.

### Syntax highlighting

A code sample used to be one colour, like a photograph of text. Highlighting paints each kind of word a different colour so your eye can find `def`, a string, or a comment without reading every character.

The parser that does this is Lezer, the same one CodeMirror uses in the Code tab. It does not run the Python. It only chops the text into tokens: keyword, function call, string, number, comment, and so on. A highlight style then assigns a colour to each token. Lesson samples and the editor share that style, so light mode and dark mode match. Built-in names such as `len` and `print` get one extra colour, because the grammar otherwise treats them like any other call.

The buttons on a sample are icons. One copies the text. One puts that snippet into the scratchpad and opens Code. They have names for a screen reader (`Copy code`, `Open in code session`) even though the screen only shows the icon.

### Iframes and embeds

An iframe is a small browser window inside the page. A YouTube embed is an iframe whose address is the video player.

Loading that iframe downloads the player straight away. On a phone, and on a network that is slow or metered, that is a waste if you only wanted to read the lesson. V0.3 shows YouTube's thumbnail and a play button. The iframe is created only after a tap, and its address is `youtube-nocookie.com`, which does not set the usual YouTube cookie until the player runs. Under the picture there is always **Open on YouTube**. If the player cannot load, or embedding is turned off, that link is the way out. The lesson text does not depend on YouTube, so it still works offline.

Every YouTube link already in the curriculum was checked with YouTube's oEmbed endpoint while this version was built. oEmbed is a small public page that says "this URL really is a video" and returns its title. All 36 links answered. No new video ids were invented. A lesson link that is not YouTube, such as a Google course page, stays an ordinary link.

Notes under a video are plain text. They save themselves on this phone, with a word count and the time of the last edit. The code-along panel is the same editor and the same on-phone Python as the Code tab, stored separately for that video. Running it does not reload the video, because the player and the editor are separate pieces of the page. There is no written summary of the video. The notes panel says, in so many words, that an AI summary arrives with the tutor in V0.4.

### Service worker updates

A service worker is a script the browser keeps after the first visit. It is what lets the app open when the network is poor, because it can serve the files it already stored.

`registerType: 'autoUpdate'` tells the new service worker to install and take over as soon as it exists. Left alone, the page would then reload under your thumb. The app registers the worker itself and listens for that moment. If a new version has taken over, a toast says **New version ready – tap to reload**. Settings has **Check for updates**, which asks the browser to look again. If nothing new is waiting, it says **You're up to date**. If the phone is offline, or the request fails, it says it could not check and suggests a VPN or a connection. That matters because some networks block sites until a VPN is on. The version line is V0.3 plus the date and the short git id, both filled in when the app is built, not typed by hand into the page.

### localStorage migration

The save file is still one JSON object in localStorage. It has a `version` number so the app can tell old files and new files apart.

Version 4 adds fields the earlier saves did not have: video notes, code-along text, whether a resource is Saved or Done, lessons flagged for revision, and the list of dates a lesson was opened or completed. `migrateState` in `src/store/storage.ts` reads versions 1, 2, 3, and 4. Your name, completed lessons, streak, theme, and code sessions stay. The new fields start empty when an old file has never heard of them. Version 1's sample percentages are still dropped. A backup from V0.1 or V0.2 restores. Nothing is wiped just because the shape grew.

Percentages on My Progress are still counted from lesson ids when the screen draws. The new dates are only the days you opened or finished a lesson. The streak is still "today or yesterday", not a second copy of that list.

## How the notebook look is applied (V0.3.1)

V0.3.1 changes the paint, not the machinery. The same screens, the same routes, and the same save file are still there. What changed is the design system: one set of named colours and fonts that every screen reads, so Home, a lesson, and Settings feel like pages of the same notebook.

A design token is a name for a decision. Instead of typing the navy `#232C6B` in fifty files, the app stores it once as a CSS variable called `--color-brand`. A CSS variable is a label the browser keeps on the page. Tailwind classes such as `bg-brand` and `text-ink` are wired to those labels. Change the label, and every button, card, and heading that uses it follows. The light notebook and the dark ink paper are the same labels with different values. The class `dark` on the page root swaps the variables. A small script in `index.html` adds that class before the first paint, so the phone does not flash the wrong paper. Settings still saves `light`, `dark`, or `system` in the same place as before.

The fonts are files the app ships with itself, from the `@fontsource` packages. Instrument Sans is the reading font. JetBrains Mono is the code font. Caveat is the handwriting, and it is used only for a short note such as "almost there!" or "nice!", not for whole paragraphs. Nothing is loaded from a fonts website, because some networks block those sites. The service worker caches the font files with the rest of the app, so they are there offline too.

The code colours are one theme on every sample and in the editor: a navy sheet, pink keywords, yellow function names, green strings. Light mode and dark mode share that sheet, so a lesson and the Code tab match. Long lines wrap inside the block, and the block can also scroll sideways, so a line is not cut off on a narrow phone.

The streak is seven day boxes for the current week. A day you studied is soft green with a check. Today has a navy outline. A day you missed is an empty box. It is never red, and there is no confetti.

## What V0.4 adds: the AI tutor

V0.4 adds a real tutor. You can ask it anything, pick how simple the answer should be, and ask it to summarise a lesson video. It also knows which lesson you opened last and what you have finished.

**What an API is.** An API (application programming interface) is a door one program uses to ask another program for something. The app sends Google's Gemini a question through its API and gets an answer back. You do not see Google's website; the two programs talk directly.

**Why the key must stay on the server.** To use the Gemini API you need a key, which is like a password for your free quota. If the key were inside the app, it would be downloaded to every phone that opens the site, and anyone could copy it and use up your quota. So V0.4 adds a small **backend**: a Python server (in the `backend/` folder, written with FastAPI) that keeps the key and talks to Gemini. The app talks only to the backend. The key never reaches the browser.

**What an environment variable is.** It is a setting given to a program from outside its code, for example `GEMINI_API_KEY`. On the free host (Render) you type it on the service's Environment page. On your computer it can go in `backend/.env`, which git ignores. Because it is not in the code, it is not in GitHub.

**What CORS is.** Browsers stop a web page from calling a server at another address unless that server says the page is allowed. CORS (cross-origin resource sharing) is that permission. The backend's `ALLOWED_ORIGINS` setting lists the addresses allowed to use it, such as `https://hauwarh.github.io`. It is not a lock against other programs, but it stops other websites from quietly using your tutor.

**What streaming is.** Normally a server waits until the whole answer is ready and sends it at once. With streaming, the backend sends each piece of the answer as Gemini writes it, so you see the text appear word by word instead of waiting at a blank screen.

**Why free servers sleep.** A free Render server is switched off after about 15 minutes with no visitors, to save resources. The next request wakes it, which can take up to a minute. The tutor shows "Waking the tutor up" while it waits. The rest of the app does not need the server and keeps working offline.

**Explanation levels.** Simple, Beginner, Intermediate and Advanced change the instructions the backend gives Gemini. The tutor is told to define terms first, use everyday analogies, give hints before answers, and end with a short question to check you understood. "Explain simply" on a lesson asks for a simple explanation of that lesson. "Explain it again, differently" asks for a new analogy, and "Quiz me on this" asks one question at a time.

**Video summaries.** The backend first asks Gemini to watch the YouTube video. If that fails, it tries the video's captions. If that fails too, it summarises the lesson text and the video's title and description. The app labels which one happened, so a summary made without the video is never shown as if the video was watched. Summaries are saved on the phone, so opening the same video again does not spend quota.

**Save format version 5.** The saved state now also keeps your tutor chat, your chosen level, the lesson you opened last, and video summaries. `migrateState` still reads versions 1 to 4 and fills the new parts with empty values. Chats and summaries are included in Back up my progress and Restore.

**Limits that protect the free quota.** The backend limits how long a question can be, how many requests one visitor can send per minute, and how many AI requests it answers per day. When Gemini says the quota is used up, the app shows a friendly message.

**How to run the backend locally.** See `backend/README.md`. In short: in `backend/`, create a virtual environment, install `requirements-dev.txt`, copy `.env.example` to `.env` and paste your key, then run `uvicorn main:app --port 8000`. Run the app with `npm run dev`; on your computer it talks to `http://localhost:8000`.

## What V0.5 adds: seeing ideas as pictures

Some ideas are much easier to understand when you can see them. V0.5 adds **visuals**: flowcharts, graphs, a neural network picture and short summary cards.

### Diagrams inside lessons

Many lessons now have a **See it visually** section under the explanation. For example, the gradient descent lesson shows the loss curve with numbered dots for each step downhill, and the decision tree lesson shows a small tree of yes-or-no questions. These pictures are written by hand, so they are correct and they work even when the tutor server is off or you are offline.

### Mermaid: flowcharts written as text

**Mermaid** is a tool that turns a short text description into a diagram. For example `flowchart TD` followed by `A[Start] --> B[Finish]` draws two boxes with an arrow. Because the diagram is just text, it is small to save, easy to check, and can be redrawn any time. Mermaid is a big library, so the app only downloads it when a flowchart is actually shown. That keeps the app quick to open.

### Graphs without a heavy chart library

The plan suggested Plotly for graphs. Plotly is excellent but large, which is a lot to download on a phone. For the simple line, scatter and bar charts we need, the app draws the chart itself as **SVG** (a picture format made of shapes, which stays sharp at any size). It is only a few kilobytes.

### Why structured diagrams beat AI-drawn pictures

An AI image generator can draw something that *looks* like a neural network but has the wrong number of connections or made-up labels. A structured diagram is built from data (the layers and their sizes, the points of a curve), so it shows exactly what the data says. The PRD says technical accuracy matters more than looks, so V0.5 uses structured diagrams. AI image generation was left out.

### The tutor's "Draw it" buttons

On the tutor screen there are four buttons: **Draw it**, **Show me visually**, **Make a flowchart** and **Turn this into a summary**. Type what you want drawn (or leave the box empty to use your last question or current lesson), then tap a button. The app asks the tutor server for a **diagram spec**: a small JSON description of the picture. The app checks the spec before drawing. If it is broken, the app asks once more, and if it is still broken it shows a calm message with the diagram text instead of breaking the page.

Under each visual there is **Save to lesson**, which keeps the visual on the lesson you are studying, and **Explain this visual**. You can also ask follow-up questions like "explain the second box", because the tutor is told what the visual showed.

### Saved progress: format version 6

The save format moved to version 6. Tutor messages can now carry a visual, and saved visuals are kept in `savedVisuals`. Only the small source text is saved, never a picture. Older saves (versions 1 to 5) still restore, and backup and restore include the visuals.

## What V0.6 adds: practice, quizzes and seeing how you are doing

Reading and watching is not enough to know if you understood something. V0.6 adds ways to **practise and test yourself**, and shows the results on My Progress.

### Quizzes
Every lesson in modules 1 to 4 ends with a **Check your understanding** quiz of three questions, and each module on the roadmap has a bigger **Module quiz**. The questions are built into the app, so quizzes work even without the tutor server or the internet.

There are five kinds of question:
- **Multiple choice**: pick one answer.
- **Real-world scenario**: a small situation, answered like multiple choice.
- **Short answer**: type a word or phrase.
- **Maths problem**: type a number. Fractions like 1/6 are accepted too.
- **Explain in your own words**: write a few sentences. The app looks for the key ideas, shows an example answer, and you can **Ask the tutor to check my answer** if the tutor server is on.

### Feedback
After every answer you see whether it was right, the correct answer if not, and an explanation of why. **Give me a hint** shows a clue before you answer. At the end you see your score and links to lessons worth revising.

### Assessment records and save format 7
Each finished quiz is saved as an **attempt**: which quiz, the score, the date, and which questions were right or wrong. The save format moved to version 7 to hold attempts, the Python exercises you passed, and project checklists. Saves from versions 1 to 6 still restore, and everything is in the backup file.

### Analytics on My Progress
My Progress now shows quiz scores over time as small bars, your average, strong topics and topics that need practice, repeated mistakes, exercises passed and projects done. Progress is based on what you **show** in quizzes, not only on ticked lessons.

### Revision recommendations
The app suggests what to revise: topics with low quiz scores first, then lessons you flagged **Revise this**, then completed lessons you have not quizzed for a week.

### Session reflection
At the end of a lesson or quiz you can open the **Session reflection**: topics covered, concepts understood, what needs work, exercises done, recommended revision and the suggested next lesson.

### Projects
Each of modules 1 to 4 has one beginner **project** with steps, a checklist, and a place to save a link to your own work (for example on GitHub).

### More Python exercises
Three new exercises were added (classes, dictionaries, filling missing values), so there are 11.


## What V1.0 adds: joining it all up and testing it

V1.0 does not add a big new feature. It connects what is already there and checks that it works.

### One connected app
The Dashboard now has a **Practise and review** card with shortcuts to the AI Tutor, the quiz for your next lesson, My Progress and the Session reflection. If something is worth revising, it shows a **Revise next** suggestion. Lessons link to their quiz and reflection, the roadmap links to module quizzes and projects, and quiz results link back to progress.

### Automated tests
An **automated test** is a small program that checks another program. If a later change breaks something, the test fails and tells you.
- **Vitest** runs unit tests: small checks of single functions. They check that saves from every older version (1 to 7) still restore, that progress is counted correctly, that every lesson has quiz questions, that answers are marked correctly, and that broken diagram specs are rejected. Run them with `npm test`.
- **Playwright** drives a real browser. The smoke test opens every screen at phone widths (390 and 360), checks there is no sideways scrolling, answers a quiz, checks the tutor fails calmly when the server is off, and checks the app opens offline. Run `npm run build` then `npm run test:e2e`.

### Safety check
The Gemini key is only ever on the server. The built app files and the repository were checked and do not contain it.
