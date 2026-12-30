# AI-Powered Sinhala, Tamil and English Scam Message Detection and Awareness System

A trilingual (Sinhala / Tamil / English) web-based **decision-support prototype** that helps
users assess suspicious SMS and messaging-app messages. Paste a message or upload
a screenshot; the system extracts the text (OCR), lets you review and correct it,
detects suspicious indicators with a transparent weighted rule engine, and returns
a risk category with specific explanations in Sinhala, Tamil and English plus
safe next steps.

> **Tamil extension note:** the original proposal scope is Sinhala + English.
> Tamil UI, Tamil-script detection patterns, Tamil explanations/guidance,
> Tamil OCR and Tamil Android notifications were added afterwards as an
> extension beyond that proposal scope, in the same proposal stack.

**One codebase, phone + web:** the same React app is an installable
**Progressive Web App (PWA)** — install it on a phone home screen or use it in
any browser — and it keeps working **offline**, analyzing messages on the
device with a JavaScript port of the rule engine that is verified to match the
Python backend exactly. An optional **Capacitor** wrapper packages the same
build as a native Android APK. The Android app additionally offers opt-in
**SMS auto-detection**: when enabled, incoming SMS messages are checked on the
phone itself and suspicious ones raise a notification warning (see
"SMS auto-detection (Android app)" below). The app also includes full
About / Contact / Privacy / Help / Terms pages in all three languages, on web and
in the Android app. All of this stays within the proposal stack
(React + Tailwind frontend, Python FastAPI backend); the only native code is
the small Kotlin SMS-guard layer that Capacitor Android apps standardly use.

> This tool supports your judgment — it does **not** give a definitive verdict.
> A "low" result never means a message is safe.

| | |
|---|---|
| Student | G.M.C.D. Bandara |
| Registration | 2022/ICTS/47 |
| Module | TICT3153 – Software Engineering |
| Project | Individual project, ICT Expo 5.0 |

See [DEMO.md](DEMO.md) for a 2-minute ICT Expo demo script.

## Features (mapped to functional requirements)

| FR | Requirement | Implementation |
|---|---|---|
| FR01 | Accept Sinhala/English text | Text tab; detector patterns cover English, Sinhala script and romanized Sinhala (Singlish), plus Tamil script as an extension |
| FR02 | Screenshot upload + OCR | Drag-and-drop/picker; in-browser OCR (tesseract.js `tam+sin+eng`); backend `POST /extract` (Tesseract `tam+sin+eng`) where available |
| FR03 | Review/correct OCR output | Extracted text appears in an editable box before analysis |
| FR04 | Identify suspicious indicators | Weighted rule engine: urgency, advance payment, credential/OTP requests, prize/lottery, impersonation, suspicious URL traits |
| FR05 | Risk category | `low` / `moderate` / `high` / `insufficient_evidence` |
| FR06 | Show contributing indicators | Each indicator lists category, matched fragment (highlighted in the message), weight and trilingual explanation |
| FR07 | Safe guidance | Category-specific trilingual guidance (verify via official channels, never share OTPs, …) |
| FR08 | Never open user URLs | URLs are analyzed by syntax only — never fetched |
| FR09 | Sinhala + English UI | Full UI toggle (EN / සිංහල / தமிழ்); proposal languages plus Tamil extension, all strings in all three languages |
| FR10 | Clear submitted content | Clear button resets text, image, result and feedback |
| FR11 | Optional feedback | 1–5 star rating + comment (`POST /feedback`) |
| FR12 | Admin manages rules | API-key-protected `/admin/rules` CRUD; edits affect analysis immediately; admins never see user submissions |

### Beyond the FR list (same proposal stack)

- **Installable PWA** — web app manifest + service worker (vite-plugin-pwa /
  Workbox). Install prompt in-app; app shell precached for offline opening.
- **On-device offline detection** — when the backend is unreachable, analysis
  runs locally (`frontend/src/detector/`) with identical scoring; the UI shows
  an "Offline mode — analyzed on your device" badge. JS rules are generated
  from the Python seed rules, never hand-copied.
- **Check history (on-device only)** — time, risk, score and a short masked
  snippet (digits/links masked); never the full message; clearable.
- **Share / copy result summary**, **dark mode**, mobile-first layout with
  large tap targets and safe-area spacing.
- **Capacitor Android wrapper** — same React build as a native APK
  (`lk.ac.ict.scamdetector`); see "Android APK (Capacitor)" below.
- **SMS auto-detection (Android app, opt-in)** — incoming SMS are analyzed
  on-device by a Kotlin port of the rule engine (rules generated from the
  Python seed rules); moderate/high-risk messages raise a trilingual
  notification and are listed as warnings in the app. Off by default;
  nothing is uploaded; full messages are never stored.
