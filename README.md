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
```bash
git clone https://github.com/shreyas5080/code-duel-arena.git
cd code-duel-arena