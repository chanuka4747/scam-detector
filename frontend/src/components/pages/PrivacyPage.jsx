import { PageHeader, InfoSections } from './shared.jsx';
import { isSmsGuardNative } from '../../smsGuard.js';

export default function PrivacyPage({ t }) {
  return (
    <>
      <PageHeader icon="lock" title={t.privacyTitle} intro={t.privacyIntro} />
      <InfoSections sections={t.privacySections.filter((section) => !section.smsOnly || isSmsGuardNative())} />
    </>
  );
}