- **Complete app pages** — About Us, Contact, Privacy Policy, Help/FAQ and
  Terms/Disclaimer, trilingual, in the web/PWA build, the Android app and
  the single-file demo. Minimal interface — one job per screen, plain background,
hairline dividers, generous spacing: slim app bar,
  Home/History/About/Contact bottom navigation on mobile and top tabs on
  desktop (Privacy/Help/Terms in the footer).

## Architecture

For an Android debug build on Windows, install JDK 21+, Android SDK Platform
37 and Build Tools 36, then set `ANDROID_HOME`. From `frontend`, run
`npm ci` followed by `npm run android:debug`. The APK is generated in
`android/app/build/outputs/apk/debug/`.

Android uses local analysis by default. To enable server rules and feedback,
set `VITE_ANDROID_API_URL` to the HTTPS FastAPI base URL before building.
Include `https://localhost` in the backend's `CORS_ORIGINS` list for the
Capacitor WebView. With this setting, manual checks send text to that server.
SMS monitoring runs locally.

```
User ──► React + Tailwind UI (Vite)  ── installable PWA + Capacitor Android
            │  paste text / screenshot ─► tesseract.js OCR (tam+sin+eng) ─► user corrects text
            ├─ online ──► FastAPI backend (below)
            └─ offline ─► on-device JS detector (generated from the Python
                          rules; parity-checked, identical scoring)
         FastAPI backend
            ├─ POST /analyze   weighted rule engine (rules from DB) + URL-syntax analysis
            ├─ POST /extract   server OCR (Tesseract tam+sin+eng) when available
            ├─ POST /feedback  stored feedback (no message text)
            └─ /admin/rules    rule CRUD (X-API-Key)
            ▼
         SQLite (prototype) — rules + feedback only.
         Production design: PostgreSQL (see docker-compose.yml).
```

Raw messages and screenshots are **not stored**. Uploads are validated
(PNG/JPEG/WebP, max 5 MB, magic-byte check) and processed in memory.

## How detection and scoring work

- 29 seeded rules (regex, case-insensitive) across categories: `urgency`,
  `advance_payment`, `credential_request`, `prize_lottery`, `impersonation`,
  `suspicious_job_offer`, `suspicious_link`, plus Sri Lanka-specific patterns
  (bank account frozen, courier/customs fee, Dialog/Mobitel prize, job
  registration fee, loan approval fee). Patterns cover English, Singlish
  (e.g. *salli ewanna*, *ikmanata*, *dinna*, *bankuwa*), Sinhala script
  (e.g. මුදල් එවන්න, ඉක්මනින්, ගිණුම අත්හිටුවා) and Tamil script (e.g.
  பணத்தை அனுப்பவும், உடனடியாக, வங்கிக் கணக்கு முடக்கப்பட்டுள்ளது). Tamil
  patterns require scam context (request verb, named upfront fee, prize-win
  claim, account threat, etc.), so a genuine Tamil OTP warning using
  வேண்டாம் ("do not") does not fire the credential rule.
- URL traits are scored separately, syntax only: shorteners (bit.ly, tinyurl…),
  IP-address hosts, lookalike brand domains (e.g. `boc-secure.xyz` vs official
  `boc.lk`), punycode (`xn--`), `http://`, excessive subdomains.
- Credential requests require a request verb (*send/share/enter…* + OTP/PIN/
  password), so a genuine *"Your OTP is 482913. Do not share it"* does **not**
  fire. Any credential-request match forces **high** risk (score ≥ 70).
- Score = sum of matched weights (same-category overlaps count once), capped
  at 100. **0–19 low · 20–49 moderate · 50–100 high.** Empty/too-short/
  unreadable input returns `insufficient_evidence` instead of guessing.

## Setup

### Option A — Docker (recommended for the demo machine)

```bash
docker compose up --build
# Frontend: http://localhost:5173
# Backend:  http://localhost:8000  (API docs at /docs)
```

The backend image installs `tesseract-ocr` + `tesseract-ocr-sin` + `tesseract-ocr-tam`, so server-side
OCR (`POST /extract`) works in this deployment. Set `ADMIN_API_KEY` in your
environment before any non-local use.

### Option B — Run locally without Docker

Backend (Python 3.12+):

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env        # set ADMIN_API_KEY
.venv/bin/uvicorn app.main:app --reload --port 8000
```

Frontend (Node 20+), in a second terminal:

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173 (proxies API to :8000)
```

