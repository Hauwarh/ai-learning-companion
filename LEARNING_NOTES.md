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
| `src/store/` | The saved state and localStorage logic, including migration |
| `vite.config.ts` | Project setup, including the PWA manifest |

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
