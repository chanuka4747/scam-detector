"""FastAPI application: AI-Powered Sinhala, Tamil and English Scam Message
Detection and Awareness System (backend).

Endpoints
---------
GET    /health                 liveness check
POST   /analyze                analyse a pasted message (never stored)
POST   /extract                OCR an uploaded screenshot (never stored)
POST   /feedback               store a 1-5 rating + optional comment
GET    /admin/rules            list detection rules        (X-API-Key)
POST   /admin/rules            create a rule               (X-API-Key)
PUT    /admin/rules/{id}       update a rule               (X-API-Key)
DELETE /admin/rules/{id}       delete a rule               (X-API-Key)

Safety notes:
* User-supplied URLs are analysed by syntax only and are never fetched.
* Raw message text and uploaded images are never persisted.
* A "low" result is never described as "safe".
"""

from __future__ import annotations

import io
import os
import secrets
import shutil
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from . import database
from .detector import analyze_text
from .schemas import (
    AnalyzeRequest,
    AnalyzeResponse,
    ExtractResponse,
    FeedbackRequest,
    FeedbackResponse,
    RuleIn,
    RuleOut,
)

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_IMAGE_TYPES = {"image/png", "image/jpeg", "image/webp"}


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables and seed rules on first startup.
    database.init_db()
    yield


app = FastAPI(
    title="Sinhala/Tamil/English Scam Message Detector",
    description=(
        "Trilingual decision-support prototype (Tamil is an extension "
        "beyond the proposal's Sinhala + English scope): transparent "
        "weighted rules flag suspicious indicators in Sinhala, romanized "
        "Sinhala, Tamil and English messages, with explanations and safe "
        "guidance in all three languages."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS: Vite dev server by default; override with CORS_ORIGINS (comma list).
_cors_origins = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-API-Key"],
)


# ---------------------------------------------------------------------------
# Public endpoints
# ---------------------------------------------------------------------------

@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest) -> dict:
    """Analyse a message using the *active rules currently in the DB*,
    so admin edits take effect immediately. The text is not stored."""
    rules = database.list_rules(active_only=True)
    return analyze_text(request.text, rules)


def _magic_bytes_match(content_type: str, data: bytes) -> bool:
    """Cheap file-signature check so a renamed file cannot sneak through."""
    if content_type == "image/png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")
    if content_type == "image/jpeg":
        return data.startswith(b"\xff\xd8\xff")
    if content_type == "image/webp":
        return len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    return False


@app.post("/extract", response_model=ExtractResponse)
async def extract(file: UploadFile = File(...)) -> dict:
    """OCR an uploaded screenshot with Tesseract (Tamil + Sinhala + English).

    The image is processed in memory and never stored. If the tesseract
    binary is not installed on the server, returns HTTP 503 so the
    frontend can ask the user to type/correct the text manually.
    """
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Unsupported file type. Please upload a PNG, JPEG or WebP image.",
        )

    data = await file.read()
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Image is too large. Maximum upload size is 5 MB.",
        )
    if not _magic_bytes_match(file.content_type, data):
        raise HTTPException(
            status_code=415,
            detail="File content does not match its declared image type.",
        )

    if shutil.which("tesseract") is None:
        raise HTTPException(
            status_code=503,
            detail=(
                "OCR not available on server: the tesseract engine is not "
                "installed. Please type or correct the text manually."
            ),
        )

    try:
        import pytesseract
        from PIL import Image

        image = Image.open(io.BytesIO(data))
        text = pytesseract.image_to_string(image, lang="tam+sin+eng")
    except Exception as exc:  # unreadable image / missing language data
        raise HTTPException(
            status_code=503,
            detail=(
                "OCR not available on server or the image could not be read. "
                "Please type or correct the text manually."
            ),
        ) from exc

    return {"text": text.strip()}


@app.post("/feedback", response_model=FeedbackResponse)
def feedback(request: FeedbackRequest) -> dict:
    """Store a rating (1-5) and optional comment. No message text is
    accepted or stored by design."""
    feedback_id = database.create_feedback(request.rating, request.comment)
    return {"id": feedback_id, "message": "Thank you for your feedback."}


# ---------------------------------------------------------------------------
# Admin rule management (protected by X-API-Key)
# ---------------------------------------------------------------------------

def require_admin_key(x_api_key: str | None = Header(default=None, alias="X-API-Key")) -> None:
    """Compare the header with ADMIN_API_KEY.

    If the environment variable is unset, a documented development default
    is used so the prototype runs out of the box -- change it in .env
    before any real deployment (see .env.example).
    """
    expected = os.environ.get("ADMIN_API_KEY", "dev-admin-key")
    if not x_api_key or not secrets.compare_digest(x_api_key, expected):
        raise HTTPException(status_code=401, detail="Invalid or missing API key.")


@app.get("/admin/rules", response_model=list[RuleOut], dependencies=[Depends(require_admin_key)])
def list_rules() -> list[dict]:
    return database.list_rules()


@app.post(
    "/admin/rules",
    response_model=RuleOut,
    status_code=201,
    dependencies=[Depends(require_admin_key)],
)
def create_rule(rule: RuleIn) -> dict:
    return database.create_rule(rule.model_dump())


@app.put("/admin/rules/{rule_id}", response_model=RuleOut, dependencies=[Depends(require_admin_key)])
def update_rule(rule_id: int, rule: RuleIn) -> dict:
    updated = database.update_rule(rule_id, rule.model_dump())
    if updated is None:
        raise HTTPException(status_code=404, detail="Rule not found.")
    return updated


@app.delete("/admin/rules/{rule_id}", dependencies=[Depends(require_admin_key)])
def delete_rule(rule_id: int) -> dict:
    if not database.delete_rule(rule_id):
        raise HTTPException(status_code=404, detail="Rule not found.")
    return {"message": "Rule deleted."}
