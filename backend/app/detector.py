"""Transparent weighted rule engine for scam-message detection.

Design principles (important for the project report):

* **Explainable, not a black box.** Every point of the score comes from a
  named indicator with a trilingual explanation the user can read.
* **URLs are analysed by syntax only.** A user-supplied URL is NEVER opened,
  fetched or resolved -- we only look at its text (host, scheme, spelling).
* **Nothing is stored here.** This module is a pure function of the input
  text and the active rule list.
* **"Low" never means "safe".** Guidance wording says few/no indicators
  were found and the user should still verify through official channels.
"""

from __future__ import annotations

import re
from urllib.parse import urlparse

# ---------------------------------------------------------------------------
# Guidance and disclaimer text (English, Sinhala and Tamil)
# ---------------------------------------------------------------------------

DISCLAIMER_EN = (
    "This is an awareness and decision-support tool only. It cannot confirm "
    "whether a message is genuine or a scam. Always verify through the "
    "organisation's official phone number, website or app before acting."
)
DISCLAIMER_SI = (
    "මෙය දැනුවත් කිරීමේ සහ තීරණ ගැනීමට සහාය වන මෙවලමක් පමණි. පණිවිඩයක් "
    "සැබෑ එකක්ද වංචාවක්ද යන්න මෙයින් තහවුරු කළ නොහැක. ක්‍රියා කිරීමට පෙර "
    "සෑමවිටම ආයතනයේ නිල දුරකථන අංකය, වෙබ් අඩවිය හෝ යෙදුම හරහා සත්‍යාපනය කරන්න."
)
DISCLAIMER_TA = (
    "இது விழிப்புணர்வு மற்றும் முடிவெடுக்க உதவும் கருவி மட்டுமே. ஒரு செய்தி "
    "உண்மையானதா அல்லது மோசடியா என்பதை இது உறுதிப்படுத்த முடியாது. "
    "செயல்படுவதற்கு முன் எப்போதும் நிறுவனத்தின் அதிகாரப்பூர்வ தொலைபேசி "
    "எண், இணையதளம் அல்லது செயலி மூலம் சரிபார்க்கவும்."
)
# Combined form kept for backwards compatibility with existing clients.
DISCLAIMER = f"{DISCLAIMER_EN} / {DISCLAIMER_SI} / {DISCLAIMER_TA}"

