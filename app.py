"""
Root-level entry point for Databricks Apps.

Databricks Apps runs `uvicorn app:app` from the repository root.
This shim adds the `backend/` folder to sys.path and re-exports
the FastAPI application object.

Local usage (from repo root):
    uvicorn app:app --reload --port 8000
"""

import sys
import os

# Make `backend/` importable as the root package
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "backend"))

from main import app  # noqa: F401, E402 – re-export for uvicorn

__all__ = ["app"]
