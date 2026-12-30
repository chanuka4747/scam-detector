#!/usr/bin/env python3
"""Generate the Kotlin (Android) detector rules from the Python source of truth.

The native SMS guard in the Android app must behave identically to the
FastAPI backend (and to the JavaScript port). To keep them in sync, this
script reads ``backend/app/seed_rules.py`` and the constants in
``backend/app/detector.py`` and writes:

* ``frontend/android/app/src/main/kotlin/lk/ac/ict/scamdetector/ScamRules.kt``
  -- the ``ScamRule`` data class, the rule list and the URL-analysis
  constants used by ``ScamDetector.kt`` (hand-written, next to it).

Run this after editing any seed rule or detector constant:

    backend/.venv/bin/python scripts/generate_kotlin_rules.py

Python ``re`` -> Java ``java.util.regex`` differences handled
--------------------------------------------------------------
The rule patterns are written once, in Python, and reused verbatim as Java
regexes. That is only safe because the patterns stay inside the common
subset of the two dialects. This generator *validates* that subset and
fails loudly (non-zero exit, nothing written) if a pattern uses a
Python-only construct, e.g.:

* named groups / back-references ``(?P<name>...)`` / ``(?P=name)``
  (Java spells named groups ``(?<name>...)``);
* comments ``(?#...)`` and conditionals ``(?(id)...)`` (Java has neither);
* ``\\Z`` (Python end-of-string; Java uses ``\\z``), ``\\K``, ``\\N{...}``,
  ``\\g<name>``;
* inline flag groups such as ``(?i)`` or ``(?i:...)`` anywhere in the
  pattern -- flags are set once, globally, by the Kotlin engine (below),
  so an inline group would silently change meaning between engines.

Differences that are handled by the Kotlin engine (``ScamDetector.kt``),
not by rewriting patterns:

* Case-insensitivity / character classes: Python ``re.IGNORECASE`` on a
  ``str`` pattern is Unicode-aware, and ``\\b``, ``\\w``, ``\\d``, ``\\s``
  match Unicode word/digit/space characters. Java's defaults are
  ASCII-only, so patterns are compiled with
  ``Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE |
  Pattern.UNICODE_CHARACTER_CLASS`` to mirror the Python semantics.
* Lookbehind: both engines require fixed-length lookbehinds. The
  credential-request rule uses only fixed-length negative lookbehinds
  (``(?<!not )``, ``(?<!never )``, ``(?<!don't )``, ``(?<!dont )``),
  which are legal Java.
* ``.`` excludes the newline character in both engines (neither
  ``re.DOTALL`` nor ``Pattern.DOTALL`` is set), so ``.{0,40}`` gaps do
  not span lines in either implementation.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.detector import (  # noqa: E402
    BRAND_TOKENS,
    LOOKALIKE_SPELLINGS,
    OFFICIAL_DOMAINS,
    SHORTENER_HOSTS,
    URL_RE,
)
from app.seed_rules import SEED_RULES  # noqa: E402

OUT = (
    ROOT
    / "frontend"
    / "android"
    / "app"
    / "src"
    / "main"
    / "kotlin"
    / "lk"
    / "ac"
    / "ict"
    / "scamdetector"
    / "ScamRules.kt"
)

# ---------------------------------------------------------------------------
# Java-regex compatibility validation
# ---------------------------------------------------------------------------

# Python-only constructs that must never reach the Kotlin file. Each entry
# is (regex that detects it, human-readable explanation). Detection is
# deliberately conservative: it may flag a construct inside a character
# class or after an escaping backslash, in which case a human should
# rewrite the pattern so all three engines read it the same way.
PYTHON_ONLY = [
    (r"\(\?P<", "named group (?P<name>...) -- Java uses (?<name>...)"),
    (r"\(\?P=", "named back-reference (?P=name) -- not supported by Java"),
    (r"\(\?#", "comment (?#...) -- not supported by Java"),
    (r"\(\?\(", "conditional (?(id)...) -- not supported by Java"),
    (r"\(\?R\)", "recursion (?R) -- not supported by Java"),
    (r"\\Z", r"\Z (Python end-of-string) -- Java uses \z"),
    (r"\\K", r"\K (keep-out) -- not supported by Java"),
    (r"\\N\{", r"\N{...} (named character) -- not supported by Java"),
    (r"\\g<", r"\g<name> back-reference -- not supported by Java"),
    # Inline flag groups: (?i), (?i:...), (?-i), (?imsx) etc. The Kotlin
    # engine sets CASE_INSENSITIVE|UNICODE_CASE|UNICODE_CHARACTER_CLASS
    # globally, mirroring Python re.IGNORECASE; an inline group anywhere
    # (start or mid-pattern) is rejected so the three engines cannot drift.
    (
        r"\(\?[a-zA-Z]+(?:-[a-zA-Z]+)?[:)]",
        "inline flag group such as (?i) or (?i:...) -- flags are set "
        "globally by the Kotlin engine",
    ),
]


def validate_pattern(pattern: str, label: str, problems: list[str]) -> None:
    """Collect Java-incompatibility problems for one pattern."""
    try:
        re.compile(pattern, re.IGNORECASE)
    except re.error as exc:  # broken even in Python: fail loudly too
        problems.append(f"{label}: does not compile as a Python regex: {exc}")
        return
    for detector, explanation in PYTHON_ONLY:
        if re.search(detector, pattern):
            problems.append(
                f"{label}: Python-only construct {explanation}\n"
                f"    pattern: {pattern}"
            )


def validate_rules() -> None:
    problems: list[str] = []
    for index, rule in enumerate(SEED_RULES):
        label = f"rule #{index} ({rule.get('category', '?')})"
        for field in (
            "category",
            "pattern",
            "weight",
            "explanation_en",
            "explanation_si",
            "explanation_ta",
            "active",
        ):
            if field not in rule:
                problems.append(f"{label}: missing field {field!r}")
        if not isinstance(rule.get("weight"), int) or isinstance(
            rule.get("weight"), bool
        ):
            problems.append(f"{label}: weight must be an int")
        if not isinstance(rule.get("active"), bool):
            problems.append(f"{label}: active must be a bool")
        if isinstance(rule.get("pattern"), str):
            validate_pattern(rule["pattern"], label, problems)
    # The URL pattern is hand-copied into ScamDetector.kt; validate the
    # Python original too so an incompatible edit is caught here.
    validate_pattern(URL_RE.pattern, "detector.URL_RE", problems)

    if problems:
        print(
            "ERROR: seed rules are not Java-regex compatible; "
            "ScamRules.kt was NOT written.\n" + "\n".join(problems),
            file=sys.stderr,
        )
        raise SystemExit(1)


# ---------------------------------------------------------------------------
# Kotlin emission
# ---------------------------------------------------------------------------


def kotlin_string(value: str) -> str:
    """Return ``value`` as a double-quoted Kotlin string literal.

    JSON-style quoting (``\\"``, ``\\\\``, ``\\n`` ...) plus ``\\$`` so a
    ``$`` can never start a Kotlin string template. Control characters
    other than \\n, \\r, \\t, \\b become ``\\uXXXX`` (Kotlin has no ``\\f``
    escape, so JSON's ``\\f`` must not be emitted). Non-ASCII text (e.g.
    Sinhala/Tamil) is emitted literally; the file is UTF-8.
    """
    out = ['"']
    for ch in value:
        if ch == '"':
            out.append('\\"')
        elif ch == "\\":
            out.append("\\\\")
        elif ch == "$":
            out.append("\\$")
        elif ch == "\n":
            out.append("\\n")
        elif ch == "\r":
            out.append("\\r")
        elif ch == "\t":
            out.append("\\t")
        elif ch == "\b":
            out.append("\\b")
        elif ord(ch) < 0x20 or ord(ch) == 0x7F:
            out.append(f"\\u{ord(ch):04x}")
        else:
            out.append(ch)
    out.append('"')
    return "".join(out)


def kotlin_string_collection(
    name: str, type_name: str, factory: str, values: list[str]
) -> list[str]:
    lines = [f"    val {name}: {type_name} = {factory}("]
    lines.extend(f"        {kotlin_string(value)}," for value in values)
    lines.append("    )")
    return lines


def render() -> str:
    lines = [
        "// GENERATED by scripts/generate_kotlin_rules.py from",
        "// backend/app/seed_rules.py and backend/app/detector.py.",
        "// Do not edit by hand -- edit the Python source and re-run:",
        "//   backend/.venv/bin/python scripts/generate_kotlin_rules.py",
        "",
        "package lk.ac.ict.scamdetector",
        "",
        "/**",
        " * One weighted detection rule, generated from the Python seed rules.",
        " * [pattern] is a regex in the Python/Java common subset (validated",
        " * by the generator) and is compiled case-insensitively by",
        " * [ScamDetector].",
        " */",
        "data class ScamRule(",
        "    val category: String,",
        "    val pattern: String,",
        "    val weight: Int,",
        "    val explanationEn: String,",
        "    val explanationSi: String,",
        "    val explanationTa: String,",
        "    val active: Boolean,",
        ")",
        "",
        "/** Generated rules and URL-analysis constants. See file header. */",
        "object ScamRules {",
        "",
        "    val rules: List<ScamRule> = listOf(",
    ]
    for rule in SEED_RULES:
        lines.extend(
            [
                "        ScamRule(",
                f"            category = {kotlin_string(rule['category'])},",
                f"            pattern = {kotlin_string(rule['pattern'])},",
                f"            weight = {rule['weight']},",
                "            explanationEn = "
                f"{kotlin_string(rule['explanation_en'])},",
                "            explanationSi = "
                f"{kotlin_string(rule['explanation_si'])},",
                "            explanationTa = "
                f"{kotlin_string(rule['explanation_ta'])},",
                f"            active = {'true' if rule['active'] else 'false'},",
                "        ),",
            ]
        )
    lines.append("    )")
    lines.append("")
    lines.append("    // Well-known URL-shortener hosts: they hide the real destination.")
    lines.extend(
        kotlin_string_collection(
            "shortenerHosts", "Set<String>", "setOf", sorted(SHORTENER_HOSTS)
        )
    )
    lines.append("")
    lines.append(
        "    // Official domains for brands commonly impersonated in Sri Lanka."
    )
    lines.append(
        "    // A host is official if it equals one of these or is a subdomain of one."
    )
    lines.extend(
        kotlin_string_collection(
            "officialDomains", "Set<String>", "setOf", sorted(OFFICIAL_DOMAINS)
        )
    )
    lines.append("")
    lines.append(
        "    // Brand tokens that should only appear on the official domains above."
    )
    lines.extend(
        kotlin_string_collection(
            "brandTokens", "List<String>", "listOf", list(BRAND_TOKENS)
        )
    )
    lines.append("")
    lines.append(
        "    // Common lookalike / homoglyph-ish spellings (digit replacing a letter, etc.)"
    )
    lines.extend(
        kotlin_string_collection(
            "lookalikeSpellings",
            "List<String>",
            "listOf",
            list(LOOKALIKE_SPELLINGS),
        )
    )
    lines.append("}")
    lines.append("")
    return "\n".join(lines)


def main() -> None:
    validate_rules()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(render(), encoding="utf-8")
    print(f"wrote {OUT} ({len(SEED_RULES)} rules)")


if __name__ == "__main__":
    main()
