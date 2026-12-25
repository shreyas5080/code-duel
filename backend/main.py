#  Main module in code duel

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings

from auth.supa_auth import router as auth_router
from api.routes.submission import router as submit_router
 

FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

app = FastAPI(title="Code Duel API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
app.include_router(auth_router)
app.include_router(submit_router)