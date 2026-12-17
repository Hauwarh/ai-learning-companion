# Tutor backend

A tiny [FastAPI](https://fastapi.tiangolo.com/) server that sits between the app and Google's Gemini API.
It exists for one reason: **the Gemini key must stay on a server**. Anything placed in the app itself
can be read by anyone who opens the site.

| Route | What it does |
| --- | --- |
| `GET /api/health` | Says whether the server is awake and has a key |
| `POST /api/tutor` | Answers a question at one of four levels (streamed as plain text) |
| `POST /api/video-summary` | Summarises a lesson video (Gemini watches it; falls back to lesson text and says so) |
| `POST /api/diagram` | Returns a diagram spec (JSON) for the tutor's Draw it buttons (V0.5) |
| `POST /api/grade` | Feedback on an "explain in your own words" quiz answer (V0.6) |

The server stores nothing about the learner. It keeps a small in-memory counter per visitor to limit
requests per minute, plus a daily cap to protect the free Gemini quota.

## Settings (environment variables)

| Name | Needed? | Meaning |
| --- | --- | --- |
| `GEMINI_API_KEY` | **yes** | Your key from <https://aistudio.google.com/apikey>. Never commit it |
| `GEMINI_MODEL` | no | Default `gemini-3.5-flash-lite` (fast, cheap, free tier) |
| `ALLOWED_ORIGINS` | no | Comma separated web addresses allowed to call the server. Default: `https://hauwarh.github.io` and localhost |
| `RATE_LIMIT_PER_MIN` | no | Tutor requests per visitor per minute (default 15) |
| `VIDEO_RATE_LIMIT_PER_MIN` | no | Video summaries per visitor per minute (default 4) |
| `DAILY_LIMIT` | no | Total AI requests per day (default 400) |

## Run it on your computer

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env        # then paste your key after GEMINI_API_KEY= (this file is git-ignored)
uvicorn main:app --reload --port 8000
```

In another terminal, from the repo root, run the app with `npm run dev`. In development the app talks to
`http://localhost:8000` automatically. Run the tests with `pytest` (they do not call Gemini).

## Put it online on Render (free)

1. Sign up at <https://render.com> (GitHub sign-in works on a phone).
2. **New > Blueprint**, choose the `ai-learning-companion` repo. Render reads `render.yaml` for you.
3. When it asks for `GEMINI_API_KEY`, paste your key there. This is the only place it goes.
4. Wait for the first deploy. Your server address will be like `https://ai-learning-companion-api.onrender.com`.
   Open `<that address>/api/health`. It should say `"ready": true`.
5. If your address is different, set `VITE_API_URL` to it when building the app (see the main README),
   or ask your AI helper to change the default in `src/lib/api.ts`.
6. If the app moves off github.io later, add the new address to `ALLOWED_ORIGINS`.

**Free servers sleep** after about 15 minutes without visitors. The first request after that can take up to
a minute. The app shows a "waking up" message while it waits.
