import httpx
from core.config import settings


async def run_code(compiler: str, code: str) -> dict:
    async with httpx.AsyncClient(timeout=settings.ONLINECOMPILER_TIMEOUT_SECONDS) as client:
        res = await client.post(
            f"{settings.ONLINECOMPILER_API_URL.rstrip('/')}/api/run-code-sync/",
            headers={"Authorization": settings.ONLINECOMPILER_API_KEY, "Content-Type": "application/json"},
            json={"compiler": compiler, "code": code},
        )
        res.raise_for_status()
        return res.json()