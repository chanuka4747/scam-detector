import { PageHeader, InfoSections } from './shared.jsx';
import { isSmsGuardNative } from '../../smsGuard.js';
import { localOnly } from '../../api.js';

export default function PrivacyPage({ t }) {
  return (
    <>
      <PageHeader icon="lock" title={t.privacyTitle} intro={t.privacyIntro} />
      <a className="underline" href="https://chanuka4747.github.io/scam-detector/privacy.html">
        {t.privacyTitle} (English)
      </a>
      <InfoSections sections={t.privacySections.filter((section) =>
        (!section.smsOnly || isSmsGuardNative()) && (!section.serverOnly || !localOnly)
      )} />
    </>
  );
}
