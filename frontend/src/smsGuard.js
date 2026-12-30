// Bridge to the native Android "SmsGuard" Capacitor plugin.
//
// The plugin only exists inside the Capacitor Android app. On web/PWA its
// methods reject, so callers must check isSmsGuardNative() first and wrap
// every call in try/catch. registerPlugin() itself is only invoked lazily
// from native code paths, never on web.
//
// Native contract:
//   checkPermissions()   -> { sms, notifications }  each one of
//                           'granted' | 'denied' | 'prompt' |
//                           'prompt-with-rationale'
//   requestPermissions() -> same shape (RECEIVE_SMS + POST_NOTIFICATIONS)
//   setEnabled({ enabled }) -> {}
//   isEnabled()          -> { enabled }
//   getWarnings()        -> { warnings: [{ sender, timestamp (epoch ms),
//                           risk_category: 'moderate' | 'high', score,
//                           snippet }] }  newest first, snippet masked
//                           natively
//   clearWarnings()      -> {}
//   setLanguage({ language: 'en' | 'si' | 'ta' }) -> {}
import { Capacitor, registerPlugin } from '@capacitor/core';

export function isSmsGuardNative() {
  try {
    return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('SmsGuard');
  } catch {
    return false;
  }
}

let plugin = null;

// Only call this when isSmsGuardNative() is true.
export function getSmsGuardPlugin() {
  if (!plugin) {
    plugin = registerPlugin('SmsGuard');
  }
  return plugin;
}