GUIDANCE: dict[str, tuple[str, str, str]] = {
    "high": (
        "Several strong scam indicators were found. Do not send money, do not "
        "share any OTP/PIN/password, and do not open links in this message. "
        "Contact the organisation using its official number, and consider "
        "reporting the message to your bank/telecom provider or the police.",
        "ශක්තිමත් වංචා ලක්ෂණ කිහිපයක් හමු විය. මුදල් එවන්න එපා, OTP/PIN/මුරපදය "
        "බෙදා ගන්න එපා, මෙම පණිවිඩයේ සබැඳි විවෘත කරන්න එපා. ආයතනයේ නිල අංකය "
        "භාවිතා කර සම්බන්ධ වන්න, පණිවිඩය ඔබේ බැංකුවට/විදුලි සංදේශ සේවා සපයන්නාට "
        "හෝ පොලිසියට වාර්තා කිරීම ගැන සලකා බලන්න.",
        "வலுவான மோசடி අறிகுறிகள் பல கண்டறியப்பட்டன. பணத்தை அனுப்பாதீர்கள், "
        "OTP/PIN/கடவுச்சொல்லைப் பகிராதீர்கள், இந்தச் செய்தியிலுள்ள இணைப்புகளைத் "
        "திறக்காதீர்கள். அதிகாரப்பூர்வ எண்ணைப் பயன்படுத்தி நிறுவனத்தைத் "
        "தொடர்பு கொள்ளுங்கள்; செய்தியை உங்கள் வங்கி/தொலைத்தொடர்பு நிறுவனம் "
        "அல்லது காவல்துறையிடம் புகாரளிக்கப் பரிசீலியுங்கள்.",
    ),
    "moderate": (
        "Some suspicious indicators were found. Pause before acting: do not "
        "pay or share codes based on this message alone. Verify the request "
        "through the organisation's official phone number, website or app.",
        "සැක සහිත ලක්ෂණ කිහිපයක් හමු විය. ක්‍රියා කිරීමට පෙර නතර වන්න: මෙම "
        "පණිවිඩය මත පමණක් පදනම්ව ගෙවීම් කරන්න හෝ අංක බෙදා ගන්න එපා. ආයතනයේ "
        "නිල දුරකථන අංකය, වෙබ් අඩවිය හෝ යෙදුම හරහා ඉල්ලීම සත්‍යාපනය කරන්න.",
        "சந்தேகத்திற்குரிய அறிகுறிகள் சில கண்டறியப்பட்டன. செயல்படுவதற்கு முன் "
        "நிறுத்துங்கள்: இந்தச் செய்தியை மட்டும் நம்பிப் பணம் செலுத்தவோ "
        "குறியீடுகளைப் பகிரவோ வேண்டாம். நிறுவனத்தின் அதிகாரப்பூர்வ தொலைபேசி "
        "எண், இணையதளம் அல்லது செயலி மூலம் கோரிக்கையைச் சரிபார்க்கவும்.",
    ),
    "low": (
        "Few or no known scam indicators were found in this text. That does "
        "not prove the message is genuine -- still verify unexpected requests "
        "for money, codes or personal details through official channels.",
        "මෙම පාඨයේ දන්නා වංචා ලක්ෂණ ස්වල්පයක් හෝ කිසිවක් හමු නොවීය. එයින් "
        "පණිවිඩය සැබෑ එකක් බව ඔප්පු නොවේ -- මුදල්, අංක හෝ පෞද්ගලික විස්තර "
        "සඳහා අනපේක්ෂිත ඉල්ලීම් නිල මාර්ග හරහා තවමත් සත්‍යාපනය කරන්න.",
        "இந்த உரையில் அறியப்பட்ட மோசடி அறிகுறிகள் சிலவே அல்லது எதுவும் "
        "கண்டறியப்படவில்லை. அது செய்தி உண்மையானது என்பதை நிரூபிக்காது -- "
        "பணம், குறியீடுகள் அல்லது தனிப்பட்ட விவரங்களுக்கான எதிர்பாராத "
        "கோரிக்கைகளை அதிகாரப்பூர்வ வழிகளில் இன்னும் சரிபார்க்கவும்.",
    ),
    "insufficient_evidence": (
        "There is not enough text to assess. Please paste the full message "
        "(without sharing real OTPs or passwords) so its wording can be checked.",
        "ඇගයීමට ප්‍රමාණවත් පාඨයක් නැත. සැබෑ OTP හෝ මුරපද බෙදා නොගෙන, එහි "
        "වචන පරීක්ෂා කළ හැකි වන පරිදි සම්පූර්ණ පණිවිඩය අලවන්න.",
        "மதிப்பிடப் போதுமான உரை இல்லை. அதன் சொற்களைச் சரிபார்க்க முழுச் "
        "செய்தியையும் ஒட்டவும் (உண்மையான OTPகள் அல்லது கடவுச்சொற்களைப் "
        "பகிராமல்).",
    ),
}

# ---------------------------------------------------------------------------
# URL syntax analysis (never fetch the URL)
# ---------------------------------------------------------------------------

# Well-known URL-shortener hosts: they hide the real destination.
SHORTENER_HOSTS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "cutt.ly",
    "shorturl.at", "is.gd", "ow.ly", "buff.ly", "rebrand.ly", "s.id",
}

# Official domains for brands commonly impersonated in Sri Lanka.
# A host is official if it equals one of these or is a subdomain of one.
OFFICIAL_DOMAINS = {
    "dialog.lk", "mobitel.lk", "hutch.lk", "slt.lk", "boc.lk",
    "peoplesbank.lk", "sampath.lk", "combank.lk", "hnb.lk", "nsb.lk",
    "seylan.lk", "ndbbank.com", "gov.lk",
}

