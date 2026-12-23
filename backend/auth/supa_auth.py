
import base64
import hashlib
import os
import secrets
from pathlib import Path
from typing import Any
from urllib.parse import urlencode

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException, Request, Response,Depends
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, Field, field_validator

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session 
from uuid import UUID
from database.session import get_db
from database.models import Users

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")
ACCESS_COOKIE = "code_duel_access"
REFRESH_COOKIE = "code_duel_refresh"
COOKIE_SECURE = os.getenv("AUTH_COOKIE_SECURE", "true").lower() == "true"
OAUTH_CALLBACK_URL = os.getenv(
    "AUTH_CALLBACK_URL",
    "http://localhost:8000/api/auth/github/callback",
)
OAUTH_FRONTEND_URL = os.getenv("AUTH_FRONTEND_URL", "http://localhost:5173")
OAUTH_VERIFIER_COOKIE = "code_duel_oauth_verifier"

router = APIRouter(prefix="/api/auth", tags=["auth"])


class AuthCredentials(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def trim_email(cls, value: str) -> str:
        email = value.strip()
        if not email:
            raise ValueError("Email is required.")
        return email


class SignupCredentials(AuthCredentials):
    username: str | None = Field(default=None, min_length=1, max_length=32)

    @field_validator("username")
    @classmethod
    def trim_username(cls, value: str | None) -> str | None:
        return value.strip() if value else None


async def supabase_auth_request(
    endpoint: str,
    *,
    body: dict[str, Any] | None = None,
    access_token: str | None = None,
    method: str = "POST",
) -> dict[str, Any]:
    if not SUPABASE_URL or not SUPABASE_ANON_KEY:
        raise HTTPException(
            status_code=503,
            detail="Authentication is not configured on the API.",
        )

    headers = {"apikey": SUPABASE_ANON_KEY}
    if access_token:
        headers["Authorization"] = f"Bearer {access_token}"

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.request(
                method,
                f"{SUPABASE_URL}/auth/v1/{endpoint}",
                json=body,
                headers=headers,
            )
    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail="Authentication service is temporarily unavailable.",
        ) from error

    if response.is_error:
        try:
            error_body = response.json()
        except ValueError:
            error_body = {}
        if not isinstance(error_body, dict):
            error_body = {}
        detail = (
            error_body.get("msg")
            or error_body.get("message")
            or error_body.get("error_description")
            or "Authentication request failed."
        )
        status_code = response.status_code if response.status_code < 500 else 502
        raise HTTPException(status_code=status_code, detail=detail)

    if not response.content:
        return {}

    try:
        payload = response.json()
    except ValueError as error:
        raise HTTPException(
            status_code=502,
            detail="Authentication service returned an invalid response.",
        ) from error

    if not isinstance(payload, dict):
        raise HTTPException(
            status_code=502,
            detail="Authentication service returned an invalid response.",
        )
    return payload


def set_session_cookies(response: Response, session: dict[str, Any]) -> None:
    access_token = session.get("access_token")
    refresh_token = session.get("refresh_token")
    if not isinstance(access_token, str) or not access_token or not isinstance(refresh_token, str) or not refresh_token:
        raise HTTPException(
            status_code=502,
            detail="Authentication service did not return a complete session.",
        )

    try:
        access_max_age = int(session.get("expires_in", 3600))
    except (TypeError, ValueError):
        access_max_age = 3600

    cookie_options = {
        "httponly": True,
        "secure": COOKIE_SECURE,
        "samesite": "lax",
        "path": "/",
    }
    response.set_cookie(
        ACCESS_COOKIE,
        access_token,
        max_age=max(60, access_max_age),
        **cookie_options,
    )
    response.set_cookie(
        REFRESH_COOKIE,
        refresh_token,
        max_age=60 * 60 * 24 * 30,
        **cookie_options,
    )


