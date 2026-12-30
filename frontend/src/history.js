// On-device check history (localStorage only).
//
// Privacy by design: an entry keeps the time, risk category, score and a
// short masked snippet -- never the full raw message. Digits and long
// tokens in the snippet are masked so OTPs/account numbers cannot linger
// in history. Nothing here ever leaves the device.

const HISTORY_KEY = 'scam-detector-history';
const MAX_ENTRIES = 20;
const SNIPPET_LENGTH = 60;

export function maskSnippet(text) {
  const collapsed = String(text ?? '').replace(/\s+/g, ' ').trim();
  const masked = collapsed
    .replace(/\d{3,}/g, (digits) => '•'.repeat(Math.min(digits.length, 8)))
    .replace(/https?:\/\/\S+/gi, '[link]')
    .replace(/\bwww\.\S+/gi, '[link]');
  return masked.length > SNIPPET_LENGTH
    ? `${masked.slice(0, SNIPPET_LENGTH)}…`
    : masked;
}

export function loadHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addHistoryEntry(text, result) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    at: new Date().toISOString(),
    risk_category: result.risk_category,
    score: result.score,
    offline: Boolean(result.offline),
    snippet: maskSnippet(text),
  };
  const next = [entry, ...loadHistory()].slice(0, MAX_ENTRIES);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Storage full/unavailable: history is a convenience, not critical.
  }
  return next;
}

export function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
  return [];
}
