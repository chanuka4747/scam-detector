import { isSmsGuardNative } from '../../smsGuard.js';
import { useState } from 'react';
import Icon from '../icons.jsx';
import { PageHeader } from './shared.jsx';

// Accessible FAQ accordion: real buttons with aria-expanded/aria-controls.
export default function HelpPage({ t }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <>
      <PageHeader icon="helpCircle" title={t.helpTitle} intro={t.helpIntro} />

      <div className="animate-fade-slide">
        <ul className="divide-y divide-slate-200/80 dark:divide-white/10">
          {t.helpFaqs.filter((faq) => !faq.smsOnly || isSmsGuardNative()).map((faq, index) => {
            const open = openIndex === index;
            return (
              <li key={faq.q}>
                <h3>
                  <button
                    type="button"
                    id={`faq-button-${index}`}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpenIndex(open ? -1 : index)}
                    className="flex min-h-[56px] w-full items-center gap-3 py-4 text-left font-bold tracking-tight text-slate-900 transition duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/40 dark:text-white"
                  >
                                        <span className="min-w-0 flex-1">{faq.q}</span>
                    <Icon
                      name="chevronDown"
                      className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </h3>
                {open && (
                  <div
                    id={`faq-panel-${index}`}
                    role="region"
                    aria-labelledby={`faq-button-${index}`}
                    className="animate-fade-slide pb-8"
                  >
                    <p className="whitespace-pre-line leading-relaxed text-slate-600 dark:text-slate-300">
                      {faq.a}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