def clear_session_cookies(response: Response) -> None:
    response.delete_cookie(ACCESS_COOKIE, path="/", secure=COOKIE_SECURE, httponly=True, samesite="lax")
    response.delete_cookie(REFRESH_COOKIE, path="/", secure=COOKIE_SECURE, httponly=True, samesite="lax")


def get_or_create_profile(
    db: Session | None,
    payload: dict[str, Any],
    username: str | None = None,
) -> Users | None:
    user = payload.get("user", payload)
    if not isinstance(user, dict) or db is None:
        return None

    user_id = user.get("id")
    if not isinstance(user_id, str):
        return None

    try:
        auth_uuid = UUID(user_id)
    except (ValueError, AttributeError):
        return None

    profile = db.query(Users).filter(Users.auth_user_id == auth_uuid).first()
    if profile is not None:
        return profile

    if username is None:
        metadata = user.get("user_metadata") or {}
        if isinstance(metadata, dict):
            username = (
                metadata.get("user_name")
                or metadata.get("preferred_username")
                or metadata.get("username")
            )
    if not isinstance(username, str):
        username = None
    else:
        username = username.strip()[:32] or None

    profile = Users(auth_user_id=auth_uuid, username=username)
    db.add(profile)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        profile = db.query(Users).filter(Users.auth_user_id == auth_uuid).first()
        if profile is None:
            profile = Users(auth_user_id=auth_uuid)
            db.add(profile)
            db.commit()
    db.refresh(profile)
    return profile


def response_user(payload: dict[str, Any], db: Session | None = None) -> dict[str, Any]:
    user = payload.get("user", payload)
    if not isinstance(user, dict):
        raise HTTPException(
            status_code=502,
            detail="Authentication service returned an invalid user.",
        )
    profile = get_or_create_profile(db, payload)
    metadata = user.get("user_metadata") or {}
    return {
        "id": user.get("id"),
        "email": user.get("email"),
        "user_metadata": metadata,
        "username": profile.username if profile else metadata.get("username"),
        "elo": profile.elo if profile else 800,
        "rank_title": profile.rank_title if profile else "Class C",
        "custom_title": profile.custom_title if profile else None,
        "streak_days": profile.streak_days if profile else 0,
        "achievements": profile.achievements if profile else [],
    }


def clear_oauth_verifier(response: Response) -> None:
    response.delete_cookie(
        OAUTH_VERIFIER_COOKIE,
        path="/api/auth/github/callback",
        secure=COOKIE_SECURE,
        httponly=True,
        samesite="lax",
    )


def oauth_error_redirect(message: str) -> RedirectResponse:
    error_query = urlencode({"oauth_error": message})
    redirect_url = f"{OAUTH_FRONTEND_URL.rstrip('/')}/?{error_query}"
    response = RedirectResponse(redirect_url, status_code=303)
    clear_oauth_verifier(response)
    return response


@router.get("/github/login")
async def github_login() -> RedirectResponse:
    if not SUPABASE_URL or not SUPABASE_ANON_KEY:
        raise HTTPException(
            status_code=503,
            detail="Authentication is not configured on the API.",
        )

    verifier = secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(
        hashlib.sha256(verifier.encode("ascii")).digest()
    ).rstrip(b"=").decode("ascii")
    authorize_params = {
        "provider": "github",
        "redirect_to": OAUTH_CALLBACK_URL,
        "code_challenge": challenge,
        "code_challenge_method": "s256",
    }
    authorize_url = (
        f"{SUPABASE_URL}/auth/v1/authorize?"
        f"{urlencode(authorize_params)}"
    )

    response = RedirectResponse(authorize_url, status_code=302)
    response.set_cookie(
        OAUTH_VERIFIER_COOKIE,
        verifier,
        max_age=600,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/api/auth/github/callback",
    )
    return response


