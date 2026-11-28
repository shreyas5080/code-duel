# Code Duel Arena

## Title & Tagline

**The greatest programmer wasn't born, they were made.**

A React and FastAPI prototype for a 1v1 Elo competitive programming platform, designed around 30-minute duels and tie-breaks in this order: correctness, execution/I/O time, then submission timestamp.

## Core Mechanics

- The arena UI has a 30-minute countdown. The queue action is currently a placeholder; **Preview Arena** opens a local demo match.
- The result preview shows the intended tie-break order: correctness, execution/I/O time, and submission timestamp. No submissions are evaluated yet.
- The lobby displays the Elo ladder: `Conditioned Player` (<600), `Newbie` (600+), `Class C` (800+), `Class B` (1000+), `Class A` (1200+), `Expert` (1500+), `Candidate Master` (1900+), `Master` (2100+), `International Master` (2300+), `Grandmaster` (2500+), `International Grandmaster` (2800+), and `Overlord` (3000+, custom title).
- The UI lists `Emperor Slayer`, `King Slayer`, `Underdog Legend`, and `Perfect Programmer`. Achievement conditions are defined in `backend/elo.py`; match-based unlocking is not connected.

## Tech Stack & Architecture

- **Frontend:** React 19, Vite, and `@monaco-editor/react`. Styling uses CSS; Tailwind CSS is not installed.
- **Backend:** FastAPI and Uvicorn. The app currently exposes HTTP authentication routes; it has no WebSocket endpoint.
- **Auth / database:** FastAPI proxies signup, login, session lookup, and logout requests to Supabase Auth. Supabase PostgreSQL access is not implemented. SQLAlchemy and `psycopg2-binary` are listed dependencies, but there is no database module or configured database connection.
- **Queue / state:** Redis is listed in `backend/requirements.txt`, but no queue or Redis integration is implemented.
- **Code execution:** There is no OnlineCompiler.io integration. The arena's sample-run action displays a placeholder message.

## Project Structure

```text
.
├── .env.example
├── backend/
│   ├── auth/
│   │   ├── github_oauth.py
│   │   └── supa_auth.py
│   ├── elo.py
│   ├── main.py
│   └── requirements.txt
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    ├── src/
    │   ├── assets/
    │   │   ├── hero.png
    │   │   ├── react.svg
    │   │   └── vite.svg
    │   ├── components/
    │   │   └── Brand.jsx
    │   ├── features/
    │   │   ├── arena/
    │   │   │   ├── arenaData.js
    │   │   │   ├── ArenaView.jsx
    │   │   │   └── ResultModal.jsx
    │   │   ├── auth/
    │   │   │   ├── authApi.js
    │   │   │   └── AuthView.jsx
    │   │   └── lobby/
    │   │       ├── lobbyData.js
    │   │       └── LobbyView.jsx
    │   ├── App.css
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── vite.config.js
    └── README.md
```

Generated files such as `.venv`, `node_modules`, `dist`, and `__pycache__` are omitted.

## Local Setup

Requirements: Python 3.10 or later and Node.js/npm.

1. From the repository root, copy the environment templates:

   ```powershell
   Copy-Item .env.example .env
   Copy-Item frontend\.env.example frontend\.env
   ```

2. Edit the root `.env` and set your Supabase project URL and anon/publishable key:

   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
   AUTH_COOKIE_SECURE=false
   FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   AUTH_CALLBACK_URL=http://localhost:8000/api/auth/github/callback
   AUTH_FRONTEND_URL=http://localhost:5173
   ```

   Do not use a Supabase service-role key. For local development, keep `AUTH_COOKIE_SECURE=false`; enable secure cookies in HTTPS deployments and set `FRONTEND_ORIGINS` to the deployed frontend origin.

   To enable GitHub sign-in, enable the GitHub provider in Supabase Auth and configure its GitHub OAuth app with the callback URL shown by Supabase. Add the `AUTH_CALLBACK_URL` value to Supabase's allowed redirect URLs. Update both OAuth URL settings for the deployed API and frontend.

3. In a terminal at the repository root, install the backend requirements and start FastAPI:

   ```powershell
   python -m pip install -r backend\requirements.txt
   python -m uvicorn main:app --app-dir backend --reload
   ```

   `backend/database.py` does not exist, and there is no database initialization step in the current backend.

4. In a second terminal, install and start the frontend:

   ```powershell
   Set-Location frontend
   npm install
   npm run dev
   ```

   `frontend/.env.example` sets `VITE_API_BASE_URL=http://localhost:8000`. The Vite dev server also proxies `/api` to `http://127.0.0.1:8000` when the API base URL is empty.

## Current Status / Roadmap

- [x] React lobby, language selector, rank/badge display, arena editor, countdown, and result preview.
- [x] Supabase Auth routes: `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `GET /api/auth/github/login`, and `GET /api/auth/github/callback`.
- [x] GitHub OAuth through Supabase Auth using PKCE and HttpOnly session cookies.
- [x] HttpOnly access and refresh cookies handled by the FastAPI auth module.
- [x] Elo rank, rating-change, and achievement helper functions in `backend/elo.py`.
- [ ] Connect the lobby to a matchmaking queue.
- [ ] Implement live duel state and opponent updates over WebSockets.
- [ ] Add PostgreSQL models, database configuration, and persistence.
- [ ] Integrate code execution and correctness / execution-time evaluation.
- [ ] Apply Elo changes, persist match results, and unlock badges from evaluated matches.
