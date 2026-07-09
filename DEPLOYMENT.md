# Vidhya — Deployment Guide

This app has two parts that deploy separately:
- `vidhya-backend/` — FastAPI + MongoDB API
- `vidhya-bot/` — React frontend (Create React App)

They are connected through **one environment variable**: `REACT_APP_API_URL` on the
frontend, which must point at wherever the backend ends up running.

---

## 1. Deploy the backend first

Pick any Python host (Render, Railway, Fly.io, a VPS...). Render is the easiest —
`render.yaml` is already included for a one-click blueprint deploy.

### Render (recommended, free tier available)
1. Push this repo to GitHub.
2. In Render: **New → Blueprint**, point it at the repo. It will read `vidhya-backend/render.yaml`.
3. Set these environment variables when prompted (Render will ask for the ones marked `sync: false`):
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `GOOGLE_CLIENT_ID` — from Google Cloud Console (only needed if Google Sign-In is used)
   - `CLIENT_URL` — the frontend URL(s) you'll deploy in step 2, comma-separated
     (e.g. `https://vidhya.vercel.app`). You can update this after step 2 once you know the real URL.
4. Deploy. Note the resulting backend URL, e.g. `https://vidhya-backend.onrender.com`.
5. Health check: `GET https://<your-backend>/health` should return `{"success": true, ...}`.
   API docs live at `/docs`.

### Any other host
- Entry point: `Procfile` → `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Install with `pip install -r requirements.txt`
- Set the same environment variables as in `.env.example`

**Do not** rely on the code defaults in production — set real values for
`MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` as environment variables on your host.
The server logs a warning on startup if it detects insecure defaults with
`ENVIRONMENT=production`.

---

## 2. Deploy the frontend

`vercel.json` is already set up for Vercel (client-side routing rewrites).

### Vercel (recommended)
1. Import the repo in Vercel, set the project root to `vidhya-bot/`.
2. Framework preset: Create React App.
3. Add environment variable:
   - `REACT_APP_API_URL` = `https://<your-backend-domain>/api/v1`
     (use the URL from step 1, e.g. `https://vidhya-backend.onrender.com/api/v1`)
4. Deploy. Vercel builds with `npm run build`, which picks up `REACT_APP_API_URL`
   from its own dashboard settings (this overrides the placeholder in `.env.production`).

   Alternatively, just edit `vidhya-bot/.env.production` directly with your real
   backend URL before deploying if you prefer to commit it.

### Any other static host (Netlify, S3+CloudFront, etc.)
```bash
cd vidhya-bot
REACT_APP_API_URL=https://<your-backend-domain>/api/v1 npm run build
# upload the build/ folder
```
Make sure the host rewrites all paths to `/index.html` (see `vercel.json` for the pattern) —
this is a single-page app using client-side routing.

---

## 3. Close the loop — update CORS

Once you know the real frontend URL, go back to the backend's environment variables and
set `CLIENT_URL` to include it (comma-separated if you need more than one, e.g. a preview
URL and a production URL). Redeploy the backend for the change to take effect.

---

## 4. Create an admin user

There's no public "become admin" endpoint (by design). After signing up a normal account,
promote it to admin directly in MongoDB:

```js
// in mongosh, connected to your database
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

Then log in through `/admin` in the app with that account's email/password.

---

## What's wired up vs. what's still static demo data

**Connected to the real backend (auth + admin):**
- Signup, Login, Google login
- Admin login (verifies role) and Admin Dashboard (user list, suspend/activate, delete,
  test-attempt results)

**Still local/static UI, not yet wired to the backend:**
- Home, Analytics, Flashcards, Study Planner, Progress, Mock Tests (student-facing),
  NEET/JEE/NCERT book pages

The backend already has working, tested endpoints for flashcards, study plans, progress,
mock tests, and notifications (see `vidhya-backend/README.md`), and the frontend has a
matching `services/api.js` client ready to call them — those pages just need to be
switched from local `useState` mock data to real API calls. Happy to wire any of these
up next if you'd like.

**VIDYA AI chat** intentionally calls OpenRouter directly from the browser using a key
the student enters themselves (stored only in their own browser) — this is a
"bring your own key" pattern, not a bug, so it needs no backend connection.
