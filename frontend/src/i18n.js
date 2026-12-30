// All user-facing UI strings, in English (en), Sinhala (si) and Tamil (ta).
// Tamil is an extension beyond the proposal's Sinhala + English scope.
// Default language is English; the toggle in the header switches `lang`.

export const translations = {
  en: {
    appTitle:
      'AI-Powered Sinhala, Tamil and English Scam Message Detection and Awareness System',
    appSubtitle:
      'Check a suspicious message before you act. This tool supports your decision — it does not give a definitive verdict.',
    language: 'Language',
    pasteTextTab: 'Paste text',
    uploadScreenshotTab: 'Upload screenshot',
    messageLabel: 'Suspicious message',
    messagePlaceholder:
      'Paste the message here… e.g. an SMS, WhatsApp message, or email text',
    characters: 'characters',
    analyze: 'Analyze message',
    analyzing: 'Analyzing…',
    clear: 'Clear',
    trySample: 'Try an example',
    homeTitle: 'Check a message',
    homeHint: 'Paste a suspicious message. We explain the warning signs.',
    newCheck: 'Check another message',
    sampleEnglishScam: 'English scam example',
    sampleSinglishScam: 'Singlish scam example',
    sampleTamilScam: 'Tamil scam example',
    sampleLegitimate: 'Legitimate message example',
    dropZoneText: 'Drag and drop an image here, or click to choose a file',
    dropZoneHint: 'PNG, JPEG or WebP, up to 5 MB',
    chooseFile: 'Choose file',
    imagePreviewAlt: 'Preview of the uploaded screenshot',
    ocrRunning: 'Reading text from the image…',
    ocrProgress: 'OCR progress',
    extractedLabel:
      'Extracted text — please review and correct it before analysis',
    extractedPlaceholder:
      'Text read from the image will appear here. You can edit it before analyzing.',
    ocrFailed:
      'We could not read text from this image. Please type the message manually in the “Paste text” tab.',
    ocrNoText:
      'No text was found in this image. Please type the message manually in the “Paste text” tab.',
    invalidFileType: 'Please choose a PNG, JPEG or WebP image.',
    fileTooLarge: 'The image is too large. The maximum size is 5 MB.',
    emptyMessage: 'Please enter a message to analyze.',
    backendError:
      'Could not reach the analysis service. Please check your connection and try again.',
    resultTitle: 'Analysis result',
    riskScore: 'Risk score',
    riskCategories: {
      low: 'Low risk',
      moderate: 'Moderate risk',
      high: 'High risk',
      insufficient_evidence: 'Insufficient evidence',
    },
    lowRiskNote:
      'Low risk does not mean the message is safe. Stay cautious and verify through official channels.',
    insufficientNote:
      'There was not enough evidence to judge this message. Stay cautious and verify through official channels.',
    yourMessage: 'Your message (highlighted matches)',
    indicatorsTitle: 'Suspicious indicators found',
    noIndicators:
      'No suspicious indicators were found. This does not guarantee the message is safe — always verify through official channels.',
    matchedText: 'Matched text',
    weight: 'Weight',
    guidanceTitle: 'What to do next',
    disclaimerTitle: 'Disclaimer',
    defaultDisclaimer:
      'This is decision support only, not a definitive verdict. Always verify with the official organization using trusted contact details.',
    feedbackQuestion: 'Was this result helpful?',
    feedbackRatingLabel: 'Rate this result from 1 to 5 stars',
    feedbackCommentLabel: 'Comment (optional)',
    feedbackCommentPlaceholder: 'Your comment (optional)…',
    submitFeedback: 'Submit feedback',
    submittingFeedback: 'Submitting…',
    feedbackThanks: 'Thank you for your feedback.',
    feedbackUnavailable: 'Feedback is unavailable in this offline build.',
    feedbackQueued: 'Feedback saved on this device for later delivery.',
    feedbackError:
      'Could not send feedback. Please try again later.',
    selectRating: 'Please select a star rating first.',
    starLabel: (n) => `${n} star${n === 1 ? '' : 's'}`,
    privacyNote:
      'Privacy: your messages are not stored, and links in messages are never opened by this system.',
    installApp: 'Install app',
    installTitle: 'Install Scam Detector on your phone',
    installText:
      'Install this app on your home screen for quick access. It also works offline — messages are checked on your device.',
    installAndroid:
      'Android (Chrome): tap the \u22EE menu, then \u201CInstall app\u201D or \u201CAdd to Home screen\u201D.',
    installIos: 'iPhone (Safari): tap Share, then \u201CAdd to Home Screen\u201D.',
    installDismiss: 'Not now',
    installedNote: 'App installed — you can open it from your home screen.',
    offlineBadge: 'Offline mode — analyzed on your device',
    onlineBadge: 'Analyzed by the server',
    offlineNow: 'You are offline. Analysis will run on your device.',
    trustOffline: 'Works offline',
    trustPrivate: 'Private — checked on your device',
    trustBilingual: 'Sinhala + Tamil + English',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
    historyTitle: 'Recent checks (on this device only)',
    historyEmpty: 'No checks yet. Your recent results will appear here.',
    historyPrivacy:
      'History is stored only on this device. Only the time, risk and a short masked snippet are kept — never the full message.',
    clearHistory: 'Clear history',
    smsGuardTitle: 'SMS auto-detection (Android)',
    smsGuardDescription:
      'When this is on, incoming SMS messages are checked automatically on this phone, and you are warned about suspicious ones. Nothing is uploaded, and full messages are never stored — for warnings, only the sender, time, risk and a short masked snippet are kept on this device.',
    smsGuardToggleLabel: 'Automatically check incoming SMS',
    smsGuardOn: 'On',
    smsGuardOff: 'Off',
    smsGuardPermissionSms: 'SMS permission',
    smsGuardPermissionNotifications: 'Notification permission',
    smsGuardGranted: 'Granted',
    smsGuardNotGranted: 'Not granted',
    smsGuardGrantPermissions: 'Grant permissions',
    smsGuardCancel: 'Cancel',
    smsGuardAgree: 'Allow SMS checks',
    smsGuardDisclosure: 'Scam Detector will read new incoming SMS messages and sender details in the background, even when the app is closed, to detect scams. Checks run on this phone. For suspicious messages, the app stores the sender, time, score and a short masked snippet locally and can show an alert. You can turn this off and clear warnings in History.',
    smsGuardSmsPermissionNeeded:
      'SMS permission is required for auto-detection, so it stays off. Grant the SMS permission to turn it on.',
    smsGuardNotificationsOffNote:
      'Notifications are off. Warnings will still be listed here in the app, but you will not receive a notification when a suspicious SMS arrives.',
    smsGuardWarningsTitle: 'Auto-detected warnings',
    smsGuardWarningsEmpty:
      'No auto-detected warnings yet. Suspicious incoming SMS will appear here.',
    smsGuardClearWarnings: 'Clear warnings',
    smsGuardUnknownSender: 'Unknown sender',
    smsGuardError:
      'SMS auto-detection is not available right now on this device. Manual checking above still works.',
    smsGuardLoading: 'Loading…',
    shareResult: 'Share result',
    copyResult: 'Copy result',
    copied: 'Copied!',
    shareTitle: 'Scam Detector result',
    resultSummary: (category, score) =>
      `Risk: ${category} (${score}/100). Checked with the Sinhala, Tamil & English Scam Message Detector. Low risk does not mean safe — verify through official channels.`,
    indicatorsFoundCount: (n) =>
      `${n} suspicious indicator${n === 1 ? '' : 's'} found`,
    navLabel: 'Main navigation',
    navHome: 'Home',
    navHistory: 'History',
    navAbout: 'About',
    navContact: 'Contact',
    navPrivacy: 'Privacy',
    navHelp: 'Help',
    navTerms: 'Terms',
    aboutTitle: 'About Us',
    aboutIntro:
      'A trilingual awareness tool that helps people in Sri Lanka spot scam SMS, WhatsApp and email messages before they act on them.',
    aboutWhatTitle: 'What this app does',
    aboutWhatBody:
      'Paste a suspicious message, or upload a screenshot of it, and the app checks it for common scam warning signs — urgency pressure, requests for money or secret codes, impersonation of banks and government offices, prize claims and suspicious links. It then shows a risk score with a plain-language explanation of every warning sign it found, in English, Sinhala or Tamil, so you can decide what to do next.',
    aboutHowTitle: 'How detection works',
    aboutHowItems: [
      {
        title: 'Transparent weighted rules',
        body: 'The message is checked against explainable rule patterns written for English, Singlish (romanized Sinhala), Sinhala script and Tamil script. Every match adds a weight to the score and is shown to you with its explanation — there is no hidden black-box verdict.',
      },
      {
        title: 'Links are never opened',
        body: 'Web addresses in a message are examined by their written form only — for example shortened links or look-alike domain names. The system never fetches, visits or opens a link from a message.',
      },
      {
        title: 'Risk score from 0 to 100',
        body: 'Scores of 0–19 are Low risk, 20–49 are Moderate risk and 50–100 are High risk. If a message asks for an OTP, PIN or password, it is treated as high risk regardless of the total score, because genuine organizations never ask for those secrets.',
      },
      {
        title: 'Private by design',
        body: 'When you are offline, and in the Android app, checking happens entirely on your device. When you are online, the message text is sent to the project backend only to be analyzed and is not stored.',
      },
    ],
    aboutRiskBandsLabel: 'Risk bands',
    aboutFeaturesTitle: 'Features',
    aboutFeatures: [
      'Check a message by pasting its text',
      'Check a screenshot — text is read on your device (OCR) and you can correct it before analysis',
      'Explanations and guidance in English, Sinhala and Tamil',
      'Installable app (PWA) for your home screen',
      'Works offline — analysis runs on your device',
      'Recent-check history kept only on your device, with masked snippets',
    ],
    aboutDeveloperTitle: 'Developer',
    aboutDeveloperNameLabel: 'Name',
    aboutRegistrationLabel: 'Registration number',
    aboutModuleLabel: 'Module',
    aboutModuleValue: 'TICT3153 — Software Engineering',
    aboutProjectLabel: 'Project',
    aboutProjectValue: 'ICT Expo 5.0 — Individual Project',
    aboutVersionLabel: 'App version',
    contactTitle: 'Contact Us',
    contactIntro:
      'Questions, feedback or a scam message you think we should know about? Get in touch using the details below, or send us a message with the form.',
    contactDetailsTitle: 'Contact details',
    contactEmailLabel: 'Email',
    contactLocationLabel: 'Location',
    contactLocationValue: 'Sri Lanka',
    contactFormTitle: 'Send us a message',
    contactFormNote:
      'This form does not store anything. Pressing the button opens your email app with the message ready — you review it and press send yourself.',
    contactNameLabel: 'Your name',
    contactNamePlaceholder: 'e.g. Nimal Perera',
    contactFormEmailLabel: 'Your email',
    contactEmailPlaceholder: 'e.g. you@example.com',
    contactMessageLabel: 'Message',
    contactMessagePlaceholder: 'Write your question or feedback here…',
    contactSendEmail: 'Send via email app',
    contactNameRequired: 'Please enter your name.',
    contactEmailRequired: 'Please enter your email address.',
    contactEmailInvalid: 'Please enter a valid email address.',
    contactMessageRequired: 'Please write a message.',
    contactMailSubject: 'Scam Detector — contact message',
    contactSentNote:
      'Your email app should now open with your message ready to send. If nothing opened, please email us directly at',
    privacyTitle: 'Privacy Policy',
    privacyIntro:
      'This app is designed so that checking a message does not put your private information at risk. Here is exactly what happens to your data.',
    privacySections: [
      {
        title: 'On-device processing',
        body: 'When you are offline, and in the Android app, messages are analyzed entirely on your own device. The same rule patterns run locally, so you get a full result without anything leaving your phone.',
      },
      {
        title: 'Messages and screenshots',
        body: 'For offline and Android-app analysis, raw messages and screenshots are never stored and never uploaded. Screenshot text is read on your device (OCR); the image itself is not saved or sent anywhere.',
      },
      {
        serverOnly: true,
        title: 'Online analysis',
        body: 'When you are online, the message text you submit is sent to the project backend only so it can be analyzed. It is not stored, logged as message content, or shared with anyone.',
      },
      {
        serverOnly: true,
        title: 'Feedback',
        body: 'If you rate a result, your star rating and optional comment are stored so the detection rules can be improved. Feedback is not linked to your identity, and the message you checked is not stored with it.',
      },
      {
        title: 'History on this device',
        body: 'Your recent checks are kept only on this device, and only as the time, the risk result and a short masked snippet — never the full message. You can clear the history at any time.',
      },
      {
        smsOnly: true,
        title: 'SMS permission (Android app only)',
        body: 'SMS auto-detection exists only in the Android app and only if you turn it on and grant the SMS permission. Incoming SMS messages are then checked on the device itself; nothing is uploaded. For warnings, only the sender, time, risk and a short masked snippet are kept on the device. You can turn auto-detection off at any time.',
      },
      {
        title: 'No tracking or advertising',
        body: 'This app contains no advertising and no third-party tracking. Your data is not sold or shared.',
      },
      {
        title: 'Questions about privacy',
        body: 'If you have a question about this policy, please use the contact details on the Contact page.',
      },
    ],
    helpTitle: 'Help & FAQ',
    helpIntro: 'Answers to the questions people ask most about using this app.',
    helpFaqs: [
      {
        q: 'How do I check a message?',
        a: 'On the Home page, paste the message into the box and press “Analyze message”. You will see a risk score, the warning signs that were found with explanations, and guidance on what to do next. You can also try one of the sample messages to see how it works.',
      },
      {
        q: 'How does the screenshot check work?',
        a: 'Choose the “Upload screenshot” tab and select an image of the message. The app reads the text from the image on your device (OCR). Always review the extracted text and correct any reading mistakes before pressing analyze — the result is only as good as the text it checks.',
      },
      {
        q: 'How do I install the app?',
        a: 'Android (Chrome): tap the ⋮ menu, then “Install app” or “Add to Home screen”.\niPhone (Safari): tap Share, then “Add to Home Screen”.\nThe installed app opens full-screen and works offline.',
      },
      {
        smsOnly: true,
        q: 'How do I enable SMS auto-detection?',
        a: 'SMS auto-detection is available only in the Android app (APK), not in the browser or installed web app. Open the app, find the “SMS auto-detection” panel on the History page, grant the SMS permission (and notifications, so you can be alerted), then turn the toggle on. Incoming SMS messages are then checked automatically on your phone, and suspicious ones appear as warnings.',
      },
      {
        q: 'What do Low, Moderate, High and Insufficient evidence mean?',
        a: 'Low risk (0–19): few or no warning signs were found. Low risk does not mean the message is safe.\nModerate risk (20–49): some warning signs were found — be careful and verify before acting.\nHigh risk (50–100): strong warning signs were found — do not click links, send money or share codes.\nInsufficient evidence: the message was too short or unclear to judge. In every case, verify through official channels before acting.',
      },
      {
        q: 'Why might a genuine message be flagged, or a scam be missed?',
        a: 'Detection uses transparent rule patterns, so it has limits. A genuine message that uses urgent language or contains a link may be flagged, while a new scam written in an unusual way may not match any pattern. That is why this app supports your decision instead of giving a definitive verdict — always verify with the official organization using trusted contact details.',
      },
      {
        q: 'Is my message private?',
        a: 'Yes. Offline and in the Android app, checking happens entirely on your device and raw messages are never stored or uploaded. Online, the text is sent to the project backend only for analysis and is not stored. Links in messages are never opened. See the Privacy page for full details.',
      },
    ],
    termsTitle: 'Terms & Disclaimer',
    termsIntro:
      'Please read these terms before relying on a result from this app.',
    termsSections: [
      {
        title: 'Decision support only',
        body: 'This app provides decision support, not a definitive verdict. A result is an estimate based on warning-sign patterns; it cannot guarantee that a message is a scam or that it is safe.',
      },
      {
        title: 'Verify through official channels',
        body: 'Before acting on any message — paying money, clicking a link or sharing information — verify it with the official organization using trusted contact details you already have, such as the number on your bank card or the official website. Never use contact details provided inside the suspicious message itself.',
      },
      {
        title: 'Never share your secrets',
        body: 'Never share an OTP, PIN, password or card security code with anyone. Genuine banks, telecom providers and government offices will never ask for them by SMS, call or email.',
      },
      {
        title: 'No liability',
        body: 'This is a student project provided as-is for awareness and education. The developer is not liable for any loss or damage arising from using, or being unable to use, this app or from relying on its results.',
      },
      {
        title: 'Report scams',
        body: 'If you receive a scam message or have lost money, report it promptly to your bank, your telecom provider and the police. Quick reporting gives the best chance of stopping further loss.',
      },
      {
        title: 'Acceptable use',
        body: 'Use this app only to check messages for your own protection and awareness. Do not use it to create, test or improve scam messages, or in any way that harms others.',
      },
    ],
    indicatorCategories: {
      urgency: 'Urgency pressure',
      urgent_language: 'Urgent language',
      suspicious_link: 'Suspicious link',
      suspicious_url: 'Suspicious link',
      link: 'Link',
      shortened_url: 'Shortened link',
      short_url: 'Shortened link',
      url: 'Link',
      financial_request: 'Request for money',
      money_request: 'Request for money',
      payment_request: 'Payment request',
      bank_impersonation: 'Bank impersonation',
      impersonation: 'Impersonation',
      government_impersonation: 'Government impersonation',
      prize_scam: 'Prize / lottery claim',
      prize_lottery: 'Prize / lottery claim',
      advance_payment: 'Advance payment request',
      prize: 'Prize claim',
      lottery: 'Lottery claim',
      personal_information: 'Request for personal information',
      personal_info_request: 'Request for personal information',
      otp_request: 'OTP / PIN request',
      credential_request: 'Request for credentials',
      threat: 'Threat or intimidation',
      account_frozen: 'Account frozen claim',
      account_suspension: 'Account suspension claim',
      too_good_to_be_true: 'Too good to be true',
      secrecy: 'Secrecy pressure',
      unknown_sender: 'Unknown sender',
      grammar_spelling: 'Unusual spelling or grammar',
      gift_card: 'Gift card request',
      cryptocurrency: 'Cryptocurrency request',
      job_scam: 'Job offer claim',
      delivery_scam: 'Delivery / parcel claim',
      investment_scam: 'Investment claim',
      romance_scam: 'Romance / relationship claim',
      charity_scam: 'Charity / donation claim',
      tech_support_scam: 'Tech support claim',
      other: 'Other indicator',
    },
  },
  si: {
    appTitle:
      'AI බලයෙන් ක්‍රියාත්මක සිංහල, දෙමළ සහ ඉංග්‍රීසි වංචා පණිවිඩ හඳුනාගැනීමේ සහ දැනුවත් කිරීමේ පද්ධතිය',
    appSubtitle:
      'ක්‍රියා කිරීමට පෙර සැක සහිත පණිවිඩයක් පරීක්ෂා කරන්න. මෙම මෙවලම ඔබේ තීරණයට සහාය වේ — එය නිශ්චිත තීන්දුවක් ලබා නොදේ.',
    language: 'භාෂාව',
    pasteTextTab: 'පෙළ අලවන්න',
    uploadScreenshotTab: 'තිර රූපයක් උඩුගත කරන්න',
    messageLabel: 'සැක සහිත පණිවිඩය',
    messagePlaceholder:
      'පණිවිඩය මෙහි අලවන්න… උදාහරණයක් ලෙස SMS, WhatsApp පණිවිඩයක් හෝ විද්‍යුත් තැපැල් පණිවිඩයක්',
    characters: 'අක්ෂර',
    analyze: 'පණිවිඩය විශ්ලේෂණය කරන්න',
    analyzing: 'විශ්ලේෂණය කරමින්…',
    clear: 'හිස් කරන්න',
    trySample: 'උදාහරණයක් උත්සාහ කරන්න',
    homeTitle: 'පණිවිඩයක් පරීක්ෂා කරන්න',
    homeHint: 'සැක සහිත පණිවිඩයක් අලවන්න. අනතුරු ඇඟවීමේ ලක්ෂණ අපි පැහැදිලි කරන්නෙමු.',
    newCheck: 'තවත් පණිවිඩයක් පරීක්ෂා කරන්න',
    sampleEnglishScam: 'ඉංග්‍රීසි වංචා උදාහරණය',
    sampleSinglishScam: 'සිංලිෂ් වංචා උදාහරණය',
    sampleTamilScam: 'දෙමළ වංචා උදාහරණය',
    sampleLegitimate: 'විශ්වාසදායක පණිවිඩ උදාහරණය',
    dropZoneText:
      'රූපයක් මෙහි ඇද දමන්න, නැතහොත් ගොනුවක් තෝරා ගැනීමට ක්ලික් කරන්න',
    dropZoneHint: 'PNG, JPEG හෝ WebP, 5 MB දක්වා',
    chooseFile: 'ගොනුවක් තෝරන්න',
    imagePreviewAlt: 'උඩුගත කළ තිර රූපයේ පෙරදසුන',
    ocrRunning: 'රූපයෙන් පෙළ කියවමින්…',
    ocrProgress: 'පෙළ කියවීමේ ප්‍රගතිය',
    extractedLabel:
      'උපුටා ගත් පෙළ — විශ්ලේෂණයට පෙර කරුණාකර එය පරීක්ෂා කර නිවැරදි කරන්න',
    extractedPlaceholder:
      'රූපයෙන් කියවූ පෙළ මෙහි දිස් වනු ඇත. විශ්ලේෂණයට පෙර ඔබට එය සංස්කරණය කළ හැක.',
    ocrFailed:
      'මෙම රූපයෙන් පෙළ කියවීමට අපට නොහැකි විය. කරුණාකර “පෙළ අලවන්න” ටැබයේ පණිවිඩය ඔබම ටයිප් කරන්න.',
    ocrNoText:
      'මෙම රූපයේ පෙළක් හමු නොවීය. කරුණාකර “පෙළ අලවන්න” ටැබයේ පණිවිඩය ඔබම ටයිප් කරන්න.',
    invalidFileType: 'කරුණාකර PNG, JPEG හෝ WebP රූපයක් තෝරන්න.',
    fileTooLarge: 'රූපය ඉතා විශාලය. උපරිම ප්‍රමාණය 5 MB කි.',
    emptyMessage: 'විශ්ලේෂණය කිරීමට කරුණාකර පණිවිඩයක් ඇතුළත් කරන්න.',
    backendError:
      'විශ්ලේෂණ සේවාවට සම්බන්ධ වීමට නොහැකි විය. කරුණාකර ඔබේ සම්බන්ධතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
    resultTitle: 'විශ්ලේෂණ ප්‍රතිඵලය',
    riskScore: 'අවදානම් ලකුණු',
    riskCategories: {
      low: 'අඩු අවදානම',
      moderate: 'මධ්‍යම අවදානම',
      high: 'ඉහළ අවදානම',
      insufficient_evidence: 'ප්‍රමාණවත් සාක්ෂි නොමැත',
    },
    lowRiskNote:
      'අඩු අවදානම යනු පණිවිඩය ආරක්ෂිත බව නොවේ. ප්‍රවේශම් වී නිල මාර්ග හරහා තහවුරු කර ගන්න.',
    insufficientNote:
      'මෙම පණිවිඩය විනිශ්චය කිරීමට ප්‍රමාණවත් සාක්ෂි නොතිබුණි. ප්‍රවේශම් වී නිල මාර්ග හරහා තහවුරු කර ගන්න.',
    yourMessage: 'ඔබේ පණිවිඩය (උද්දීපනය කළ ගැලපීම්)',
    indicatorsTitle: 'හමු වූ සැක සහිත දර්ශක',
    noIndicators:
      'සැක සහිත දර්ශක කිසිවක් හමු නොවීය. මෙයින් පණිවිඩය ආරක්ෂිත බවට සහතිකයක් නොලැබේ — සැමවිටම නිල මාර්ග හරහා තහවුරු කර ගන්න.',
    matchedText: 'ගැලපෙන පෙළ',
    weight: 'බර',
    guidanceTitle: 'ඊළඟට කළ යුත්තේ කුමක්ද',
    disclaimerTitle: 'වගකීමෙන් නිදහස් වීමේ ප්‍රකාශය',
    defaultDisclaimer:
      'මෙය තීරණ ගැනීමට සහාය වීමක් පමණි, නිශ්චිත තීන්දුවක් නොවේ. සැමවිටම විශ්වාසදායක සම්බන්ධතා විස්තර භාවිතා කර නිල ආයතනයෙන් තහවුරු කර ගන්න.',
    feedbackQuestion: 'මෙම ප්‍රතිඵලය ප්‍රයෝජනවත් වූයේද?',
    feedbackRatingLabel: 'මෙම ප්‍රතිඵලයට තරු 1 සිට 5 දක්වා ලකුණු දෙන්න',
    feedbackCommentLabel: 'අදහස (අත්‍යවශ්‍ය නොවේ)',
    feedbackCommentPlaceholder: 'ඔබේ අදහස (අත්‍යවශ්‍ය නොවේ)…',
    submitFeedback: 'ප්‍රතිචාරය යවන්න',
    submittingFeedback: 'යවමින්…',
    feedbackThanks: 'ඔබේ ප්‍රතිචාරයට ස්තුතියි.',
    feedbackUnavailable: 'මෙම නොබැඳි අනුවාදයෙන් ප්‍රතිචාර යැවිය නොහැක.',
    feedbackQueued: 'පසුව යැවීමට ඔබේ ප්‍රතිචාරය මෙම උපාංගයේ සුරැකිණි.',
    feedbackError:
      'ප්‍රතිචාරය යැවීමට නොහැකි විය. කරුණාකර පසුව නැවත උත්සාහ කරන්න.',
    selectRating: 'කරුණාකර පළමුව තරු ලකුණක් තෝරන්න.',
    starLabel: (n) => `තරු ${n}`,
    privacyNote:
      'පෞද්ගලිකත්වය: ඔබේ පණිවිඩ ගබඩා කරනු නොලැබේ, තවද පණිවිඩවල ඇති සබැඳි මෙම පද්ධතිය විසින් කිසිවිටෙක විවෘත කරනු නොලැබේ.',
    installApp: 'යෙදුම ස්ථාපනය කරන්න',
    installTitle: 'Scam Detector ඔබේ දුරකථනයේ ස්ථාපනය කරන්න',
    installText:
      'ඉක්මන් ප්‍රවේශය සඳහා මෙම යෙදුම ඔබේ මුල් තිරයට එක් කරන්න. එය අන්තර්ජාලය නොමැතිව ද ක්‍රියා කරයි — පණිවිඩ ඔබේ උපාංගයේදීම පරීක්ෂා කරනු ලැබේ.',
    installAndroid:
      'Android (Chrome): \u22EE මෙනුව තට්ටු කර, \u201CInstall app\u201D හෝ \u201CAdd to Home screen\u201D තෝරන්න.',
    installIos: 'iPhone (Safari): Share තට්ටු කර, \u201CAdd to Home Screen\u201D තෝරන්න.',
    installDismiss: 'දැන් නොවේ',
    installedNote: 'යෙදුම ස්ථාපනය කර ඇත — ඔබේ මුල් තිරයෙන් එය විවෘත කළ හැක.',
    offlineBadge: 'අන්තර්ජාලය නොමැති ආකාරය — ඔබේ උපාංගයේදීම විශ්ලේෂණය කරන ලදී',
    onlineBadge: 'සේවාදායකය මගින් විශ්ලේෂණය කරන ලදී',
    offlineNow: 'ඔබ අන්තර්ජාලයෙන් විසන්ධි වී ඇත. විශ්ලේෂණය ඔබේ උපාංගයේදීම සිදු වනු ඇත.',
    trustOffline: 'අන්තර්ජාලය නැතුවත් ක්‍රියාත්මකයි',
    trustPrivate: 'පෞද්ගලිකයි — ඔබේ උපාංගයේම පරීක්ෂා කෙරේ',
    trustBilingual: 'සිංහල + දෙමළ + ඉංග්‍රීසි',
    darkMode: 'අඳුරු ආකාරය',
    lightMode: 'ආලෝක ආකාරය',
    historyTitle: 'මෑත පරීක්ෂා (මෙම උපාංගයේ පමණි)',
    historyEmpty: 'තවම පරීක්ෂා නැත. ඔබේ මෑත ප්‍රතිඵල මෙහි දිස් වනු ඇත.',
    historyPrivacy:
      'ඉතිහාසය ගබඩා කරනුයේ මෙම උපාංගයේ පමණි. තබා ගනුයේ වේලාව, අවදානම සහ කෙටි ආවරණය කළ කොටසක් පමණි — සම්පූර්ණ පණිවිඩය කිසිවිටෙක නොවේ.',
    clearHistory: 'ඉතිහාසය මකන්න',
    smsGuardTitle: 'ස්වයංක්‍රීය SMS පරීක්ෂාව (Android)',
    smsGuardDescription:
      'මෙය ක්‍රියාත්මක කළ විට, ලැබෙන SMS පණිවිඩ මෙම දුරකථනයේදීම ස්වයංක්‍රීයව පරීක්ෂා කර, සැක සහිත පණිවිඩ ගැන ඔබට අනතුරු අඟවනු ලැබේ. කිසිවක් උඩුගත කරනු නොලැබේ, තවද සම්පූර්ණ පණිවිඩ කිසිවිටෙක ගබඩා කරනු නොලැබේ — අනතුරු ඇඟවීම් සඳහා තබා ගනුයේ යවන්නා, වේලාව, අවදානම සහ කෙටි ආවරණය කළ කොටසක් පමණි, ඒවා ද මෙම උපාංගයේමය.',
    smsGuardToggleLabel: 'ලැබෙන SMS ස්වයංක්‍රීයව පරීක්ෂා කරන්න',
    smsGuardOn: 'ක්‍රියාත්මකයි',
    smsGuardOff: 'අක්‍රියයි',
    smsGuardPermissionSms: 'SMS අවසරය',
    smsGuardPermissionNotifications: 'දැනුම්දීම් අවසරය',
    smsGuardGranted: 'අවසර දී ඇත',
    smsGuardNotGranted: 'අවසර දී නැත',
    smsGuardGrantPermissions: 'අවසර දෙන්න',
    smsGuardCancel: 'අවලංගු කරන්න',
    smsGuardAgree: 'SMS පරීක්ෂාවට ඉඩ දෙන්න',
    smsGuardDisclosure: 'වංචා හඳුනාගැනීමට Scam Detector යෙදුම වසා තිබෙන විටත් අලුතින් ලැබෙන SMS පණිවිඩ සහ යවන්නාගේ තොරතුරු පසුබිමින් කියවයි. පරීක්ෂාව මෙම දුරකථනයේම සිදුවේ. සැක සහිත පණිවිඩවල යවන්නා, වේලාව, ලකුණු සහ කොටසක් ආවරණය කළ කෙටි උපුටනයක් දුරකථනයේ තබා අනතුරු ඇඟවීමක් පෙන්විය හැක. ඉතිහාසය තුළ මෙය අක්‍රිය කර අනතුරු ඇඟවීම් ඉවත් කළ හැක.',
    smsGuardSmsPermissionNeeded:
      'ස්වයංක්‍රීය පරීක්ෂාව සඳහා SMS අවසරය අත්‍යවශ්‍ය බැවින් එය අක්‍රියව පවතී. එය ක්‍රියාත්මක කිරීමට SMS අවසරය දෙන්න.',
    smsGuardNotificationsOffNote:
      'දැනුම්දීම් අක්‍රිය කර ඇත. අනතුරු ඇඟවීම් මෙම යෙදුම තුළ තවමත් ලැයිස්තුගත වනු ඇත, නමුත් සැක සහිත SMS එකක් ලැබෙන විට ඔබට දැනුම්දීමක් නොලැබෙනු ඇත.',
    smsGuardWarningsTitle: 'ස්වයංක්‍රීයව හඳුනාගත් අනතුරු ඇඟවීම්',
    smsGuardWarningsEmpty:
      'තවම ස්වයංක්‍රීයව හඳුනාගත් අනතුරු ඇඟවීම් නැත. සැක සහිතව ලැබෙන SMS මෙහි දිස් වනු ඇත.',
    smsGuardClearWarnings: 'අනතුරු ඇඟවීම් මකන්න',
    smsGuardUnknownSender: 'නොදන්නා යවන්නා',
    smsGuardError:
      'මෙම උපාංගයේ SMS ස්වයංක්‍රීය පරීක්ෂාව දැනට ලබා ගත නොහැක. ඉහතින් ඔබම පණිවිඩ පරීක්ෂා කිරීම තවමත් ක්‍රියාත්මක වේ.',
    smsGuardLoading: 'පූරණය කරමින්…',
    shareResult: 'ප්‍රතිඵලය බෙදා ගන්න',
    copyResult: 'ප්‍රතිඵලය පිටපත් කරන්න',
    copied: 'පිටපත් කරන ලදී!',
    shareTitle: 'Scam Detector ප්‍රතිඵලය',
    resultSummary: (category, score) =>
      `අවදානම: ${category} (${score}/100). සිංහල, දෙමළ සහ ඉංග්‍රීසි වංචා පණිවිඩ හඳුනාගැනීමේ පද්ධතියෙන් පරීක්ෂා කරන ලදී. අඩු අවදානම යනු ආරක්ෂිත බව නොවේ — නිල මාර්ග හරහා තහවුරු කර ගන්න.`,
    indicatorsFoundCount: (n) => `සැක සහිත දර්ශක ${n}ක් හමු විය`,
    navLabel: 'ප්‍රධාන සංචාලනය',
    navHome: 'මුල් පිටුව',
    navHistory: 'ඉතිහාසය',
    navAbout: 'අප ගැන',
    navContact: 'අමතන්න',
    navPrivacy: 'රහස්‍යතාව',
    navHelp: 'උපකාර',
    navTerms: 'කොන්දේසි',
    aboutTitle: 'අප ගැන',
    aboutIntro:
      'ශ්‍රී ලංකාවේ ජනතාවට වංචා SMS, WhatsApp සහ විද්‍යුත් තැපැල් පණිවිඩ, ඒවා අනුව ක්‍රියා කිරීමට පෙර හඳුනා ගැනීමට උපකාර වන ත්‍රිභාෂා දැනුවත් කිරීමේ මෙවලමකි.',
    aboutWhatTitle: 'මෙම යෙදුම කරන්නේ කුමක්ද',
    aboutWhatBody:
      'සැක සහිත පණිවිඩයක් අලවන්න, නැතහොත් එහි තිර රූපයක් උඩුගත කරන්න. එවිට හදිසි බව පිළිබඳ පීඩනය, මුදල් හෝ රහස් කේත ඉල්ලීම්, බැංකු සහ රජයේ කාර්යාල ලෙස පෙනී සිටීම, ත්‍යාග පිළිබඳ ප්‍රකාශ සහ සැක සහිත සබැඳි වැනි පොදු වංචා අනතුරු ඇඟවීමේ ලක්ෂණ සඳහා යෙදුම එය පරීක්ෂා කරයි. ඉන්පසු හමු වූ සෑම අනතුරු ඇඟවීමේ ලක්ෂණයක්ම පිළිබඳ සරල පැහැදිලි කිරීමක් සමඟ අවදානම් ලකුණු ඉංග්‍රීසි, සිංහල හෝ දෙමළ භාෂාවෙන් පෙන්වන බැවින්, ඊළඟට කළ යුත්තේ කුමක්ද යන්න ඔබට තීරණය කළ හැක.',
    aboutHowTitle: 'හඳුනාගැනීම ක්‍රියාත්මක වන ආකාරය',
    aboutHowItems: [
      {
        title: 'විනිවිද පෙනෙන බරිත නීති',
        body: 'පණිවිඩය, ඉංග්‍රීසි, සිංලිෂ් (රෝමානු අක්ෂරවලින් ලියූ සිංහල), සිංහල අක්ෂර සහ දෙමළ අක්ෂර සඳහා ලියන ලද, පැහැදිලි කළ හැකි නීති රටා සමඟ පරීක්ෂා කරනු ලැබේ. සෑම ගැලපීමක්ම ලකුණුවලට බරක් එක් කරන අතර, එහි පැහැදිලි කිරීම සමඟ ඔබට පෙන්වනු ලැබේ — සැඟවුණු, පැහැදිලි කළ නොහැකි තීන්දුවක් මෙහි නැත.',
      },
      {
        title: 'සබැඳි කිසිවිටෙක විවෘත කරනු නොලැබේ',
        body: 'පණිවිඩයක ඇති වෙබ් ලිපින පරීක්ෂා කරනුයේ ඒවායේ ලියා ඇති ආකාරය අනුව පමණි — උදාහරණයක් ලෙස කෙටි කළ සබැඳි හෝ සමාන පෙනුමක් ඇති ව්‍යාජ වසම් නාම. පණිවිඩයක ඇති සබැඳියක් මෙම පද්ධතිය කිසිවිටෙක ලබා ගන්නේ, පිවිසෙන්නේ හෝ විවෘත කරන්නේ නැත.',
      },
      {
        title: '0 සිට 100 දක්වා අවදානම් ලකුණු',
        body: '0–19 ලකුණු අඩු අවදානම ද, 20–49 මධ්‍යම අවදානම ද, 50–100 ඉහළ අවදානම ද වේ. පණිවිඩයකින් OTP එකක්, PIN එකක් හෝ මුරපදයක් ඉල්ලා සිටී නම්, සැබෑ ආයතන කිසිවිටෙක එම රහස් තොරතුරු නොඉල්ලන බැවින්, මුළු ලකුණු ප්‍රමාණය කුමක් වුවද එය ඉහළ අවදානමක් ලෙස සලකනු ලැබේ.',
      },
      {
        title: 'නිර්මාණයෙන්ම පෞද්ගලිකයි',
        body: 'ඔබ අන්තර්ජාලයෙන් විසන්ධි වී සිටින විට සහ Android යෙදුමේදී, පරීක්ෂාව සම්පූර්ණයෙන්ම ඔබේ උපාංගයේදීම සිදු වේ. ඔබ අන්තර්ජාලයට සම්බන්ධ වී සිටින විට, පණිවිඩයේ පෙළ ව්‍යාපෘතියේ සේවාදායකයට යවනුයේ විශ්ලේෂණය සඳහා පමණක් වන අතර එය ගබඩා කරනු නොලැබේ.',
      },
    ],
    aboutRiskBandsLabel: 'අවදානම් පරාස',
    aboutFeaturesTitle: 'විශේෂාංග',
    aboutFeatures: [
      'පණිවිඩයේ පෙළ අලවා එය පරීක්ෂා කිරීම',
      'තිර රූපයක් පරීක්ෂා කිරීම — පෙළ ඔබේ උපාංගයේදීම කියවනු ලබන අතර (OCR), විශ්ලේෂණයට පෙර ඔබට එය නිවැරදි කළ හැක',
      'ඉංග්‍රීසි, සිංහල සහ දෙමළ භාෂාවලින් පැහැදිලි කිරීම් සහ මග පෙන්වීම',
      'ඔබේ මුල් තිරය සඳහා ස්ථාපනය කළ හැකි යෙදුමක් (PWA)',
      'අන්තර්ජාලය නොමැතිව ක්‍රියාත්මක වේ — විශ්ලේෂණය ඔබේ උපාංගයේදීම සිදු වේ',
      'ආවරණය කළ කෙටි කොටස් සමඟ, ඔබේ උපාංගයේ පමණක් තබා ගන්නා මෑත පරීක්ෂා ඉතිහාසය',
    ],
    aboutDeveloperTitle: 'සංවර්ධකයා',
    aboutDeveloperNameLabel: 'නම',
    aboutRegistrationLabel: 'ලියාපදිංචි අංකය',
    aboutModuleLabel: 'මොඩියුලය',
    aboutModuleValue: 'TICT3153 — මෘදුකාංග ඉංජිනේරු විද්‍යාව',
    aboutProjectLabel: 'ව්‍යාපෘතිය',
    aboutProjectValue: 'ICT Expo 5.0 — තනි පුද්ගල ව්‍යාපෘතිය',
    aboutVersionLabel: 'යෙදුම් සංස්කරණය',
    contactTitle: 'අප අමතන්න',
    contactIntro:
      'ප්‍රශ්න, ප්‍රතිචාර හෝ අප දැන ගත යුතු යැයි ඔබ සිතන වංචා පණිවිඩයක් තිබේද? පහත විස්තර භාවිතා කර අප අමතන්න, නැතහොත් ආකෘතියෙන් අපට පණිවිඩයක් එවන්න.',
    contactDetailsTitle: 'සම්බන්ධතා විස්තර',
    contactEmailLabel: 'විද්‍යුත් තැපෑල',
    contactLocationLabel: 'ස්ථානය',
    contactLocationValue: 'ශ්‍රී ලංකාව',
    contactFormTitle: 'අපට පණිවිඩයක් එවන්න',
    contactFormNote:
      'මෙම ආකෘතිය කිසිවක් ගබඩා නොකරයි. බොත්තම එබූ විට පණිවිඩය සූදානම් කර ඔබේ විද්‍යුත් තැපැල් යෙදුම විවෘත වේ — එය පරීක්ෂා කර ඔබම යවන්න.',
    contactNameLabel: 'ඔබේ නම',
    contactNamePlaceholder: 'උදා: නිමල් පෙරේරා',
    contactFormEmailLabel: 'ඔබේ විද්‍යුත් තැපෑල',
    contactEmailPlaceholder: 'උදා: you@example.com',
    contactMessageLabel: 'පණිවිඩය',
    contactMessagePlaceholder: 'ඔබේ ප්‍රශ්නය හෝ ප්‍රතිචාරය මෙහි ලියන්න…',
    contactSendEmail: 'විද්‍යුත් තැපැල් යෙදුමෙන් යවන්න',
    contactNameRequired: 'කරුණාකර ඔබේ නම ඇතුළත් කරන්න.',
    contactEmailRequired: 'කරුණාකර ඔබේ විද්‍යුත් තැපැල් ලිපිනය ඇතුළත් කරන්න.',
    contactEmailInvalid: 'කරුණාකර වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න.',
    contactMessageRequired: 'කරුණාකර පණිවිඩයක් ලියන්න.',
    contactMailSubject: 'Scam Detector — සම්බන්ධතා පණිවිඩය',
    contactSentNote:
      'ඔබේ පණිවිඩය යැවීමට සූදානම් කර ඔබේ විද්‍යුත් තැපැල් යෙදුම දැන් විවෘත විය යුතුය. කිසිවක් විවෘත නොවූයේ නම්, කරුණාකර අපට කෙලින්ම විද්‍යුත් තැපෑලක් එවන්න:',
    privacyTitle: 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය',
    privacyIntro:
      'පණිවිඩයක් පරීක්ෂා කිරීමෙන් ඔබේ පුද්ගලික තොරතුරු අවදානමට ලක් නොවන ආකාරයට මෙම යෙදුම නිර්මාණය කර ඇත. ඔබේ දත්තවලට සිදු වන්නේ කුමක්ද යන්න මෙහි හරියටම දක්වා ඇත.',
    privacySections: [
      {
        title: 'උපාංගයේදීම සැකසීම',
        body: 'ඔබ අන්තර්ජාලයෙන් විසන්ධි වී සිටින විට සහ Android යෙදුමේදී, පණිවිඩ සම්පූර්ණයෙන්ම ඔබේම උපාංගයේ විශ්ලේෂණය කරනු ලැබේ. එම නීති රටාම දේශීයව ක්‍රියාත්මක වන බැවින්, කිසිවක් ඔබේ දුරකථනයෙන් පිටතට නොගොස් ඔබට සම්පූර්ණ ප්‍රතිඵලයක් ලැබේ.',
      },
      {
        title: 'පණිවිඩ සහ තිර රූප',
        body: 'අන්තර්ජාලය නොමැතිව සහ Android යෙදුමෙන් විශ්ලේෂණය කිරීමේදී, මුල් පණිවිඩ සහ තිර රූප කිසිවිටෙක ගබඩා කරනු හෝ උඩුගත කරනු නොලැබේ. තිර රූපයේ පෙළ ඔබේ උපාංගයේදීම කියවනු ලැබේ (OCR); රූපයම සුරකිනු හෝ කොතැනකටවත් යවනු නොලැබේ.',
      },
      {
        serverOnly: true,
        title: 'අන්තර්ජාලය හරහා විශ්ලේෂණය',
        body: 'ඔබ අන්තර්ජාලයට සම්බන්ධ වී සිටින විට, ඔබ ඉදිරිපත් කරන පණිවිඩයේ පෙළ ව්‍යාපෘතියේ සේවාදායකයට යවනුයේ එය විශ්ලේෂණය කළ හැකි වන පරිදි පමණි. එය ගබඩා කරනු, පණිවිඩ අන්තර්ගතය ලෙස සටහන් කරනු, හෝ කිසිවෙකු සමඟ බෙදා ගනු නොලැබේ.',
      },
      {
        serverOnly: true,
        title: 'ප්‍රතිචාර',
        body: 'ඔබ ප්‍රතිඵලයකට ලකුණු දුන්නේ නම්, හඳුනාගැනීමේ නීති වැඩි දියුණු කළ හැකි වන පරිදි ඔබේ තරු ලකුණු සහ අත්‍යවශ්‍ය නොවන අදහස ගබඩා කරනු ලැබේ. ප්‍රතිචාරය ඔබේ අනන්‍යතාවයට සම්බන්ධ කරනු නොලැබේ, තවද ඔබ පරීක්ෂා කළ පණිවිඩය එය සමඟ ගබඩා කරනු නොලැබේ.',
      },
      {
        title: 'මෙම උපාංගයේ ඉතිහාසය',
        body: 'ඔබේ මෑත පරීක්ෂා තබා ගනුයේ මෙම උපාංගයේ පමණි, ඒවා ද වේලාව, අවදානම් ප්‍රතිඵලය සහ කෙටි ආවරණය කළ කොටසක් ලෙස පමණි — සම්පූර්ණ පණිවිඩය කිසිවිටෙක නොවේ. ඕනෑම වේලාවක ඔබට ඉතිහාසය මකා දැමිය හැක.',
      },
      {
        smsOnly: true,
        title: 'SMS අවසරය (Android යෙදුමේ පමණි)',
        body: 'ස්වයංක්‍රීය SMS පරීක්ෂාව ඇත්තේ Android යෙදුමේ පමණි, ඒ ද ඔබ එය ක්‍රියාත්මක කර SMS අවසරය දුන්නේ නම් පමණි. එවිට ලැබෙන SMS පණිවිඩ උපාංගයේදීම පරීක්ෂා කරනු ලැබේ; කිසිවක් උඩුගත කරනු නොලැබේ. අනතුරු ඇඟවීම් සඳහා තබා ගනුයේ යවන්නා, වේලාව, අවදානම සහ කෙටි ආවරණය කළ කොටසක් පමණි, ඒවා ද උපාංගයේමය. ඕනෑම වේලාවක ඔබට ස්වයංක්‍රීය පරීක්ෂාව අක්‍රිය කළ හැක.',
      },
      {
        title: 'ලුහුබැඳීමක් හෝ වෙළඳ දැන්වීම් නැත',
        body: 'මෙම යෙදුමේ වෙළඳ දැන්වීම් හෝ තෙවන පාර්ශ්ව ලුහුබැඳීමක් අඩංගු නොවේ. ඔබේ දත්ත විකුණනු හෝ බෙදා ගනු නොලැබේ.',
      },
      {
        title: 'පෞද්ගලිකත්වය පිළිබඳ ප්‍රශ්න',
        body: 'මෙම ප්‍රතිපත්තිය පිළිබඳ ඔබට ප්‍රශ්නයක් ඇත්නම්, කරුණාකර සම්බන්ධතා පිටුවේ ඇති සම්බන්ධතා විස්තර භාවිතා කරන්න.',
      },
    ],
    helpTitle: 'උපකාර සහ නිතර අසන ප්‍රශ්න',
    helpIntro: 'මෙම යෙදුම භාවිතා කිරීම පිළිබඳ ජනතාව වැඩියෙන්ම අසන ප්‍රශ්නවලට පිළිතුරු.',
    helpFaqs: [
      {
        q: 'මම පණිවිඩයක් පරීක්ෂා කරන්නේ කෙසේද?',
        a: 'මුල් පිටුවේ, පණිවිඩය කොටුවට අලවා “පණිවිඩය විශ්ලේෂණය කරන්න” ඔබන්න. ඔබට අවදානම් ලකුණු, පැහැදිලි කිරීම් සමඟ හමු වූ අනතුරු ඇඟවීමේ ලක්ෂණ සහ ඊළඟට කළ යුතු දේ පිළිබඳ මග පෙන්වීම දැක ගත හැක. එය ක්‍රියාත්මක වන ආකාරය බැලීමට උදාහරණ පණිවිඩයක් ද උත්සාහ කළ හැක.',
      },
      {
        q: 'තිර රූප පරීක්ෂාව ක්‍රියාත්මක වන්නේ කෙසේද?',
        a: '“තිර රූපයක් උඩුගත කරන්න” ටැබය තෝරා පණිවිඩයේ රූපයක් තෝරන්න. යෙදුම ඔබේ උපාංගයේදීම රූපයෙන් පෙළ කියවයි (OCR). විශ්ලේෂණය එබීමට පෙර සැමවිටම උපුටා ගත් පෙළ පරීක්ෂා කර කියවීමේ වැරදි නිවැරදි කරන්න — ප්‍රතිඵලයේ ගුණාත්මකභාවය එය පරීක්ෂා කරන පෙළ මත රඳා පවතී.',
      },
      {
        q: 'මම යෙදුම ස්ථාපනය කරන්නේ කෙසේද?',
        a: 'Android (Chrome): ⋮ මෙනුව තට්ටු කර, “Install app” හෝ “Add to Home screen” තෝරන්න.\niPhone (Safari): Share තට්ටු කර, “Add to Home Screen” තෝරන්න.\nස්ථාපනය කළ යෙදුම සම්පූර්ණ තිරයෙන් විවෘත වන අතර අන්තර්ජාලය නොමැතිව ද ක්‍රියා කරයි.',
      },
      {
        smsOnly: true,
        q: 'මම ස්වයංක්‍රීය SMS පරීක්ෂාව ක්‍රියාත්මක කරන්නේ කෙසේද?',
        a: 'ස්වයංක්‍රීය SMS පරීක්ෂාව ලබා ගත හැක්කේ Android යෙදුමේ (APK) පමණි; බ්‍රවුසරයේ හෝ ස්ථාපනය කළ වෙබ් යෙදුමේ එය නැත. යෙදුම විවෘත කර, ඉතිහාස පිටුවේ “ස්වයංක්‍රීය SMS පරීක්ෂාව” පැනලය සොයා, SMS අවසරය දෙන්න (ඔබට දැනුම් දිය හැකි වන පරිදි දැනුම්දීම් අවසරය ද දෙන්න), ඉන්පසු එය ක්‍රියාත්මක කරන්න. එවිට ලැබෙන SMS පණිවිඩ ඔබේ දුරකථනයේදීම ස්වයංක්‍රීයව පරීක්ෂා කරන අතර, සැක සහිත පණිවිඩ අනතුරු ඇඟවීම් ලෙස දිස් වේ.',
      },
      {
        q: 'අඩු, මධ්‍යම, ඉහළ අවදානම සහ ප්‍රමාණවත් සාක්ෂි නොමැත යන්නෙන් අදහස් වන්නේ කුමක්ද?',
        a: 'අඩු අවදානම (0–19): අනතුරු ඇඟවීමේ ලක්ෂණ ස්වල්පයක් හෝ කිසිවක් හමු නොවීය. අඩු අවදානම යනු පණිවිඩය ආරක්ෂිත බව නොවේ.\nමධ්‍යම අවදානම (20–49): අනතුරු ඇඟවීමේ ලක්ෂණ කිහිපයක් හමු විය — ප්‍රවේශම් වී ක්‍රියා කිරීමට පෙර තහවුරු කර ගන්න.\nඉහළ අවදානම (50–100): ප්‍රබල අනතුරු ඇඟවීමේ ලක්ෂණ හමු විය — සබැඳි ක්ලික් නොකරන්න, මුදල් නොයවන්න, කේත බෙදා නොගන්න.\nප්‍රමාණවත් සාක්ෂි නොමැත: පණිවිඩය විනිශ්චය කිරීමට තරම් එය ඉතා කෙටි හෝ අපැහැදිලි විය. සෑම අවස්ථාවකම, ක්‍රියා කිරීමට පෙර නිල මාර්ග හරහා තහවුරු කර ගන්න.',
      },
      {
        q: 'සැබෑ පණිවිඩයක් සලකුණු වීමට හෝ වංචාවක් මග හැරීමට හේතුව කුමක්ද?',
        a: 'හඳුනාගැනීම විනිවිද පෙනෙන නීති රටා භාවිතා කරන බැවින් එහි සීමා ඇත. හදිසි භාෂාවක් භාවිතා කරන හෝ සබැඳියක් අඩංගු සැබෑ පණිවිඩයක් සලකුණු විය හැකි අතර, අසාමාන්‍ය ආකාරයකින් ලියූ නව වංචාවක් කිසිදු රටාවකට නොගැලපිය හැක. එබැවින් මෙම යෙදුම නිශ්චිත තීන්දුවක් ලබා දීම වෙනුවට ඔබේ තීරණයට සහාය වේ — සැමවිටම විශ්වාසදායක සම්බන්ධතා විස්තර භාවිතා කර නිල ආයතනයෙන් තහවුරු කර ගන්න.',
      },
      {
        q: 'මගේ පණිවිඩය පෞද්ගලිකද?',
        a: 'ඔව්. අන්තර්ජාලය නොමැතිව සහ Android යෙදුමේදී, පරීක්ෂාව සම්පූර්ණයෙන්ම ඔබේ උපාංගයේදීම සිදු වන අතර මුල් පණිවිඩ කිසිවිටෙක ගබඩා කරනු හෝ උඩුගත කරනු නොලැබේ. අන්තර්ජාලය හරහා, පෙළ ව්‍යාපෘතියේ සේවාදායකයට යවනුයේ විශ්ලේෂණය සඳහා පමණක් වන අතර එය ගබඩා කරනු නොලැබේ. පණිවිඩවල ඇති සබැඳි කිසිවිටෙක විවෘත කරනු නොලැබේ. සම්පූර්ණ විස්තර සඳහා පෞද්ගලිකත්ව පිටුව බලන්න.',
      },
    ],
    termsTitle: 'කොන්දේසි සහ වගකීමෙන් නිදහස් වීමේ ප්‍රකාශය',
    termsIntro:
      'මෙම යෙදුමේ ප්‍රතිඵලයක් මත රඳා පැවතීමට පෙර කරුණාකර මෙම කොන්දේසි කියවන්න.',
    termsSections: [
      {
        title: 'තීරණ ගැනීමට සහාය වීමක් පමණි',
        body: 'මෙම යෙදුම ලබා දෙන්නේ තීරණ ගැනීමට සහාය වීමක් මිස නිශ්චිත තීන්දුවක් නොවේ. ප්‍රතිඵලයක් යනු අනතුරු ඇඟවීමේ ලක්ෂණ රටා මත පදනම් වූ ඇස්තමේන්තුවකි; පණිවිඩයක් වංචාවක් බවට හෝ එය ආරක්ෂිත බවට එයට සහතික විය නොහැක.',
      },
      {
        title: 'නිල මාර්ග හරහා තහවුරු කර ගන්න',
        body: 'මුදල් ගෙවීම, සබැඳියක් ක්ලික් කිරීම හෝ තොරතුරු බෙදා ගැනීම වැනි ඕනෑම පණිවිඩයක් අනුව ක්‍රියා කිරීමට පෙර, ඔබේ බැංකු කාඩ්පතේ ඇති අංකය හෝ නිල වෙබ් අඩවිය වැනි, ඔබ සතුව දැනටමත් ඇති විශ්වාසදායක සම්බන්ධතා විස්තර භාවිතා කර නිල ආයතනයෙන් එය තහවුරු කර ගන්න. සැක සහිත පණිවිඩය තුළම ලබා දී ඇති සම්බන්ධතා විස්තර කිසිවිටෙක භාවිතා නොකරන්න.',
      },
      {
        title: 'ඔබේ රහස් තොරතුරු කිසිවිටෙක බෙදා නොගන්න',
        body: 'OTP එකක්, PIN එකක්, මුරපදයක් හෝ කාඩ්පතේ ආරක්ෂක කේතය කිසිවෙකු සමඟ කිසිවිටෙක බෙදා නොගන්න. සැබෑ බැංකු, විදුලි සංදේශ සේවා සපයන්නන් සහ රජයේ කාර්යාල SMS, ඇමතුම් හෝ විද්‍යුත් තැපෑල මගින් ඒවා කිසිවිටෙක නොඉල්ලයි.',
      },
      {
        title: 'වගකීමක් නැත',
        body: 'මෙය දැනුවත් කිරීම සහ අධ්‍යාපනය සඳහා එලෙසම ලබා දෙන ශිෂ්‍ය ව්‍යාපෘතියකි. මෙම යෙදුම භාවිතා කිරීමෙන් හෝ භාවිතා කිරීමට නොහැකි වීමෙන්, නැතහොත් එහි ප්‍රතිඵල මත රඳා පැවතීමෙන් ඇති වන කිසිදු අලාභයකට හෝ හානියකට සංවර්ධකයා වග නොකියයි.',
      },
      {
        title: 'වංචා වාර්තා කරන්න',
        body: 'ඔබට වංචා පණිවිඩයක් ලැබුණේ නම් හෝ මුදල් අහිමි වූයේ නම්, එය වහාම ඔබේ බැංකුවට, ඔබේ විදුලි සංදේශ සේවා සපයන්නාට සහ පොලිසියට වාර්තා කරන්න. ඉක්මනින් වාර්තා කිරීමෙන් තවදුරටත් අලාභ නැවැත්වීමට හොඳම අවස්ථාව ලැබේ.',
      },
      {
        title: 'පිළිගත හැකි භාවිතය',
        body: 'මෙම යෙදුම භාවිතා කරන්න ඔබේම ආරක්ෂාව සහ දැනුවත්භාවය සඳහා පණිවිඩ පරීක්ෂා කිරීමට පමණි. වංචා පණිවිඩ සෑදීමට, පරීක්ෂා කිරීමට හෝ වැඩි දියුණු කිරීමට, නැතහොත් අන් අයට හානි වන කිසිදු ආකාරයකින් එය භාවිතා නොකරන්න.',
      },
    ],
    indicatorCategories: {
      urgency: 'හදිසි බව පිළිබඳ පීඩනය',
      urgent_language: 'හදිසි භාෂාව',
      suspicious_link: 'සැක සහිත සබැඳිය',
      suspicious_url: 'සැක සහිත සබැඳිය',
      prize_lottery: 'ත්‍යාග / ලොතරැයි හිමිකම',
      advance_payment: 'අත්තිකාරම් ගෙවීමේ ඉල්ලීම',
      link: 'සබැඳිය',
      shortened_url: 'කෙටි කළ සබැඳිය',
      short_url: 'කෙටි කළ සබැඳිය',
      url: 'සබැඳිය',
      financial_request: 'මුදල් ඉල්ලීම',
      money_request: 'මුදල් ඉල්ලීම',
      payment_request: 'ගෙවීමක් ඉල්ලීම',
      bank_impersonation: 'බැංකුවක් ලෙස පෙනී සිටීම',
      impersonation: 'වෙනත් අයෙකු ලෙස පෙනී සිටීම',
      government_impersonation: 'රජයේ ආයතනයක් ලෙස පෙනී සිටීම',
      prize_scam: 'ත්‍යාග / ලොතරැයි ප්‍රකාශය',
      prize: 'ත්‍යාග ප්‍රකාශය',
      lottery: 'ලොතරැයි ප්‍රකාශය',
      personal_information: 'පුද්ගලික තොරතුරු ඉල්ලීම',
      personal_info_request: 'පුද්ගලික තොරතුරු ඉල්ලීම',
      otp_request: 'OTP / PIN ඉල්ලීම',
      credential_request: 'මුරපද වැනි තොරතුරු ඉල්ලීම',
      threat: 'තර්ජනය හෝ බිය ගැන්වීම',
      account_frozen: 'ගිණුම අත්හිටුවා ඇති බවට ප්‍රකාශය',
      account_suspension: 'ගිණුම අත්හිටුවා ඇති බවට ප්‍රකාශය',
      too_good_to_be_true: 'සැබෑ වීමට තරම් හොඳ වැඩිය',
      secrecy: 'රහසිගතව තබා ගැනීමට පීඩනය',
      unknown_sender: 'නොදන්නා යවන්නා',
      grammar_spelling: 'අසාමාන්‍ය අක්ෂර වින්‍යාසය හෝ ව්‍යාකරණ',
      gift_card: 'ත්‍යාග කාඩ්පත් ඉල්ලීම',
      cryptocurrency: 'ක්‍රිප්ටෝ මුදල් ඉල්ලීම',
      job_scam: 'රැකියා දීමනාවක් පිළිබඳ ප්‍රකාශය',
      delivery_scam: 'බෙදාහැරීම / පාර්සලය පිළිබඳ ප්‍රකාශය',
      investment_scam: 'ආයෝජනය පිළිබඳ ප්‍රකාශය',
      romance_scam: 'ප්‍රේම / සම්බන්ධතා පිළිබඳ ප්‍රකාශය',
      charity_scam: 'පරිත්‍යාග පිළිබඳ ප්‍රකාශය',
      tech_support_scam: 'තාක්ෂණික සහාය පිළිබඳ ප්‍රකාශය',
      other: 'වෙනත් දර්ශකය',
    },
  },
  ta: {
    appTitle:
      'AI ஆற்றல் கொண்ட சிங்கள, தமிழ் மற்றும் ஆங்கில மோசடிச் செய்தி கண்டறிதல் மற்றும் விழிப்புணர்வு அமைப்பு',
    appSubtitle:
      'செயல்படுவதற்கு முன் சந்தேகத்திற்குரிய செய்தியைச் சரிபார்க்கவும். இந்தக் கருவி உங்கள் முடிவை ஆதரிக்கிறது — இது உறுதியான தீர்ப்பை வழங்காது.',
    language: 'மொழி',
    pasteTextTab: 'உரையை ஒட்டவும்',
    uploadScreenshotTab: 'ஸ்கிரீன்ஷாட் பதிவேற்றம்',
    messageLabel: 'சந்தேகத்திற்குரிய செய்தி',
    messagePlaceholder:
      'செய்தியை இங்கே ஒட்டவும்… எ.கா. SMS, WhatsApp செய்தி அல்லது மின்னஞ்சல் உரை',
    characters: 'எழுத்துகள்',
    analyze: 'செய்தியைப் பகுப்பாய்வு செய்யவும்',
    analyzing: 'பகுப்பாய்வு செய்கிறது…',
    clear: 'அழிக்கவும்',
    trySample: 'ஒரு எடுத்துக்காட்டை முயற்சிக்கவும்',
    homeTitle: 'ஒரு செய்தியைச் சரிபார்க்கவும்',
    homeHint:
      'சந்தேகத்திற்குரிய செய்தியை ஒட்டவும். எச்சரிக்கை அறிகுறிகளை நாங்கள் விளக்குகிறோம்.',
    newCheck: 'மற்றொரு செய்தியைச் சரிபார்க்கவும்',
    sampleEnglishScam: 'ஆங்கில மோசடி எடுத்துக்காட்டு',
    sampleSinglishScam: 'சிங்லிஷ் மோசடி எடுத்துக்காட்டு',
    sampleTamilScam: 'தமிழ் மோசடி எடுத்துக்காட்டு',
    sampleLegitimate: 'நம்பகமான செய்தி எடுத்துக்காட்டு',
    dropZoneText:
      'ஒரு படத்தை இங்கே இழுத்து விடவும் அல்லது கோப்பைத் தேர்ந்தெடுக்கக் கிளிக் செய்யவும்',
    dropZoneHint: 'PNG, JPEG அல்லது WebP, 5 MB வரை',
    chooseFile: 'கோப்பைத் தேர்ந்தெடுக்கவும்',
    imagePreviewAlt: 'பதிவேற்றிய ஸ்கிரீன்ஷாட்டின் முன்னோட்டம்',
    ocrRunning: 'படத்திலிருந்து உரையைப் படிக்கிறது…',
    ocrProgress: 'OCR முன்னேற்றம்',
    extractedLabel:
      'பிரித்தெடுக்கப்பட்ட உரை — பகுப்பாய்வுக்கு முன் அதைச் சரிபார்த்துத் திருத்தவும்',
    extractedPlaceholder:
      'படத்திலிருந்து படிக்கப்பட்ட உரை இங்கே தோன்றும். பகுப்பாய்வுக்கு முன் அதைத் திருத்தலாம்.',
    ocrFailed:
      'இந்தப் படத்திலிருந்து உரையைப் படிக்க முடியவில்லை. “உரையை ஒட்டவும்” தாவலில் செய்தியை நீங்களே தட்டச்சு செய்யவும்.',
    ocrNoText:
      'இந்தப் படத்தில் உரை எதுவும் காணப்படவில்லை. “உரையை ஒட்டவும்” தாவலில் செய்தியை நீங்களே தட்டச்சு செய்யவும்.',
    invalidFileType: 'PNG, JPEG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.',
    fileTooLarge: 'படம் மிகப் பெரியது. அதிகபட்ச அளவு 5 MB.',
    emptyMessage: 'பகுப்பாய்வு செய்ய ஒரு செய்தியை உள்ளிடவும்.',
    backendError:
      'பகுப்பாய்வுச் சேவையை அடைய முடியவில்லை. உங்கள் இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    resultTitle: 'பகுப்பாய்வு முடிவு',
    riskScore: 'அபாய மதிப்பெண்',
    riskCategories: {
      low: 'குறைந்த அபாயம்',
      moderate: 'நடுத்தர அபாயம்',
      high: 'அதிக அபாயம்',
      insufficient_evidence: 'போதுமான சான்று இல்லை',
    },
    lowRiskNote:
      'குறைந்த அபாயம் என்பது செய்தி பாதுகாப்பானது என்று அர்த்தமல்ல. எச்சரிக்கையாக இருந்து அதிகாரப்பூர்வ வழிகளில் சரிபார்க்கவும்.',
    insufficientNote:
      'இந்தச் செய்தியை மதிப்பிடப் போதுமான சான்று இல்லை. எச்சரிக்கையாக இருந்து அதிகாரப்பூர்வ வழிகளில் சரிபார்க்கவும்.',
    yourMessage: 'உங்கள் செய்தி (முன்னிலைப்படுத்தப்பட்ட பொருத்தங்கள்)',
    indicatorsTitle: 'கண்டறியப்பட்ட சந்தேகத்திற்குரிய அறிகுறிகள்',
    noIndicators:
      'சந்தேகத்திற்குரிய அறிகுறிகள் எதுவும் கண்டறியப்படவில்லை. இது செய்தி பாதுகாப்பானது என்பதற்கு உத்தரவாதம் அளிக்காது — எப்போதும் அதிகாரப்பூர்வ வழிகளில் சரிபார்க்கவும்.',
    matchedText: 'பொருந்திய உரை',
    weight: 'எடை',
    guidanceTitle: 'அடுத்து என்ன செய்வது',
    disclaimerTitle: 'பொறுப்புத் துறப்பு',
    defaultDisclaimer:
      'இது முடிவெடுக்க உதவுவது மட்டுமே, உறுதியான தீர்ப்பு அல்ல. நம்பகமான தொடர்பு விவரங்களைப் பயன்படுத்தி எப்போதும் அதிகாரப்பூர்வ நிறுவனத்திடம் சரிபார்க்கவும்.',
    feedbackQuestion: 'இந்த முடிவு பயனுள்ளதாக இருந்ததா?',
    feedbackRatingLabel: 'இந்த முடிவுக்கு 1 முதல் 5 நட்சத்திரங்கள் வரை மதிப்பிடவும்',
    feedbackCommentLabel: 'கருத்து (விருப்பத்தேர்வு)',
    feedbackCommentPlaceholder: 'உங்கள் கருத்து (விருப்பத்தேர்வு)…',
    submitFeedback: 'கருத்தை அனுப்பவும்',
    submittingFeedback: 'அனுப்புகிறது…',
    feedbackThanks: 'உங்கள் கருத்துக்கு நன்றி.',
    feedbackUnavailable: 'இந்த இணையமற்ற பதிப்பில் கருத்தை அனுப்ப முடியாது.',
    feedbackQueued: 'பின்னர் அனுப்ப உங்கள் கருத்து இந்தச் சாதனத்தில் சேமிக்கப்பட்டது.',
    feedbackError: 'கருத்தை அனுப்ப முடியவில்லை. பின்னர் மீண்டும் முயற்சிக்கவும்.',
    selectRating: 'முதலில் நட்சத்திர மதிப்பீட்டைத் தேர்ந்தெடுக்கவும்.',
    starLabel: (n) => `${n} நட்சத்திரம்`,
    privacyNote:
      'தனியுரிமை: உங்கள் செய்திகள் சேமிக்கப்படுவதில்லை, செய்திகளிலுள்ள இணைப்புகளை இந்த அமைப்பு ஒருபோதும் திறப்பதில்லை.',
    installApp: 'செயலியை நிறுவவும்',
    installTitle: 'உங்கள் தொலைபேசியில் Scam Detector ஐ நிறுவவும்',
    installText:
      'விரைவான அணுகலுக்காக இந்தச் செயலியை உங்கள் முகப்புத் திரையில் நிறுவவும். இது ஆஃப்லைனிலும் செயல்படும் — செய்திகள் உங்கள் சாதனத்திலேயே சரிபார்க்கப்படுகின்றன.',
    installAndroid:
      'Android (Chrome): \u22EE மெனுவைத் தட்டி, \u201CInstall app\u201D அல்லது \u201CAdd to Home screen\u201D என்பதைத் தேர்ந்தெடுக்கவும்.',
    installIos:
      'iPhone (Safari): Share ஐத் தட்டி, \u201CAdd to Home Screen\u201D என்பதைத் தேர்ந்தெடுக்கவும்.',
    installDismiss: 'இப்போது வேண்டாம்',
    installedNote:
      'செயலி நிறுவப்பட்டது — உங்கள் முகப்புத் திரையிலிருந்து அதைத் திறக்கலாம்.',
    offlineBadge: 'ஆஃப்லைன் முறை — உங்கள் சாதனத்தில் பகுப்பாய்வு செய்யப்பட்டது',
    onlineBadge: 'சேவையகத்தால் பகுப்பாய்வு செய்யப்பட்டது',
    offlineNow:
      'நீங்கள் ஆஃப்லைனில் உள்ளீர்கள். பகுப்பாய்வு உங்கள் சாதனத்தில் இயங்கும்.',
    trustOffline: 'ஆஃப்லைனில் செயல்படும்',
    trustPrivate: 'தனிப்பட்டது — உங்கள் சாதனத்தில் சரிபார்க்கப்படுகிறது',
    trustBilingual: 'சிங்களம் + தமிழ் + ஆங்கிலம்',
    darkMode: 'இருண்ட முறை',
    lightMode: 'ஒளி முறை',
    historyTitle: 'சமீபத்திய சரிபார்ப்புகள் (இந்தச் சாதனத்தில் மட்டும்)',
    historyEmpty:
      'இதுவரை சரிபார்ப்புகள் இல்லை. உங்கள் சமீபத்திய முடிவுகள் இங்கே தோன்றும்.',
    historyPrivacy:
      'வரலாறு இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படுகிறது. நேரம், அபாயம் மற்றும் குறுகிய மறைக்கப்பட்ட பகுதி மட்டுமே வைக்கப்படுகிறது — முழுச் செய்தியும் ஒருபோதும் அல்ல.',
    clearHistory: 'வரலாற்றை அழிக்கவும்',
    smsGuardTitle: 'SMS தானியங்கு கண்டறிதல் (Android)',
    smsGuardDescription:
      'இது இயக்கத்தில் இருக்கும்போது, வரும் SMS செய்திகள் இந்தத் தொலைபேசியில் தானாகவே சரிபார்க்கப்பட்டு, சந்தேகத்திற்குரியவை குறித்து உங்களுக்கு எச்சரிக்கப்படும். எதுவும் பதிவேற்றப்படுவதில்லை, முழுச் செய்திகளும் ஒருபோதும் சேமிக்கப்படுவதில்லை — எச்சரிக்கைகளுக்கு, அனுப்புநர், நேரம், அபாயம் மற்றும் குறுகிய மறைக்கப்பட்ட பகுதி மட்டுமே இந்தச் சாதனத்தில் வைக்கப்படுகிறது.',
    smsGuardToggleLabel: 'வரும் SMS ஐத் தானாகச் சரிபார்க்கவும்',
    smsGuardOn: 'இயக்கத்தில்',
    smsGuardOff: 'அணைக்கப்பட்டுள்ளது',
    smsGuardPermissionSms: 'SMS அனுமதி',
    smsGuardPermissionNotifications: 'அறிவிப்பு அனுமதி',
    smsGuardGranted: 'வழங்கப்பட்டது',
    smsGuardNotGranted: 'வழங்கப்படவில்லை',
    smsGuardGrantPermissions: 'அனுமதிகளை வழங்கவும்',
    smsGuardCancel: 'ரத்துசெய்',
    smsGuardAgree: 'SMS சரிபார்ப்பை அனுமதி',
    smsGuardDisclosure: 'மோசடிகளை அடையாளம் காண, செயலி மூடப்பட்டிருந்தாலும் Scam Detector புதிதாக வரும் SMS செய்திகளையும் அனுப்புநர் விவரங்களையும் பின்னணியில் படிக்கும். சரிபார்ப்பு இந்தத் தொலைபேசியிலேயே நடைபெறும். சந்தேகமான செய்திகளின் அனுப்புநர், நேரம், மதிப்பெண் மற்றும் மறைக்கப்பட்ட சிறு பகுதியைச் சேமித்து எச்சரிக்கையைக் காட்டலாம். வரலாற்றில் இதை அணைத்து எச்சரிக்கைகளை அழிக்கலாம்.',
    smsGuardSmsPermissionNeeded:
      'தானியங்கு கண்டறிதலுக்கு SMS அனுமதி தேவை, எனவே அது அணைக்கப்பட்டே இருக்கும். அதை இயக்க SMS அனுமதியை வழங்கவும்.',
    smsGuardNotificationsOffNote:
      'அறிவிப்புகள் அணைக்கப்பட்டுள்ளன. எச்சரிக்கைகள் செயலியில் இங்கே இன்னும் பட்டியலிடப்படும், ஆனால் சந்தேகத்திற்குரிய SMS வரும்போது உங்களுக்கு அறிவிப்பு கிடைக்காது.',
    smsGuardWarningsTitle: 'தானாகக் கண்டறியப்பட்ட எச்சரிக்கைகள்',
    smsGuardWarningsEmpty:
      'இதுவரை தானாகக் கண்டறியப்பட்ட எச்சரிக்கைகள் இல்லை. சந்தேகத்திற்குரிய வரும் SMS இங்கே தோன்றும்.',
    smsGuardClearWarnings: 'எச்சரிக்கைகளை அழிக்கவும்',
    smsGuardUnknownSender: 'தெரியாத அனுப்புநர்',
    smsGuardError:
      'இந்தச் சாதனத்தில் SMS தானியங்கு கண்டறிதல் இப்போது கிடைக்கவில்லை. மேலே உள்ள கைமுறைச் சரிபார்ப்பு இன்னும் செயல்படும்.',
    smsGuardLoading: 'ஏற்றுகிறது…',
    shareResult: 'முடிவைப் பகிரவும்',
    copyResult: 'முடிவை நகலெடுக்கவும்',
    copied: 'நகலெடுக்கப்பட்டது!',
    shareTitle: 'Scam Detector முடிவு',
    resultSummary: (category, score) =>
      `அபாயம்: ${category} (${score}/100). சிங்கள, தமிழ் மற்றும் ஆங்கில மோசடிச் செய்தி கண்டறிபவரால் சரிபார்க்கப்பட்டது. குறைந்த அபாயம் என்பது பாதுகாப்பானது என்று அர்த்தமல்ல — அதிகாரப்பூர்வ வழிகளில் சரிபார்க்கவும்.`,
    indicatorsFoundCount: (n) =>
      n === 1
        ? '1 சந்தேகத்திற்குரிய அறிகுறி கண்டறியப்பட்டது'
        : `${n} சந்தேகத்திற்குரிய அறிகுறிகள் கண்டறியப்பட்டன`,
    navLabel: 'முதன்மை வழிசெலுத்தல்',
    navHome: 'முகப்பு',
    navHistory: 'வரலாறு',
    navAbout: 'எங்களைப் பற்றி',
    navContact: 'தொடர்பு',
    navPrivacy: 'தனியுரிமை',
    navHelp: 'உதவி',
    navTerms: 'விதிமுறைகள்',
    aboutTitle: 'எங்களைப் பற்றி',
    aboutIntro:
      'இலங்கையில் உள்ள மக்கள் மோசடி SMS, WhatsApp மற்றும் மின்னஞ்சல் செய்திகளின்படி செயல்படுவதற்கு முன் அவற்றைக் கண்டறிய உதவும் மும்மொழி விழிப்புணர்வுக் கருவி.',
    aboutWhatTitle: 'இந்தச் செயலி என்ன செய்கிறது',
    aboutWhatBody:
      'சந்தேகத்திற்குரிய செய்தியை ஒட்டவும் அல்லது அதன் ஸ்கிரீன்ஷாட்டைப் பதிவேற்றவும்; அவசர அழுத்தம், பணம் அல்லது ரகசியக் குறியீடுகளுக்கான கோரிக்கைகள், வங்கிகள் மற்றும் அரசு அலுவலகங்கள் போல நடித்தல், பரிசுக் கூற்றுகள் மற்றும் சந்தேகத்திற்குரிய இணைப்புகள் போன்ற பொதுவான மோசடி எச்சரிக்கை அறிகுறிகளுக்காகச் செயலி அதைச் சரிபார்க்கிறது. பின்னர் கண்டறிந்த ஒவ்வொரு எச்சரிக்கை அறிகுறியின் எளிய விளக்கத்துடன் அபாய மதிப்பெண்ணை ஆங்கிலம், சிங்களம் அல்லது தமிழில் காட்டுகிறது, எனவே அடுத்து என்ன செய்வது என்பதை நீங்கள் முடிவு செய்யலாம்.',
    aboutHowTitle: 'கண்டறிதல் எவ்வாறு செயல்படுகிறது',
    aboutHowItems: [
      {
        title: 'வெளிப்படையான எடையிடப்பட்ட விதிகள்',
        body: 'ஆங்கிலம், சிங்லிஷ் (ரோமன் எழுத்தில் எழுதப்பட்ட சிங்களம்), சிங்கள எழுத்து மற்றும் தமிழ் எழுத்துக்காக எழுதப்பட்ட விளக்கக்கூடிய விதி வடிவங்களுடன் செய்தி சரிபார்க்கப்படுகிறது. ஒவ்வொரு பொருத்தமும் மதிப்பெண்ணில் எடையைச் சேர்த்து, அதன் விளக்கத்துடன் உங்களுக்குக் காட்டப்படுகிறது — மறைக்கப்பட்ட, விளக்க முடியாத தீர்ப்பு எதுவும் இல்லை.',
      },
      {
        title: 'இணைப்புகள் ஒருபோதும் திறக்கப்படுவதில்லை',
        body: 'செய்தியிலுள்ள இணைய முகவரிகள் அவற்றின் எழுதப்பட்ட வடிவத்தால் மட்டுமே ஆராயப்படுகின்றன — எடுத்துக்காட்டாகச் சுருக்கப்பட்ட இணைப்புகள் அல்லது ஒத்த தோற்றமுடைய டொமைன் பெயர்கள். செய்தியிலுள்ள இணைப்பை அமைப்பு ஒருபோதும் பெறுவதில்லை, பார்வையிடுவதில்லை அல்லது திறப்பதில்லை.',
      },
      {
        title: '0 முதல் 100 வரை அபாய மதிப்பெண்',
        body: '0–19 மதிப்பெண்கள் குறைந்த அபாயம், 20–49 நடுத்தர அபாயம், 50–100 அதிக அபாயம். ஒரு செய்தி OTP, PIN அல்லது கடவுச்சொல்லைக் கேட்டால், உண்மையான நிறுவனங்கள் அந்த ரகசியங்களை ஒருபோதும் கேட்காததால், மொத்த மதிப்பெண் எதுவாக இருந்தாலும் அது அதிக அபாயமாகக் கருதப்படுகிறது.',
      },
      {
        title: 'வடிவமைப்பால் தனிப்பட்டது',
        body: 'நீங்கள் ஆஃப்லைனில் இருக்கும்போதும் Android செயலியிலும், சரிபார்ப்பு முழுவதுமாக உங்கள் சாதனத்திலேயே நடக்கிறது. நீங்கள் ஆன்லைனில் இருக்கும்போது, செய்தி உரை பகுப்பாய்வு செய்வதற்காக மட்டுமே திட்டப் பின்தளத்திற்கு அனுப்பப்பட்டு சேமிக்கப்படுவதில்லை.',
      },
    ],
    aboutRiskBandsLabel: 'அபாய வரம்புகள்',
    aboutFeaturesTitle: 'அம்சங்கள்',
    aboutFeatures: [
      'அதன் உரையை ஒட்டுவதன் மூலம் செய்தியைச் சரிபார்க்கவும்',
      'ஸ்கிரீன்ஷாட்டைச் சரிபார்க்கவும் — உரை உங்கள் சாதனத்தில் படிக்கப்படுகிறது (OCR), பகுப்பாய்வுக்கு முன் அதைத் திருத்தலாம்',
      'ஆங்கிலம், சிங்களம் மற்றும் தமிழில் விளக்கங்கள் மற்றும் வழிகாட்டுதல்',
      'உங்கள் முகப்புத் திரைக்கான நிறுவக்கூடிய செயலி (PWA)',
      'ஆஃப்லைனில் செயல்படும் — பகுப்பாய்வு உங்கள் சாதனத்தில் இயங்கும்',
      'மறைக்கப்பட்ட பகுதிகளுடன், உங்கள் சாதனத்தில் மட்டுமே வைக்கப்படும் சமீபத்திய சரிபார்ப்பு வரலாறு',
    ],
    aboutDeveloperTitle: 'உருவாக்குநர்',
    aboutDeveloperNameLabel: 'பெயர்',
    aboutRegistrationLabel: 'பதிவு எண்',
    aboutModuleLabel: 'தொகுதி',
    aboutModuleValue: 'TICT3153 — மென்பொருள் பொறியியல்',
    aboutProjectLabel: 'திட்டம்',
    aboutProjectValue: 'ICT Expo 5.0 — தனிநபர் திட்டம்',
    aboutVersionLabel: 'செயலி பதிப்பு',
    contactTitle: 'எங்களைத் தொடர்பு கொள்ளவும்',
    contactIntro:
      'கேள்விகள், கருத்து அல்லது நாங்கள் அறிய வேண்டும் என்று நீங்கள் நினைக்கும் மோசடிச் செய்தி உள்ளதா? கீழே உள்ள விவரங்களைப் பயன்படுத்தித் தொடர்பு கொள்ளவும் அல்லது படிவத்தின் மூலம் எங்களுக்குச் செய்தி அனுப்பவும்.',
    contactDetailsTitle: 'தொடர்பு விவரங்கள்',
    contactEmailLabel: 'மின்னஞ்சல்',
    contactLocationLabel: 'இடம்',
    contactLocationValue: 'இலங்கை',
    contactFormTitle: 'எங்களுக்குச் செய்தி அனுப்பவும்',
    contactFormNote:
      'இந்தப் படிவம் எதையும் சேமிக்காது. பொத்தானை அழுத்தினால் செய்தி தயாராக உங்கள் மின்னஞ்சல் செயலி திறக்கும் — அதைச் சரிபார்த்து நீங்களே அனுப்பவும்.',
    contactNameLabel: 'உங்கள் பெயர்',
    contactNamePlaceholder: 'எ.கா. நிமல் பெரேரா',
    contactFormEmailLabel: 'உங்கள் மின்னஞ்சல்',
    contactEmailPlaceholder: 'எ.கா. you@example.com',
    contactMessageLabel: 'செய்தி',
    contactMessagePlaceholder: 'உங்கள் கேள்வி அல்லது கருத்தை இங்கே எழுதவும்…',
    contactSendEmail: 'மின்னஞ்சல் செயலி வழியாக அனுப்பவும்',
    contactNameRequired: 'உங்கள் பெயரை உள்ளிடவும்.',
    contactEmailRequired: 'உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    contactEmailInvalid: 'செல்லுபடியாகும் மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    contactMessageRequired: 'ஒரு செய்தியை எழுதவும்.',
    contactMailSubject: 'Scam Detector — தொடர்புச் செய்தி',
    contactSentNote:
      'உங்கள் செய்தி அனுப்பத் தயாராக உங்கள் மின்னஞ்சல் செயலி இப்போது திறக்க வேண்டும். எதுவும் திறக்கவில்லை என்றால், எங்களுக்கு நேரடியாக மின்னஞ்சல் அனுப்பவும்',
    privacyTitle: 'தனியுரிமைக் கொள்கை',
    privacyIntro:
      'ஒரு செய்தியைச் சரிபார்ப்பது உங்கள் தனிப்பட்ட தகவலை அபாயத்திற்கு உள்ளாக்காத வகையில் இந்தச் செயலி வடிவமைக்கப்பட்டுள்ளது. உங்கள் தரவுக்கு என்ன நடக்கிறது என்பது இங்கே துல்லியமாக உள்ளது.',
    privacySections: [
      {
        title: 'சாதனத்திலேயே செயலாக்கம்',
        body: 'நீங்கள் ஆஃப்லைனில் இருக்கும்போதும் Android செயலியிலும், செய்திகள் முழுவதுமாக உங்கள் சொந்த சாதனத்திலேயே பகுப்பாய்வு செய்யப்படுகின்றன. அதே விதி வடிவங்கள் உள்ளூரில் இயங்குவதால், எதுவும் உங்கள் தொலைபேசியை விட்டு வெளியேறாமல் முழு முடிவைப் பெறுவீர்கள்.',
      },
      {
        title: 'செய்திகள் மற்றும் ஸ்கிரீன்ஷாட்கள்',
        body: 'ஆஃப்லைன் மற்றும் Android செயலிப் பகுப்பாய்வுக்கு, மூலச் செய்திகளும் ஸ்கிரீன்ஷாட்களும் ஒருபோதும் சேமிக்கப்படுவதில்லை அல்லது பதிவேற்றப்படுவதில்லை. ஸ்கிரீன்ஷாட் உரை உங்கள் சாதனத்தில் படிக்கப்படுகிறது (OCR); படம் சேமிக்கப்படுவதில்லை அல்லது எங்கும் அனுப்பப்படுவதில்லை.',
      },
      {
        serverOnly: true,
        title: 'ஆன்லைன் பகுப்பாய்வு',
        body: 'நீங்கள் ஆன்லைனில் இருக்கும்போது, நீங்கள் சமர்ப்பிக்கும் செய்தி உரை பகுப்பாய்வு செய்யப்படுவதற்காக மட்டுமே திட்டப் பின்தளத்திற்கு அனுப்பப்படுகிறது. அது சேமிக்கப்படுவதில்லை, செய்தி உள்ளடக்கமாகப் பதிவு செய்யப்படுவதில்லை அல்லது யாருடனும் பகிரப்படுவதில்லை.',
      },
      {
        serverOnly: true,
        title: 'கருத்து',
        body: 'ஒரு முடிவை நீங்கள் மதிப்பிட்டால், கண்டறிதல் விதிகளை மேம்படுத்த உங்கள் நட்சத்திர மதிப்பீடும் விருப்பக் கருத்தும் சேமிக்கப்படும். கருத்து உங்கள் அடையாளத்துடன் இணைக்கப்படுவதில்லை, நீங்கள் சரிபார்த்த செய்தி அதனுடன் சேமிக்கப்படுவதில்லை.',
      },
      {
        title: 'இந்தச் சாதனத்தில் வரலாறு',
        body: 'உங்கள் சமீபத்திய சரிபார்ப்புகள் இந்தச் சாதனத்தில் மட்டுமே, நேரம், அபாய முடிவு மற்றும் குறுகிய மறைக்கப்பட்ட பகுதியாக மட்டுமே வைக்கப்படுகின்றன — முழுச் செய்தியும் ஒருபோதும் அல்ல. வரலாற்றை எப்போது வேண்டுமானாலும் அழிக்கலாம்.',
      },
      {
        smsOnly: true,
        title: 'SMS அனுமதி (Android செயலியில் மட்டும்)',
        body: 'SMS தானியங்கு கண்டறிதல் Android செயலியில் மட்டுமே உள்ளது, அதுவும் நீங்கள் அதை இயக்கி SMS அனுமதியை வழங்கினால் மட்டுமே. வரும் SMS செய்திகள் சாதனத்திலேயே சரிபார்க்கப்படுகின்றன; எதுவும் பதிவேற்றப்படுவதில்லை. எச்சரிக்கைகளுக்கு, அனுப்புநர், நேரம், அபாயம் மற்றும் குறுகிய மறைக்கப்பட்ட பகுதி மட்டுமே சாதனத்தில் வைக்கப்படுகிறது. தானியங்கு கண்டறிதலை எப்போது வேண்டுமானாலும் அணைக்கலாம்.',
      },
      {
        title: 'கண்காணிப்பு அல்லது விளம்பரம் இல்லை',
        body: 'இந்தச் செயலியில் விளம்பரமும் மூன்றாம் தரப்புக் கண்காணிப்பும் இல்லை. உங்கள் தரவு விற்கப்படுவதில்லை அல்லது பகிரப்படுவதில்லை.',
      },
      {
        title: 'தனியுரிமை பற்றிய கேள்விகள்',
        body: 'இந்தக் கொள்கை பற்றி உங்களுக்குக் கேள்வி இருந்தால், தொடர்புப் பக்கத்திலுள்ள தொடர்பு விவரங்களைப் பயன்படுத்தவும்.',
      },
    ],
    helpTitle: 'உதவி மற்றும் அடிக்கடி கேட்கப்படும் கேள்விகள்',
    helpIntro:
      'இந்தச் செயலியைப் பயன்படுத்துவது பற்றி மக்கள் அதிகம் கேட்கும் கேள்விகளுக்கான பதில்கள்.',
    helpFaqs: [
      {
        q: 'ஒரு செய்தியை எவ்வாறு சரிபார்ப்பது?',
        a: 'முகப்புப் பக்கத்தில், செய்தியைப் பெட்டியில் ஒட்டி “செய்தியைப் பகுப்பாய்வு செய்யவும்” என்பதை அழுத்தவும். அபாய மதிப்பெண், விளக்கங்களுடன் கண்டறியப்பட்ட எச்சரிக்கை அறிகுறிகள் மற்றும் அடுத்து என்ன செய்வது என்பதற்கான வழிகாட்டுதலைக் காண்பீர்கள். அது எவ்வாறு செயல்படுகிறது என்பதைக் காண மாதிரிச் செய்திகளில் ஒன்றையும் முயற்சிக்கலாம்.',
      },
      {
        q: 'ஸ்கிரீன்ஷாட் சரிபார்ப்பு எவ்வாறு செயல்படுகிறது?',
        a: '“ஸ்கிரீன்ஷாட் பதிவேற்றம்” தாவலைத் தேர்ந்தெடுத்து செய்தியின் படத்தைத் தேர்ந்தெடுக்கவும். செயலி உங்கள் சாதனத்தில் படத்திலிருந்து உரையைப் படிக்கிறது (OCR). பகுப்பாய்வை அழுத்துவதற்கு முன் எப்போதும் பிரித்தெடுக்கப்பட்ட உரையைச் சரிபார்த்துப் படிப்புத் தவறுகளைத் திருத்தவும் — முடிவு அது சரிபார்க்கும் உரையின் தரத்தைப் பொறுத்தது.',
      },
      {
        q: 'செயலியை எவ்வாறு நிறுவுவது?',
        a: 'Android (Chrome): ⋮ மெனுவைத் தட்டி, “Install app” அல்லது “Add to Home screen” என்பதைத் தேர்ந்தெடுக்கவும்.\niPhone (Safari): Share ஐத் தட்டி, “Add to Home Screen” என்பதைத் தேர்ந்தெடுக்கவும்.\nநிறுவப்பட்ட செயலி முழுத் திரையில் திறந்து ஆஃப்லைனில் செயல்படும்.',
      },
      {
        smsOnly: true,
        q: 'SMS தானியங்கு கண்டறிதலை எவ்வாறு இயக்குவது?',
        a: 'SMS தானியங்கு கண்டறிதல் Android செயலியில் (APK) மட்டுமே கிடைக்கும், உலாவியிலோ நிறுவப்பட்ட இணையச் செயலியிலோ அல்ல. செயலியைத் திறந்து, வரலாற்றுப் பக்கத்தில் “SMS தானியங்கு கண்டறிதல்” பலகத்தைக் கண்டறிந்து, SMS அனுமதியை வழங்கவும் (உங்களுக்கு எச்சரிக்க அறிவிப்புகளையும் வழங்கவும்), பின்னர் சுவிட்சை இயக்கவும். வரும் SMS செய்திகள் உங்கள் தொலைபேசியில் தானாகவே சரிபார்க்கப்படும், சந்தேகத்திற்குரியவை எச்சரிக்கைகளாகத் தோன்றும்.',
      },
      {
        q: 'குறைந்த, நடுத்தர, அதிக அபாயம் மற்றும் போதுமான சான்று இல்லை என்பதன் பொருள் என்ன?',
        a: 'குறைந்த அபாயம் (0–19): எச்சரிக்கை அறிகுறிகள் சிலவே அல்லது எதுவும் கண்டறியப்படவில்லை. குறைந்த அபாயம் என்பது செய்தி பாதுகாப்பானது என்று அர்த்தமல்ல.\nநடுத்தர அபாயம் (20–49): சில எச்சரிக்கை அறிகுறிகள் கண்டறியப்பட்டன — கவனமாக இருந்து செயல்படுவதற்கு முன் சரிபார்க்கவும்.\nஅதிக அபாயம் (50–100): வலுவான எச்சரிக்கை அறிகுறிகள் கண்டறியப்பட்டன — இணைப்புகளைக் கிளிக் செய்யாதீர்கள், பணம் அனுப்பாதீர்கள் அல்லது குறியீடுகளைப் பகிராதீர்கள்.\nபோதுமான சான்று இல்லை: செய்தி மதிப்பிட மிகக் குறுகியதாகவோ தெளிவற்றதாகவோ இருந்தது. எல்லா நிலையிலும், செயல்படுவதற்கு முன் அதிகாரப்பூர்வ வழிகளில் சரிபார்க்கவும்.',
      },
      {
        q: 'உண்மையான செய்தி ஏன் குறிக்கப்படலாம் அல்லது மோசடி ஏன் தவறவிடப்படலாம்?',
        a: 'கண்டறிதல் வெளிப்படையான விதி வடிவங்களைப் பயன்படுத்துவதால் அதற்கு வரம்புகள் உள்ளன. அவசர மொழியைப் பயன்படுத்தும் அல்லது இணைப்பைக் கொண்ட உண்மையான செய்தி குறிக்கப்படலாம், அசாதாரண முறையில் எழுதப்பட்ட புதிய மோசடி எந்த வடிவத்துடனும் பொருந்தாமல் போகலாம். அதனால்தான் இந்தச் செயலி உறுதியான தீர்ப்பை வழங்காமல் உங்கள் முடிவை ஆதரிக்கிறது — நம்பகமான தொடர்பு விவரங்களைப் பயன்படுத்தி எப்போதும் அதிகாரப்பூர்வ நிறுவனத்திடம் சரிபார்க்கவும்.',
      },
      {
        q: 'எனது செய்தி தனிப்பட்டதா?',
        a: 'ஆம். ஆஃப்லைனிலும் Android செயலியிலும், சரிபார்ப்பு முழுவதுமாக உங்கள் சாதனத்திலேயே நடக்கிறது, மூலச் செய்திகள் ஒருபோதும் சேமிக்கப்படுவதில்லை அல்லது பதிவேற்றப்படுவதில்லை. ஆன்லைனில், உரை பகுப்பாய்வுக்காக மட்டுமே திட்டப் பின்தளத்திற்கு அனுப்பப்பட்டு சேமிக்கப்படுவதில்லை. செய்திகளிலுள்ள இணைப்புகள் ஒருபோதும் திறக்கப்படுவதில்லை. முழு விவரங்களுக்குத் தனியுரிமைப் பக்கத்தைப் பார்க்கவும்.',
      },
    ],
    termsTitle: 'விதிமுறைகள் மற்றும் பொறுப்புத் துறப்பு',
    termsIntro:
      'இந்தச் செயலியின் முடிவை நம்புவதற்கு முன் இந்த விதிமுறைகளைப் படிக்கவும்.',
    termsSections: [
      {
        title: 'முடிவெடுக்க உதவுவது மட்டுமே',
        body: 'இந்தச் செயலி முடிவெடுக்க உதவுகிறது, உறுதியான தீர்ப்பை வழங்காது. முடிவு எச்சரிக்கை அறிகுறி வடிவங்களின் அடிப்படையிலான மதிப்பீடு; ஒரு செய்தி மோசடி என்றோ அது பாதுகாப்பானது என்றோ அது உத்தரவாதம் அளிக்க முடியாது.',
      },
      {
        title: 'அதிகாரப்பூர்வ வழிகளில் சரிபார்க்கவும்',
        body: 'பணம் செலுத்துதல், இணைப்பைக் கிளிக் செய்தல் அல்லது தகவலைப் பகிர்தல் போன்ற எந்தச் செய்தியின்படியும் செயல்படுவதற்கு முன், உங்கள் வங்கி அட்டையிலுள்ள எண் அல்லது அதிகாரப்பூர்வ இணையதளம் போன்ற உங்களிடம் ஏற்கனவே உள்ள நம்பகமான தொடர்பு விவரங்களைப் பயன்படுத்தி அதிகாரப்பூர்வ நிறுவனத்திடம் அதைச் சரிபார்க்கவும். சந்தேகத்திற்குரிய செய்தியிலேயே வழங்கப்பட்ட தொடர்பு விவரங்களை ஒருபோதும் பயன்படுத்தாதீர்கள்.',
      },
      {
        title: 'உங்கள் ரகசியங்களை ஒருபோதும் பகிராதீர்கள்',
        body: 'OTP, PIN, கடவுச்சொல் அல்லது அட்டைப் பாதுகாப்புக் குறியீட்டை யாருடனும் ஒருபோதும் பகிராதீர்கள். உண்மையான வங்கிகள், தொலைத்தொடர்பு நிறுவனங்கள் மற்றும் அரசு அலுவலகங்கள் SMS, அழைப்பு அல்லது மின்னஞ்சல் மூலம் அவற்றை ஒருபோதும் கேட்காது.',
      },
      {
        title: 'பொறுப்பு இல்லை',
        body: 'இது விழிப்புணர்வு மற்றும் கல்விக்காக அப்படியே வழங்கப்படும் மாணவர் திட்டம். இந்தச் செயலியைப் பயன்படுத்துவதாலோ பயன்படுத்த முடியாமல் போவதாலோ அல்லது அதன் முடிவுகளை நம்புவதாலோ ஏற்படும் எந்த இழப்புக்கும் சேதத்திற்கும் உருவாக்குநர் பொறுப்பல்ல.',
      },
      {
        title: 'மோசடிகளைப் புகாரளிக்கவும்',
        body: 'உங்களுக்கு மோசடிச் செய்தி வந்தாலோ பணத்தை இழந்தாலோ, உடனடியாக உங்கள் வங்கி, தொலைத்தொடர்பு நிறுவனம் மற்றும் காவல்துறையிடம் புகாரளிக்கவும். விரைவாகப் புகாரளிப்பது மேலும் இழப்பை நிறுத்தச் சிறந்த வாய்ப்பை வழங்குகிறது.',
      },
      {
        title: 'ஏற்றுக்கொள்ளக்கூடிய பயன்பாடு',
        body: 'உங்கள் சொந்த பாதுகாப்பு மற்றும் விழிப்புணர்வுக்காகச் செய்திகளைச் சரிபார்க்க மட்டுமே இந்தச் செயலியைப் பயன்படுத்தவும். மோசடிச் செய்திகளை உருவாக்க, சோதிக்க அல்லது மேம்படுத்த, அல்லது மற்றவர்களுக்குத் தீங்கு விளைவிக்கும் எந்த வகையிலும் அதைப் பயன்படுத்தாதீர்கள்.',
      },
    ],
    indicatorCategories: {
      urgency: 'அவசர அழுத்தம்',
      urgent_language: 'அவசர மொழி',
      suspicious_link: 'சந்தேகத்திற்குரிய இணைப்பு',
      suspicious_url: 'சந்தேகத்திற்குரிய இணைப்பு',
      link: 'இணைப்பு',
      shortened_url: 'சுருக்கப்பட்ட இணைப்பு',
      short_url: 'சுருக்கப்பட்ட இணைப்பு',
      url: 'இணைப்பு',
      financial_request: 'பணக் கோரிக்கை',
      money_request: 'பணக் கோரிக்கை',
      payment_request: 'கட்டணக் கோரிக்கை',
      bank_impersonation: 'வங்கி போல நடித்தல்',
      impersonation: 'பிறர் போல நடித்தல்',
      government_impersonation: 'அரசு நிறுவனம் போல நடித்தல்',
      prize_scam: 'பரிசு / லாட்டரிக் கூற்று',
      prize_lottery: 'பரிசு / லாட்டரிக் கூற்று',
      advance_payment: 'முன்கூட்டிய கட்டணக் கோரிக்கை',
      prize: 'பரிசுக் கூற்று',
      lottery: 'லாட்டரிக் கூற்று',
      personal_information: 'தனிப்பட்ட தகவல் கோரிக்கை',
      personal_info_request: 'தனிப்பட்ட தகவல் கோரிக்கை',
      otp_request: 'OTP / PIN கோரிக்கை',
      credential_request: 'நற்சான்றுகளுக்கான கோரிக்கை',
      threat: 'அச்சுறுத்தல் அல்லது மிரட்டல்',
      account_frozen: 'கணக்கு முடக்கப்பட்டதாகக் கூற்று',
      account_suspension: 'கணக்கு நிறுத்தப்பட்டதாகக் கூற்று',
      too_good_to_be_true: 'உண்மையாக இருக்க மிகவும் நல்லது',
      secrecy: 'ரகசிய அழுத்தம்',
      unknown_sender: 'தெரியாத அனுப்புநர்',
      grammar_spelling: 'அசாதாரண எழுத்துப்பிழை அல்லது இலக்கணம்',
      gift_card: 'பரிசு அட்டைக் கோரிக்கை',
      cryptocurrency: 'கிரிப்டோகரன்சிக் கோரிக்கை',
      job_scam: 'வேலை வாய்ப்புக் கூற்று',
      delivery_scam: 'விநியோகம் / பார்சல் கூற்று',
      investment_scam: 'முதலீட்டுக் கூற்று',
      romance_scam: 'காதல் / உறவுக் கூற்று',
      charity_scam: 'தொண்டு / நன்கொடைக் கூற்று',
      tech_support_scam: 'தொழில்நுட்ப ஆதரவுக் கூற்று',
      other: 'மற்ற அறிகுறி',
    },
  },
};

