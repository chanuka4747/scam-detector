import Icon from './icons.jsx';

// One consistent navigation system: top tabs on desktop (inside the
// sticky app bar), bottom tab bar on mobile. Four primary destinations;
// Privacy/Help/Terms live in the footer.
export const NAV_ITEMS = [
  { view: 'home', icon: 'home', labelKey: 'navHome' },
  { view: 'history', icon: 'history', labelKey: 'navHistory' },
  { view: 'about', icon: 'info', labelKey: 'navAbout' },
  { view: 'contact', icon: 'mail', labelKey: 'navContact' },
];


export function TopNav({ t, view, onNavigate }) {
  return (
    <nav aria-label={t.navLabel} className="hidden md:block">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-1 px-4 pb-2">
        {NAV_ITEMS.map((item) => {
          const active = view === item.view;
          return (
            <button
              key={item.view}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onNavigate(item.view)}
              className={`relative inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
                active
                  ? 'text-blue-700 dark:text-blue-300'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
              }`}
            >
              <Icon name={item.icon} className="h-[18px] w-[18px]" />
              {t[item.labelKey]}
              <span
                aria-hidden="true"
                className={`absolute inset-x-4 -bottom-2 h-0.5 rounded-full bg-blue-600 transition duration-200 dark:bg-blue-400 ${
                  active ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function BottomNav({ t, view, onNavigate }) {
  return (
    <nav
      aria-label={t.navLabel}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white md:hidden dark:border-white/10 dark:bg-[#0b0f14]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto grid w-full max-w-2xl grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const active = view === item.view;
          return (
            <button
              key={item.view}
              type="button"
              aria-current={active ? 'page' : undefined}
              aria-label={t[item.labelKey]}
              onClick={() => onNavigate(item.view)}
              className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 transition duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-500/30 ${
                active
                  ? 'text-blue-700 dark:text-blue-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon name={item.icon} className="h-6 w-6" />
              <span
                className={`max-w-full truncate text-[11px] leading-tight ${
                  active ? 'font-bold' : 'font-medium'
                }`}
              >
                {t[item.labelKey]}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
