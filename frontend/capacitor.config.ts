import type { CapacitorConfig } from '@capacitor/cli';

// Capacitor wraps the exact same React build (dist/) as a native Android
// app. The proposal stack is unchanged: React + Tailwind UI, FastAPI
// backend. Inside the APK, analysis uses the on-device detector when no
// backend is reachable, so the phone app works fully offline.
const config: CapacitorConfig = {
  appId: 'lk.ac.ict.scamdetector',
  appName: 'Scam Detector',
  webDir: 'dist',
  backgroundColor: '#f5f6f8',
  android: {
    // The app itself never opens user-supplied links (FR08); keep the
    // WebView from navigating away if a link is ever tapped.
    allowMixedContent: false,
  },
};

export default config;
