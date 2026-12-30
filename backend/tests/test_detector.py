"""Unit tests for the rule engine (app/detector.py + seed rules)."""

import pytest

from app.detector import analyze_text
from app.seed_rules import SEED_RULES


def categories(result):
    return {i["category"] for i in result["indicators"]}


# ---------------------------------------------------------------------------
# Rule matching in the three writing styles
# ---------------------------------------------------------------------------

def test_english_scam_matches_multiple_categories():
    result = analyze_text(
        "URGENT: Your bank account has been frozen. Verify your account "
        "immediately and send money to reactivate it.",
        SEED_RULES,
    )
    assert {"urgency", "impersonation", "advance_payment"} <= categories(result)
    assert result["risk_category"] == "high"
    assert result["score"] >= 50


def test_sinhala_script_scam_matches():
    result = analyze_text(
        "ඔබේ බැංකු ගිණුම අත්හිටුවා ඇත. ඉක්මනින් මුදල් එවන්න.",
        SEED_RULES,
    )
    assert {"urgency", "impersonation", "advance_payment"} <= categories(result)
    assert result["risk_category"] in ("moderate", "high")


def test_singlish_scam_matches():
    result = analyze_text(
        "Obage ginuma block karala. Ikmanata salli ewanna danma.",
        SEED_RULES,
    )
    assert {"urgency", "impersonation", "advance_payment"} <= categories(result)
    assert result["risk_category"] in ("moderate", "high")


def test_prize_and_fee_patterns():
    result = analyze_text(
        "You won the Dialog lottery prize! Pay the processing fee to claim it.",
        SEED_RULES,
    )
    assert "prize_lottery" in categories(result)
    assert "advance_payment" in categories(result)


def test_singlish_prize_sample_scores_high():
    # The app's own "Singlish scam example" demo sample (frontend/src/i18n.js).
    # Regression test: its prize phrasing ("thagayak dinagena") and fee
    # phrasing ("gasthuwak mulin gewanna") must match, not just urgency.
    result = analyze_text(
        "Suba pathum! Oba Rs. 500,000 ka thagayak dinagena atha. "
        "Thagaya laba ganeemata karunakara Rs. 2,500 ka gasthuwak mulin "
        "gewanna. Ada ma kriya karanna, nathnam thagaya ahosi wenawa!",
        SEED_RULES,
    )
    assert {"urgency", "prize_lottery", "advance_payment"} <= categories(result)
    assert result["risk_category"] == "high"
    assert result["score"] >= 50


def test_legitimate_otp_notification_is_not_credential_request():
    # A genuine OTP SMS warns you NOT to share the code; the credential
    # rule requires a request verb and must not fire here.
    for text in (
        "Your OTP is 482913. Do not share it with anyone. "
        "Bank staff will never ask for this code.",
        "123456 is your verification code. Do not share your OTP with "
        "anyone, including bank staff.",
        "ඔබේ OTP අංකය 731205 වේ. මෙය කිසිවෙකු සමඟ බෙදා නොගන්න.",
    ):
        result = analyze_text(text, SEED_RULES)
        assert "credential_request" not in categories(result), text
        assert result["risk_category"] == "low", text


def test_low_risk_guidance_never_says_safe():
    result = analyze_text(
        "Reminder: your dental appointment is on Friday at 10.30am.",
        SEED_RULES,
    )
    assert result["risk_category"] == "low"
    assert "safe" not in result["guidance_en"].lower()
    assert result["guidance_si"]
    assert result["disclaimer"]


# ---------------------------------------------------------------------------
# Credential override
# ---------------------------------------------------------------------------

@pytest.mark.parametrize(
    "text",
    [
        "Please share the OTP sent to your phone with us now.",
        "OTP eka mata ewanna, ginuma check karanna ona.",
        "ඔබේ මුරපදය අපට කියන්න, ගිණුම පරීක්ෂා කිරීමට අවශ්‍යයි.",
    ],
)
def test_credential_request_forces_high(text):
    result = analyze_text(text, SEED_RULES)
    assert "credential_request" in categories(result)
    assert result["risk_category"] == "high"
    assert result["score"] >= 70


# ---------------------------------------------------------------------------
# Scoring boundaries (custom rules with exact weights)
# ---------------------------------------------------------------------------

def _rule(category, pattern, weight):
    return {
        "category": category,
        "pattern": pattern,
        "weight": weight,
        "explanation_en": "test",
        "explanation_si": "test",
        "active": True,
    }


def test_scoring_boundaries_19_20_and_49_50():
    rules = [
        _rule("cat_a", "zqxalpha", 19),
        _rule("cat_b", "zqxbeta", 1),
        _rule("cat_c", "zqxgamma", 29),
        _rule("cat_d", "zqxdelta", 1),
    ]
    base = "bravo charlie delta echo"  # enough words/letters

    result = analyze_text(f"zqxalpha {base}", rules)
    assert (result["score"], result["risk_category"]) == (19, "low")

    result = analyze_text(f"zqxalpha zqxbeta {base}", rules)
    assert (result["score"], result["risk_category"]) == (20, "moderate")

    result = analyze_text(f"zqxalpha zqxbeta zqxgamma {base}", rules)
    assert (result["score"], result["risk_category"]) == (49, "moderate")

    result = analyze_text(f"zqxalpha zqxbeta zqxgamma zqxdelta {base}", rules)
    assert (result["score"], result["risk_category"]) == (50, "high")


