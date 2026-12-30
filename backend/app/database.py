"""SQLite persistence for rules and feedback.

Only two kinds of data are stored:

* detection ``rules`` (managed by an admin, seeded on first startup)
* user ``feedback`` (rating + optional comment)

Raw message text submitted for analysis is NEVER stored anywhere.
The database path comes from the ``DATABASE_PATH`` environment variable
(default ``./scam_detector.db`` relative to the backend working directory).
"""

from __future__ import annotations

import os
import sqlite3
from pathlib import Path

from .seed_rules import SEED_RULES


def get_database_path() -> str:
    """Read the DB path from the environment each time (easy to test)."""
    return os.environ.get("DATABASE_PATH", "./scam_detector.db")


def _connect() -> sqlite3.Connection:
    path = get_database_path()
    if path != ":memory:":
        Path(path).expanduser().parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create tables if needed; seed rules only on first creation.

    Seeding happens only when the ``rules`` table did not exist before, so
    an admin who deliberately deletes rules does not get them back on the
    next request.
    """
    with _connect() as conn:
        existed = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='rules'"
        ).fetchone()
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS rules (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                category TEXT NOT NULL,
                pattern TEXT NOT NULL,
                weight INTEGER NOT NULL,
                explanation_en TEXT NOT NULL,
                explanation_si TEXT NOT NULL,
                explanation_ta TEXT NOT NULL DEFAULT '',
                active INTEGER NOT NULL DEFAULT 1
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
                comment TEXT,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            )
            """
        )
        # One-time Tamil extension migration for databases created before
        # explanation_ta existed. The marker prevents resurrecting rules an
        # admin later deletes, while existing installs gain Tamil
        # explanations and the new Tamil seed rules exactly once.
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS schema_migrations (
                name TEXT PRIMARY KEY,
                applied_at TEXT NOT NULL DEFAULT (datetime('now'))
            )
            """
        )
        columns = {
            row[1] for row in conn.execute("PRAGMA table_info(rules)").fetchall()
        }
        if "explanation_ta" not in columns:
            conn.execute(
                "ALTER TABLE rules ADD COLUMN explanation_ta "
                "TEXT NOT NULL DEFAULT ''"
            )
        migrated = conn.execute(
            "SELECT name FROM schema_migrations WHERE name = 'tamil_v1'"
        ).fetchone()
        if existed is not None and migrated is None:
            for rule in SEED_RULES:
                conn.execute(
                    "UPDATE rules SET explanation_ta = ? "
                    "WHERE category = ? AND pattern = ? "
                    "AND (explanation_ta IS NULL OR explanation_ta = '')",
                    (rule["explanation_ta"], rule["category"], rule["pattern"]),
                )
                present = conn.execute(
                    "SELECT id FROM rules WHERE category = ? AND pattern = ?",
                    (rule["category"], rule["pattern"]),
                ).fetchone()
                if present is None:
                    conn.execute(
                        "INSERT INTO rules (category, pattern, weight, "
                        "explanation_en, explanation_si, explanation_ta, active) "
                        "VALUES (?, ?, ?, ?, ?, ?, ?)",
                        (
                            rule["category"],
                            rule["pattern"],
                            rule["weight"],
                            rule["explanation_en"],
                            rule["explanation_si"],
                            rule["explanation_ta"],
                            1 if rule.get("active", True) else 0,
                        ),
                    )
            conn.execute(
                "INSERT INTO schema_migrations (name) VALUES ('tamil_v1')"
            )
        elif migrated is None:
            conn.execute(
                "INSERT INTO schema_migrations (name) VALUES ('tamil_v1')"
            )
        if existed is None:
            conn.executemany(
                "INSERT INTO rules (category, pattern, weight, "
                "explanation_en, explanation_si, explanation_ta, active) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                [
                    (
                        r["category"],
                        r["pattern"],
                        r["weight"],
                        r["explanation_en"],
                        r["explanation_si"],
                        r["explanation_ta"],
                        1 if r.get("active", True) else 0,
                    )
                    for r in SEED_RULES
                ],
            )


def _row_to_rule(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "category": row["category"],
        "pattern": row["pattern"],
        "weight": row["weight"],
        "explanation_en": row["explanation_en"],
        "explanation_si": row["explanation_si"],
        "explanation_ta": row["explanation_ta"] or "",
        "active": bool(row["active"]),
    }


def list_rules(active_only: bool = False) -> list[dict]:
    init_db()
    query = "SELECT * FROM rules"
    if active_only:
        query += " WHERE active = 1"
    query += " ORDER BY id"
    with _connect() as conn:
        return [_row_to_rule(r) for r in conn.execute(query).fetchall()]


def get_rule(rule_id: int) -> dict | None:
    init_db()
    with _connect() as conn:
        row = conn.execute("SELECT * FROM rules WHERE id = ?", (rule_id,)).fetchone()
    return _row_to_rule(row) if row else None


def create_rule(data: dict) -> dict:
    init_db()
    with _connect() as conn:
        cur = conn.execute(
            "INSERT INTO rules (category, pattern, weight, explanation_en, "
            "explanation_si, explanation_ta, active) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                data["category"],
                data["pattern"],
                data["weight"],
                data["explanation_en"],
                data["explanation_si"],
                data.get("explanation_ta", ""),
                1 if data.get("active", True) else 0,
            ),
        )
        rule_id = cur.lastrowid
    return get_rule(rule_id)  # type: ignore[return-value]


def update_rule(rule_id: int, data: dict) -> dict | None:
    init_db()
    with _connect() as conn:
        cur = conn.execute(
            "UPDATE rules SET category = ?, pattern = ?, weight = ?, "
            "explanation_en = ?, explanation_si = ?, explanation_ta = ?, "
            "active = ? WHERE id = ?",
            (
                data["category"],
                data["pattern"],
                data["weight"],
                data["explanation_en"],
                data["explanation_si"],
                data.get("explanation_ta", ""),
                1 if data.get("active", True) else 0,
                rule_id,
            ),
        )
        if cur.rowcount == 0:
            return None
    return get_rule(rule_id)


def delete_rule(rule_id: int) -> bool:
    init_db()
    with _connect() as conn:
        cur = conn.execute("DELETE FROM rules WHERE id = ?", (rule_id,))
        return cur.rowcount > 0


def create_feedback(rating: int, comment: str | None) -> int:
    """Store feedback. Note: there is deliberately no message-text field."""
    init_db()
    with _connect() as conn:
        cur = conn.execute(
            "INSERT INTO feedback (rating, comment) VALUES (?, ?)",
            (rating, comment),
        )
        return int(cur.lastrowid)
