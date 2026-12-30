package lk.ac.ict.scamdetector

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.content.SharedPreferences
import java.util.regex.Pattern
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject

/**
 * On-device storage for the SMS guard, backed by SharedPreferences
 * (file name "sms_guard").
 *
 * Privacy by design: a stored warning keeps only the sender, time, risk
 * category, score and a short masked snippet -- never the full raw
 * message. [addWarning] masks whatever snippet text it is given before
 * storing, so no caller can accidentally persist a raw message. Nothing
 * here ever leaves the device.
 */
object SmsGuardStore {

    private const val PREFS_NAME = "sms_guard"
    private const val KEY_ENABLED = "enabled"
    private const val KEY_LANGUAGE = "language"
    private const val KEY_WARNINGS = "warnings"

    /** Maximum stored warnings; older ones are dropped. */
    private const val MAX_WARNINGS = 100

    private const val SNIPPET_LENGTH = 60

    private fun prefs(context: Context): SharedPreferences =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    // ------------------------------------------------------------------
    // Enabled flag (default off: the guard only runs after explicit opt-in)
    // ------------------------------------------------------------------

    fun isEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_ENABLED, false) &&
            context.checkSelfPermission(Manifest.permission.RECEIVE_SMS) ==
            PackageManager.PERMISSION_GRANTED

    fun setEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_ENABLED, enabled).apply()
    }

    // ------------------------------------------------------------------
    // Language for native notifications: "en" (default), "si" or "ta"
    // ------------------------------------------------------------------

    fun getLanguage(context: Context): String {
        val language = prefs(context).getString(KEY_LANGUAGE, "en")
        return if (language == "si" || language == "ta") language else "en"
    }

    /** Stores [language] if it is "en", "si" or "ta"; ignores anything else. */
    fun setLanguage(context: Context, language: String) {
        if (language == "en" || language == "si" || language == "ta") {
            prefs(context).edit().putString(KEY_LANGUAGE, language).apply()
        }
    }

    // ------------------------------------------------------------------
    // Warnings (JSON array string, newest first, capped at MAX_WARNINGS)
    // Each entry: {sender, timestamp (epoch millis), risk_category,
    //              score, snippet (masked)}
    // ------------------------------------------------------------------

    @Synchronized
    fun getWarnings(context: Context): JSONArray {
        val raw = prefs(context).getString(KEY_WARNINGS, "[]") ?: "[]"
        return try {
            JSONArray(raw)
        } catch (e: JSONException) {
            JSONArray()
        }
    }

    /**
     * Prepend a warning, keeping at most [MAX_WARNINGS] entries.
     * [snippet] is passed through [maskSnippet] before storage, so the
     * full raw message is never stored even if a caller passes it.
     */
    @Synchronized
    fun addWarning(
        context: Context,
        sender: String,
        timestamp: Long,
        riskCategory: String,
        score: Int,
        snippet: String,
    ) {
        val entry = JSONObject()
        entry.put("sender", sender)
        entry.put("timestamp", timestamp)
        entry.put("risk_category", riskCategory)
        entry.put("score", score)
        entry.put("snippet", maskSnippet(snippet))

        val previous = getWarnings(context)
        val next = JSONArray()
        next.put(entry)
        var index = 0
        while (index < previous.length() && next.length() < MAX_WARNINGS) {
            next.put(previous.opt(index))
            index++
        }
        prefs(context).edit().putString(KEY_WARNINGS, next.toString()).apply()
    }

    @Synchronized
    fun clearWarnings(context: Context) {
        prefs(context).edit().remove(KEY_WARNINGS).apply()
    }

    // ------------------------------------------------------------------
    // Snippet masking (mirrors maskSnippet in frontend/src/history.js)
    // ------------------------------------------------------------------

    // JS \s is Unicode-aware; Java's needs UNICODE_CHARACTER_CLASS.
    private val whitespacePattern: Pattern =
        Pattern.compile("\\s+", Pattern.UNICODE_CHARACTER_CLASS)

    // JS \d is ASCII-only, so no UNICODE_CHARACTER_CLASS here.
    private val digitRunPattern: Pattern = Pattern.compile("\\d{3,}")

    private val httpLinkPattern: Pattern =
        Pattern.compile("https?://\\S+", Pattern.CASE_INSENSITIVE)

    private val wwwLinkPattern: Pattern =
        Pattern.compile("\\bwww\\.\\S+", Pattern.CASE_INSENSITIVE)

    /**
     * Collapse whitespace, mask digit runs of 3+ (OTPs, account numbers)
     * with bullets, replace links with "[link]", and truncate to
     * [SNIPPET_LENGTH] characters plus an ellipsis. Same order of
     * operations as the JavaScript version.
     */
    fun maskSnippet(text: String): String {
        val collapsed = whitespacePattern.matcher(text).replaceAll(" ").trim()

        val digitMatcher = digitRunPattern.matcher(collapsed)
        val maskedDigits = StringBuffer()
        while (digitMatcher.find()) {
            val bullets = "•".repeat(minOf(digitMatcher.group().length, 8))
            digitMatcher.appendReplacement(maskedDigits, bullets)
        }
        digitMatcher.appendTail(maskedDigits)

        val masked = wwwLinkPattern.matcher(
            httpLinkPattern.matcher(maskedDigits.toString()).replaceAll("[link]"),
        ).replaceAll("[link]")

        return if (masked.length > SNIPPET_LENGTH) {
            masked.substring(0, SNIPPET_LENGTH) + "…"
        } else {
            masked
        }
    }
}
