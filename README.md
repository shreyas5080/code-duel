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
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-yellow.svg"></a>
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
- [Submission API](#submission-api)
- [Development and validation](#development-and-validation)
- [Security notes](#security-notes)
- [Roadmap](#roadmap)
- [License](#license)

## Project status

Code Duel Arena is an early-stage prototype. The lobby, auth screens, Supabase-backed auth proxy (with initial `users` record creation on signup and GitHub OAuth callback), Monaco-based demo arena, and result preview are implemented. Matchmaking, live duels, code judging, and persistent rating/match systems are not connected yet.

The status labels in this README distinguish implemented application behavior from UI previews, helper functions, and infrastructure that is only configured or listed as a dependency.

## Features

### Implemented

- Dark React lobby with C++23 / Python 3.14 selection, Elo ladder, and badge names.
- Monaco Editor arena preview with starter code, a local 30-minute countdown, sample problem, and result modal.
- FastAPI endpoints that proxy email signup/login/session/logout to Supabase Auth.
- A `POST /submission/run` endpoint that forwards source code to the OnlineCompiler.io run API.
- GitHub sign-in via Supabase Auth OAuth, with PKCE and HttpOnly session cookies.
- Automatic `users` row creation in PostgreSQL (if not already present for `auth_user_id`) on email signup and GitHub OAuth callback.
- Elo rank, rating-change, and achievement helper functions in `backend/services/elo.py` (not yet called by API routes).
- SQLAlchemy `Users` model (`users` table), PostgreSQL engine/session factory, URL normalization helper, `backend/database/init_db.py` table-creation script, and an initial Alembic migration (`0001_create_profiles.py`, still targeting the older `profiles` table name).

### UI/demo only

- The queue button changes to a searching state but does not contact a queue service.
- The arena uses static sample problem/opponent details. Its sample-run action displays a placeholder; submitting opens a preview result.
- Elo, match outcome, tie-break order, and badge display in the result view are examples, not evaluated match data.

### Not implemented

- Matchmaking, WebSocket match rooms, real-time opponent status, and server-authoritative timers.
- Persistent problem/submission models, test-case evaluation, and measured execution or I/O time in duel matches.
- Reading or updating `users` records from `POST /api/auth/login` or `GET /api/auth/me`, and persisting player ratings, streaks, achievements, or match history.
- Redis queue/state integration. Redis is a backend dependency only.

## Architecture

```text
Browser (React + Vite)
  ├── Email/password ──> FastAPI /api/auth/* ──> Supabase Auth
  └── GitHub sign-in ──> FastAPI OAuth start/callback ──> Supabase Auth
                               ├── HttpOnly access/refresh cookies
                               └── PostgreSQL (`users` table via SQLAlchemy
                                   on signup and GitHub OAuth callback)
  └── Submission preview ──> FastAPI /submission/run ──> OnlineCompiler.io
```

### Request flow

1. The frontend sends email/password requests to FastAPI with browser credentials enabled.
2. FastAPI forwards auth requests to Supabase Auth using the project's anon/publishable key.
3. OAuth uses a backend-generated PKCE verifier stored in a short-lived HttpOnly cookie. The callback exchanges the code with Supabase Auth and sets the normal session cookies.
4. `POST /api/auth/signup` and `GET /api/auth/github/callback` query PostgreSQL via `get_db` and insert a `Users` row into `users` if no record exists for the Supabase `auth_user_id`.
5. `GET /api/auth/me` validates the access token with Supabase Auth and can refresh the session from the refresh-token cookie; neither `me` nor `login` queries `users` yet.
6. `POST /submission/run` accepts a language and source code, maps `cpp` to the `g++-15-cpp23` compiler, and forwards the request to OnlineCompiler.io.

## Technology

| Area | Technology | Current use |
| --- | --- | --- |
| UI | React 19 | Lobby, auth, arena, and result views |
| Frontend tooling | Vite 8 | Development server and production build |
| Editor | `@monaco-editor/react` | In-browser editor in the demo arena |
| API | FastAPI, Uvicorn | HTTP API and authentication proxy |
| Auth | Supabase Auth | Email/password and GitHub OAuth provider |
| Database | SQLAlchemy, `psycopg2-binary` | PostgreSQL engine/session factory, `Users` ORM model (`users` table), and user creation on signup/OAuth |
| Schema migrations | Alembic | Initial migration in `backend/migrations/versions/0001_create_profiles.py` (still defines the older `profiles` table name) |
| Code execution | httpx, OnlineCompiler.io | `POST /submission/run` forwards source code to the configured synchronous run endpoint |
| Additional dependencies | Redis, PyJWT, `@supabase/supabase-js` | Listed in `backend/requirements.txt` or `frontend/package.json`; Redis and PyJWT are not used by current application routes |
| Styling | CSS | Project styles in `frontend/src/index.css` and `frontend/src/App.css` |

Tailwind CSS is not installed or integrated.

## Repository layout

```text
.
├── .env.example
├── .gitignore
├── LICENSE
├── README.md
├── backend/
│   ├── auth/
│   │   └── supa_auth.py
│   ├── alembic.ini
│   ├── core/
│   │   ├── __init__.py
│   │   └── config.py
│   ├── database/
│   │   ├── init_db.py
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
    ├── .gitignore
    ├── README.md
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
Push-Location backend
python -m database.init_db
Pop-Location
python -m uvicorn main:app --app-dir backend --reload
```

`python -m database.init_db` runs `Base.metadata.create_all(bind=engine)` and creates the `users` table expected by the `Users` ORM model and auth routes. It is safe to rerun after it succeeds. (Run it from `backend/` so `database.*` imports resolve.)

> **Note:** The Alembic revision `backend/migrations/versions/0001_create_profiles.py` still creates the older `profiles` table name rather than `users`, so running `python -m alembic -c backend\alembic.ini upgrade head` alone will not create the `users` table used by signup and GitHub OAuth.

The API listens on `http://127.0.0.1:8000`; interactive OpenAPI docs are available at `http://127.0.0.1:8000/docs`.

### 3. Install and start the frontend

In another terminal:

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open the URL printed by Vite (by default, `http://localhost:5173`). The frontend's example `VITE_API_BASE_URL` points to `http://localhost:8000`.

## Configuration

The backend settings are loaded from the repository-root `.env` by `backend/core/config.py`. API startup requires `DATABASE_URL`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY`. `DATABASE_URL` is normalized to `postgresql+psycopg2` by `backend/database/url.py` and used at runtime by signup and GitHub OAuth callback, as well as by `init_db.py` and Alembic. `AUTH_COOKIE_SECURE`, `FRONTEND_ORIGINS`, `AUTH_CALLBACK_URL`, and `AUTH_FRONTEND_URL` are read directly via `os.getenv` in `backend/main.py` and `backend/auth/supa_auth.py`.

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
| `ONLINECOMPILER_API_URL` | No | OnlineCompiler.io API base URL. Defaults to `https://api.onlinecompiler.io`. |
| `ONLINECOMPILER_API_KEY` | Submission runs | Authorization key sent to the OnlineCompiler.io run endpoint. |
| `ONLINECOMPILER_TIMEOUT_SECONDS` | No | Submission request timeout in seconds. Defaults to `30`. |
| `VITE_API_BASE_URL` | Frontend | API origin used by browser requests. The example uses `http://localhost:8000`. |

`SUPABASE_SERVICE_ROLE_KEY` and `GITHUB_REDIRECT_URI` are present in the settings model but are not used by the registered auth routes. Keep service-role credentials out of browser configuration and source control.

### Database schema

`backend/database/models.py` defines the `Users` ORM model mapped to the `users` table, with a unique Supabase `auth_user_id`, optional unique `username`, `elo` (default `800`), `rank_title` (default `'Class C'`), `custom_title`, `streak_days` (default `0`), `achievements` JSON list (default `[]`), and `created_at`/`updated_at` timestamps. Check constraints enforce `elo >= 0` and `streak_days >= 0` (the constraint names still carry the legacy `ck_profiles_*` prefix).

- `POST /api/auth/signup` and `GET /api/auth/github/callback` insert a row into `users` if no record exists for the Supabase `auth_user_id`.
- `POST /api/auth/login` and `GET /api/auth/me` do not query or update `users` yet, and ratings, streaks, and achievements are not updated by any route.
- **Current mismatch:** `backend/database/init_db.py` creates `users` via `Base.metadata.create_all(bind=engine)`, while `backend/migrations/versions/0001_create_profiles.py` still creates the older `profiles` table name. Align the migration before relying on Alembic alone.

### GitHub provider setup

1. Enable the GitHub provider in Supabase Auth and configure it with a GitHub OAuth application.
2. Use the callback URL provided by Supabase as the GitHub OAuth app's authorization callback.
3. Add the value of `AUTH_CALLBACK_URL` to Supabase's allowed redirect URLs.
4. For deployment, use HTTPS and set `AUTH_CALLBACK_URL`, `AUTH_FRONTEND_URL`, `FRONTEND_ORIGINS`, and `AUTH_COOKIE_SECURE` for the deployed origins.

## Authentication API

All routes are registered under `/api/auth`.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | Create an email/password account (accepts `email`, `password`, and optional `username`) and insert a `users` row if one does not exist. |
| `POST` | `/api/auth/login` | Sign in with `email` and `password`. |
| `GET` | `/api/auth/me` | Return the current user or refresh an expired access token. |
| `POST` | `/api/auth/logout` | Revoke the Supabase session and clear cookies; returns `204` on success. |
| `GET` | `/api/auth/github/login` | Start Supabase GitHub OAuth using PKCE. |
| `GET` | `/api/auth/github/callback` | Exchange the OAuth code, insert a `users` row if one does not exist (using `user_name`, `preferred_username`, or `username` from GitHub metadata), set session cookies, and redirect to the frontend. |

The browser uses `credentials: "include"`. Access and refresh tokens are stored in HttpOnly cookies rather than returned to frontend JavaScript. Both `signup` and `github/callback` require a reachable PostgreSQL database with the `users` table created; neither endpoint currently handles unique-username conflicts gracefully, and `signup` assumes the Supabase response includes a user `id`.

## Submission API

All code submission routes are registered under `/submission`.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/submission/run` | Run source code through OnlineCompiler.io. Accepts `problem_id`, `language`, and `code`. |

The request body supports the `cpp` alias, which is translated to `g++-15-cpp23` before the external request:

```json
{
  "problem_id": 1,
  "language": "cpp",
  "code": "#include <iostream>\nint main() { std::cout << \"Hello\\n\"; }"
}
```

The default language is `g++-15-cpp23`. Set `ONLINECOMPILER_API_KEY` to authorize external run requests. This endpoint executes code through the configured third-party compiler service; it does not yet provide persistent submissions or sandboxed test-case judging for duel matches.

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

These tests use an in-memory SQLite database and do not require Supabase credentials or a running PostgreSQL server. **Current status:** this command currently fails with `ImportError` because `backend/tests/test_database.py` still imports `Profile` instead of `Users` from `backend.database.models`. The frontend package defines lint, build, dev, and preview scripts; it does not define a frontend test script.

## Security notes

- Never commit `.env`, provider secrets, database credentials, access tokens, or refresh tokens.
- Use a Supabase anon/publishable key for this proxy; do not expose the Supabase service-role key.
- Use `AUTH_COOKIE_SECURE=true` in HTTPS environments.
- Restrict `FRONTEND_ORIGINS` and Supabase redirect URLs to the actual deployment origins.
- The provided SQLAlchemy engine setup is not a substitute for database migrations, schema constraints, or persistence logic.

## Roadmap

- [ ] Align the Alembic migration (`0001_create_profiles.py`) and `backend/tests/test_database.py` with the `Users` model / `users` table, and handle duplicate usernames and missing user IDs on signup/OAuth.
- [ ] Return persisted `users` fields (username, Elo, rank, streak, achievements) from `/api/auth/login` and `/api/auth/me`.
- [ ] Implement a real matchmaking queue and opponent matching.
- [ ] Add WebSocket match rooms and authoritative duel lifecycle/timing.
- [ ] Add persistent problem and match models and migrations.
- [ ] Integrate submission execution into persistent problems and duel match test-case judging.
- [ ] Calculate results, Elo changes, and achievements from evaluated matches.
- [ ] Add automated backend API tests and frontend behavior tests.

## License

Licensed under the [MIT License](LICENSE) — Copyright (c) 2026 SHREYAS.
