import { useEffect, useState } from 'react';
import Icon from './icons.jsx';

// "Install app" banner.
// - Android Chrome / desktop Chrome fire `beforeinstallprompt`: we capture
//   it and offer a real one-tap install button.
// - iOS Safari never fires it: show Share -> Add to Home Screen steps.
// - Already installed (standalone display mode): show nothing.
// Dismissal is remembered for the session only, so the offer can return.

function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

export default function InstallPrompt({ t }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('scam-detector-install-dismissed') === '1',
  );
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <p
        role="status"
        className="animate-pop-in flex items-center gap-3 font-medium text-green-800 dark:text-green-200"
      >
        <Icon name="shieldCheck" className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
        {t.installedNote}
      </p>
    );
  }
  if (dismissed || isStandalone()) return null;

  async function handleInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice.catch(() => null);
    if (choice?.outcome === 'accepted') setInstalled(true);
    setDeferredPrompt(null);
  }

  function handleDismiss() {
    sessionStorage.setItem('scam-detector-install-dismissed', '1');
    setDismissed(true);
  }

  return (
    <section
      aria-label={t.installTitle}
      className="animate-pop-in border-t border-slate-200 pt-8 dark:border-white/10"
    >
      <div className="flex items-start gap-4">
        <img
          src={`${import.meta.env.BASE_URL}icons/icon-192.png`}
          alt=""
          width="48"
          height="48"
          className="h-12 w-12 shrink-0 rounded-xl ring-1 ring-slate-200 dark:ring-white/10"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            {t.installTitle}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t.installText}
          </p>
          {!deferredPrompt && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <li>{t.installAndroid}</li>
              <li>{t.installIos}</li>
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2.5">
            {deferredPrompt && (
              <button
                type="button"
                onClick={handleInstall}
                className="btn-primary min-h-[48px] px-5 py-2.5"
              >
                <Icon name="download" className="h-5 w-5" />
                {t.installApp}
              </button>
            )}
            <button
              type="button"
              onClick={handleDismiss}
              className="btn-ghost min-h-[48px] px-4 py-2.5"
            >
              {t.installDismiss}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
