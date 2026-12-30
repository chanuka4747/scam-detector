import { useEffect, useRef, useState } from 'react';
import HighlightedText from './HighlightedText.jsx';
import FeedbackForm from './FeedbackForm.jsx';
import { localOnly } from '../api.js';
import Icon, { categoryIcon } from './icons.jsx';
import { indicatorCategoryLabel } from '../i18n.js';

const CATEGORY_STYLES = {
  low: {
    word: 'text-green-700 dark:text-green-300',
    badge:
      'bg-green-100 text-green-900 ring-green-600/50 dark:bg-green-500/15 dark:text-green-200 dark:ring-green-400/40',
    icon: 'shieldCheck',
    iconWrap: 'bg-green-600',
    gauge: ['#4ade80', '#059669'],
    note: 'bg-green-50 text-green-900 ring-green-300/70 dark:bg-green-500/10 dark:text-green-200 dark:ring-green-400/30',
  },
  moderate: {
    word: 'text-amber-700 dark:text-amber-300',
    badge:
      'bg-amber-100 text-amber-900 ring-amber-600/50 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-400/40',
    icon: 'alertTriangle',
    iconWrap: 'bg-amber-600',
    gauge: ['#fbbf24', '#ea580c'],
    note: 'bg-amber-50 text-amber-900 ring-amber-300/70 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-400/30',
  },
  high: {
    word: 'text-red-700 dark:text-red-300',
    badge:
      'bg-red-100 text-red-900 ring-red-600/50 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-400/40',
    icon: 'alertTriangle',
    iconWrap: 'bg-red-600',
    gauge: ['#f87171', '#be123c'],
    note: 'bg-red-50 text-red-900 ring-red-300/70 dark:bg-red-500/10 dark:text-red-200 dark:ring-red-400/30',
  },
  insufficient_evidence: {
    word: 'text-slate-700 dark:text-slate-300',
    badge:
      'bg-slate-200 text-slate-800 ring-slate-500/50 dark:bg-slate-500/15 dark:text-slate-200 dark:ring-slate-400/40',
    icon: 'info',
    iconWrap: 'bg-slate-500',
    gauge: ['#94a3b8', '#475569'],
    note: 'bg-slate-100 text-slate-800 ring-slate-300/80 dark:bg-slate-500/10 dark:text-slate-200 dark:ring-slate-400/30',
  },
};

// Circular risk gauge with an animated arc + count-up score.
function RiskGauge({ score, styles, label }) {
  const [shown, setShown] = useState(0);
  const frameRef = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduced || score === 0) {
      setShown(score);
      return undefined;
    }
    const start = performance.now();
    const duration = 1000;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(Math.round(score * eased));
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [score]);

  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - shown / 100);

  return (
    <div className="relative mx-auto h-44 w-44 shrink-0 sm:mx-0">
      <svg
        viewBox="0 0 168 168"
        className="relative h-full w-full -rotate-90"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
      >
        <defs>
          <linearGradient id="risk-gauge-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={styles.gauge[0]} />
            <stop offset="100%" stopColor={styles.gauge[1]} />
          </linearGradient>
        </defs>
        <circle
          cx="84"
          cy="84"
          r={radius}
          fill="none"
          strokeWidth="14"
          className="stroke-slate-200/90 dark:stroke-white/10"
        />
        <circle
          cx="84"
          cy="84"
          r={radius}
          fill="none"
          stroke="url(#risk-gauge-gradient)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.12s linear' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-extrabold tabular-nums tracking-tight text-slate-900 dark:text-white">
          {shown}
        </span>
        <span className="mt-0.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
          / 100
        </span>
        <span className="mt-1 px-4 text-center text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {label}
        </span>
      </div>
    </div>
  );
}

