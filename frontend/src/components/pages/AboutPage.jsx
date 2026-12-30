import Icon from '../icons.jsx';
import { PageHeader } from './shared.jsx';
import {
  APP_VERSION,
  DEVELOPER_NAME,
  DEVELOPER_REGISTRATION,
  CONTACT_EMAIL,
} from '../appInfo.js';

const RISK_BANDS = [
  {
    category: 'low',
    range: '0–19',
    classes:
      'bg-green-100 text-green-900 ring-green-600/50 dark:bg-green-500/15 dark:text-green-200 dark:ring-green-400/40',
    dot: 'bg-green-500',
  },
  {
    category: 'moderate',
    range: '20–49',
    classes:
      'bg-amber-100 text-amber-900 ring-amber-600/50 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-400/40',
    dot: 'bg-amber-500',
  },
  {
    category: 'high',
    range: '50–100',
    classes:
      'bg-red-100 text-red-900 ring-red-600/50 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-400/40',
    dot: 'bg-red-500',
  },
];

export default function AboutPage({ t }) {
  const developerRows = [
    { label: t.aboutDeveloperNameLabel, value: DEVELOPER_NAME },
    { label: t.aboutRegistrationLabel, value: DEVELOPER_REGISTRATION },
    { label: t.aboutModuleLabel, value: t.aboutModuleValue },
    { label: t.aboutProjectLabel, value: t.aboutProjectValue },
    { label: t.contactEmailLabel, value: CONTACT_EMAIL },
    { label: t.aboutVersionLabel, value: APP_VERSION },
  ];

  return (
    <>
      <PageHeader icon="info" title={t.aboutTitle} intro={t.aboutIntro} />

      <section aria-label={t.aboutWhatTitle} className="animate-fade-slide border-t border-slate-200 pt-10 dark:border-white/10">
<h3 className="section-title">{t.aboutWhatTitle}</h3>
        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">
          {t.aboutWhatBody}
        </p>
      </section>

      <section aria-label={t.aboutHowTitle} className="animate-fade-slide border-t border-slate-200 pt-10 dark:border-white/10">
        <h3 className="section-title">{t.aboutHowTitle}</h3>
        <div className="mt-2 divide-y divide-slate-200 dark:divide-white/10">
          {t.aboutHowItems.map((item) => (
            <article
              key={item.title}
              className="py-6"
            >
              <h4 className="font-bold tracking-tight text-slate-900 dark:text-white">
                {item.title}
              </h4>
              <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
                {item.body}
              </p>
            </article>
          ))}
        </div>
        <p className="mt-5 text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t.aboutRiskBandsLabel}
        </p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {RISK_BANDS.map((band) => (
            <li
              key={band.category}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums ring-1 ring-inset ${band.classes}`}
            >
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${band.dot}`} />
              {t.riskCategories[band.category]} · {band.range}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label={t.aboutFeaturesTitle} className="animate-fade-slide border-t border-slate-200 pt-10 dark:border-white/10">
        <h3 className="section-title">{t.aboutFeaturesTitle}</h3>
        <ul className="mt-4 space-y-3">
          {t.aboutFeatures.map((feature) => (
            <li key={feature} className="flex items-start gap-3">
              <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" strokeWidth={3} />
              <span className="leading-relaxed text-slate-700 dark:text-slate-200">
                {feature}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label={t.aboutDeveloperTitle} className="animate-fade-slide border-t border-slate-200 pt-10 dark:border-white/10">
<h3 className="section-title">{t.aboutDeveloperTitle}</h3>
        <dl className="mt-4 divide-y divide-slate-200/80 dark:divide-white/10">
          {developerRows.map((row) => (
            <div
              key={row.label}
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-3.5"
            >
              <dt className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {row.label}
              </dt>
              <dd className="font-semibold text-slate-900 dark:text-white">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
