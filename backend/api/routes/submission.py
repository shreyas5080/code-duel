from fastapi import APIRouter
from core.config import settings
from pydantic import BaseModel

from services.judge import run_code

class RunIN(BaseModel):
    problem_id: int
    language: str = "g++-15-cpp23"
    code: str

router = APIRouter(prefix="/submission")

@router.post("/run")
async def run(body: RunIN):
    if body.language == "cpp":
        body.language = "g++-15-cpp23"
    return await run_code(body.language, body.code)