import { PageHeader, InfoSections } from './shared.jsx';

export default function PrivacyPage({ t }) {
  return (
    <>
      <PageHeader icon="lock" title={t.privacyTitle} intro={t.privacyIntro} />
      <InfoSections sections={t.privacySections} />
    </>
  );
}