Without a local Tesseract binary, `POST /extract` returns HTTP 503 with a clear
message; the UI's in-browser OCR (tesseract.js) still works — it downloads
Tamil/Sinhala/English language data from a CDN on first use. Adding Tamil
does not change the JS bundle (the language set is just `tam+sin+eng`); the
extra Tamil language data is downloaded on first OCR use and then cached by
the service worker for offline use, so run it once with
internet access before an offline demo.

## Install on a phone (PWA) + use on the web

The production build is an installable Progressive Web App. Serve it over
**HTTPS** (or `localhost` for testing — browsers only allow installation and
service workers in secure contexts), then:

- **Android (Chrome):** open the site, tap **Install app** in the banner (or
  the ⋮ menu → *Install app* / *Add to Home screen*). The app gets its own
  icon, opens full-screen, and works offline.
- **iPhone (Safari):** tap **Share → Add to Home Screen**.
- **Desktop (Chrome/Edge):** use the install icon in the address bar.
- **Web:** just open the URL — nothing to install.

To try it locally: `cd frontend && npm run build && npm run preview`, open
http://localhost:4173, and install from there. (The Vite *dev* server does
not register the service worker; use the production build/preview or Docker.)

### Offline mode

After the first load, the service worker precaches the app shell, so the
installed app opens with no connection. Analysis then runs **on the device**
with `frontend/src/detector/detector.js` — a port of the Python engine whose
rules are generated from `backend/app/seed_rules.py`
(`scripts/generate_js_rules.py`) and verified identical on all 49 sample
messages (`cd frontend && npm run check-parity`: same risk category **and**
score). The result shows an "Offline mode — analyzed on your device" badge;
when the backend is reachable it is used instead ("Analyzed by the server"),
so admin rule updates (FR12) still apply online. Feedback submitted offline
is queued on the device and sent when connectivity returns. Screenshot OCR
(tesseract.js) also works offline after its first online use, because the
service worker runtime-caches the CDN worker/language files.

Note: the backend seeds its SQLite rules table only on first creation (so
admin deletions persist), with one exception: a one-time `tamil_v1` migration
adds the `explanation_ta` column, backfills Tamil explanations and inserts
the Tamil seed rules into pre-Tamil databases exactly once. After other edits
to `backend/app/seed_rules.py`, delete `backend/scam_detector.db` and restart
the backend to reseed, otherwise the server keeps the older rules while
offline analysis uses the new ones.

Note: offline analysis uses the *seed* rules baked into the build. If an
admin changes rules on the server, offline devices keep the built-in rules
until a new frontend build is deployed — regenerate with
`backend/.venv/bin/python scripts/generate_js_rules.py` after editing rules.

## Android APK (Capacitor, optional)

The same React build is wrapped as a native Android app with Capacitor
(`frontend/capacitor.config.ts`, appId `lk.ac.ict.scamdetector`, app name
"Scam Detector"; the `frontend/android/` project is already generated and
`npx cap sync` verified). Inside the APK there is no backend URL, so analysis
uses the on-device detector — the phone app is fully functional offline.

Building the APK needs **Android Studio** (which provides the JDK + Android
SDK; no prebuilt APK is included — build it on your machine). The pre-Tamil
Kotlin sources were compile-checked during earlier development; the Tamil
Kotlin changes (generated rules, `explanationTa`, Tamil notification text)
were code-reviewed and `npx cap sync android` verified, but no JDK/Android
SDK is available in the current environment, so the full Gradle APK build
and Kotlin compilation must still be done in Android Studio:

```bash
cd frontend
npm install
npm run cap:sync     # production build + copy into android/
npm run cap:open     # opens the project in Android Studio
```

In Android Studio: let Gradle sync finish, then **Run ▶** on a connected
phone/emulator, or **Build → Build App Bundle(s) / APK(s) → Build APK(s)**
and install `android/app/build/outputs/apk/debug/app-debug.apk` on the phone
(allow "install from unknown sources" for a debug APK). For a release build,
use **Build → Generate Signed App Bundle / APK** with your own keystore.

## SMS auto-detection (Android app)

> **Proposal scope note:** the original proposal deliberately put automatic
> monitoring of private messages out of scope and listed a mobile app as a
> future enhancement. SMS auto-detection implements that future enhancement
> as an **extension** — it is opt-in, on-device only, and can be discussed
> with the lecturer as beyond-proposal work. The proposal-scope system
> (manual paste/screenshot checking) is unchanged.

When the user turns on **SMS auto-detection** in the Android app and grants
the SMS permission, every incoming SMS is checked **on the phone itself**
(no server, no internet needed):

