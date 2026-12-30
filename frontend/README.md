# Scam Detector — Frontend

Bilingual (English / සිංහල) React + Vite + Tailwind CSS frontend for the
AI-Powered Sinhala and English Scam Message Detection and Awareness System.
Screenshot OCR runs in the browser with tesseract.js (`sin+eng`, lazy-loaded;
language data is downloaded from a CDN on first use).

## Commands

```bash
npm install     # install dependencies
npm run dev     # dev server on http://localhost:5173
npm run build   # production build into dist/
npm run preview # preview the production build
```

In development, Vite proxies `/analyze`, `/extract`, `/feedback`, `/admin`
and `/health` to the backend at `http://localhost:8000`, so start the
backend separately. The frontend always calls relative paths.

## Structure

- `src/App.jsx` — layout, language toggle, tabs, analyze/clear flow
- `src/i18n.js` — all UI strings (English + Sinhala), sample messages,
  indicator-category labels
- `src/api.js` — `POST /analyze` and `POST /feedback` helpers
- `src/components/ScreenshotUpload.jsx` — drag-and-drop upload, validation,
  preview, OCR with progress, editable extracted text
- `src/components/ResultCard.jsx` — risk badge/score, indicators, guidance,
  disclaimer
- `src/components/HighlightedText.jsx` — safe `<mark>` highlighting of
  matched fragments (no `dangerouslySetInnerHTML`)
- `src/components/FeedbackForm.jsx` — 1–5 star rating + comment
- `Dockerfile` / `nginx.conf` — multi-stage build served by nginx, which
  also proxies the API routes to `http://backend:8000`

## PWA, offline detection, Capacitor

The production build is an installable PWA (manifest + Workbox service
worker via vite-plugin-pwa) and includes an on-device port of the rule
engine (`src/detector/`) for offline analysis. JS rules are generated from
the Python seed rules — regenerate after editing them:

```bash
npm run generate-rules   # ../scripts/generate_js_rules.py
npm run check-parity     # JS detector == Python detector on all samples
npm run cap:sync         # build + sync into the Capacitor Android project
npm run cap:open         # open android/ in Android Studio (build the APK)
```

See the top-level README for phone-install and APK instructions.
