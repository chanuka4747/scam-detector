import Icon from './icons.jsx';

// Recent checks, stored only on this device (see src/history.js).
// Entries show time, risk, score and a masked snippet -- never the full
// raw message.

const BADGE_STYLES = {
  low: 'bg-green-100 text-green-900 ring-green-600/50 dark:bg-green-500/15 dark:text-green-200 dark:ring-green-400/40',
  moderate:
    'bg-amber-100 text-amber-900 ring-amber-600/50 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-400/40',
  high: 'bg-red-100 text-red-900 ring-red-600/50 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-400/40',
  insufficient_evidence:
    'bg-slate-200 text-slate-800 ring-slate-500/50 dark:bg-slate-500/15 dark:text-slate-200 dark:ring-slate-400/40',
};

const DOT_STYLES = {
  low: 'bg-green-500',
  moderate: 'bg-amber-500',
  high: 'bg-red-500',
  insufficient_evidence: 'bg-slate-400',
};

export default function HistoryPanel({ t, lang, history, onClearHistory }) {
  return (
<section aria-label={t.historyTitle}>
      <div className="flex flex-wrap items-center justify-between gap-2">
<h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{t.historyTitle}</h2>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="btn-ghost min-h-[44px] px-3.5 py-1.5 text-sm"
          >
            {t.clearHistory}
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="mt-4 text-slate-600 dark:text-slate-400">
          {t.historyEmpty}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-slate-200 dark:divide-white/10">
          {history.map((entry) => {
            const category = BADGE_STYLES[entry.risk_category]
              ? entry.risk_category
              : 'insufficient_evidence';
            const when = new Date(entry.at).toLocaleString(
              lang === 'si' ? 'si-LK' : lang === 'ta' ? 'ta-LK' : 'en-GB',
              { dateStyle: 'medium', timeStyle: 'short' },
            );
            return (
              <li key={entry.id} className="flex items-start gap-3 py-5">
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ring-1 ring-inset ${BADGE_STYLES[category]}`}
                >
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${DOT_STYLES[category]}`} />
                  {t.riskCategories[category]} · {entry.score}/100
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-800 dark:text-slate-200">
                    {entry.snippet}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {when}
                    {entry.offline ? ` · ${t.offlineBadge}` : ''}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        <Icon name="lock" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {t.historyPrivacy}
      </p>
    </section>
  );
}
