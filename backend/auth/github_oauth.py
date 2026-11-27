import os
import httpx
from fastapi import APIRouter, HTTPException
from fastapi.responses import RedirectResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])

GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")
FRONTEND_URL = "http://localhost:5173"



@router.get("/github/login")
def github_login():
  github_auth_url = (
      "https://github.com/login/oauth/authorize"
      f"?client_id={GITHUB_CLIENT_ID}"
      "&scope=user:email"
  )
  return RedirectResponse(github_auth_url)


# 2. GitHub redirects back here with ?code=...
@router.get("/callback")
async def github_callback(code: str):
  async with httpx.AsyncClient() as client:
    token_res = await client.post(
        "https://github.com/login/oauth/access_token",
        headers={"Accept": "application/json"},
        data={
            "client_id": GITHUB_CLIENT_ID,
            "client_secret": GITHUB_CLIENT_SECRET,
            "code": code,
        },
    )
    access_token = token_res.json().get("access_token")
    if not access_token:
      raise HTTPException(
          status_code=400, detail="Failed to get GitHub access token"
      )

    # Fetch user profile & primary email from GitHub
    auth_headers = {"Authorization": f"Bearer {access_token}"}
    user_res = await client.get(
        "https://api.github.com/user", headers=auth_headers
    )
    emails_res = await client.get(
        "https://api.github.com/user/emails", headers=auth_headers
    )

    github_user = user_res.json()
    primary_email = next(
        (e["email"] for e in emails_res.json() if e["primary"]), None
    )
  # Redirect back to React (set an HttpOnly cookie on this response)
  response = RedirectResponse(url=f"{FRONTEND_URL}/dashboard")
  return response