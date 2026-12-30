# ICT Expo 5.0 — 2-Minute Demo Script

**Project:** AI-Powered Sinhala, Tamil and English Scam Message Detection and Awareness System
**Student:** G.M.C.D. Bandara (2022/ICTS/47) · TICT3153 Software Engineering

## Before you start

- Start the backend and frontend (see README), or `docker compose up --build`.
- Open http://localhost:5173. Keep a sample scam screenshot ready on the desktop
  (any SMS-style image; do **not** use a real malicious link).
- If the venue has no internet, note that browser OCR (tesseract.js) downloads
  Tamil/Sinhala/English language data on first use — run it once beforehand so it is
  cached, or use the Docker backend OCR (`POST /extract`).
- **Install + offline (show this!):** beforehand, open the production build
  (`npm run build && npm run preview`, or Docker) on your phone over the same
  network/HTTPS and install the PWA (Android Chrome: *Install app*; iPhone
  Safari: *Share → Add to Home Screen*). At the expo you can then open the
  installed app, switch the phone to airplane mode, and still analyze a
  message — the badge reads "Offline mode — analyzed on your device".
- **SMS auto-detection (Android APK, show this too!):** build and install the
  APK beforehand (README → "SMS auto-detection"), open the app, turn on
  **SMS auto-detection** and grant the SMS + notification permissions. Have a
  second phone ready to send a scam-like test SMS during the demo (never a
  real malicious link). Note this is the proposal's future-enhancement
  extension — say so if asked about scope.

## Script (≈2 minutes)

**0:00 – Problem (20 s)**
"Many people in Sri Lanka receive SMS and WhatsApp messages that imitate banks,
telecom companies or courier services. The message creates urgency and asks for
money or an OTP. Sinhala- and Tamil-speaking users may not get clear explanations of *why*
a message looks suspicious. My system is a trilingual decision-support tool
(Tamil added as an extension beyond the proposal's Sinhala + English scope)
that
explains the warning signs — it never opens the link and never gives a final
verdict."

**0:20 – English scam sample (30 s)**
Click the **English scam** sample button, then **Analyze**.
Point out: risk category **High**, the score, and each indicator — impersonation
("account frozen"), urgency ("within 24 hours"), and the suspicious shortened
link. Show the matched fragments highlighted in the message. Read one
explanation aloud, then the safe guidance: verify through the bank's official
number, never share an OTP.

**0:50 – Sinhala / Singlish / Tamil + language toggle (30 s)**
Switch the interface to **Sinhala**. Click the **Singlish scam** sample
(prize + advance payment in romanized Sinhala), analyze, and show that the
explanations and guidance appear in Sinhala. Then switch to **Tamil**, click
the **Tamil scam** sample (Dialog prize + upfront registration fee), analyze,
and show the Tamil explanations and guidance. Emphasize: detection covers
English, Sinhala script, Singlish and Tamil script, because real messages
mix them; Tamil is an extension beyond the proposal scope.

**1:20 – Screenshot + OCR correction (25 s)**
Open the **Upload screenshot** tab, drop in the prepared screenshot. Show the
extracted text appearing in an editable box: "OCR is not perfect, especially
for Sinhala/Tamil, so the user reviews and corrects the text before analysis — that
is functional requirement FR03." Fix one word, analyze, show the result.

**1:35 – Phone install + offline (15 s)**
Show the installed app icon on your phone, open it in airplane mode, analyze
the Singlish sample: "Same React codebase as the web app, installed as a PWA.
Offline, the rule engine runs on the device — generated from the Python rules
and parity-checked, so the score is identical. A Capacitor wrapper can also
package it as an Android APK."

**1:35 – SMS auto-detection + app pages (20 s, Android APK)**
With the APK open and auto-detection on, have the second phone send:
*"URGENT: Your bank account has been frozen. Verify now at
https://bit.ly/verify-acc-now and enter your PIN within 24 hours."*
Within seconds a **"Possible scam SMS"** notification appears; tap it to open
the app and show the warning listed with sender, risk and masked snippet.
Say: "The same rule engine, ported to Kotlin, checks incoming SMS on the
phone itself — nothing is uploaded and the full message is never stored.
This implements the proposal's future-enhancement mobile app as an
extension." Then swipe through the bottom navigation: **Home, History,
About, Contact** (Privacy/Help/Terms are in the footer) — the complete
trilingual app, same on web and phone.

**1:55 – Legitimate message + honesty (10 s)**
Click the **legitimate** sample, analyze: **Low** risk, few or no indicators.
Stress: "Low never means *safe* — the disclaimer says this supports your
judgment, it does not replace it. If evidence is too little, the system says
*insufficient evidence* instead of guessing."

## Likely questions — short answers

- **Is it really "AI"?** The MVP uses a transparent weighted rule engine so
  every result is explainable. The architecture leaves room for an ML classifier
  later; rules are the auditable baseline (proposal §14).
- **Does it open the link?** Never. URLs are analyzed by syntax only —
  shorteners, IP hosts, lookalike domains, punycode (FR08).
- **What data is stored?** Raw messages and screenshots are not stored.
  Only optional feedback and admin-managed rules are persisted (SQLite in the
  prototype; PostgreSQL in the production design).
- **How accurate is it?** Report the evaluation numbers from the README and
  state the limitation plainly: a small, synthetic, labeled dataset — a
  starting point, not a real-world accuracy claim.
- **Can rules be updated?** Yes — an admin API (API-key protected) manages
  rules without viewing user submissions (FR12); edits affect analysis
  immediately. Demo with `curl` if asked.
- **What if OCR fails?** The user can always type or correct the text manually;
  unreadable input returns *insufficient evidence*, not a guess.
- **Does it monitor my messages?** Only in the Android app, only if the user
  turns on SMS auto-detection and grants the SMS permission — and even then
  checking happens on the phone, nothing is uploaded, and only a masked
  snippet of warnings is kept. The proposal-scope web system never monitors
  anything; auto-detection is the future-enhancement extension.
- **Can it go on the Play Store?** Not as-is: Play restricts the
  `RECEIVE_SMS` permission. This build is for demo/sideload installation;
  the PWA version needs no such permission.
