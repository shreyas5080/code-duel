# Code Duel Arena

A 1v1 Elo-rated competitive programming platform where two developers battle in 30-minute live coding matches. Winners are decided by correctness, execution/I/O speed, and submission timing.

## Core Features
- **30-Minute 1v1 Duels:** Live WebSocket match rooms with Elo-based matchmaking.
- **Speed Tie-Breaker:** Correctness first, then fastest execution/I/O time, then earliest submission.
- **Elo Ranks & Badges:** Climb from `Conditioned Player` up to `Overlord` (3000+ custom title) and unlock achievements like `Emperor Slayer`, `King Slayer`, `Underdog Legend`, and `Perfect Programmer`.

## Tech Stack
- **Backend:** Python, FastAPI, WebSockets
- **Database & Queue:** PostgreSQL, Redis
- **Judge:** OnlineCompiler.io Execution API
- **Frontend:** React, Vite, Monaco Editor

## Quick Start

1. Create a Supabase project and copy its project URL and publishable/anon key into the root `.env` file:

   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-publishable-or-anon-key
   AUTH_COOKIE_SECURE=false
   FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   ```

   Never use a Supabase service-role key in the frontend or this auth proxy.
2. The Vite dev server proxies `/api` to `http://127.0.0.1:8000` by default. Set `VITE_API_BASE_URL` in `frontend/.env` only when connecting directly to a different API origin.
3. Install and start the API from the repository root:

   ```bash
   python -m pip install -r backend/requirements.txt
   python -m uvicorn backend.main:app --reload
   ```
4. In another terminal, start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

The browser talks only to the FastAPI `/api/auth` routes. FastAPI proxies credentials to Supabase Auth and stores access/refresh tokens in HttpOnly cookies. Set `AUTH_COOKIE_SECURE=true` in production and configure `FRONTEND_ORIGINS` for the deployed frontend origin. Email confirmation behavior follows the Supabase project's Auth settings.

## Authentication routes

- `POST /api/auth/signup` accepts `email`, `password`, and optional `username`.
- `POST /api/auth/login` accepts `email` and `password`.
- `GET /api/auth/me` returns the signed-in user and refreshes an expired access token.
- `POST /api/auth/logout` revokes the Supabase session and clears auth cookies.

Copy `.env.example` to `.env` and `frontend/.env.example` to `frontend/.env` to start configuring a local environment.