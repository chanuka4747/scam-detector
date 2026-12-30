// On-device (offline) port of backend/app/detector.py.
//
// This is a faithful line-by-line port of the Python rule engine so the
// installed PWA / phone app can analyze messages with no server and no
// internet, with identical scoring:
//   0–19 low · 20–49 moderate · 50–100 high (cap 100),
//   insufficient_evidence for empty/too-short text,
//   any credential-request match forces high (score >= 70).
//
// Rules, guidance and URL constants come from rules.generated.js, which is
// generated from the Python source of truth by
// scripts/generate_js_rules.py -- never edit them here by hand.
// Parity with Python is verified by:  npm run check-parity
//
// URLs are analyzed by syntax only and are NEVER fetched (FR08).

import { GENERATED } from './rules.generated.js';

const {
  rules: RULES,
  guidance: GUIDANCE,
  disclaimer: DISCLAIMER,
  disclaimerEn: DISCLAIMER_EN,
  disclaimerSi: DISCLAIMER_SI,
  disclaimerTa: DISCLAIMER_TA,
  shortenerHosts,
  officialDomains,
  brandTokens,
  lookalikeSpellings,
} = GENERATED;

const SHORTENER_HOSTS = new Set(shortenerHosts);
const OFFICIAL_DOMAINS = officialDomains;

// Same pattern as URL_RE in detector.py.
const URL_RE =
  /(?:https?:\/\/|www\.)[^\s<>"']+|\b\d{1,3}(?:\.\d{1,3}){3}(?:\/[^\s<>"']*)?|\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9][a-z0-9-]*)*\.(?:com|lk|net|org|info|xyz|top|click|site|online|link|live|io|co|me|at|gy|ly)(?:\/[^\s<>"']*)?/gi;

const IP_HOST_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;