# Brand tokens that should only appear on the official domains above.
BRAND_TOKENS = [
    "dialog", "mobitel", "hutch", "peoplesbank", "sampath", "combank",
    "boc", "hnb", "nsb", "slt", "cbsl", "ird", "customs",
]

# Common lookalike / homoglyph-ish spellings (digit replacing a letter, etc.)
LOOKALIKE_SPELLINGS = [
    "dia1og", "dial0g", "mobite1", "m0bitel", "b0c", "peop1esbank",
    "sampathbank", "dialog-verify", "dialog-secure", "mobitel-verify",
    "boc-secure", "peoplesbank-verify", "hnb-secure", "bank-verify",
    "secure-bank", "bank-login",
]

# Finds http(s)://..., www.... and bare domains such as bit.ly/abc or
# dialog-verify.xyz/claim in the message text.
URL_RE = re.compile(
    r"(?:https?://|www\.)[^\s<>\"']+"
    r"|\b\d{1,3}(?:\.\d{1,3}){3}(?:/[^\s<>\"']*)?"
    r"|\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9][a-z0-9-]*)*"
    r"\.(?:com|lk|net|org|info|xyz|top|click|site|online|link|live|io|co|me|at|gy|ly)"
    r"(?:/[^\s<>\"']*)?",
    re.IGNORECASE,
)

IP_HOST_RE = re.compile(r"^\d{1,3}(?:\.\d{1,3}){3}$")


def _parse_url(raw: str) -> tuple[str, str]:
    """Return (scheme, host) for a URL-looking string, by syntax only."""
    url = raw.strip().rstrip(".,;:!?)\"'")
    scheme = ""
    to_parse = url
    if "://" in url:
        scheme = url.split("://", 1)[0].lower()
    else:
        # urlparse needs a scheme to find the host; "//host/path" works.
        to_parse = "//" + url
    host = (urlparse(to_parse).hostname or "").lower()
    return scheme, host


def _is_official_host(host: str) -> bool:
    return any(host == d or host.endswith("." + d) for d in OFFICIAL_DOMAINS)


