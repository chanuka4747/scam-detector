package lk.ac.ict.scamdetector

import java.util.regex.Pattern
import java.util.regex.PatternSyntaxException

/**
 * On-device (offline) port of `backend/app/detector.py`.
 *
 * This is a faithful port of the Python rule engine (mirroring the
 * JavaScript port in `frontend/src/detector/detector.js`) so incoming SMS
 * can be analysed natively with no server and no internet, with identical
 * scoring:
 *   0-19 low, 20-49 moderate, 50-100 high (cap 100),
 *   insufficient_evidence for empty/too-short text,
 *   any credential-request match forces high (score >= 70).
 *
 * Rules and URL constants come from [ScamRules], which is generated from
 * the Python source of truth by `scripts/generate_kotlin_rules.py` --
 * never edit them here by hand.
 *
 * URLs are analysed by syntax only and are NEVER fetched.
 */
object ScamDetector {

    /** One matched indicator: a named reason contributing [weight] points. */
    data class Indicator(
        val category: String,
        val matchedText: String,
        val weight: Int,
        val explanationEn: String,
        val explanationSi: String,
        val explanationTa: String,
    )

    /** Analysis result. [riskCategory] is low/moderate/high/insufficient_evidence. */
    data class Result(
        val riskCategory: String,
        val score: Int,
        val indicators: List<Indicator>,
    )

    // Python re.IGNORECASE on a str pattern is Unicode-aware, and \b, \w,
    // \d, \s match Unicode characters. Java's defaults are ASCII-only, so
    // UNICODE_CASE + UNICODE_CHARACTER_CLASS are needed to mirror Python.
    // DOTALL is deliberately NOT set: '.' excludes newline in both engines.
    private val FLAGS: Int =
        Pattern.CASE_INSENSITIVE or Pattern.UNICODE_CASE or Pattern.UNICODE_CHARACTER_CLASS

    // Same pattern as URL_RE in detector.py: finds http(s)://..., www....
    // and bare domains such as bit.ly/abc or dialog-verify.xyz/claim.
    private val urlPattern: Pattern = Pattern.compile(
        "(?:https?://|www\\.)[^\\s<>\"']+" +
            "|\\b\\d{1,3}(?:\\.\\d{1,3}){3}(?:/[^\\s<>\"']*)?" +
            "|\\b[a-z0-9][a-z0-9-]*(?:\\.[a-z0-9][a-z0-9-]*)*" +
            "\\.(?:com|lk|net|org|info|xyz|top|click|site|online|link|live|io|co|me|at|gy|ly)" +
            "(?:/[^\\s<>\"']*)?",
        FLAGS,
    )

    private val ipHostPattern: Pattern =
        Pattern.compile("^\\d{1,3}(?:\\.\\d{1,3}){3}$")

    // Patterns are compiled once, lazily, on first use. A pattern that
    // fails to compile is stored as null and skipped during analysis --
    // a broken rule must never crash analysis (same policy as Python).
    private val compiledRules: List<Pair<ScamRule, Pattern?>> by lazy {
        ScamRules.rules.map { rule ->
            val pattern = try {
                Pattern.compile(rule.pattern, FLAGS)
            } catch (e: PatternSyntaxException) {
                null
            }
            rule to pattern
        }
    }

    /** Analyse [text] against the generated rules. */
    fun analyze(text: String): Result {
        if (isInsufficient(text)) {
            return Result(
                riskCategory = "insufficient_evidence",
                score = 0,
                indicators = emptyList(),
            )
        }

        // Each rule matches at most once. Overlapping patterns in the same
        // category (e.g. English + Sinhala urgency, or two fee phrasings)
        // count once -- the heaviest match -- so one idea cannot inflate
        // the score several times. URL traits are the exception: each
        // distinct trait (shortener, IP host, lookalike, ...) adds its own
        // weight. LinkedHashMap preserves first-match category order, like
        // the Python dict.
        val bestByCategory = LinkedHashMap<String, Indicator>()
        for ((rule, pattern) in compiledRules) {
            if (!rule.active || pattern == null) {
                continue
            }
            val matcher = pattern.matcher(text)
            if (matcher.find()) {
                val indicator = Indicator(
                    category = rule.category,
                    matchedText = matcher.group(),
                    weight = rule.weight,
                    explanationEn = rule.explanationEn,
                    explanationSi = rule.explanationSi,
                    explanationTa = rule.explanationTa,
                )
                val existing = bestByCategory[rule.category]
                if (existing == null || indicator.weight > existing.weight) {
                    bestByCategory[rule.category] = indicator
                }
            }
        }

        val indicators = ArrayList<Indicator>(bestByCategory.values)
        indicators.addAll(urlIndicators(text))

        var score = minOf(100, indicators.sumOf { it.weight })

        // Credential requests are high-confidence: a genuine bank/telecom
        // will never ask for an OTP/PIN/password by message, so force
        // "high" with a score of at least 70.
        val category: String
        if (indicators.any { it.category == "credential_request" }) {
            score = maxOf(score, 70)
            category = "high"
        } else if (score >= 50) {
            category = "high"
        } else if (score >= 20) {
            category = "moderate"
        } else {
            category = "low"
        }

        return Result(riskCategory = category, score = score, indicators = indicators)
    }

