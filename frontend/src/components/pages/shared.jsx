// Shared building blocks for the info pages: plain title, short
// intro, hairline-divided sections. No boxes.

export function PageHeader({ title, intro }) {
  return (
    <div className="animate-fade-slide">
      <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h2>
      {intro && (
        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">
          {intro}
        </p>
      )}
    </div>
  );
}

// Numbered {title, body} sections, used by Privacy and Terms.
export function InfoSections({ sections }) {
  return (
    <ol className="animate-fade-slide divide-y divide-slate-200 dark:divide-white/10">
      {sections.map((section, index) => (
        <li key={section.title} className="py-8 first:pt-0">
          <h3 className="font-bold tracking-tight text-slate-900 dark:text-white">
            <span className="mr-2 tabular-nums text-slate-400">{index + 1}.</span>
            {section.title}
          </h3>
          <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
            {section.body}
          </p>
        </li>
      ))}
    </ol>
  );
}