def test_score_capped_at_100():
    rules = [_rule("cat_a", "zqxalpha", 80), _rule("cat_b", "zqxbeta", 80)]
    result = analyze_text("zqxalpha zqxbeta bravo charlie delta", rules)
    assert result["score"] == 100


def test_inactive_rule_does_not_match():
    rule = _rule("cat_a", "zqxalpha", 90)
    rule["active"] = False
    result = analyze_text("zqxalpha bravo charlie delta echo", [rule])
    assert result["score"] == 0
    assert result["indicators"] == []


# ---------------------------------------------------------------------------
# Insufficient evidence
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("text", ["", "   ", "hello", "hi there", "ok 123"])
def test_insufficient_evidence(text):
    result = analyze_text(text, SEED_RULES)
    assert result["risk_category"] == "insufficient_evidence"
    assert result["score"] == 0
    assert result["indicators"] == []
    assert result["guidance_en"] and result["guidance_si"]


# ---------------------------------------------------------------------------
# URL syntax indicators (URLs are never fetched)
# ---------------------------------------------------------------------------

def _url_weights(result):
    return [i["weight"] for i in result["indicators"]
            if i["category"] == "suspicious_url"]


def test_url_shortener():
    result = analyze_text(
        "Please check this notice at bit.ly/abc123 for more details today.",
        SEED_RULES,
    )
    assert 15 in _url_weights(result)


def test_url_ip_host_and_http():
    result = analyze_text(
        "Login to your account at http://192.168.10.5/login right away please.",
        SEED_RULES,
    )
    weights = _url_weights(result)
    assert 25 in weights  # IP-address host
    assert 10 in weights  # http, not https


def test_url_lookalike_brand_domain():
    result = analyze_text(
        "Confirm your details at https://boc-secure.xyz/login to continue now.",
        SEED_RULES,
    )
    assert 25 in _url_weights(result)


def test_url_official_domain_not_flagged_as_lookalike():
    result = analyze_text(
        "Track your parcel at www.dialog.lk or visit a Dialog branch near you.",
        SEED_RULES,
    )
    assert _url_weights(result) == []


def test_url_punycode_and_excessive_subdomains():
    result = analyze_text(
        "Open https://xn--dialg-9ta.example.com and "
        "https://a.b.c.d.example.net/page for the full notice text.",
        SEED_RULES,
    )
    weights = _url_weights(result)
    assert 15 in weights  # punycode
    assert 10 in weights  # excessive subdomains


# ---------------------------------------------------------------------------
# Tamil extension (beyond the proposal's Sinhala + English scope)
# ---------------------------------------------------------------------------

def test_tamil_prize_sample_scores_high():
    # The app's own "Tamil scam example" sample (frontend/src/i18n.js).
    result = analyze_text(
        "வாழ்த்துகள்! நீங்கள் Dialog பரிசாக ரூ. 500,000 வென்றுள்ளீர்கள். "
        "பரிசைப் பெற முதலில் ரூ. 2,500 பதிவுக் கட்டணத்தைச் செலுத்தவும். "
        "உடனடியாகச் செயல்படுங்கள், இல்லையெனில் பரிசு ரத்து செய்யப்படும்!",
        SEED_RULES,
    )
    assert {"urgency", "prize_lottery", "advance_payment", "impersonation"} <= categories(result)
    assert result["risk_category"] == "high"
    assert result["score"] >= 50
    assert result["guidance_ta"] and result["disclaimer_ta"]
    assert all(i["explanation_ta"] for i in result["indicators"])


def test_tamil_credential_request_forces_high():
    result = analyze_text(
        "உங்கள் வங்கிக் கணக்கு முடக்கப்பட்டுள்ளது. கணக்கைச் சரிபார்க்க "
        "உங்கள் OTP ஐ உடனடியாக அனுப்பவும்.",
        SEED_RULES,
    )
    assert "credential_request" in categories(result)
    assert result["risk_category"] == "high"
    assert result["score"] >= 70


def test_legitimate_tamil_messages_score_low():
    for text in (
        # Genuine OTP warning: வேண்டாம் (do not) is not a request verb.
        "உங்கள் OTP எண் 482913. இதை யாருடனும் பகிர வேண்டாம். "
        "வங்கி ஊழியர்கள் இந்தக் குறியீட்டை ஒருபோதும் கேட்க மாட்டார்கள்.",
        "Dialog: உங்கள் தரவு மீதம் 2.4GB, டிசம்பர் 31 வரை "
        "செல்லுபடியாகும். மீதத்தைச் சரிபார்க்க #678# ஐ அழைக்கவும்.",
    ):
        result = analyze_text(text, SEED_RULES)
        assert result["risk_category"] == "low", text
        assert result["score"] < 20, text
