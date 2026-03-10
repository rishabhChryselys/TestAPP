"""
Database configuration.

LOCAL DEV:  Uses SQLite file next to the script (app.db).
DATABRICKS: DATABASE_URL env var is set by app.yaml to a DBFS path, e.g.
            sqlite:////dbfs/tmp/fastapi_app/app.db
Swap for PostgreSQL: set DATABASE_URL=postgresql+psycopg2://user:pass@host/db
"""

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./app.db")

# SQLite needs check_same_thread=False; other DBs don't need it so we guard
_connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=_connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    """FastAPI dependency – yields a DB session and closes it afterwards."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