@router.get("/github/callback")
async def github_callback(
    request: Request,
    code: str | None = None,
    error_description: str | None = None,
    db: Session = Depends(get_db)
) -> RedirectResponse:
    verifier = request.cookies.get(OAUTH_VERIFIER_COOKIE)
    if error_description:
        return oauth_error_redirect(error_description)
    if not code or not verifier:
        return oauth_error_redirect("GitHub sign-in could not be completed. Please try again.")

    try:
        session = await supabase_auth_request(
            "token?grant_type=pkce",
            body={"auth_code": code, "code_verifier": verifier},
        )
    except HTTPException as error:
        return oauth_error_redirect(error.detail)
    get_or_create_profile(db, session)

    response = RedirectResponse(f"{OAUTH_FRONTEND_URL.rstrip('/')}/", status_code=303)
    set_session_cookies(response, session)
    clear_oauth_verifier(response)
    return response


@router.post("/signup")
async def signup(credentials: SignupCredentials, response: Response, db : Session = Depends(get_db)) -> dict[str, Any]:
    body: dict[str, Any] = {
        "email": credentials.email,
        "password": credentials.password,
    }
    if credentials.username:
        body["data"] = {"username": credentials.username}

    payload = await supabase_auth_request("signup", body=body)
    get_or_create_profile(db, payload, credentials.username)
   

    session = payload.get("session")
    if not isinstance(session, dict):
        session = payload
    has_session = bool(session.get("access_token") and session.get("refresh_token"))
    if has_session:
        set_session_cookies(response, session)

    return {
        "user": response_user(payload, db),
        "email_confirmation_required": not has_session,
    }


@router.post("/login")
async def login(
    credentials: AuthCredentials,
    response: Response,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    payload = await supabase_auth_request(
        "token?grant_type=password",
        body={"email": credentials.email, "password": credentials.password},
    )
    set_session_cookies(response, payload)
    return {"user": response_user(payload, db)}


@router.get("/me")
async def current_user(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    access_token = request.cookies.get(ACCESS_COOKIE)
    refresh_token = request.cookies.get(REFRESH_COOKIE)
    if not access_token and not refresh_token:
        raise HTTPException(status_code=401, detail="Not authenticated.")

    if access_token:
        try:
            user_payload = await supabase_auth_request(
                "user",
                access_token=access_token,
                method="GET",
            )
            return {"user": response_user(user_payload, db)}
        except HTTPException as error:
            if error.status_code != 401:
                raise
            if not refresh_token:
                clear_session_cookies(response)
                response.status_code = 401
                return {"detail": "Not authenticated."}

    try:
        refreshed = await supabase_auth_request(
            "token?grant_type=refresh_token",
            body={"refresh_token": refresh_token},
        )
    except HTTPException as error:
        if error.status_code not in (400, 401):
            raise
        clear_session_cookies(response)
        response.status_code = 401
        return {"detail": "Not authenticated."}

    set_session_cookies(response, refreshed)
    return {"user": response_user(refreshed, db)}


@router.post("/logout", status_code=204)
async def logout(request: Request, response: Response) -> Response:
    access_token = request.cookies.get(ACCESS_COOKIE)
    refresh_token = request.cookies.get(REFRESH_COOKIE)
    if access_token:
        try:
            await supabase_auth_request(
                "logout",
                access_token=access_token,
                method="POST",
            )
        except HTTPException as error:
            if error.status_code not in (401, 403):
                raise
            access_token = None

    if not access_token and refresh_token:
        try:
            session = await supabase_auth_request(
                "token?grant_type=refresh_token",
                body={"refresh_token": refresh_token},
            )
        except HTTPException as error:
            if error.status_code not in (400, 401):
                raise
        else:
            refreshed_access_token = session.get("access_token")
            if isinstance(refreshed_access_token, str) and refreshed_access_token:
                try:
                    await supabase_auth_request(
                        "logout",
                        access_token=refreshed_access_token,
                        method="POST",
                    )
                except HTTPException as error:
                    if error.status_code not in (401, 403):
                        raise

    clear_session_cookies(response)
    response.status_code = 204
    return response
