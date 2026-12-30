// API access with on-device offline fallback.
//
// Online path: POST /analyze on the FastAPI backend (rules can be updated
// by an admin there, FR12). If the backend is unreachable -- phone offline,
// server down, installed app with no connection -- analysis runs locally
// with the ported rule engine (src/detector/detector.js), which is verified
// to match the Python detector exactly (npm run check-parity).
// The result gains `offline: true` so the UI can show a badge.
//
// Relative paths: Vite dev proxy (and nginx in production) forward these
// to the backend, so no absolute backend URL is baked into the bundle.

import { analyzeTextOffline } from './detector/detector.js';
import { Capacitor } from '@capacitor/core';

// Native WebViews serve bundled assets from localhost. Only send messages
// to a backend explicitly configured for the Android build.
const native = Capacitor.isNativePlatform();
const apiBase = native ? import.meta.env.VITE_ANDROID_API_URL?.replace(/\/+$/, '') : '';
export const localOnly = import.meta.env.MODE === 'pages' || (native && !apiBase);

const ANALYZE_TIMEOUT_MS = 6000;

async function postJson(path, body, timeoutMs) {
  const controller = new AbortController();
  const timer = timeoutMs
    ? setTimeout(() => controller.abort(), timeoutMs)
    : null;
  try {
    const response = await fetch(apiBase + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Request to ${path} failed with status ${response.status}`);
    }
    return await response.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// Returns the analysis result; `offline` says where it was computed.
export async function analyzeMessage(text, language = 'en') {
  // Known-offline: don't wait for a fetch to fail.
  if (localOnly || navigator.onLine === false) {
    return { ...analyzeTextOffline(text), offline: true };
  }
  try {
    const data = await postJson('/analyze', { text, language }, ANALYZE_TIMEOUT_MS);
    return { ...data, offline: false };
  } catch {
    // Backend unreachable (offline, server down, timeout): analyze here.
    return { ...analyzeTextOffline(text), offline: true };
  }
}

const PENDING_FEEDBACK_KEY = 'scam-detector-pending-feedback';

function queueFeedback(rating, comment) {
  try {
    const pending = JSON.parse(localStorage.getItem(PENDING_FEEDBACK_KEY) ?? '[]');
    pending.push({ rating, comment });
    localStorage.setItem(PENDING_FEEDBACK_KEY, JSON.stringify(pending.slice(-20)));
  } catch {
    // Storage unavailable (private mode): feedback is best-effort.
  }
}

// Send any feedback queued while offline. Called on app start / reconnect.
export async function flushPendingFeedback() {
  if (localOnly) return;
  let pending = [];
  try {
    pending = JSON.parse(localStorage.getItem(PENDING_FEEDBACK_KEY) ?? '[]');
  } catch {
    return;
  }
  if (!pending.length) return;
  const remaining = [];
  for (const item of pending) {
    try {
      await postJson('/feedback', item, ANALYZE_TIMEOUT_MS);
    } catch {
      remaining.push(item);
    }
  }
  try {
    if (remaining.length) {
      localStorage.setItem(PENDING_FEEDBACK_KEY, JSON.stringify(remaining));
    } else {
      localStorage.removeItem(PENDING_FEEDBACK_KEY);
    }
  } catch {
    // ignore
  }
}

export async function submitFeedback(rating, comment) {
  if (localOnly) return { localOnly: true };
  try {
    return await postJson('/feedback', { rating, comment }, ANALYZE_TIMEOUT_MS);
  } catch {
    // Offline: queue it and report success -- it will be sent on reconnect.
    // (No message text is ever included in feedback.)
    queueFeedback(rating, comment);
    return { queued: true };
  }
}
