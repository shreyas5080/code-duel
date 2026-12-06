<p align="center">
  <img src="frontend/public/favicon.svg" alt="Code Duel logo" width="72" height="72">
</p>

<h1 align="center">Code Duel Arena</h1>

<p align="center"><strong>The greatest programmer wasn't born, they were made.</strong></p>

<p align="center">
  A prototype for head-to-head competitive programming: solve the same problem in a 30-minute duel, with correctness, execution/I/O time, and submission timestamp as the intended tie-break order.
</p>

<p align="center">
  <a href="https://react.dev/"><img alt="React" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white"></a>
  <a href="https://vite.dev/"><img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white"></a>
  <a href="https://fastapi.tiangolo.com/"><img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-0.165-009688?logo=fastapi&logoColor=white"></a>
  <a href="https://www.python.org/"><img alt="Python" src="https://img.shields.io/badge/Python-3-3776ab?logo=python&logoColor=white"></a>
  <a href="https://supabase.com/"><img alt="Supabase" src="https://img.shields.io/badge/Supabase-Auth%20integration-3ecf8e?logo=supabase&logoColor=white"></a>
  <a href="https://www.postgresql.org/"><img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-SQLAlchemy%20URL-4169e1?logo=postgresql&logoColor=white"></a>
  <a href="https://microsoft.github.io/monaco-editor/"><img alt="Monaco Editor" src="https://img.shields.io/badge/Monaco-Editor-007acc?logo=visualstudiocode&logoColor=white"></a>
</p>

---

## Contents

