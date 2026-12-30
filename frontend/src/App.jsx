import { useEffect, useState } from 'react';
import { translations, sampleMessages } from './i18n.js';
import { analyzeMessage, flushPendingFeedback } from './api.js';
import { addHistoryEntry, clearHistory, loadHistory } from './history.js';
import ResultCard from './components/ResultCard.jsx';
import ScreenshotUpload from './components/ScreenshotUpload.jsx';
import InstallPrompt from './components/InstallPrompt.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import SmsGuardPanel from './components/SmsGuardPanel.jsx';
import { isSmsGuardNative } from './smsGuard.js';
import Icon from './components/icons.jsx';
import { TopNav, BottomNav } from './components/AppNav.jsx';
import AboutPage from './components/pages/AboutPage.jsx';
import ContactPage from './components/pages/ContactPage.jsx';
import PrivacyPage from './components/pages/PrivacyPage.jsx';
import HelpPage from './components/pages/HelpPage.jsx';
import TermsPage from './components/pages/TermsPage.jsx';
import { APP_VERSION } from './components/appInfo.js';

const VIEWS = ['home', 'history', 'about', 'contact', 'privacy', 'help', 'terms'];

// Hash-based view sync (#/about, #/contact, …) so the back button and
// deep links work without a router dependency.
function viewFromHash() {
  const slug = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return VIEWS.includes(slug) ? slug : 'home';
}

function initialLanguage() {
  try {
    const saved = localStorage.getItem('scam-detector-language');
    if (['en', 'si', 'ta'].includes(saved)) return saved;
  } catch {
    // ignore
  }
  return 'en';
}

