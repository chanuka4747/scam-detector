import { useState } from 'react';
import Icon from '../icons.jsx';
import { PageHeader } from './shared.jsx';
import { CONTACT_EMAIL, CONTACT_PHONE } from '../appInfo.js';

// Contact page. The form deliberately does NOT post to the backend
// /feedback endpoint: that schema requires a 1-5 star rating
// (backend/app/schemas.py FeedbackRequest), and faking a rating would
// distort the feedback data. Instead the form composes a mailto: link,
// which works on web, PWA, the Android app and offline, and stores
// nothing.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage({ t }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const detailRows = [
    {
      icon: 'mail',
      label: t.contactEmailLabel,
      value: CONTACT_EMAIL,
      href: `mailto:${CONTACT_EMAIL}`,
    },
    // Placeholder phone contains "XX", so it is shown as text, not a tel: link.
    { icon: 'phone', label: t.contactPhoneLabel, value: CONTACT_PHONE },
    { icon: 'mapPin', label: t.contactLocationLabel, value: t.contactLocationValue },
  ];

  function updateField(setter, field) {
    return (event) => {
      setter(event.target.value);
      setSent(false);
      setErrors((current) =>
        current[field] ? { ...current, [field]: '' } : current,
      );
    };
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = t.contactNameRequired;
    if (!email.trim()) nextErrors.email = t.contactEmailRequired;
    else if (!EMAIL_PATTERN.test(email.trim()))
      nextErrors.email = t.contactEmailInvalid;
    if (!message.trim()) nextErrors.message = t.contactMessageRequired;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSent(false);
      return;
    }
    const body = [
      `${t.contactNameLabel}: ${name.trim()}`,
      `${t.contactFormEmailLabel}: ${email.trim()}`,
      '',
      message.trim(),
    ].join('\n');
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      t.contactMailSubject,
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  const fieldError = (field) =>
    errors[field] ? (
      <p
        id={`contact-${field}-error`}
        role="alert"
        className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-red-700 dark:text-red-300"
      >
        <Icon name="alertTriangle" className="h-4 w-4 shrink-0" />
        {errors[field]}
      </p>
    ) : null;

  const labelClass =
    'mb-2 flex items-center gap-2 font-bold tracking-tight text-slate-900 dark:text-white';

  return (
    <>
      <PageHeader icon="mail" title={t.contactTitle} intro={t.contactIntro} />

      <section
        aria-label={t.contactDetailsTitle}
        className="animate-fade-slide border-t border-slate-200 pt-10 dark:border-white/10"
      >
        <h3 className="section-title">{t.contactDetailsTitle}</h3>
        <ul className="mt-2">
          {detailRows.map((row) => (
            <li
              key={row.label}
              className="flex items-center gap-4 border-b border-slate-200 py-5 last:border-0 dark:border-white/10"
            >
              <span className="icon-tile">
                <Icon name={row.icon} className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {row.label}
                </span>
                {row.href ? (
                  <a
                    href={row.href}
                    className="break-all font-semibold text-brand-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/40 dark:text-blue-300"
                  >
                    {row.value}
                  </a>
                ) : (
                  <span className="break-all font-semibold text-slate-900 dark:text-white">
                    {row.value}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-900 ring-1 ring-inset ring-amber-300/70 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-400/30">
          <Icon name="alertTriangle" className="mt-0.5 h-4 w-4 shrink-0" />
          {t.contactPlaceholderNote}
        </p>
      </section>

      <section
        aria-label={t.contactFormTitle}
        className="animate-fade-slide border-t border-slate-200 pt-10 dark:border-white/10"
      >
        <h3 className="section-title">{t.contactFormTitle}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {t.contactFormNote}
        </p>

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label htmlFor="contact-name" className={labelClass}>
              <Icon name="user" className="h-5 w-5 text-brand-600 dark:text-blue-400" />
              {t.contactNameLabel}
            </label>
            <input
              id="contact-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={updateField(setName, 'name')}
              placeholder={t.contactNamePlaceholder}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
              className="field"
            />
            {fieldError('name')}
          </div>

          <div>
            <label htmlFor="contact-email" className={labelClass}>
              <Icon name="mail" className="h-5 w-5 text-brand-600 dark:text-blue-400" />
              {t.contactFormEmailLabel}
            </label>
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={updateField(setEmail, 'email')}
              placeholder={t.contactEmailPlaceholder}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
              className="field"
            />
            {fieldError('email')}
          </div>

          <div>
            <label htmlFor="contact-message" className={labelClass}>
              <Icon name="message" className="h-5 w-5 text-brand-600 dark:text-blue-400" />
              {t.contactMessageLabel}
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={updateField(setMessage, 'message')}
              placeholder={t.contactMessagePlaceholder}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? 'contact-message-error' : undefined
              }
              className="field"
            />
            {fieldError('message')}
          </div>

          <button type="submit" className="btn-primary w-full sm:w-auto sm:px-8">
            <Icon name="send" className="h-5 w-5" />
            {t.contactSendEmail}
          </button>

          {sent && (
            <p
              role="status"
              className="animate-pop-in flex items-start gap-3 rounded-2xl bg-green-50 p-4 font-medium text-green-900 ring-1 ring-green-300/80 dark:bg-green-500/10 dark:text-green-200 dark:ring-green-400/30"
            >
              <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />
              <span>
                {t.contactSentNote}{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="break-all font-bold underline-offset-2 hover:underline focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/40"
                >
                  {CONTACT_EMAIL}
                </a>
              </span>
            </p>
          )}
        </form>
      </section>
    </>
  );
}