    /** Too little text to judge: empty, fewer than 3 words, or fewer than 10 letters. */
    private fun isInsufficient(text: String): Boolean {
        val stripped = text.trim()
        if (stripped.isEmpty()) {
            return true
        }
        var words = 0
        var letters = 0
        var inWord = false
        var index = 0
        while (index < stripped.length) {
            val codePoint = Character.codePointAt(stripped, index)
            if (Character.isLetter(codePoint)) {
                letters++
            }
            // Python str.split() and JS \s both treat Unicode spaces as
            // separators; Character.isWhitespace alone misses e.g. NBSP,
            // which isSpaceChar covers.
            val isSpace = Character.isWhitespace(codePoint) ||
                Character.isSpaceChar(codePoint)
            if (isSpace) {
                inWord = false
            } else if (!inWord) {
                words++
                inWord = true
            }
            index += Character.charCount(codePoint)
        }
        return words < 3 || letters < 10
    }

    /**
     * Return (scheme, host) for a URL-looking string, by syntax only.
     * Mirrors `parseUrl` in detector.js (which mirrors Python's
     * `urllib.parse.urlparse(...).hostname`).
     */
    private fun parseUrl(raw: String): Pair<String, String> {
        val url = raw.trim().trimEnd { it in ".,;:!?)\"'" }
        var scheme = ""
        var rest = url
        val schemeEnd = url.indexOf("://")
        if (schemeEnd != -1) {
            scheme = url.substring(0, schemeEnd).lowercase()
            rest = url.substring(schemeEnd + 3)
        } else if (rest.startsWith("//")) {
            rest = rest.substring(2)
        }
        // Host is everything up to the first /, ? or #; strip userinfo and port.
        var host = rest.takeWhile { it != '/' && it != '?' && it != '#' }
        if (host.contains('@')) {
            host = host.substringAfterLast('@')
        }
        if (host.startsWith("[")) {
            val close = host.indexOf(']')
            host = if (close == -1) host else host.substring(1, close)
        } else if (host.contains(':')) {
            host = host.substringBefore(':')
        }
        return scheme to host.lowercase()
    }

    private fun isOfficialHost(host: String): Boolean =
        ScamRules.officialDomains.any { domain ->
            host == domain || host.endsWith("." + domain)
        }

