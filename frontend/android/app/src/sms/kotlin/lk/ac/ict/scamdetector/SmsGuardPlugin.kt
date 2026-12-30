package lk.ac.ict.scamdetector

import android.Manifest
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.PermissionState
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission

/**
 * Capacitor bridge for the native SMS guard, exposed to JavaScript as
 * `SmsGuard` (registered in MainActivity before `super.onCreate`).
 *
 * JavaScript API:
 * - `checkPermissions()` -> `{ sms, notifications }` and
 *   `requestPermissions({ permissions: ["sms", "notifications"] })` ->
 *   same shape. These two methods are provided by the Capacitor [Plugin]
 *   base class, driven by the [CapacitorPlugin] annotation below; each
 *   value is "granted", "denied", "prompt" or "prompt-with-rationale".
 *   They are deliberately NOT redefined here.
 * - `setEnabled({ enabled: boolean })` -> `{ enabled: boolean }`
 * - `isEnabled()` -> `{ enabled: boolean }`
 * - `getWarnings()` -> `{ warnings: [{ sender, timestamp, risk_category,
 *   score, snippet }, ...] }` (newest first, snippet already masked)
 * - `clearWarnings()` -> `{ warnings: [] }`
 * - `setLanguage({ language: "en" | "si" | "ta" })` -> `{ language: "en" | "si" | "ta" }`
 *
 * Note on POST_NOTIFICATIONS: it is a runtime permission only on API 33+.
 * The manifest declaration is harmless on older versions, but Capacitor's
 * permission check has no SDK guard, so on API < 33 the `notifications`
 * alias reports "denied" even though notifications work without any
 * permission there. The UI should not block enabling the guard on the
 * `notifications` state alone.
 */
@CapacitorPlugin(
    name = "SmsGuard",
    permissions = [
        Permission(
            strings = [Manifest.permission.RECEIVE_SMS],
            alias = "sms",
        ),
        Permission(
            strings = [Manifest.permission.POST_NOTIFICATIONS],
            alias = "notifications",
        ),
    ],
)
class SmsGuardPlugin : Plugin() {

    @PluginMethod
    fun setEnabled(call: PluginCall) {
        val enabled = call.getBoolean("enabled")
        if (enabled == null) {
            call.reject("Missing required boolean argument: enabled")
            return
        }
        val enabledValue: Boolean = enabled
        if (enabledValue && getPermissionState("sms") != PermissionState.GRANTED) {
            call.reject("SMS permission is required")
            return
        }
        SmsGuardStore.setEnabled(context, enabledValue)
        val result = JSObject()
        result.put("enabled", enabledValue)
        call.resolve(result)
    }

    @PluginMethod
    fun isEnabled(call: PluginCall) {
        val result = JSObject()
        result.put("enabled", SmsGuardStore.isEnabled(context))
        result.put("notificationsRequired", android.os.Build.VERSION.SDK_INT >= 33)
        call.resolve(result)
    }

    @PluginMethod
    fun getWarnings(call: PluginCall) {
        val stored = SmsGuardStore.getWarnings(context)
        val warnings = JSArray()
        for (index in 0 until stored.length()) {
            val entry = stored.optJSONObject(index) ?: continue
            val warning = JSObject()
            warning.put("sender", entry.optString("sender", "Unknown"))
            warning.put("timestamp", entry.optLong("timestamp", 0L))
            warning.put("risk_category", entry.optString("risk_category", ""))
            warning.put("score", entry.optInt("score", 0))
            warning.put("snippet", entry.optString("snippet", ""))
            warnings.put(warning)
        }
        val result = JSObject()
        result.put("warnings", warnings)
        call.resolve(result)
    }

    @PluginMethod
    fun clearWarnings(call: PluginCall) {
        SmsGuardStore.clearWarnings(context)
        val result = JSObject()
        result.put("warnings", JSArray())
        call.resolve(result)
    }

    @PluginMethod
    fun setLanguage(call: PluginCall) {
        val language = call.getString("language")
        if (language != "en" && language != "si" && language != "ta") {
            call.reject("Language must be \"en\", \"si\" or \"ta\"")
            return
        }
        SmsGuardStore.setLanguage(context, language)
        val result = JSObject()
        result.put("language", language)
        call.resolve(result)
    }
}
