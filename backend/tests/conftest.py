"""Shared pytest fixtures.

Each test gets its own temporary SQLite database (via the DATABASE_PATH
environment variable, which the backend reads dynamically) and a known
admin API key, so tests are isolated and rules are freshly seeded.
"""

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Make `app` importable when pytest is run from the backend directory.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.main import app  # noqa: E402

ADMIN_KEY = "test-admin-key"


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "test.db"))
    monkeypatch.setenv("ADMIN_API_KEY", ADMIN_KEY)
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def admin_headers():
    return {"X-API-Key": ADMIN_KEY}
