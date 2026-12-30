import { PageHeader, InfoSections } from './shared.jsx';

export default function TermsPage({ t }) {
  return (
    <>
      <PageHeader icon="fileText" title={t.termsTitle} intro={t.termsIntro} />
      <InfoSections sections={t.termsSections} />
    </>
  );
}