export const sampleMessages = {
  englishScam:
    'URGENT: Your bank account has been frozen due to suspicious activity. Verify your identity immediately by clicking https://bit.ly/verify-acc-now and entering your PIN, or your account will be closed within 24 hours.',
  singlishScam:
    'Suba pathum! Oba Rs. 500,000 ka thagayak dinagena atha. Thagaya laba ganeemata karunakara Rs. 2,500 ka gasthuwak mulin gewanna. Ada ma kriya karanna, nathnam thagaya ahosi wenawa!',
  tamilScam:
    'வாழ்த்துகள்! நீங்கள் Dialog பரிசாக ரூ. 500,000 வென்றுள்ளீர்கள். பரிசைப் பெற முதலில் ரூ. 2,500 பதிவுக் கட்டணத்தைச் செலுத்தவும். உடனடியாகச் செயல்படுங்கள், இல்லையெனில் பரிசு ரத்து செய்யப்படும்!',
  legitimate:
    'Reminder: Your dental appointment is scheduled for tomorrow at 10:30 AM at City Dental Clinic. Please arrive 10 minutes early. Reply C to confirm, or call the clinic to reschedule.',
};

// Human-readable label for an indicator category, in the selected language.
// Unknown categories are prettified (snake_case -> Title Case) as a fallback.
export function indicatorCategoryLabel(category, t) {
  if (!category) return t.indicatorCategories.other;
  const key = String(category).trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (t.indicatorCategories[key]) return t.indicatorCategories[key];
  return key
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