- [Project status](#project-status)
- [Features](#features)
- [Architecture](#architecture)
- [Technology](#technology)
- [Repository layout](#repository-layout)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Authentication API](#authentication-api)
- [Development and validation](#development-and-validation)
- [Security notes](#security-notes)
- [Roadmap](#roadmap)

## Project status

Code Duel Arena is an early-stage prototype. The lobby, auth screens, Monaco-based demo arena, and result preview are implemented. The matchmaking, live duel, code judging, and persistent player/match systems are not connected yet.

The status labels in this README distinguish implemented application behavior from UI previews, helper functions, and infrastructure that is only configured or listed as a dependency.

## Features

### Implemented

- Dark React lobby with C++ 20 / Python 3.14 selection, Elo ladder, and badge names.
- Monaco Editor arena preview with starter code, a local 30-minute countdown, sample problem, and result modal.
- FastAPI endpoints that proxy email signup/login/session/logout to Supabase Auth.
- GitHub sign-in via Supabase Auth OAuth, with PKCE and HttpOnly session cookies.
- Elo rank, rating-change, and achievement helper functions in `backend/services/elo.py`.
- SQLAlchemy profile schema, PostgreSQL engine/session factory, and an Alembic migration.

### UI/demo only

- The queue button changes to a searching state but does not contact a queue service.
- The arena uses static sample problem/opponent details. Its sample-run action displays a placeholder; submitting opens a preview result.
- Elo, match outcome, tie-break order, and badge display in the result view are examples, not evaluated match data.

### Not implemented

- Matchmaking, WebSocket match rooms, real-time opponent status, and server-authoritative timers.
- Code compilation/execution, test-case evaluation, and measured execution or I/O time.
- Profile schema and migration are defined, but the auth routes do not create or update profiles. Player ratings, match history, and other application data are not persisted yet.
- Redis queue/state integration. Redis is a backend dependency only.

## Architecture

```text
Browser (React + Vite)
  ├── Email/password ──> FastAPI /api/auth/* ──> Supabase Auth
  └── GitHub sign-in ──> FastAPI OAuth start/callback ──> Supabase Auth
                               └── HttpOnly access/refresh cookies

The SQLAlchemy engine and session factory are defined in
`backend/database/session.py`. Alembic manages the `profiles` schema; current
API routes do not yet read or write profile records.
```

### Request flow

1. The frontend sends email/password requests to FastAPI with browser credentials enabled.
2. FastAPI forwards auth requests to Supabase Auth using the project's anon/publishable key.
3. OAuth uses a backend-generated PKCE verifier stored in a short-lived HttpOnly cookie. The callback exchanges the code with Supabase Auth and sets the normal session cookies.
4. `GET /api/auth/me` validates the access token and can refresh the session from the refresh-token cookie.

## Technology

| Area | Technology | Current use |
| --- | --- | --- |
| UI | React 19 | Lobby, auth, arena, and result views |
| Frontend tooling | Vite 8 | Development server and production build |
| Editor | `@monaco-editor/react` | In-browser editor in the demo arena |
| API | FastAPI, Uvicorn | HTTP API and authentication proxy |
| Auth | Supabase Auth | Email/password and GitHub OAuth provider |
| Database | SQLAlchemy, PostgreSQL driver | PostgreSQL engine/session factory and `profiles` ORM model |
| Schema migrations | Alembic | Initial profile migration in `backend/migrations/versions/` |
| Additional backend dependencies | Redis | Listed in `backend/requirements.txt`; queue integration is not implemented |
| Styling | CSS | Project styles in `frontend/src/index.css` and `frontend/src/App.css` |

Tailwind CSS and OnlineCompiler.io are not installed or integrated.

## Repository layout

```text
.
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── auth/
│   │   ├── github_oauth.py
│   │   └── supa_auth.py
│   ├── alembic.ini
│   ├── core/
│   │   └── config.py
│   ├── database/
│   │   ├── models.py
│   │   ├── session.py
│   │   └── url.py
│   ├── migrations/
│   │   ├── versions/
│   │   │   └── 0001_create_profiles.py
│   │   ├── env.py
│   │   └── script.py.mako
│   ├── services/
│   │   └── elo.py
│   ├── tests/
│   │   └── test_database.py
│   ├── main.py
│   └── requirements.txt
└── frontend/
    ├── .env.example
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
    └── vite.config.js
```

Generated files such as virtual environments, `node_modules`, build output, and Python cache directories are excluded.

## Getting started

### Prerequisites

- Python 3.10 or later.
- Node.js and npm.
- A Supabase project for auth and a PostgreSQL database (Supabase PostgreSQL is supported through `DATABASE_URL`).

### 1. Configure environment variables

From the repository root, copy the example files:

```powershell
Copy-Item .env.example .env
Copy-Item frontend\.env.example frontend\.env
```

Edit `.env` and set the real Supabase URL/key, PostgreSQL connection string, and a generated `SECRET_KEY`. Use the direct or session-pooler connection string from your Supabase project's database settings. URL-encode special characters in the database password. See [Configuration](#configuration).

### 2. Install and start the API

Run these commands from the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
python -m alembic -c backend\alembic.ini upgrade head
python -m uvicorn main:app --app-dir backend --reload
```

The Alembic command creates the `profiles` table and migration-version table. It is safe to rerun after it succeeds. The API listens on `http://127.0.0.1:8000`; interactive OpenAPI docs are available at `http://127.0.0.1:8000/docs`.

### 3. Install and start the frontend

In another terminal:

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open the URL printed by Vite (by default, `http://localhost:5173`). The frontend's example `VITE_API_BASE_URL` points to `http://localhost:8000`.

## Configuration

The backend settings are loaded from the repository-root `.env` by `backend/core/config.py`. API startup requires `DATABASE_URL`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY`. Alembic reads `DATABASE_URL` from the same `.env` file.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | SQLAlchemy PostgreSQL connection URL. Example format is in `.env.example`; URL-encode special characters in credentials. |
| `SUPABASE_URL` | Yes | Supabase project URL used by the auth proxy. |
| `SUPABASE_ANON_KEY` | Yes | Supabase anon/publishable key used by the auth proxy. Never put a service-role key here. |
| `SECRET_KEY` | No | Reserved for future application-managed JWT signing; the active Supabase session flow does not use it. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | No | Reserved for direct GitHub OAuth; the active sign-in flow delegates to Supabase Auth. |
| `AUTH_COOKIE_SECURE` | No | Set `false` for local HTTP; set `true` behind HTTPS. Defaults to secure cookies. |
| `FRONTEND_ORIGINS` | No | Comma-separated CORS origins allowed to send credentialed requests. |
| `AUTH_CALLBACK_URL` | No | Backend callback URL registered as an allowed Supabase redirect. |
| `AUTH_FRONTEND_URL` | No | Frontend URL used after OAuth callback. |
| `VITE_API_BASE_URL` | Frontend | API origin used by browser requests. The example uses `http://localhost:8000`. |

`SUPABASE_SERVICE_ROLE_KEY` and `GITHUB_REDIRECT_URI` are present in the settings model but are not used by the registered auth routes. Keep service-role credentials out of browser configuration and source control.

### Database schema

The initial migration creates `profiles`, with a unique Supabase auth user ID, optional unique username, Elo/rank fields, streak count, achievement JSON, and timestamps. Apply migrations with Alembic; the API does not create tables automatically. The schema is a foundation only: signup, login, and OAuth currently do not persist a profile.

### GitHub provider setup

1. Enable the GitHub provider in Supabase Auth and configure it with a GitHub OAuth application.
2. Use the callback URL provided by Supabase as the GitHub OAuth app's authorization callback.
3. Add the value of `AUTH_CALLBACK_URL` to Supabase's allowed redirect URLs.
4. For deployment, use HTTPS and set `AUTH_CALLBACK_URL`, `AUTH_FRONTEND_URL`, `FRONTEND_ORIGINS`, and `AUTH_COOKIE_SECURE` for the deployed origins.

## Authentication API

All routes are registered under `/api/auth`.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | Create an email/password account; accepts `email`, `password`, and optional `username`. |
| `POST` | `/api/auth/login` | Sign in with `email` and `password`. |
| `GET` | `/api/auth/me` | Return the current user or refresh an expired access token. |
| `POST` | `/api/auth/logout` | Revoke the Supabase session and clear cookies; returns `204` on success. |
| `GET` | `/api/auth/github/login` | Start Supabase GitHub OAuth using PKCE. |
| `GET` | `/api/auth/github/callback` | Exchange the OAuth code, set session cookies, and redirect to the frontend. |

The browser uses `credentials: "include"`. Access and refresh tokens are stored in HttpOnly cookies rather than returned to frontend JavaScript.

## Development and validation

Run frontend checks from `frontend/`:

```powershell
npm run lint
npm run build
```

Run the backend database model tests from the repository root:

```powershell
python -m unittest discover -s backend\tests
```

These tests use an in-memory SQLite database and do not require Supabase credentials or a running PostgreSQL server. The frontend package defines lint, build, dev, and preview scripts; it does not define a frontend test script.

## Security notes

- Never commit `.env`, provider secrets, database credentials, access tokens, or refresh tokens.
- Use a Supabase anon/publishable key for this proxy; do not expose the Supabase service-role key.
- Use `AUTH_COOKIE_SECURE=true` in HTTPS environments.
- Restrict `FRONTEND_ORIGINS` and Supabase redirect URLs to the actual deployment origins.
- The provided SQLAlchemy engine setup is not a substitute for database migrations, schema constraints, or persistence logic.

## Roadmap

- [ ] Implement a real matchmaking queue and opponent matching.
- [ ] Add WebSocket match rooms and authoritative duel lifecycle/timing.
- [ ] Add persistent player/problem/match models and migrations.
- [ ] Connect submissions to a sandboxed code execution and judging service.
- [ ] Calculate results, Elo changes, and achievements from evaluated matches.
- [ ] Add automated backend tests and frontend behavior tests.
