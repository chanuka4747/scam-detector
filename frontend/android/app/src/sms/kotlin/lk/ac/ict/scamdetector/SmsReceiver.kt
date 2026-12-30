package lk.ac.ict.scamdetector

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.provider.Telephony
import android.util.Log
import java.util.concurrent.atomic.AtomicInteger

/**
 * Receives incoming SMS broadcasts and warns about likely scams.
 *
 * Registered in AndroidManifest.xml for
 * `android.provider.Telephony.SMS_RECEIVED` with `android:exported="true"`.
 * That is required: SMS_RECEIVED is a *protected broadcast* -- only the
 * system can send it, and the receiver must be exported to receive it from
 * the system. Other apps cannot spoof it.
 *
 * Privacy: messages are analysed on-device only. Nothing is uploaded, and
 * only a masked snippet is stored (see [SmsGuardStore]). Low-risk and
 * insufficient-evidence messages are ignored completely: no warning, no
 * notification, nothing stored.
 */
class SmsReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        // A broadcast receiver must never crash the app, whatever arrives.
        try {
            if (!SmsGuardStore.isEnabled(context)) {
                return
            }

            val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
                ?: return

            // A long SMS arrives as several parts; group by sender and
            // concatenate the bodies in order before analysing, so a scam
            // phrase split across parts is still seen whole.
            val bodiesBySender = LinkedHashMap<String, StringBuilder>()
            for (message in messages) {
                if (message == null) {
                    continue
                }
                val sender = message.originatingAddress
                    ?.takeIf { it.isNotBlank() } ?: "Unknown"
                val body = message.messageBody ?: ""
                val builder = bodiesBySender[sender]
                if (builder == null) {
                    bodiesBySender[sender] = StringBuilder(body)
                } else {
                    builder.append(body)
                }
            }

            val language = SmsGuardStore.getLanguage(context)
            for ((sender, bodyBuilder) in bodiesBySender) {
                val body = bodyBuilder.toString()
                val result = ScamDetector.analyze(body)
                if (result.riskCategory == "moderate" ||
                    result.riskCategory == "high"
                ) {
                    SmsGuardStore.addWarning(
                        context = context,
                        sender = sender,
                        timestamp = System.currentTimeMillis(),
                        riskCategory = result.riskCategory,
                        score = result.score,
                        snippet = SmsGuardStore.maskSnippet(body),
                    )
                    postNotification(context, sender, result, language)
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "SMS guard failed to process an incoming message", e)
        }
    }

    private fun postNotification(
        context: Context,
        sender: String,
        result: ScamDetector.Result,
        language: String,
    ) {
        try {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE)
                as? NotificationManager ?: return

            // minSdk is 26, so notification channels always exist; the
            // version check keeps lint happy and the code safe if minSdk
            // is ever lowered. Re-creating an existing channel updates its
            // name/description, which is how a language change takes effect.
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    when (language) {
                        "si" -> "වංචා SMS ඇඟවීම්"
                        "ta" -> "மோசடி SMS எச்சரிக்கைகள்"
                        else -> "Scam SMS alerts"
                    },
                    NotificationManager.IMPORTANCE_HIGH,
                )
                channel.description = when (language) {
                    "si" -> "ලැබෙන SMS පණිවිඩයක් වංචාවක් ලෙස පෙනෙන විට අනතුරු ඇඟවීම්."
                    "ta" -> "வரும் SMS மோசடி போலத் தோன்றும்போது எச்சரிக்கைகள்."
                    else -> "Warnings when an incoming SMS looks like a scam."
                }
                manager.createNotificationChannel(channel)
            }

            val high = result.riskCategory == "high"
            val title: String
            val body: String
            if (language == "ta") {
                if (high) {
                    title = "மோசடி SMS ஆக இருக்கலாம்"
                    body = "$sender இடமிருந்து வந்த செய்தி அதிக அபாயம் கொண்டது. " +
                        "பணத்தை அனுப்பாதீர்கள் அல்லது OTP/PIN குறியீடுகளைப் பகிராதீர்கள்."
                } else {
                    title = "சந்தேகத்திற்குரிய SMS"
                    body = "$sender இடமிருந்து வந்த செய்தி சந்தேகத்திற்குரியது. " +
                        "பணத்தை அனுப்பாதீர்கள் அல்லது OTP/PIN குறியீடுகளைப் பகிராதீர்கள். " +
                        "அதிகாரப்பூர்வ வழிகளில் சரிபார்க்கவும்."
                }
            } else if (language == "si") {
                if (high) {
                    title = "විය හැකි වංචා SMS පණිවිඩයක්"
                    body = "$sender ගෙන් ලැබුණු පණිවිඩය ඉහළ අවදානම් සහිතය. " +
                        "මුදල් එවන්න එපා, OTP/PIN අංක බෙදා ගන්න එපා."
                } else {
                    title = "සැක සහිත SMS පණිවිඩයක්"
                    body = "$sender ගෙන් ලැබුණු පණිවිඩය සැක සහිතය. " +
                        "මුදල් එවන්න එපා, OTP/PIN අංක බෙදා ගන්න එපා. " +
                        "නිල මාර්ග හරහා සත්‍යාපනය කරන්න."
                }
            } else {
                if (high) {
                    title = "Possible scam SMS"
                    body = "High risk message from $sender. " +
                        "Do not send money or share OTP/PIN codes."
                } else {
                    title = "Suspicious SMS"
                    body = "Suspicious message from $sender. " +
                        "Do not send money or share OTP/PIN codes. " +
                        "Verify through official channels."
                }
            }

            val notificationId = nextNotificationId()
            val openIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                    Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                notificationId,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            )

            val notification = Notification.Builder(context, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.stat_notify_chat)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(Notification.BigTextStyle().bigText(body))
                .setContentIntent(pendingIntent)
                .setAutoCancel(true)
                .setVisibility(Notification.VISIBILITY_PRIVATE)
                .setCategory(Notification.CATEGORY_MESSAGE)
                .build()

            // On API 33+ this is silently dropped if the user has not
            // granted POST_NOTIFICATIONS; the warning is still stored and
            // visible in the app. It never throws for that reason.
            manager.notify(notificationId, notification)
        } catch (e: Exception) {
            Log.w(TAG, "SMS guard failed to post a notification", e)
        }
    }

    companion object {
        private const val TAG = "SmsReceiver"
        private const val CHANNEL_ID = "scam_alerts"

        // Unique notification id per alert so a new warning does not
        // replace an earlier unread one. Seeded from the clock so ids do
        // not restart at the same value after a process restart.
        private val notificationCounter =
            AtomicInteger((System.currentTimeMillis() and 0xFFFF).toInt())

        private fun nextNotificationId(): Int =
            notificationCounter.incrementAndGet()
    }
}