function initialDarkMode() {
  try {
    const saved = localStorage.getItem('scam-detector-theme');
    if (saved) return saved === 'dark';
  } catch {
    // ignore
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export default function App() {
  const [lang, setLang] = useState(initialLanguage);
  const [dark, setDark] = useState(initialDarkMode);
  const [tab, setTab] = useState('text'); // 'text' | 'screenshot'
  const [text, setText] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [result, setResult] = useState(null);
  const [analyzedText, setAnalyzedText] = useState('');
  const [resultKey, setResultKey] = useState(0);
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [history, setHistory] = useState(loadHistory);
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  const [view, setView] = useState(viewFromHash);
  const [showSamples, setShowSamples] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    const syncView = () => setView(viewFromHash());
    window.addEventListener('popstate', syncView);
    window.addEventListener('hashchange', syncView);
    return () => {
      window.removeEventListener('popstate', syncView);
      window.removeEventListener('hashchange', syncView);
    };
  }, []);

  function navigate(nextView) {
    setView(nextView);
    try {
      window.history.pushState(
        null,
        '',
        nextView === 'home'
          ? window.location.pathname + window.location.search
          : `#/${nextView}`,
      );
    } catch {
      // Hash sync is best-effort; view state above still applies.
    }
    window.scrollTo({ top: 0 });
  }

  useEffect(() => {
    const pageTitles = {
      home: t.appTitle,
      history: t.historyTitle,
      about: t.aboutTitle,
      contact: t.contactTitle,
      privacy: t.privacyTitle,
      help: t.helpTitle,
      terms: t.termsTitle,
    };
    document.title =
      view === 'home' ? pageTitles.home : `${pageTitles[view]} · Scam Detector`;
  }, [view, t]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('scam-detector-language', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.classList.add('theme-ready');
    try {
      localStorage.setItem('scam-detector-theme', dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
    // Keep the phone status bar / PWA theme in step with the UI.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#0c1118' : '#ffffff');
  }, [dark]);

  useEffect(() => {
    const goOnline = () => {
      setOnline(true);
      flushPendingFeedback();
    };
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    flushPendingFeedback();
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  async function handleAnalyze(message) {
    const trimmed = (message ?? '').trim();
    if (!trimmed) {
      setError(t.emptyMessage);
      return;
    }
    setError('');
    setAnalyzing(true);
    try {
      // Online: FastAPI backend. Offline/unreachable: on-device detector.
      const data = await analyzeMessage(trimmed, lang);
      setAnalyzedText(trimmed);
      setResult(data);
      // New key remounts ResultCard/FeedbackForm, resetting feedback state.
      setResultKey((key) => key + 1);
      setHistory(addHistoryEntry(trimmed, data));
      window.scrollTo({ top: 0 });
    } catch {
      setResult(null);
      setError(t.backendError);
    } finally {
      setAnalyzing(false);
    }
  }

  // FR10: clears the text, the result, and the feedback state
  // (feedback lives inside ResultCard, so removing the result clears it).
  function handleClear() {
    setText('');
    setExtractedText('');
    setResult(null);
    setAnalyzedText('');
    setError('');
    setResetSignal((signal) => signal + 1);
  }

  const tabButtonClass = (active) =>
    `inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
      active
        ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-blue-300 dark:ring-white/10'
        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
    }`;

  const sampleButtonClass = (tone) =>
    `min-h-[44px] rounded-full px-4 py-2 font-medium underline-offset-4 transition hover:underline focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
      tone === 'red'
        ? 'text-red-700 dark:text-red-300'
        : 'text-green-700 dark:text-green-300'
    }`;

  const langButtonClass = (active) =>
    `min-h-[40px] rounded-full px-1.5 py-1.5 text-xs sm:px-3 sm:text-sm font-semibold transition duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
      active
        ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-blue-300 dark:ring-white/10'
        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
    }`;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Sticky app bar: logo + name left, language + theme right,
          desktop tabs below. Mobile uses the bottom tab bar. */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-white/10 dark:bg-slate-950/95">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-5">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex shrink-0 items-center gap-2 sm:gap-2.5 rounded-xl text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30"
          >
            <img
              src={`${import.meta.env.BASE_URL}icons/icon-192.png`}
              alt=""
              width="40"
              height="40"
              className="h-8 w-8 shrink-0 rounded-xl sm:h-10 sm:w-10 ring-1 ring-slate-200 dark:ring-white/10"
            />
            <span className="whitespace-nowrap text-[15px] font-bold tracking-tight sm:text-base text-slate-900 dark:text-white">
              Scam Detector
            </span>
          </button>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div
              role="group"
              aria-label={t.language}
              className="flex rounded-full bg-slate-100 p-1 dark:bg-white/5"
            >
              <button
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
                className={langButtonClass(lang === 'en')}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={lang === 'si'}
                onClick={() => setLang('si')}
                className={langButtonClass(lang === 'si')}
              >
                සිංහල
              </button>
              <button
                type="button"
                aria-pressed={lang === 'ta'}
                onClick={() => setLang('ta')}
                className={langButtonClass(lang === 'ta')}
              >
                தமிழ்
              </button>
            </div>
            <button
              type="button"
              aria-pressed={dark}
              aria-label={dark ? t.lightMode : t.darkMode}
              onClick={() => setDark((value) => !value)}
              className="inline-flex h-9 w-9 shrink-0 items-center sm:h-11 sm:w-11 justify-center rounded-full text-slate-600 ring-1 ring-slate-200 transition duration-200 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 dark:text-slate-300 dark:ring-white/15 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Icon name={dark ? 'sun' : 'moon'} className="h-5 w-5" />
            </button>
          </div>
        </div>
        <TopNav t={t} view={view} onNavigate={navigate} />
      </header>

      {/* Extra bottom padding on mobile so the fixed bottom nav never
          covers page content. */}
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-12 px-5 pb-32 pt-12 md:pb-16 md:pt-16">
        {view !== 'home' ? (
          <>
            {view === 'history' && (
              <>
                <SmsGuardPanel t={t} lang={lang} />
                <HistoryPanel
                  t={t}
                  lang={lang}
                  history={history}
                  onClearHistory={() => setHistory(clearHistory())}
                />
              </>
            )}
            {view === 'about' && (<><AboutPage t={t} /><InstallPrompt t={t} /></>)}
            {view === 'contact' && <ContactPage t={t} />}
            {view === 'privacy' && <PrivacyPage t={t} />}
            {view === 'help' && <HelpPage t={t} />}
            {view === 'terms' && <TermsPage t={t} />}
          </>
        ) : result ? (
          <>
            {error && (
              <p role="alert" className="font-medium text-red-700 dark:text-red-300">
                {error}
              </p>
            )}
            <ResultCard
              key={resultKey}
              result={result}
              analyzedText={analyzedText}
              lang={lang}
              t={t}
              onNewCheck={handleClear}
            />
          </>
        ) : (
          <section aria-label={t.homeTitle} className="animate-fade-slide">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t.homeTitle}
            </h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300">{t.homeHint}</p>

            {isSmsGuardNative() && (
              <button
                type="button"
                className="btn-ghost mt-4"
                onClick={() => navigate('history')}
              >
                <Icon name="shieldCheck" className="h-5 w-5" />
                {t.smsGuardTitle}
              </button>
            )}

            {!online && (
              <p role="status" className="mt-6 flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                <Icon name="wifiOff" className="h-5 w-5 shrink-0" />
                {t.offlineNow}
              </p>
            )}

            <div
              role="tablist"
              aria-label={t.messageLabel}
              className="mt-10 flex gap-1 rounded-full bg-slate-100 p-1 dark:bg-white/5"
            >
              <button
                type="button"
                role="tab"
                id="tab-text"
                aria-selected={tab === 'text'}
                aria-controls="panel-text"
                onClick={() => setTab('text')}
                className={tabButtonClass(tab === 'text')}
              >
                {t.pasteTextTab}
              </button>
              <button
                type="button"
                role="tab"
                id="tab-screenshot"
                aria-selected={tab === 'screenshot'}
                aria-controls="panel-screenshot"
                onClick={() => setTab('screenshot')}
                className={tabButtonClass(tab === 'screenshot')}
              >
                {t.uploadScreenshotTab}
              </button>
            </div>

            <div className="mt-8">
              {tab === 'text' ? (
                <div role="tabpanel" id="panel-text" aria-labelledby="tab-text">
                  <label htmlFor="message-text" className="sr-only">
                    {t.messageLabel}
                  </label>
                  <textarea
                    id="message-text"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder={t.messagePlaceholder}
                    rows={6}
                    className="field"
                  />
                  {text.length > 0 && (
                    <p className="mt-2 text-right text-sm tabular-nums text-slate-400">
                      {text.length} {t.characters}
                    </p>
                  )}

                  {error && (
                    <p role="alert" className="mt-4 font-medium text-red-700 dark:text-red-300">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => handleAnalyze(text)}
                    disabled={analyzing}
                    className="btn-primary mt-8 w-full"
                  >
                    {analyzing && (
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5 animate-spin">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
                        <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                      </svg>
                    )}
                    {analyzing ? t.analyzing : t.analyze}
                  </button>

                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      aria-expanded={showSamples}
                      onClick={() => setShowSamples((v) => !v)}
                      className="min-h-[44px] rounded-full px-4 py-2 font-medium text-blue-700 underline-offset-4 transition hover:underline focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 dark:text-blue-300"
                    >
                      {t.trySample}
                    </button>
                    {showSamples && (
                      <div className="animate-fade-slide mt-2 flex flex-col items-center gap-1">
                        <button type="button" onClick={() => setText(sampleMessages.englishScam)} className={sampleButtonClass('red')}>
                          {t.sampleEnglishScam}
                        </button>
                        <button type="button" onClick={() => setText(sampleMessages.singlishScam)} className={sampleButtonClass('red')}>
                          {t.sampleSinglishScam}
                        </button>
                        <button type="button" onClick={() => setText(sampleMessages.tamilScam)} className={sampleButtonClass('red')}>
                          {t.sampleTamilScam}
                        </button>
                        <button type="button" onClick={() => setText(sampleMessages.legitimate)} className={sampleButtonClass('green')}>
                          {t.sampleLegitimate}
                        </button>
                      </div>
                    )}
                    {text.length > 0 && (
                      <div>
                        <button
                          type="button"
                          onClick={handleClear}
                          className="min-h-[44px] rounded-full px-4 py-2 font-medium text-slate-500 underline-offset-4 transition hover:underline focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 dark:text-slate-400"
                        >
                          {t.clear}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div role="tabpanel" id="panel-screenshot" aria-labelledby="tab-screenshot">
                  {error && (
                    <p role="alert" className="mb-4 font-medium text-red-700 dark:text-red-300">
                      {error}
                    </p>
                  )}
                  <ScreenshotUpload
                    t={t}
                    extractedText={extractedText}
                    onExtractedTextChange={setExtractedText}
                    onAnalyze={handleAnalyze}
                    onClear={handleClear}
                    analyzing={analyzing}
                    resetSignal={resetSignal}
                  />
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950">
        <div className="mx-auto w-full max-w-2xl px-5 pb-28 pt-8 text-sm leading-relaxed text-slate-500 md:pb-10 dark:text-slate-400">
          <p className="flex items-start gap-2.5">
            <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-blue-400" />
            {t.privacyNote}
          </p>
          <nav
            aria-label={t.navLabel}
            className="mt-4 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3 dark:border-white/10"
          >
            {[
              { view: 'about', label: t.navAbout },
              { view: 'contact', label: t.navContact },
              { view: 'privacy', label: t.navPrivacy },
              { view: 'help', label: t.navHelp },
              { view: 'terms', label: t.navTerms },
            ].map((link) => (
              <button
                key={link.view}
                type="button"
                aria-current={view === link.view ? 'page' : undefined}
                onClick={() => navigate(link.view)}
                className={`min-h-[44px] rounded-xl px-3.5 py-2 font-semibold transition duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
                  view === link.view
                    ? 'bg-brand-50 text-brand-700 dark:bg-blue-500/15 dark:text-blue-300'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}
            <span className="ml-auto text-slate-400 dark:text-slate-500">
              {t.aboutVersionLabel} {APP_VERSION}
            </span>
          </nav>
        </div>
      </footer>

      <BottomNav t={t} view={view} onNavigate={navigate} />
    </div>
  );
}
