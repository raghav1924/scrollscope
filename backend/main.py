from __future__ import annotations

import json
from pathlib import Path
from typing import List
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

APP_DIR = Path(__file__).resolve().parent
CUSTOM_FILE = APP_DIR / "custom_timelines.json"

app = FastAPI(
    title="ScrollScope Timeline API",
    version="1.0.0",
    description="Lightweight FastAPI preset & scroll-driven timeline storage for ScrollScope.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BUILTIN_TIMELINES = [
    {
        "id": "card-reveal",
        "name": "Card Reveal",
        "category": "view() · Entry",
        "timeline": "view",
        "rangeStartKeyword": "entry",
        "rangeStartPct": 0,
        "rangeEndKeyword": "entry",
        "rangeEndPct": 90,
        "easing": "ease-out",
        "translateYFrom": 48,
        "scaleFrom": 0.94,
        "opacityFrom": 0.15,
        "rotateDegFrom": 0,
        "builtin": True,
    },
    {
        "id": "reading-progress",
        "name": "Progress Scrub",
        "category": "scroll() · Root",
        "timeline": "scroll",
        "rangeStartKeyword": "cover",
        "rangeStartPct": 0,
        "rangeEndKeyword": "cover",
        "rangeEndPct": 100,
        "easing": "linear",
        "translateYFrom": 0,
        "scaleFrom": 0.2,
        "opacityFrom": 1,
        "rotateDegFrom": 0,
        "builtin": True,
    },
    {
        "id": "parallax-lift",
        "name": "Parallax Lift",
        "category": "view() · Cover",
        "timeline": "view",
        "rangeStartKeyword": "cover",
        "rangeStartPct": 10,
        "rangeEndKeyword": "cover",
        "rangeEndPct": 90,
        "easing": "cubic-smooth",
        "translateYFrom": 72,
        "scaleFrom": 0.9,
        "opacityFrom": 0.3,
        "rotateDegFrom": -3,
        "builtin": True,
    },
    {
        "id": "contain-pin",
        "name": "Contain Focus",
        "category": "view() · Contain",
        "timeline": "view",
        "rangeStartKeyword": "contain",
        "rangeStartPct": 0,
        "rangeEndKeyword": "contain",
        "rangeEndPct": 100,
        "easing": "ease-out",
        "translateYFrom": 24,
        "scaleFrom": 0.88,
        "opacityFrom": 0.4,
        "rotateDegFrom": 2,
        "builtin": True,
    },
]


class TimelineCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=48)
    category: str = Field("Custom", min_length=2, max_length=32)
    timeline: str = "view"
    rangeStartKeyword: str = "entry"
    rangeStartPct: int = Field(0, ge=0, le=100)
    rangeEndKeyword: str = "entry"
    rangeEndPct: int = Field(90, ge=0, le=100)
    easing: str = "ease-out"
    translateYFrom: int = 48
    scaleFrom: float = 0.94
    opacityFrom: float = 0.15
    rotateDegFrom: int = 0


def _load_custom() -> List[dict]:
    if not CUSTOM_FILE.exists():
        return []
    try:
        return json.loads(CUSTOM_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_custom(items: List[dict]) -> None:
    CUSTOM_FILE.write_text(json.dumps(items, indent=2), encoding="utf-8")


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "scrollscope-api", "version": "1.0.0"}


@app.get("/api/timelines")
def list_timelines():
    return {"timelines": BUILTIN_TIMELINES + _load_custom()}


@app.post("/api/timelines", status_code=201)
def create_timeline(payload: TimelineCreateRequest):
    custom = _load_custom()
    item = {
        "id": f"custom-{uuid4().hex[:8]}",
        **payload.model_dump(),
        "builtin": False,
    }
    custom.append(item)
    _save_custom(custom)
    return item


@app.delete("/api/timelines/{timeline_id}")
def delete_timeline(timeline_id: str):
    custom = _load_custom()
    remaining = [t for t in custom if t.get("id") != timeline_id]
    if len(remaining) == len(custom):
        raise HTTPException(status_code=404, detail="Custom timeline not found")
    _save_custom(remaining)
    return {"deleted": timeline_id}
