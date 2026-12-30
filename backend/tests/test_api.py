"""API tests: endpoints, upload validation, feedback, admin CRUD/auth."""

import shutil

import pytest

PNG_HEADER = b"\x89PNG\r\n\x1a\n"


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_analyze_scam_and_legitimate(client):
    scam = client.post(
        "/analyze",
        json={
            "text": "URGENT: Your bank account has been frozen. "
                    "Verify your account immediately at http://boc-secure.xyz/login"
        },
    )
    assert scam.status_code == 200
    body = scam.json()
    assert body["risk_category"] == "high"
    assert body["score"] >= 50
    assert body["indicators"]
    for indicator in body["indicators"]:
        assert indicator["explanation_en"]
        assert indicator["explanation_si"]
        assert indicator["explanation_ta"]
        assert indicator["matched_text"]
    assert body["guidance_en"] and body["guidance_si"] and body["guidance_ta"]
    assert body["disclaimer"] and body["disclaimer_ta"]

    legit = client.post(
        "/analyze",
        json={"text": "Your OTP is 482913. Do not share it with anyone."},
    )
    assert legit.status_code == 200
    assert legit.json()["risk_category"] == "low"


def test_analyze_insufficient_evidence(client):
    response = client.post("/analyze", json={"text": "hi"})
    assert response.status_code == 200
    assert response.json()["risk_category"] == "insufficient_evidence"


# ---------------------------------------------------------------------------
# /extract upload validation
# ---------------------------------------------------------------------------

def test_extract_wrong_type_415(client):
    response = client.post(
        "/extract",
        files={"file": ("note.txt", b"hello world", "text/plain")},
    )
    assert response.status_code == 415


def test_extract_fake_image_magic_bytes_415(client):
    response = client.post(
        "/extract",
        files={"file": ("fake.png", b"this is not a png", "image/png")},
    )
    assert response.status_code == 415


def test_extract_oversized_413(client):
    big = PNG_HEADER + b"\x00" * (5 * 1024 * 1024)
    response = client.post(
        "/extract",
        files={"file": ("big.png", big, "image/png")},
    )
    assert response.status_code == 413


@pytest.mark.skipif(
    shutil.which("tesseract") is not None,
    reason="tesseract is installed; OCR-unavailable path not applicable",
)
def test_extract_ocr_unavailable_503(client):
    response = client.post(
        "/extract",
        files={"file": ("shot.png", PNG_HEADER + b"\x00" * 64, "image/png")},
    )
    assert response.status_code == 503
    assert "OCR not available on server" in response.json()["detail"]
    assert "type or correct the text manually" in response.json()["detail"]


# ---------------------------------------------------------------------------
# /feedback
# ---------------------------------------------------------------------------

def test_feedback_create(client):
    response = client.post(
        "/feedback", json={"rating": 5, "comment": "Very helpful explanations."}
    )
    assert response.status_code == 200
    body = response.json()
    assert isinstance(body["id"], int)
    assert body["message"]


def test_feedback_comment_optional(client):
    response = client.post("/feedback", json={"rating": 3})
    assert response.status_code == 200


@pytest.mark.parametrize("rating", [0, 6, -1])
def test_feedback_rating_validation(client, rating):
    response = client.post("/feedback", json={"rating": rating})
    assert response.status_code == 422


# ---------------------------------------------------------------------------
# Admin rules: auth + CRUD + effect on /analyze
# ---------------------------------------------------------------------------

def test_admin_requires_key(client):
    assert client.get("/admin/rules").status_code == 401
    assert client.get(
        "/admin/rules", headers={"X-API-Key": "wrong-key"}
    ).status_code == 401
    assert client.post("/admin/rules", json={}).status_code == 401


def test_admin_list_seeded_rules(client, admin_headers):
    response = client.get("/admin/rules", headers=admin_headers)
    assert response.status_code == 200
    rules = response.json()
    assert len(rules) >= 15
    categories = {r["category"] for r in rules}
    assert {
        "urgency",
        "advance_payment",
        "credential_request",
        "prize_lottery",
        "impersonation",
    } <= categories


def test_admin_crud_and_edited_rule_affects_analyze(client, admin_headers):
    # Create a custom rule.
    created = client.post(
        "/admin/rules",
        headers=admin_headers,
        json={
            "category": "custom_test",
            "pattern": "zqxscamword",
            "weight": 60,
            "explanation_en": "Test rule matched.",
            "explanation_si": "පරීක්ෂණ නීතිය ගැලපුණි.",
            "active": True,
        },
    )
    assert created.status_code == 201
    rule_id = created.json()["id"]

    # It immediately affects /analyze.
    result = client.post(
        "/analyze", json={"text": "This message contains zqxscamword inside it."}
    ).json()
    assert result["risk_category"] == "high"
    assert any(i["category"] == "custom_test" for i in result["indicators"])

    # Update its weight down; /analyze reflects the edit.
    updated = client.put(
        f"/admin/rules/{rule_id}",
        headers=admin_headers,
        json={
            "category": "custom_test",
            "pattern": "zqxscamword",
            "weight": 5,
            "explanation_en": "Test rule matched.",
            "explanation_si": "පරීක්ෂණ නීතිය ගැලපුණි.",
            "active": True,
        },
    )
    assert updated.status_code == 200
    assert updated.json()["weight"] == 5
    result = client.post(
        "/analyze", json={"text": "This message contains zqxscamword inside it."}
    ).json()
    assert result["score"] == 5
    assert result["risk_category"] == "low"

    # Deactivate via update, then delete.
    deleted = client.delete(f"/admin/rules/{rule_id}", headers=admin_headers)
    assert deleted.status_code == 200
    result = client.post(
        "/analyze", json={"text": "This message contains zqxscamword inside it."}
    ).json()
    assert result["score"] == 0


def test_admin_update_missing_rule_404(client, admin_headers):
    response = client.put(
        "/admin/rules/999999",
        headers=admin_headers,
        json={
            "category": "custom_test",
            "pattern": "zqx",
            "weight": 10,
            "explanation_en": "x",
            "explanation_si": "x",
            "active": True,
        },
    )
    assert response.status_code == 404


def test_admin_invalid_regex_422(client, admin_headers):
    response = client.post(
        "/admin/rules",
        headers=admin_headers,
        json={
            "category": "custom_test",
            "pattern": "([unclosed",
            "weight": 10,
            "explanation_en": "x",
            "explanation_si": "x",
            "active": True,
        },
    )
    assert response.status_code == 422


def test_analyze_tamil_language_and_explanations(client):
    response = client.post(
        "/analyze",
        json={
            "text": "உங்கள் வங்கிக் கணக்கு முடக்கப்பட்டுள்ளது. "
                    "உங்கள் OTP ஐ உடனடியாக அனுப்பவும்.",
            "language": "ta",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["risk_category"] == "high"
    assert body["guidance_ta"] and body["disclaimer_ta"]
    assert body["indicators"]
    assert all(i["explanation_ta"] for i in body["indicators"])
