import { useCallback, useEffect, useState } from 'react';
import Icon from './icons.jsx';
import { getSmsGuardPlugin, isSmsGuardNative } from '../smsGuard.js';

// SMS auto-detection panel.
// - Native Android app (Capacitor): full panel — enable/disable switch,
//   SMS + notification permission status, and the auto-detected warnings
//   list, all backed by the native SmsGuard plugin (see src/smsGuard.js).
// - Web and manual Android builds have no SMS plugin.
//
// Privacy: checking happens on-device in the native layer. Nothing is
// uploaded, and warnings keep only sender, time, risk and a masked
// snippet — never the full message.

// Same badge/dot styles as HistoryPanel so risk looks identical everywhere.
const BADGE_STYLES = {
  moderate:
    'bg-amber-100 text-amber-900 ring-amber-600/50 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-400/40',
  high: 'bg-red-100 text-red-900 ring-red-600/50 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-400/40',
  insufficient_evidence:
    'bg-slate-200 text-slate-800 ring-slate-500/50 dark:bg-slate-500/15 dark:text-slate-200 dark:ring-slate-400/40',
};

const DOT_STYLES = {
  moderate: 'bg-amber-500',
  high: 'bg-red-500',
  insufficient_evidence: 'bg-slate-400',
};

function normalizePermissions(result) {
  return {
    sms: result?.sms ?? 'prompt',
    notifications: result?.notifications ?? 'prompt',
  };
}

