import os
from datetime import datetime, timedelta, timezone
import httpx
import jwt
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Profile

load_dotenv()

router = APIRouter(prefix="/api/auth", tags=["auth"])

GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")
JWT_SECRET = os.getenv("JWT_SECRET", "change-this-super-secret-key")
FRONTEND_URL = "http://localhost:5173"
BACKEND_CALLBACK_URL = "http://localhost:8000/api/auth/callback"


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/github/login")
def github_login():
    if not GITHUB_CLIENT_ID:
        raise HTTPException(status_code=500, detail="GITHUB_CLIENT_ID not loaded")
    github_auth_url = (
        "https://github.com/login/oauth/authorize"
        f"?client_id={GITHUB_CLIENT_ID}"
        f"&redirect_uri={BACKEND_CALLBACK_URL}"
        "&scope=read:user user:email"
    )
    return RedirectResponse(github_auth_url)


@router.get("/callback")
async def github_callback(code: str, db: Session = Depends(get_db)):
    async with httpx.AsyncClient() as client:
        token_res = await client.post(
            "https://github.com/login/oauth/access_token",
            headers={"Accept": "application/json"},
            data={
                "client_id": GITHUB_CLIENT_ID,
                "client_secret": GITHUB_CLIENT_SECRET,
                "code": code,
                "redirect_uri": BACKEND_CALLBACK_URL,
            },
        )
        access_token = token_res.json().get("access_token")
        if not access_token:
            raise HTTPException(status_code=400, detail="Failed to get GitHub access token")

        auth_headers = {"Authorization": f"Bearer {access_token}"}
        user_res = await client.get("https://api.github.com/user", headers=auth_headers)
        github_user = user_res.json()

    username = github_user.get("login")
    if not username:
        raise HTTPException(status_code=400, detail="Failed to fetch GitHub username")

    # Find or create player profile in Supabase PostgreSQL via SQLAlchemy
    profile = db.query(Profile).filter(Profile.username == username).first()
    if not profile:
        profile = Profile(
            username=username,
            elo=800,
            rank_title="Class C",
            streak_days=0,
            achievements=[],
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    # Create signed JWT session token
    payload = {
        "sub": str(profile.id),
        "username": profile.username,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    session_jwt = jwt.encode(payload, JWT_SECRET, algorithm="HS256")

    # Redirect back to React root (or /dashboard if you added routing) with HttpOnly cookie
    response = RedirectResponse(url=FRONTEND_URL)
    response.set_cookie(
        key="session_token",
        value=session_jwt,
        httponly=True,
        secure=False,      # False for http://localhost; set True in production HTTPS
        samesite="lax",
        max_age=7 * 24 * 60 * 60,
    )
    return response


@router.get("/me")
def get_current_user(request: Request, db: Session = Depends(get_db)):
    token = request.cookies.get("session_token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        username = payload.get("username")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    profile = db.query(Profile).filter(Profile.username == username).first()
    if not profile:
        raise HTTPException(status_code=401, detail="Profile not found")

    return {
        "id": str(profile.id),
        "username": profile.username,
        "elo": profile.elo,
        "rank_title": profile.rank_title,
        "custom_title": profile.custom_title,
        "streak_days": profile.streak_days,
        "achievements": profile.achievements or [],
    }


@router.post("/logout")
def logout():
    response = RedirectResponse(url=FRONTEND_URL)
    response.delete_cookie("session_token")
    return response