    /**
     * One indicator per suspicious URL trait type found in the text.
     * Only the *text* of each URL is inspected. Nothing is fetched.
     */
    private fun urlIndicators(text: String): List<Indicator> {
        // trait -> indicator, insertion order preserved; each trait counts
        // at most once.
        val found = LinkedHashMap<String, Indicator>()

        fun add(trait: String, matched: String, weight: Int, en: String, si: String, ta: String) {
            if (!found.containsKey(trait)) {
                found[trait] = Indicator(
                    category = "suspicious_url",
                    matchedText = matched,
                    weight = weight,
                    explanationEn = en,
                    explanationSi = si,
                    explanationTa = ta,
                )
            }
        }

        val matcher = urlPattern.matcher(text)
        while (matcher.find()) {
            val raw = matcher.group().trimEnd { it in ".,;:!?)\"'" }
            val (scheme, host) = parseUrl(raw)
            if (host.isEmpty()) {
                continue
            }

            if (host in ScamRules.shortenerHosts ||
                ScamRules.shortenerHosts.any { host.endsWith("." + it) }
            ) {
                add(
                    "shortener", raw, 15,
                    "A URL shortener hides the real destination of this link. Genuine banks/telecoms normally link to their own official domain.",
                    "URL කෙටි කරන්නෙකු මෙම සබැඳියේ සැබෑ ගමනාන්තය සඟවයි. සැබෑ බැංකු/විදුලි සංදේශ ආයතන සාමාන්‍යයෙන් තම නිල වසමට සබැඳි කරයි.",
                "URL சுருக்கி இந்த இணைப்பின் உண்மையான இலக்கை மறைக்கிறது. உண்மையான வங்கிகள்/தொலைத்தொடர்பு நிறுவனங்கள் பொதுவாகத் தங்கள் அதிகாரப்பூர்வ டொமைனுக்கே இணைப்பு வழங்குகின்றன.",
                )
            }

            if (ipHostPattern.matcher(host).matches()) {
                add(
                    "ip_host", raw, 25,
                    "The link uses a raw IP address instead of a domain name. Legitimate organisations almost never do this in customer messages.",
                    "සබැඳිය වසම් නාමයක් වෙනුවට අමු IP ලිපිනයක් භාවිතා කරයි. නීත්‍යානුකූල ආයතන පාරිභෝගික පණිවිඩවල මෙය පාහේ කිසිවිටෙක නොකරයි.",
                "இணைப்பு டொமைன் பெயருக்குப் பதிலாக நேரடி IP முகவரியைப் பயன்படுத்துகிறது. சட்டப்பூர்வ நிறுவனங்கள் வாடிக்கையாளர் செய்திகளில் இதை கிட்டத்தட்ட ஒருபோதும் செய்வதில்லை.",
                )
            }

            if (host.contains("xn--")) {
                add(
                    "punycode", raw, 15,
                    "The link domain uses punycode (xn--), which can disguise lookalike characters from other alphabets.",
                    "සබැඳි වසම punycode (xn--) භාවිතා කරයි, එය වෙනත් අක්ෂර මාලාවල සමාන පෙනුමැති අක්ෂර සැඟවිය හැකිය.",
                "இணைப்பு டொமைன் punycode (xn--) ஐப் பயன்படுத்துகிறது; இது பிற எழுத்துகளிலுள்ள ஒத்த தோற்றமுடைய எழுத்துகளை மறைக்கக்கூடும்.",
                )
            }

            if (scheme == "http") {
                add(
                    "http", raw, 10,
                    "The link uses insecure http:// instead of https://. Do not enter personal or banking details on such a page.",
                    "සබැඳිය https:// වෙනුවට අනාරක්ෂිත http:// භාවිතා කරයි. එවැනි පිටුවක පෞද්ගලික හෝ බැංකු විස්තර ඇතුළත් නොකරන්න.",
                "இணைப்பு https:// க்குப் பதிலாகப் பாதுகாப்பற்ற http:// ஐப் பயன்படுத்துகிறது. அத்தகைய பக்கத்தில் தனிப்பட்ட அல்லது வங்கி விவரங்களை உள்ளிடாதீர்கள்.",
                )
            }

            val labels = host.split('.')
            if (labels.size >= 4 && !isOfficialHost(host)) {
                add(
                    "subdomains", raw, 10,
                    "The link has an unusually long chain of subdomains, a trick used to make a fake site look official at a glance.",
                    "සබැඳියට අසාමාන්‍ය ලෙස දිගු උපවසම් දාමයක් ඇත, ව්‍යාජ අඩවියක් නිල එකක් ලෙස පෙන්වීමට භාවිතා කරන උපක්‍රමයකි.",
                "இணைப்பில் அசாதாரணமாக நீண்ட துணை டொமைன்களின் தொடர் உள்ளது; போலி இணையதளத்தை அதிகாரப்பூர்வமானது போலக் காட்டப் பயன்படுத்தப்படும் தந்திரம் இதுவாகும்.",
                )
            }

            // Lookalike brand domain: brand name present but not official,
            // or a known misspelling such as "dia1og" / "boc-secure".
            val compactHost = host.replace("-", "").replace(".", "")
            val hasBrand = ScamRules.brandTokens.any { compactHost.contains(it) }
            val hasLookalikeSpelling =
                ScamRules.lookalikeSpellings.any { host.contains(it) }
            if ((hasBrand || hasLookalikeSpelling) && !isOfficialHost(host)) {
                add(
                    "lookalike", raw, 25,
                    "The link domain imitates a known bank/telecom brand but is not that organisation's official domain. Check the spelling carefully and use the official site/app instead.",
                    "සබැඳි වසම ප්‍රසිද්ධ බැංකු/විදුලි සංදේශ සන්නාමයක් අනුකරණය කරයි, නමුත් එය එම ආයතනයේ නිල වසම නොවේ. අක්ෂර වින්‍යාසය හොඳින් පරීක්ෂා කර නිල අඩවිය/යෙදුම භාවිතා කරන්න.",
                "இணைப்பு டொமைன் அறியப்பட்ட வங்கி/தொலைத்தொடர்பு பிராண்டைப் போல நடிக்கிறது, ஆனால் அது அந்த நிறுவனத்தின் அதிகாரப்பூர்வ டொமைன் அல்ல. எழுத்துப்பிழையைக் கவனமாகச் சரிபார்த்து, அதற்குப் பதிலாக அதிகாரப்பூர்வ இணையதளம்/செயலியைப் பயன்படுத்தவும்.",
                )
            }
        }

        return ArrayList(found.values)
    }
}