1. `SmsReceiver` (Kotlin `BroadcastReceiver` for
   `android.provider.Telephony.SMS_RECEIVED`) assembles multipart messages
   per sender. It never blocks or modifies the SMS — the normal messaging
   app receives it as usual.
2. `ScamDetector.kt` — a Kotlin port of the Python rule engine whose rules
   are generated from `backend/app/seed_rules.py` by
   `scripts/generate_kotlin_rules.py` (same scoring bands, credential
   override and URL-syntax traits; URLs are never fetched) — scores the
   message.
3. **Moderate/high risk:** a trilingual notification ("Possible scam SMS" /
   "විය හැකි වංචා SMS එකක්" / "மோசடி SMS ஆக இருக்கலாம்", in the language
   selected in the app) warns the
   user not to send money or share OTP/PIN codes; tapping it opens the app.
   The warning is also listed in the app's SMS auto-detection panel.
   **Low risk:** nothing happens — no notification, nothing stored.

Privacy: analysis is on-device only and nothing is uploaded. For warnings,
only the sender, time, risk category, score and a short masked snippet
(digits/links masked) are kept on the phone — never the full message.
Auto-detection is **off by default**, can be turned off anytime, and the
warnings list can be cleared in the app.

Permissions: `RECEIVE_SMS` (runtime, requested when enabling) and
`POST_NOTIFICATIONS` (runtime on Android 13+; on older Android versions
notifications need no permission). If notifications are denied, warnings
are still listed inside the app.

### Build, install and test the APK

```bash
cd frontend
npm install
npm run cap:sync     # production build + copy into android/
npm run cap:open     # opens the project in Android Studio
```

In Android Studio: let Gradle sync finish (AGP 9 compiles the Kotlin
sources with its built-in Kotlin support — no extra plugin needed), then
**Run ▶** on a connected phone with USB debugging, or **Build → Build
App Bundle(s) / APK(s) → Build APK(s)** and install
`android/app/build/outputs/apk/debug/app-debug.apk` on the phone (allow
"install from unknown sources" for a debug APK).

To test auto-detection:

- **Real phone:** open the app, turn on SMS auto-detection in its panel and
  grant the permissions, then have someone (or another phone) send a
  scam-like SMS, e.g. *"URGENT: Your bank account has been frozen. Verify
  now at https://bit.ly/verify-acc-now and enter your PIN within 24
  hours."* A high-risk notification should appear within seconds. A normal
  message (e.g. an appointment reminder) should produce no notification.
- **Emulator:** with the app installed and auto-detection enabled, use the
  emulator's extended controls (⋯ → Phone) to send a test SMS, or from a
  terminal: `adb emu sms send +94770000000 "URGENT: your account has been
  frozen, send your OTP now"` (the emulator console may require
  `adb emu` auth token setup; the extended-controls UI is simpler).

**Play Store limitation:** Google Play restricts `RECEIVE_SMS` to apps
whose core function requires it (default SMS handlers, etc.) and requires a
permissions declaration/review. This build is therefore intended for
**demo/sideload installation** (ICT Expo, direct APK install), not Play
Store distribution as-is.


## API

| Endpoint | Description |
|---|---|
| `GET /health` | `{"status":"ok"}` |
| `POST /analyze` | `{text, language?: "en"\|"si"\|"ta"}` → `{risk_category, score, indicators[] (with `explanation_en/si/ta`), guidance_en, guidance_si, guidance_ta, disclaimer, disclaimer_en, disclaimer_si, disclaimer_ta}` |
| `POST /extract` | multipart image → `{text}`; 413 too large, 415 unsupported, 503 OCR unavailable |
| `POST /feedback` | `{rating: 1–5, comment?}` → `{id, message}` |
| `GET/POST /admin/rules` | list / create rules (header `X-API-Key`) |
| `PUT/DELETE /admin/rules/{id}` | update / delete a rule |

## Testing and evaluation

```bash
cd backend
.venv/bin/python -m pytest -q     # 44 tests, all passing
.venv/bin/python evaluate.py      # metrics on data/sample_messages.json
cd ../frontend && npm run build   # production build check (PWA manifest + SW)
npm run check-parity              # JS detector == Python detector, 49/49
```

Tests cover rule matching in English/Sinhala/Singlish/Tamil (including the
Tamil prize sample scoring high, the Tamil credential override, and
legitimate Tamil OTP/balance messages scoring low), scoring boundaries
(19/20, 49/50), the credential-request override, URL traits, insufficient
evidence, upload validation (413/415/503), feedback validation, and admin
auth/CRUD including an edited rule changing `/analyze` output. The full
Gradle APK build is done in Android Studio (see above); no JDK/Android SDK
is available in the current environment to compile the Tamil Kotlin changes
here.

