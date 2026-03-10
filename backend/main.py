"""
FastAPI + React Skeleton
========================
FastAPI serves the React build as static files on the same domain.

Local run (from backend/):
  uvicorn main:app --reload --port 8000

Databricks Apps run (from repo root via app.py shim):
  uvicorn app:app --host 0.0.0.0

Visit: http://localhost:8000  (or your Databricks Apps URL)
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path

from database import Base, engine
import models  # noqa: F401 – registers ORM models with Base
from routers import items, users


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create all DB tables on startup (safe to call multiple times)."""
    Base.metadata.create_all(bind=engine)
    yield

# ──────────────────────────────────────────────
# App setup
# ──────────────────────────────────────────────
app = FastAPI(
    title="FastAPI + React App",
    description="Skeleton project – React served by FastAPI on the same domain",
    version="0.1.0",
    lifespan=lifespan,
    # Keep the API docs accessible at /api/docs
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# ──────────────────────────────────────────────
# CORS – required for Databricks Apps proxy
# Databricks serves the app from *.azuredatabricks.net so the browser
# sends CORS preflight requests. Allowing all origins is fine here
# because the only sensitive API is protected by Databricks auth.
# ──────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ──────────────────────────────────────────────
# API routers  (all prefixed with /api)
# ──────────────────────────────────────────────
app.include_router(items.router, prefix="/api")
app.include_router(users.router, prefix="/api")

# ──────────────────────────────────────────────
# Serve React build as static files.
# FRONTEND_DIST is resolved relative to this file's parent's parent
# (i.e., the repo root), which works whether uvicorn is started from
# backend/ or from the repo root via the app.py shim.
# ──────────────────────────────────────────────
_repo_root = Path(__file__).resolve().parent.parent
FRONTEND_DIST = _repo_root / "frontend" / "dist"

if FRONTEND_DIST.exists():
    # Mount static assets (JS, CSS, images…)
    app.mount(
        "/assets",
        StaticFiles(directory=FRONTEND_DIST / "assets"),
        name="assets",
    )

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_react(full_path: str):
        """
        Catch-all: let React Router handle all non-API routes.
        Returns index.html for any path not matched by an API route.
        """
        index = FRONTEND_DIST / "index.html"
        return FileResponse(index)
else:
    @app.get("/", include_in_schema=False)
    async def root():
        return {
            "message": (
                "FastAPI is running. "
                "Build React first: cd frontend && npm run build"
            )
        }