// Return {scheme, host} for a URL-looking string, by syntax only.
// Mirrors _parse_url() in detector.py (urllib.parse.urlparse hostname).
function parseUrl(raw) {
  const url = raw.trim().replace(/[.,;:!?)\"']+$/, '');
  let scheme = '';
  let rest = url;
  const schemeEnd = url.indexOf('://');
  if (schemeEnd !== -1) {
    scheme = url.slice(0, schemeEnd).toLowerCase();
    rest = url.slice(schemeEnd + 3);
  } else if (rest.startsWith('//')) {
    rest = rest.slice(2);
  }
  // Host is everything up to the first /, ? or #; strip userinfo and port.
  let host = rest.split(/[/?#]/)[0] ?? '';
  if (host.includes('@')) host = host.slice(host.lastIndexOf('@') + 1);
  if (host.startsWith('[')) {
    const close = host.indexOf(']');
    host = close === -1 ? host : host.slice(1, close);
  } else if (host.includes(':')) {
    host = host.split(':')[0];
  }
  return { scheme, host: host.toLowerCase() };
}

function isOfficialHost(host) {
  return OFFICIAL_DOMAINS.some((d) => host === d || host.endsWith('.' + d));
}

// One indicator per suspicious URL trait type found in the text.
// Only the *text* of each URL is inspected. Nothing is fetched.
function urlIndicators(text) {
  const found = new Map(); // trait -> indicator, insertion order preserved

  const add = (trait, matched, weight, en, si, ta) => {
    if (!found.has(trait)) {
      // each trait counts at most once
      found.set(trait, {
        category: 'suspicious_url',
        matched_text: matched,
        weight,
        explanation_en: en,
        explanation_si: si,
        explanation_ta: ta,
      });
    }
  };

  for (const match of text.matchAll(URL_RE)) {
    const raw = match[0].replace(/[.,;:!?)\"']+$/, '');
    const { scheme, host } = parseUrl(raw);
    if (!host) continue;

    if (
      SHORTENER_HOSTS.has(host) ||
      [...SHORTENER_HOSTS].some((s) => host.endsWith('.' + s))
    ) {
      add(
        'shortener',
        raw,
        15,
        'A URL shortener hides the real destination of this link. Genuine banks/telecoms normally link to their own official domain.',
        'URL කෙටි කරන්නෙකු මෙම සබැඳියේ සැබෑ ගමනාන්තය සඟවයි. සැබෑ බැංකු/විදුලි සංදේශ ආයතන සාමාන්‍යයෙන් තම නිල වසමට සබැඳි කරයි.',
        'URL சுருக்கி இந்த இணைப்பின் உண்மையான இலக்கை மறைக்கிறது. உண்மையான வங்கிகள்/தொலைத்தொடர்பு நிறுவனங்கள் பொதுவாகத் தங்கள் அதிகாரப்பூர்வ டொமைனுக்கே இணைப்பு வழங்குகின்றன.',
      );
    }

    if (IP_HOST_RE.test(host)) {
      add(
        'ip_host',
        raw,
        25,
        'The link uses a raw IP address instead of a domain name. Legitimate organisations almost never do this in customer messages.',
        'සබැඳිය වසම් නාමයක් වෙනුවට අමු IP ලිපිනයක් භාවිතා කරයි. නීත්‍යානුකූල ආයතන පාරිභෝගික පණිවිඩවල මෙය පාහේ කිසිවිටෙක නොකරයි.',
        'இணைப்பு டொமைன் பெயருக்குப் பதிலாக நேரடி IP முகவரியைப் பயன்படுத்துகிறது. சட்டப்பூர்வ நிறுவனங்கள் வாடிக்கையாளர் செய்திகளில் இதை கிட்டத்தட்ட ஒருபோதும் செய்வதில்லை.',
      );
    }

    if (host.includes('xn--')) {
      add(
        'punycode',
        raw,
        15,
        'The link domain uses punycode (xn--), which can disguise lookalike characters from other alphabets.',
        'සබැඳි වසම punycode (xn--) භාවිතා කරයි, එය වෙනත් අක්ෂර මාලාවල සමාන පෙනුමැති අක්ෂර සැඟවිය හැකිය.',
        'இணைப்பு டொமைன் punycode (xn--) ஐப் பயன்படுத்துகிறது; இது பிற எழுத்துகளிலுள்ள ஒத்த தோற்றமுடைய எழுத்துகளை மறைக்கக்கூடும்.',
      );
    }

    if (scheme === 'http') {
      add(
        'http',
        raw,
        10,
        'The link uses insecure http:// instead of https://. Do not enter personal or banking details on such a page.',
        'සබැඳිය https:// වෙනුවට අනාරක්ෂිත http:// භාවිතා කරයි. එවැනි පිටුවක පෞද්ගලික හෝ බැංකු විස්තර ඇතුළත් නොකරන්න.',
        'இணைப்பு https:// க்குப் பதிலாகப் பாதுகாப்பற்ற http:// ஐப் பயன்படுத்துகிறது. அத்தகைய பக்கத்தில் தனிப்பட்ட அல்லது வங்கி விவரங்களை உள்ளிடாதீர்கள்.',
      );
    }

    const labels = host.split('.');
    if (labels.length >= 4 && !isOfficialHost(host)) {
      add(
        'subdomains',
        raw,
        10,
        'The link has an unusually long chain of subdomains, a trick used to make a fake site look official at a glance.',
        'සබැඳියට අසාමාන්‍ය ලෙස දිගු උපවසම් දාමයක් ඇත, ව්‍යාජ අඩවියක් නිල එකක් ලෙස පෙන්වීමට භාවිතා කරන උපක්‍රමයකි.',
        'இணைப்பில் அசாதாரணமாக நீண்ட துணை டொமைன்களின் தொடர் உள்ளது; போலி இணையதளத்தை அதிகாரப்பூர்வமானது போலக் காட்டப் பயன்படுத்தப்படும் தந்திரம் இதுவாகும்.',
      );
    }

    // Lookalike brand domain: brand name present but not official,
    // or a known misspelling such as "dia1og" / "boc-secure".
    const compactHost = host.replaceAll('-', '').replaceAll('.', '');
    const hasBrand = brandTokens.some((token) => compactHost.includes(token));
    const hasLookalikeSpelling = lookalikeSpellings.some((s) =>
      host.includes(s),
    );
    if ((hasBrand || hasLookalikeSpelling) && !isOfficialHost(host)) {
      add(
        'lookalike',
        raw,
        25,
        "The link domain imitates a known bank/telecom brand but is not that organisation's official domain. Check the spelling carefully and use the official site/app instead.",
        'සබැඳි වසම ප්‍රසිද්ධ බැංකු/විදුලි සංදේශ සන්නාමයක් අනුකරණය කරයි, නමුත් එය එම ආයතනයේ නිල වසම නොවේ. අක්ෂර වින්‍යාසය හොඳින් පරීක්ෂා කර නිල අඩවිය/යෙදුම භාවිතා කරන්න.',
        'இணைப்பு டொமைன் அறியப்பட்ட வங்கி/தொலைத்தொடர்பு பிராண்டைப் போல நடிக்கிறது, ஆனால் அது அந்த நிறுவனத்தின் அதிகாரப்பூர்வ டொமைன் அல்ல. எழுத்துப்பிழையைக் கவனமாகச் சரிபார்த்து, அதற்குப் பதிலாக அதிகாரப்பூர்வ இணையதளம்/செயலியைப் பயன்படுத்தவும்.',
      );
    }
  }

  return [...found.values()];
}

// Too little text to judge: empty, <3 words, or <10 letters.
function isInsufficient(text) {
  const stripped = text.trim();
  if (!stripped) return true;
  const words = stripped.split(/\s+/).filter(Boolean);
  const letters = (stripped.match(/\p{L}/gu) ?? []).length;
  return words.length < 3 || letters < 10;
}

function resultFor(category, score, indicators) {
  const guidance = GUIDANCE[category];
  return {
    risk_category: category,
    score,
    indicators,
    guidance_en: guidance.en,
    guidance_si: guidance.si,
    guidance_ta: guidance.ta,
    disclaimer: DISCLAIMER,
    disclaimer_en: DISCLAIMER_EN,
    disclaimer_si: DISCLAIMER_SI,
    disclaimer_ta: DISCLAIMER_TA,
  disclaimerEn: DISCLAIMER_EN,
  disclaimerSi: DISCLAIMER_SI,
  disclaimerTa: DISCLAIMER_TA,
  };
}

// Analyze `text` with the generated rules. Returns the same shape as
// POST /analyze on the backend.
export function analyzeTextOffline(text) {
  if (isInsufficient(text)) {
    return resultFor('insufficient_evidence', 0, []);
  }

  // Each rule matches at most once. Overlapping patterns in the same
  // category count once -- the heaviest match. URL traits are the
  // exception: each distinct trait adds its own weight.
  const bestByCategory = new Map();
  for (const rule of RULES) {
    if (rule.active === false) continue;
    let match;
    try {
      match = new RegExp(rule.pattern, 'i').exec(text);
    } catch {
      // A pattern this JS engine cannot compile (e.g. lookbehind on very
      // old Safari) must never crash analysis -- same policy as Python.
      continue;
    }
    if (match) {
      const indicator = {
        category: rule.category,
        matched_text: match[0],
        weight: Math.trunc(rule.weight),
        explanation_en: rule.explanation_en,
        explanation_si: rule.explanation_si,
        explanation_ta: rule.explanation_ta || rule.explanation_en,
      };
      const existing = bestByCategory.get(rule.category);
      if (!existing || indicator.weight > existing.weight) {
        bestByCategory.set(rule.category, indicator);
      }
    }
  }

  const indicators = [...bestByCategory.values(), ...urlIndicators(text)];
  let score = Math.min(
    100,
    indicators.reduce((sum, i) => sum + i.weight, 0),
  );

  // Credential requests are high-confidence: force "high".
  let category;
  if (indicators.some((i) => i.category === 'credential_request')) {
    score = Math.max(score, 70);
    category = 'high';
  } else if (score >= 50) {
    category = 'high';
  } else if (score >= 20) {
    category = 'moderate';
  } else {
    category = 'low';
  }

  return resultFor(category, Math.trunc(score), indicators);
}