def _url_indicators(text: str) -> list[dict]:
    """One indicator per suspicious URL trait type found in the text.

    Only the *text* of each URL is inspected. Nothing is fetched.
    """
    found: dict[str, dict] = {}

    def add(trait: str, matched: str, weight: int, en: str, si: str, ta: str) -> None:
        if trait not in found:  # each trait counts at most once
            found[trait] = {
                "category": "suspicious_url",
                "matched_text": matched,
                "weight": weight,
                "explanation_en": en,
                "explanation_si": si,
                "explanation_ta": ta,
            }

    for match in URL_RE.finditer(text):
        raw = match.group(0).rstrip(".,;:!?)\"'")
        scheme, host = _parse_url(raw)
        if not host:
            continue

        if host in SHORTENER_HOSTS or any(
            host.endswith("." + s) for s in SHORTENER_HOSTS
        ):
            add(
                "shortener", raw, 15,
                "A URL shortener hides the real destination of this link. Genuine banks/telecoms normally link to their own official domain.",
                "URL කෙටි කරන්නෙකු මෙම සබැඳියේ සැබෑ ගමනාන්තය සඟවයි. සැබෑ බැංකු/විදුලි සංදේශ ආයතන සාමාන්‍යයෙන් තම නිල වසමට සබැඳි කරයි.",
                "URL சுருக்கி இந்த இணைப்பின் உண்மையான இலக்கை மறைக்கிறது. உண்மையான வங்கிகள்/தொலைத்தொடர்பு நிறுவனங்கள் பொதுவாகத் தங்கள் அதிகாரப்பூர்வ டொமைனுக்கே இணைப்பு வழங்குகின்றன.",
            )

        if IP_HOST_RE.match(host):
            add(
                "ip_host", raw, 25,
                "The link uses a raw IP address instead of a domain name. Legitimate organisations almost never do this in customer messages.",
                "සබැඳිය වසම් නාමයක් වෙනුවට අමු IP ලිපිනයක් භාවිතා කරයි. නීත්‍යානුකූල ආයතන පාරිභෝගික පණිවිඩවල මෙය පාහේ කිසිවිටෙක නොකරයි.",
                "இணைப்பு டொமைன் பெயருக்குப் பதிலாக நேரடி IP முகவரியைப் பயன்படுத்துகிறது. சட்டப்பூர்வ நிறுவனங்கள் வாடிக்கையாளர் செய்திகளில் இதை கிட்டத்தட்ட ஒருபோதும் செய்வதில்லை.",
            )

        if "xn--" in host:
            add(
                "punycode", raw, 15,
                "The link domain uses punycode (xn--), which can disguise lookalike characters from other alphabets.",
                "සබැඳි වසම punycode (xn--) භාවිතා කරයි, එය වෙනත් අක්ෂර මාලාවල සමාන පෙනුමැති අක්ෂර සැඟවිය හැකිය.",
                "இணைப்பு டொமைன் punycode (xn--) ஐப் பயன்படுத்துகிறது; இது பிற எழுத்துகளிலுள்ள ஒத்த தோற்றமுடைய எழுத்துகளை மறைக்கக்கூடும்.",
            )

        if scheme == "http":
            add(
                "http", raw, 10,
                "The link uses insecure http:// instead of https://. Do not enter personal or banking details on such a page.",
                "සබැඳිය https:// වෙනුවට අනාරක්ෂිත http:// භාවිතා කරයි. එවැනි පිටුවක පෞද්ගලික හෝ බැංකු විස්තර ඇතුළත් නොකරන්න.",
                "இணைப்பு https:// க்குப் பதிலாகப் பாதுகாப்பற்ற http:// ஐப் பயன்படுத்துகிறது. அத்தகைய பக்கத்தில் தனிப்பட்ட அல்லது வங்கி விவரங்களை உள்ளிடாதீர்கள்.",
            )

        labels = host.split(".")
        if len(labels) >= 4 and not _is_official_host(host):
            add(
                "subdomains", raw, 10,
                "The link has an unusually long chain of subdomains, a trick used to make a fake site look official at a glance.",
                "සබැඳියට අසාමාන්‍ය ලෙස දිගු උපවසම් දාමයක් ඇත, ව්‍යාජ අඩවියක් නිල එකක් ලෙස පෙන්වීමට භාවිතා කරන උපක්‍රමයකි.",
                "இணைப்பில் அசாதாரணமாக நீண்ட துணை டொமைன்களின் தொடர் உள்ளது; போலி இணையதளத்தை அதிகாரப்பூர்வமானது போலக் காட்டப் பயன்படுத்தப்படும் தந்திரம் இதுவாகும்.",
            )

        # Lookalike brand domain: brand name present but not official,
        # or a known misspelling such as "dia1og" / "boc-secure".
        compact_host = host.replace("-", "").replace(".", "")
        has_brand = any(token in compact_host for token in BRAND_TOKENS)
        has_lookalike_spelling = any(s in host for s in LOOKALIKE_SPELLINGS)
        if (has_brand or has_lookalike_spelling) and not _is_official_host(host):
            add(
                "lookalike", raw, 25,
                "The link domain imitates a known bank/telecom brand but is not that organisation's official domain. Check the spelling carefully and use the official site/app instead.",
                "සබැඳි වසම ප්‍රසිද්ධ බැංකු/විදුලි සංදේශ සන්නාමයක් අනුකරණය කරයි, නමුත් එය එම ආයතනයේ නිල වසම නොවේ. අක්ෂර වින්‍යාසය හොඳින් පරීක්ෂා කර නිල අඩවිය/යෙදුම භාවිතා කරන්න.",
                "இணைப்பு டொமைன் அறியப்பட்ட வங்கி/தொலைத்தொடர்பு பிராண்டைப் போல நடிக்கிறது, ஆனால் அது அந்த நிறுவனத்தின் அதிகாரப்பூர்வ டொமைன் அல்ல. எழுத்துப்பிழையைக் கவனமாகச் சரிபார்த்து, அதற்குப் பதிலாக அதிகாரப்பூர்வ இணையதளம்/செயலியைப் பயன்படுத்தவும்.",
            )

    return list(found.values())