export default function SmsGuardPanel({ t, lang }) {
  // Platform never changes during a session, so decide once.
  const [native] = useState(isSmsGuardNative);
  const [enabled, setEnabled] = useState(null); // null = still loading
  const [permissions, setPermissions] = useState(null); // null = loading
  const [warnings, setWarnings] = useState([]);
  const [busy, setBusy] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [notificationsRequired, setNotificationsRequired] = useState(true);
  const [error, setError] = useState(false);
  // Shown after the user tried to switch on but denied the SMS permission.
  const [smsPermissionNeeded, setSmsPermissionNeeded] = useState(false);

  // Load (or reload) everything from the plugin. Partial failures keep
  // whatever did load and surface the localized error note; this never
  // throws, so a missing/broken plugin cannot crash the app.
  const refresh = useCallback(async () => {
    if (!native) return;
    try {
      const plugin = getSmsGuardPlugin();
      const [enabledResult, permissionsResult, warningsResult] =
        await Promise.allSettled([
          plugin.isEnabled(),
          plugin.checkPermissions(),
          plugin.getWarnings(),
        ]);
      let failed = false;
      if (enabledResult.status === 'fulfilled') {
        setEnabled(Boolean(enabledResult.value?.enabled));
        setNotificationsRequired(enabledResult.value?.notificationsRequired !== false);
      } else {
        failed = true;
        // Unblock the switch so the user can retry instead of being stuck
        // on a permanent loading state.
        setEnabled((current) => current ?? false);
      }
      if (permissionsResult.status === 'fulfilled') {
        setPermissions(normalizePermissions(permissionsResult.value));
      } else {
        failed = true;
      }
      if (warningsResult.status === 'fulfilled') {
        const list = warningsResult.value?.warnings;
        setWarnings(Array.isArray(list) ? list : []);
      } else {
        failed = true;
      }
      setError(failed);
    } catch {
      setEnabled((current) => current ?? false);
      setError(true);
    }
  }, [native]);

  // Initial load, plus a refresh whenever the app regains visibility or
  // focus — that is when new warnings may have arrived, or permissions may
  // have been changed in Android Settings.
  useEffect(() => {
    if (!native) return undefined;
    refresh();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    const onFocus = () => refresh();
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onFocus);
    };
  }, [native, refresh]);

  // Keep native notification text in the language chosen in the UI. Runs on
  // mount too, so a previously stored native language is re-synced.
  useEffect(() => {
    if (!native) return;
    (async () => {
      try {
        await getSmsGuardPlugin().setLanguage({
          language: lang,
        });
      } catch {
        setError(true);
      }
    })();
  }, [native, lang]);

  async function handleToggle() {
    if (busy || enabled === null) return;
    setBusy(true);
    setError(false);
    try {
      const plugin = getSmsGuardPlugin();
      if (enabled) {
        await plugin.setEnabled({ enabled: false });
        setEnabled(false);
        setSmsPermissionNeeded(false);
      } else {
        // Switching on with any permission missing asks first. SMS is
        // required; notifications are not — denial still allows enabling,
        // with a note that warnings are then listed in-app only.
        let current = permissions;
        if (
          !current ||
          current.sms !== 'granted' ||
          (notificationsRequired && current.notifications !== 'granted')
        ) {
          current = normalizePermissions(await plugin.requestPermissions());
          setPermissions(current);
        }
        if (current.sms === 'granted') {
          await plugin.setEnabled({ enabled: true });
          setEnabled(true);
          setSmsPermissionNeeded(false);
        } else {
          setSmsPermissionNeeded(true);
        }
      }
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleGrantPermissions() {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      const plugin = getSmsGuardPlugin();
      const current = normalizePermissions(
        await plugin.requestPermissions(),
      );
      setPermissions(current);
      if (current.sms === 'granted') {
        // The user already tried to switch on and was blocked only by the
        // missing SMS permission — honour that intent now it is granted.
        if (smsPermissionNeeded && !enabled) {
          await plugin.setEnabled({ enabled: true });
          setEnabled(true);
        }
        setSmsPermissionNeeded(false);
      }
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleClearWarnings() {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      await getSmsGuardPlugin().clearWarnings();
      setWarnings([]);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  if (!native) return null;

  const isOn = enabled === true;
  const anyPermissionMissing =
    permissions !== null &&
    (permissions.sms !== 'granted' ||
      (notificationsRequired && permissions.notifications !== 'granted'));
  const notificationsOffWhileOn =
    isOn && notificationsRequired && permissions !== null && permissions.notifications !== 'granted';

  const permissionRows = [
    {
      key: 'sms',
      icon: 'message',
      label: t.smsGuardPermissionSms,
      state: permissions?.sms,
    },
    {
      key: 'notifications',
      icon: 'bell',
      label: t.smsGuardPermissionNotifications,
      state: permissions?.notifications,
    },
  ];

  return (
    <section aria-label={t.smsGuardTitle} className="border-t border-slate-200 pt-10 first:border-0 first:pt-0 dark:border-white/10">
      <h2 className="section-title">
        <Icon
          name="shieldCheck"
          className="h-5 w-5 text-brand-600 dark:text-blue-400"
        />
        {t.smsGuardTitle}
      </h2>
      <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
        {t.smsGuardDescription}
      </p>

      {/* Enable / disable switch */}
      <div className="mt-6 flex items-center justify-between gap-4 border-y border-slate-200 py-6 dark:border-white/10">
        <div className="min-w-0">
          <p className="font-semibold text-slate-900 dark:text-white">
            {t.smsGuardToggleLabel}
          </p>
          <p
            role="status"
            className="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
          >
            {enabled === null
              ? t.smsGuardLoading
              : isOn
                ? t.smsGuardOn
                : t.smsGuardOff}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-label={t.smsGuardToggleLabel}
          disabled={busy || enabled === null}
          onClick={() => enabled ? handleToggle() : setShowConsent(true)}
          className="flex min-h-[44px] shrink-0 items-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span
            aria-hidden="true"
            className={`relative h-8 w-14 rounded-full transition duration-200 ${
              isOn
                ? 'bg-brand-600'
                : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow-sm transition duration-200 ${
                isOn ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </span>
        </button>
      </div>

      {/* Permission status */}
      <ul className="mt-3 space-y-2.5">
        {permissionRows.filter((row) => notificationsRequired || row.key !== 'notifications').map((row) => {
          const granted = row.state === 'granted';
          return (
            <li
              key={row.key}
              className="flex items-center gap-3 border-b border-slate-200 py-4 last:border-0 dark:border-white/10"
            >
              <Icon
                name={row.icon}
                className="h-5 w-5 shrink-0 text-brand-600 dark:text-blue-400"
              />
              <span className="min-w-0 flex-1 font-medium text-slate-800 dark:text-slate-200">
                {row.label}
              </span>
              {permissions === null ? (
                <span className="shrink-0 text-sm text-slate-500 dark:text-slate-400">
                  {t.smsGuardLoading}
                </span>
              ) : (
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
                    granted
                      ? 'bg-green-100 text-green-900 ring-green-600/50 dark:bg-green-500/15 dark:text-green-200 dark:ring-green-400/40'
                      : 'bg-amber-100 text-amber-900 ring-amber-600/50 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-400/40'
                  }`}
                >
                  <Icon name={granted ? 'check' : 'x'} className="h-3.5 w-3.5" />
                  {granted ? t.smsGuardGranted : t.smsGuardNotGranted}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      {anyPermissionMissing && (
        <button
          type="button"
          onClick={() => setShowConsent(true)}
          disabled={busy}
          className="btn-soft mt-3 min-h-[44px]"
        >
          <Icon name="shieldCheck" className="h-5 w-5" />
          {t.smsGuardGrantPermissions}
        </button>
      )}

      {showConsent && (
        <dialog
          ref={(element) => { if (element && !element.open) element.showModal(); }}
          onCancel={() => setShowConsent(false)}
          aria-labelledby="sms-consent-title"
          className="m-auto w-[90%] max-w-md rounded-2xl bg-white p-6 text-slate-900 backdrop:bg-black/50 dark:bg-slate-900 dark:text-white"
        >
          <h3 id="sms-consent-title" className="section-title">{t.smsGuardTitle}</h3>
          <p className="my-5 leading-relaxed">{t.smsGuardDisclosure}</p>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setShowConsent(false)}>
              {t.smsGuardCancel}
            </button>
            <button type="button" className="btn-primary" onClick={() => {
              setShowConsent(false);
              if (enabled) handleGrantPermissions();
              else handleToggle();
            }}>
              {t.smsGuardAgree}
            </button>
          </div>
        </dialog>
      )}

      {smsPermissionNeeded && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2.5 font-medium text-amber-800 dark:text-amber-200"
        >
          <Icon
            name="alertTriangle"
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
          />
          {t.smsGuardSmsPermissionNeeded}
        </p>
      )}

      {notificationsOffWhileOn && (
        <p className="mt-4 flex items-start gap-2.5 text-slate-600 dark:text-slate-300">
          <Icon name="bell" className="mt-0.5 h-4 w-4 shrink-0" />
          {t.smsGuardNotificationsOffNote}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2.5 font-medium text-red-700 dark:text-red-300"
        >
          <Icon
            name="alertTriangle"
            className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
          />
          {t.smsGuardError}
        </p>
      )}

      {/* Auto-detected warnings */}
      <div className="mt-6 border-t border-slate-200 pt-5 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="section-title">
            <Icon
              name="bell"
              className="h-5 w-5 text-brand-600 dark:text-blue-400"
            />
            {t.smsGuardWarningsTitle}
          </h3>
          {warnings.length > 0 && (
            <button
              type="button"
              onClick={handleClearWarnings}
              disabled={busy}
              className="btn-ghost min-h-[44px] px-3.5 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {t.smsGuardClearWarnings}
            </button>
          )}
        </div>

        {warnings.length === 0 ? (
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            {t.smsGuardWarningsEmpty}
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {warnings.map((warning, index) => {
              const category = BADGE_STYLES[warning.risk_category]
                ? warning.risk_category
                : 'insufficient_evidence';
              const when = Number.isFinite(warning.timestamp)
                ? new Date(warning.timestamp).toLocaleString(
                    lang === 'si' ? 'si-LK' : lang === 'ta' ? 'ta-LK' : 'en-GB',
                    { dateStyle: 'medium', timeStyle: 'short' },
                  )
                : null;
              const score = Number.isFinite(warning.score)
                ? Math.round(warning.score)
                : null;
              return (
                <li
                  key={`${warning.timestamp ?? 'warning'}-${warning.sender ?? ''}-${index}`}
                  className="flex items-start gap-3 border-b border-slate-200 py-5 last:border-0 dark:border-white/10"
                >
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ring-1 ring-inset ${BADGE_STYLES[category]}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${DOT_STYLES[category]}`}
                    />
                    {t.riskCategories[category]}
                    {score !== null ? ` · ${score}/100` : ''}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {warning.sender || t.smsGuardUnknownSender}
                    </p>
                    {warning.snippet && (
                      <p className="truncate text-sm text-slate-700 dark:text-slate-300">
                        {warning.snippet}
                      </p>
                    )}
                    {when && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {when}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