export default function ResultCard({ result, analyzedText, lang, t, onNewCheck }) {
  const category = CATEGORY_STYLES[result.risk_category]
    ? result.risk_category
    : 'insufficient_evidence';
  const styles = CATEGORY_STYLES[category];
  const rawScore = Number(result.score);
  const score = Number.isFinite(rawScore)
    ? Math.min(100, Math.max(0, Math.round(rawScore)))
    : 0;
  const indicators = Array.isArray(result.indicators) ? result.indicators : [];
  const guidance =
    result[`guidance_${lang}`] || result.guidance_en || result.guidance_si;

  const [copied, setCopied] = useState(false);

  const summary = `${t.resultSummary(t.riskCategories[category], score)} ${t.indicatorsFoundCount(indicators.length)}.`;

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: t.shareTitle, text: summary });
        return;
      } catch {
        // User cancelled the share sheet: fall through to copy.
      }
    }
    handleCopy();
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable (permissions): nothing sensible to do.
    }
  }

  return (
    <section aria-live="polite" className="animate-fade-slide">
      <h2 className="sr-only">{t.resultTitle}</h2>

      {/* One clear answer first: gauge + risk word, nothing else. */}
      <div className="flex flex-col items-center pt-2 text-center">
        <RiskGauge score={score} styles={styles} label={t.riskScore} />
        <p className={`mt-6 text-3xl font-bold tracking-tight ${styles.word}`}>
          {t.riskCategories[category]}
        </p>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          {t.indicatorsFoundCount(indicators.length)}
          {' · '}
          {result.offline ? t.offlineBadge : t.onlineBadge}
        </p>
        {(category === 'low' || category === 'insufficient_evidence') && (
          <p className="mt-4 max-w-md text-slate-600 dark:text-slate-300">
            {category === 'low' ? t.lowRiskNote : t.insufficientNote}
          </p>
        )}
      </div>

      {guidance && (
        <div className="mt-14">
          <h3 className="section-title">{t.guidanceTitle}</h3>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-200">
            {guidance}
          </p>
        </div>
      )}

      <div className="mt-14 border-t border-slate-200 pt-10 dark:border-white/10">
        <h3 className="section-title">{t.indicatorsTitle}</h3>
        {indicators.length === 0 ? (
          <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">
            {t.noIndicators}
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-slate-200 dark:divide-white/10">
            {indicators.map((indicator, index) => {
              const explanation =
                indicator[`explanation_${lang}`] ||
                indicator.explanation_en ||
                indicator.explanation_si;
              return (
                <li
                  key={`${indicator.category ?? 'indicator'}-${index}`}
                  className="animate-fade-slide py-6"
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <p className="font-bold tracking-tight text-slate-900 dark:text-white">
                    {indicatorCategoryLabel(indicator.category, t)}
                    {indicator.weight !== undefined && indicator.weight !== null && (
                      <span className="ml-2 text-sm font-semibold tabular-nums text-slate-400">
                        +{indicator.weight}
                      </span>
                    )}
                  </p>
                  {indicator.matched_text && (
                    <p className="mt-2 text-slate-600 dark:text-slate-300">
                      <mark className="mark-hit">{indicator.matched_text}</mark>
                    </p>
                  )}
                  {explanation && (
                    <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
                      {explanation}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-14 border-t border-slate-200 pt-10 dark:border-white/10">
        <h3 className="section-title">{t.yourMessage}</h3>
        <p className="mt-3 whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-200">
          <HighlightedText
            text={analyzedText}
            fragments={indicators.map((indicator) => indicator.matched_text)}
          />
        </p>
      </div>

      <div className="mt-14 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onNewCheck} className="btn-primary flex-1">
          {t.newCheck}
        </button>
        <button type="button" onClick={handleShare} className="btn-ghost flex-1">
          <Icon name="share" className="h-5 w-5" />
          {t.shareResult}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className="btn-ghost flex-1"
        >
          <Icon name={copied ? 'check' : 'copy'} className="h-5 w-5" />
          {copied ? t.copied : t.copyResult}
        </button>
      </div>

      <p className="mt-12 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        <span className="font-semibold">{t.disclaimerTitle}. </span>
        {result[`disclaimer_${lang}`] || result.disclaimer || t.defaultDisclaimer}
      </p>

      {!localOnly && <FeedbackForm t={t} />}
    </section>
  );
}