# ---------------------------------------------------------------------------
# Main analysis
# ---------------------------------------------------------------------------

def _is_insufficient(text: str) -> bool:
    """Too little text to judge: empty, <3 words, or <10 letters."""
    stripped = text.strip()
    if not stripped:
        return True
    words = stripped.split()
    letters = sum(1 for ch in stripped if ch.isalpha())
    return len(words) < 3 or letters < 10


def analyze_text(text: str, rules: list[dict]) -> dict:
    """Analyse ``text`` against active ``rules`` and return the result dict.

    ``rules`` items need: category, pattern (regex), weight,
    explanation_en, explanation_si, explanation_ta, active. Each rule matches at most once;
    the first matched fragment is reported as ``matched_text``.
    """
    if _is_insufficient(text):
        guidance_en, guidance_si, guidance_ta = GUIDANCE["insufficient_evidence"]
        return {
            "risk_category": "insufficient_evidence",
            "score": 0,
            "indicators": [],
            "guidance_en": guidance_en,
            "guidance_si": guidance_si,
            "guidance_ta": guidance_ta,
            "disclaimer": DISCLAIMER,
            "disclaimer_en": DISCLAIMER_EN,
            "disclaimer_si": DISCLAIMER_SI,
            "disclaimer_ta": DISCLAIMER_TA,
        }

    # Each rule matches at most once. Overlapping patterns in the same
    # category (e.g. English + Sinhala urgency, or two fee phrasings)
    # count once -- the heaviest match -- so one idea cannot inflate the
    # score several times. URL traits are the exception: each distinct
    # trait (shortener, IP host, lookalike, ...) adds its own weight.
    best_by_category: dict[str, dict] = {}
    for rule in rules:
        if not rule.get("active", True):
            continue
        try:
            match = re.search(rule["pattern"], text, re.IGNORECASE)
        except re.error:
            # A broken admin-supplied pattern must never crash analysis.
            continue
        if match:
            indicator = {
                "category": rule["category"],
                "matched_text": match.group(0),
                "weight": int(rule["weight"]),
                "explanation_en": rule["explanation_en"],
                "explanation_si": rule["explanation_si"],
                # Admin-created legacy rules may not have Tamil yet.
                "explanation_ta": rule.get("explanation_ta") or rule["explanation_en"],
            }
            existing = best_by_category.get(rule["category"])
            if existing is None or indicator["weight"] > existing["weight"]:
                best_by_category[rule["category"]] = indicator

    indicators = list(best_by_category.values())
    indicators.extend(_url_indicators(text))

    score = min(100, sum(i["weight"] for i in indicators))

    # Credential requests are high-confidence: a genuine bank/telecom will
    # never ask for an OTP/PIN/password by message, so force "high".
    if any(i["category"] == "credential_request" for i in indicators):
        score = max(score, 70)
        category = "high"
    elif score >= 50:
        category = "high"
    elif score >= 20:
        category = "moderate"
    else:
        category = "low"

    guidance_en, guidance_si, guidance_ta = GUIDANCE[category]
    return {
        "risk_category": category,
        "score": int(score),
        "indicators": indicators,
        "guidance_en": guidance_en,
        "guidance_si": guidance_si,
        "guidance_ta": guidance_ta,
        "disclaimer": DISCLAIMER,
        "disclaimer_en": DISCLAIMER_EN,
        "disclaimer_si": DISCLAIMER_SI,
        "disclaimer_ta": DISCLAIMER_TA,
    }