### Evaluation results (actual run)

Dataset: `data/sample_messages.json` — **49 hand-written, synthetic labeled
messages** (28 scam / 21 legitimate; English 19, Sinhala script 11, Singlish
11, Tamil 8).
Prediction rule: scam if category is `moderate` or `high`.

```
TP=27  FN=1  FP=1  TN=20
Precision 0.964 · Recall 0.964 · F1 0.964 · False-positive rate 0.048 · Accuracy 0.959
en:       n=19  precision 0.900  recall 0.900  F1 0.900
si:       n=11  precision 1.000  recall 1.000  F1 1.000
singlish: n=11  precision 1.000  recall 1.000  F1 1.000
ta:       n=8   precision 1.000  recall 1.000  F1 1.000
```

The two errors are deliberately hard cases kept in the set: a subtle
impersonation message with no explicit ask (missed, score 0) and a genuine-style
Mobitel bill reminder whose brand + payment wording scores 50 (false positive).
**Honest limitation:** this is a small synthetic dataset written alongside the
rules, so these numbers show behaviour on known patterns — they are *not* a
real-world accuracy claim. A larger, independently collected labeled dataset is
needed for meaningful evaluation (proposal §16–17).

## Privacy and security

- Raw message text and screenshots are never stored; only feedback and
  admin-managed rules persist. Analysis logs, if enabled later, must stay
  non-sensitive (proposal §13).
- SMS auto-detection (Android, opt-in) analyzes incoming SMS on-device
  only; nothing is uploaded, and warnings keep only sender/time/risk/score
  plus a masked snippet on the phone. See the in-app Privacy Policy page.
- User-supplied URLs are never opened or fetched (FR08).
- The system never asks for passwords, OTPs or banking credentials; the UI
  warns users not to submit them.
- Uploads: MIME + magic-byte validation, 5 MB limit, in-memory processing.
- Admin endpoints require `X-API-Key` (`ADMIN_API_KEY` env var; the
  `dev-admin-key` default is for local development only — change it).
- CORS is restricted to the local frontend origins by default.

## Limitations

- Rule-based detection misses novel phrasings and subtle social engineering;
  genuine messages with brand + payment wording can false-positive.
- Sinhala/Tamil OCR accuracy varies with font/image quality — hence mandatory
  user correction (FR03) and the `insufficient_evidence` outcome.
- Browser OCR needs internet on first use (CDN language data, then cached by
  the service worker); server OCR needs the Docker image or a host Tesseract
  install.
- PWA installation requires HTTPS (or localhost). Offline analysis uses the
  seed rules built into the frontend; server-side admin rule changes apply
  only to online analysis until the frontend is rebuilt.
- The Capacitor APK must be built with Android Studio on a machine with the
  JDK/Android SDK; no prebuilt APK is included. SMS auto-detection works
  only in that Android APK (not in the browser/PWA), only for SMS (not
  WhatsApp/Messenger), and its `RECEIVE_SMS` permission makes Play Store
  distribution restricted — demo/sideload use (see above).
- Contact page: the email shown is the app owner's; the phone number is a
  placeholder (`frontend/src/components/appInfo.js`) to replace with a real
  number if wanted.
- Admin auth is a single shared API key (prototype-grade).
- SQLite is used for the prototype; PostgreSQL is the production design.

## Future work

Larger independently labeled Sinhala/Singlish/Tamil dataset and threshold
calibration; optional ML classifier alongside the explainable rules; verified
public scam-awareness feeds; on-device OCR; usability evaluation with
representative users (SUS questionnaire, proposal §17); Play Store-compliant
distribution of the Android app (SMS permission declaration).

## Project structure

```
scam-detector/
├── backend/            FastAPI app, rule engine, tests, evaluate.py, Dockerfile
├── frontend/           React + Vite + Tailwind PWA (installable, offline),
│                       src/detector/ on-device engine, src/components/pages/
│                       About/Contact/Privacy/Help/Terms, capacitor.config.ts,
│                       android/ Capacitor project (Kotlin SMS guard in
│                       app/src/main/kotlin/.../scamdetector/), Dockerfile
├── scripts/            generate_js_rules.py (Python rules -> JS + parity data),
│                       generate_kotlin_rules.py (Python rules -> Kotlin),
│                       build_demo.py (single-file offline demo HTML)
├── data/               sample_messages.json (labeled evaluation set)
├── docker-compose.yml  backend + frontend (+ optional PostgreSQL, commented)
├── DEMO.md             2-minute ICT Expo demo script
└── README.md
```
