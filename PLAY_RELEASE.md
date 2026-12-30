# Scam Detector for Google Play

## Release candidate

Package `lk.ac.ict.scamdetector`, version 1.0.2, version code 3. Build the SMS release variant with `npm run cap:sync` followed by `gradlew.bat :app:bundleSmsRelease` in the Android directory. Sign the resulting AAB with the private upload key. The Google Play upload key and password must stay outside this repository.

Privacy policy https://chanuka4747.github.io/scam-detector/privacy.html

## Store listing

**Name**
Scam Detector

**Short description**
Check suspicious messages and get optional alerts for incoming SMS scams.

**Full description**
Scam Detector helps you recognize suspicious requests for money, passwords and one-time codes. Paste a message or choose a screenshot. Review the extracted text, then see a risk rating with the phrases that triggered it and suggested next steps. The interface supports English, Sinhala and Tamil.

Optional SMS monitoring checks new incoming text messages on your phone, even when the app is closed. It starts off. To enable it, open SMS auto-detection, read the disclosure and grant SMS access. Allow notifications to see alerts. You can turn monitoring off and clear warnings in History.

Checks use weighted rules and can miss scams or flag legitimate messages. Verify suspicious requests using an official contact channel. Screenshot recognition requires internet access to download language files.

## Permissions declaration draft

Use case for review: anti-SMS phishing. The app requests RECEIVE_SMS to detect phishing in newly received SMS messages, including while the app is closed. The feature cannot operate on incoming SMS without access to the message text. The app does not read the inbox, send SMS or use SMS for account verification. Monitoring requires a deliberate opt-in and a separate Android permission grant. The receiver analyzes the text locally. A moderate or high risk message creates a local warning with sender, time, category, score and a short masked snippet. POST_NOTIFICATIONS is used for optional alerts on Android 13 and later.

Do not claim an established protection record. The 49 synthetic examples are development tests only. Google requires credible evidence of significant user protection for the anti-SMS phishing exception. Obtain independent evaluation evidence before submitting the declaration.

## Reviewer walkthrough

1. Start with a clean installation. Verify that monitoring is off. Use the text input for a manual check.
2. Select SMS auto-detection on Home. Turn on Automatically check incoming SMS. Read the disclosure. Choose Cancel and verify that no permission prompt appears.
3. Enable monitoring again. Select Allow SMS checks and grant the SMS permission. Grant notification permission if prompted.
4. Return to the launcher. Send a synthetic test SMS from a second phone, such as “URGENT: Your bank account has been frozen. Send your OTP immediately to unlock your account.” No real codes should be used.
5. Check the alert and the History screen. Clear warnings. Disable monitoring and verify that subsequent incoming messages do not generate warnings.
6. Record a device walkthrough showing these steps and the permission prompts. Test on the Redmi 15 before claiming device compatibility.

## Before publication

- Use the verified Play Console account for the app owner and enroll in Play App Signing. Upload the signed SMS AAB to a test track. Follow the account-specific testing and verification requirements.
- Confirm the developer name, support email, privacy URL, target audience, content rating and declarations. Review the Data safety form against the actual build, including the OCR downloads and user-initiated sharing. The local detector does not transmit SMS bodies or sender details.
- Supply the required store graphics and verified screenshots. Include a real device demonstration and independent evidence with the SMS declaration. Do not treat an internal test as production authorization.
- Google Play policy https://support.google.com/googleplay/android-developer/answer/10208820
- Play Protect guidance https://developers.google.com/android/play-protect/warning-dev-guidance
