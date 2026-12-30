"""Built-in seed rules for the scam detector.

Each rule is a transparent, weighted regular expression. Rules cover three
writing styles used in Sri Lankan messages:

* English
* romanized Sinhala ("Singlish"), e.g. "salli ewanna", "ikmanata"
* Sinhala script, e.g. "මුදල් එවන්න", "ඉක්මනින්"
* Tamil script, e.g. "பணத்தை அனுப்பவும்", "உடனடியாக" (extension beyond the
  proposal's Sinhala + English scope)

Patterns are matched case-insensitively (see ``detector.py``). Every rule
carries a plain-language explanation in English, Sinhala and Tamil so the user can
see *why* a message was flagged -- this is an awareness tool, not a black box.

Weights are deliberately simple and explainable:
credential request 40, advance payment 30, impersonation / prize 20,
urgency 15. URL traits are scored separately in ``detector.py``.
"""

# Each dict becomes one row in the ``rules`` table on first startup.
SEED_RULES: list[dict] = [
    # ------------------------------------------------------------------
    # Urgency / pressure (weight 15)
    # ------------------------------------------------------------------
    {
        "category": "urgency",
        "pattern": (
            r"\b(urgent|act now|immediately|hurry|limited time|final warning|"
            r"last chance|expires (today|soon)|within \d+ hours?|"
            r"respond (now|immediately))\b"
        ),
        "weight": 15,
        "explanation_en": "The message pressures you to act quickly. Scammers use urgency so you do not stop to verify.",
        "explanation_si": "මෙම පණිවිඩය ඉක්මනින් ක්‍රියා කරන ලෙස බල කරයි. ඔබ සත්‍යාපනය කිරීමට නතර නොවන ලෙස වංචාකරුවන් හදිසි බව භාවිතා කරයි.",
        "explanation_ta": "இந்தச் செய்தி விரைவாகச் செயல்பட அழுத்தம் கொடுக்கிறது. நீங்கள் சரிபார்க்க நிறுத்தாமல் இருக்க மோசடியாளர்கள் அவசரத்தைப் பயன்படுத்துகிறார்கள்.",
        "active": True,
    },
    {
        "category": "urgency",
        "pattern": r"\b(ikmanata|ikmanin|danma|ada ma|paya \d+ athulatha|ikman karanna)\b",
        "weight": 15,
        "explanation_en": "Romanized Sinhala urgency words (e.g. 'ikmanata', 'danma') pressure you to act at once.",
        "explanation_si": "'ඉක්මනට', 'දැන්ම' වැනි වචනවලින් වහාම ක්‍රියා කරන ලෙස බල කිරීම වංචාවල සුලභ ලක්ෂණයකි.",
        "explanation_ta": "‘ikmanata’, ‘danma’ போன்ற ரோமன் எழுத்தில் எழுதப்பட்ட சிங்கள அவசரச் சொற்கள் உடனடியாகச் செயல்பட அழுத்தம் கொடுக்கின்றன.",
        "active": True,
    },
    {
        "category": "urgency",
        "pattern": r"(ඉක්මනින්|අදම|වහාම|පැය\s*\d+\s*තුළ|අවසාන අවස්ථාව)",
        "weight": 15,
        "explanation_en": "Sinhala urgency words (e.g. 'ඉක්මනින්', 'අදම') pressure you to act at once.",
        "explanation_si": "'ඉක්මනින්', 'අදම' වැනි වචනවලින් වහාම ක්‍රියා කරන ලෙස බල කිරීම වංචාවල සුලභ ලක්ෂණයකි.",
        "explanation_ta": "‘ඉක්මනින්’, ‘අදම’ போன்ற சிங்கள அவசரச் சொற்கள் உடனடியாகச் செயல்பட அழுத்தம் கொடுக்கின்றன.",
        "active": True,
    },
    # ------------------------------------------------------------------
    # Advance payment / money request (weight 30)
    # ------------------------------------------------------------------
    {
        "category": "advance_payment",
        "pattern": (
            r"\b(send|transfer|deposit|pay)\b.{0,40}"
            r"\b(money|rs\.?|lkr|fee|amount|cash|deposit)\b"
        ),
        "weight": 30,
        "explanation_en": "The message asks you to send, transfer, deposit or pay money. Genuine organisations rarely demand payment through an SMS link or personal account.",
        "explanation_si": "මෙම පණිවිඩය මුදල් එවන, මාරු කරන, තැන්පත් කරන හෝ ගෙවන ලෙස ඉල්ලයි. සැබෑ ආයතන SMS සබැඳියක් හෝ පෞද්ගලික ගිණුමක් හරහා ගෙවීම් ඉල්ලන්නේ කලාතුරකිනි.",
        "explanation_ta": "பணத்தை அனுப்ப, மாற்ற, வைப்பு செய்ய அல்லது செலுத்துமாறு இந்தச் செய்தி கேட்கிறது. உண்மையான நிறுவனங்கள் SMS இணைப்பு அல்லது தனிப்பட்ட கணக்கின் மூலம் அரிதாகவே கட்டணம் கோருகின்றன.",
        "active": True,
    },
    {
        "category": "advance_payment",
        "pattern": (
            r"\b(registration|processing|application|training|courier|customs|"
            r"delivery|clearance|loan approval|approval|activation|service) fee\b"
        ),
        "weight": 30,
        "explanation_en": "An upfront fee (registration, processing, courier/customs, loan approval, etc.) is requested before you receive anything. This is a classic advance-fee scam pattern.",
        "explanation_si": "ඔබට කිසිවක් ලැබීමට පෙර ගාස්තුවක් (ලියාපදිංචි, සැකසුම්, කුරියර්/රේගු, ණය අනුමැති ආදිය) ඉල්ලනු ලැබේ. මෙය සම්භාව්‍ය අත්තිකාරම් ගාස්තු වංචා රටාවකි.",
        "explanation_ta": "எதையும் பெறுவதற்கு முன் முன்கூட்டிய கட்டணம் (பதிவு, செயலாக்கம், கூரியர்/சுங்கம், கடன் ஒப்புதல் போன்றவை) கேட்கப்படுகிறது. இது முன்கூட்டிய கட்டண மோசடியின் வழக்கமான வடிவமாகும்.",
        "active": True,
    },
    {
        "category": "advance_payment",
        "pattern": (
            r"\b(salli|mudala|mudala)\b.{0,25}\b(ewanna|danna|gewanna|transfer karanna)\b"
            r"|\bgewanna\b.{0,25}\brs\.?\b"
            # Fee-before-benefit in Singlish: a named fee (gasthuwa) that must
            # be paid, payment demanded "first" (mulin) before receiving a
            # prize/benefit, or paying in order to receive (laba ganeemata).
            # The fee/benefit context is required so ordinary uses of
            # "gewanna" (e.g. paying a normal bill) do not fire alone.
            r"|\bgasthu\w*\b.{0,30}?\b(gewanna|ewanna|danna)\b"
            r"|\b(gewanna|ewanna)\b.{0,30}?\bgasthu\w*\b"
            r"|\bmulin\b.{0,25}?\b(gewanna|ewanna|salli danna)\b"
            r"|\bthagaya\w*\b.{0,40}?\b(gewanna|ewanna)\b"
            r"|\blaba ?gan\w*\b.{0,40}?\b(gewanna|ewanna)\b"
            r"|\b(registration|processing|training|courier|customs) gasthu\w*\b"
        ),
        "weight": 30,
        "explanation_en": "Romanized Sinhala money request (e.g. 'salli ewanna', or a fee you must pay first -- 'gasthuwak mulin gewanna') asks you to send money before receiving anything.",
        "explanation_si": "'සල්ලි එවන්න' වැනි ඉල්ලීමකින් මුදල් එවන ලෙස ඉල්ලනු ලැබේ. නොදන්නා අයට මුදල් එවීමට පෙර සත්‍යාපනය කරන්න.",
        "explanation_ta": "‘salli ewanna’ அல்லது முதலில் செலுத்த வேண்டிய கட்டணம் போன்ற ரோமன் எழுத்தில் எழுதப்பட்ட சிங்களப் பணக் கோரிக்கை, எதையும் பெறுவதற்கு முன் பணம் அனுப்புமாறு கேட்கிறது.",
        "active": True,
    },
    {
        "category": "advance_payment",
        "pattern": r"(මුදල් එවන්න|මුදල් තැන්පත්|ගාස්තුව ගෙවන්න|තැන්පත් කරන්න|රුපියල්.{0,25}එවන්න)",
        "weight": 30,
        "explanation_en": "The message asks in Sinhala to send, deposit or pay money.",
        "explanation_si": "මෙම පණිවිඩය මුදල් එවන, තැන්පත් කරන හෝ ගාස්තුවක් ගෙවන ලෙස සිංහලෙන් ඉල්ලයි.",
        "explanation_ta": "பணத்தை அனுப்ப, வைப்பு செய்ய அல்லது கட்டணம் செலுத்துமாறு இந்தச் செய்தி சிங்களத்தில் கேட்கிறது.",
        "active": True,
    },
    # ------------------------------------------------------------------
    # Credential request (weight 40, forces "high" -- see detector.py)
    # Patterns require a *request* verb (send/share/enter/provide/...),
    # so a legitimate "Your OTP is 123456. Do not share it" does NOT match.
    # The negative lookbehinds exclude "do not share your OTP" phrasing.
    # ------------------------------------------------------------------
    {
        "category": "credential_request",
        "pattern": (
            r"(?<!not )(?<!never )(?<!don't )(?<!dont )"
            r"\b(send|share|provide|enter|tell|give|submit|confirm|forward|reply with)\b"
            r".{0,40}\b(otp|one[- ]time password|verification code|pin|password|passcode)\b"
        ),
        "weight": 40,
        "explanation_en": "The message asks you to send/share/enter your OTP, PIN or password. Banks and telecoms never ask for these by SMS. Never share them with anyone.",
        "explanation_si": "මෙම පණිවිඩය ඔබේ OTP, PIN අංකය හෝ මුරපදය එවන/බෙදාගන්නා/ඇතුළත් කරන ලෙස ඉල්ලයි. බැංකු සහ විදුලි සංදේශ ආයතන SMS මගින් මේවා කිසිවිටෙක ඉල්ලන්නේ නැත. කිසිවෙකු සමඟ බෙදා නොගන්න.",
        "explanation_ta": "உங்கள் OTP, PIN அல்லது கடவுச்சொல்லை அனுப்ப, பகிர அல்லது உள்ளிடுமாறு இந்தச் செய்தி கேட்கிறது. வங்கிகளும் தொலைத்தொடர்பு நிறுவனங்களும் SMS மூலம் இவற்றை ஒருபோதும் கேட்காது. யாருடனும் பகிராதீர்கள்.",
        "active": True,
    },
    {
        "category": "credential_request",
        "pattern": (
            r"\b(what is|tell me|we need|i need)\b.{0,20}\b(your )?"
            r"(otp|pin|password|verification code)\b"
            r"|\byour (otp|pin|password|verification code) please\b"
        ),
        "weight": 40,
        "explanation_en": "The message directly asks for your OTP, PIN or password. Never reveal these to anyone.",
        "explanation_si": "මෙම පණිවිඩය ඔබේ OTP, PIN අංකය හෝ මුරපදය සෘජුවම ඉල්ලයි. මේවා කිසිවෙකුට හෙළි නොකරන්න.",
        "explanation_ta": "உங்கள் OTP, PIN அல்லது கடவுச்சொல்லை இந்தச் செய்தி நேரடியாகக் கேட்கிறது. இவற்றை யாருக்கும் வெளிப்படுத்தாதீர்கள்.",
        "active": True,
    },
    {
        "category": "credential_request",
        "pattern": (
            r"\b(otp|pin|password|rahasa ankaya|rahas ankaya)\b.{0,25}"
            r"\b(ewanna|kiyanna|denna|share karanna|type karanna)\b"
        ),
        "weight": 40,
        "explanation_en": "Romanized Sinhala request for your OTP/PIN/password (e.g. 'OTP eka ewanna'). Never share these codes.",
        "explanation_si": "'OTP එක එවන්න' වැනි ඉල්ලීමකින් ඔබේ රහස් අංකය ඉල්ලනු ලැබේ. මෙම අංක කිසිවෙකු සමඟ බෙදා නොගන්න.",
        "explanation_ta": "‘OTP eka ewanna’ போன்ற ரோமன் எழுத்தில் எழுதப்பட்ட சிங்களக் கோரிக்கை உங்கள் OTP/PIN/கடவுச்சொல்லைக் கேட்கிறது. இந்தக் குறியீடுகளை ஒருபோதும் பகிராதீர்கள்.",
        "active": True,
    },
    {
        "category": "credential_request",
        "pattern": (
            r"(OTP|මුරපදය|රහස් අංකය|තහවුරු කිරීමේ අංකය).{0,25}"
            r"(එවන්න|කියන්න|දෙන්න|ඇතුළත් කරන්න)"
        ),
        "weight": 40,
        "explanation_en": "The message asks in Sinhala for your OTP, password or secret number. Never share these.",
        "explanation_si": "මෙම පණිවිඩය ඔබේ OTP අංකය, මුරපදය හෝ රහස් අංකය සිංහලෙන් ඉල්ලයි. මේවා කිසිවෙකු සමඟ බෙදා නොගන්න.",
        "explanation_ta": "உங்கள் OTP, கடவுச்சொல் அல்லது ரகசிய எண்ணை இந்தச் செய்தி சிங்களத்தில் கேட்கிறது. இவற்றை ஒருபோதும் பகிராதீர்கள்.",
        "active": True,
    },
    # ------------------------------------------------------------------
    # Prize / lottery (weight 20)
    # ------------------------------------------------------------------
    {
        "category": "prize_lottery",
        "pattern": (
            r"\b(you (have )?won|you are (a |the )?winner|winner|lottery|prize|"
            r"won rs\.?|claim your (prize|reward|cash|gift))\b"
        ),
        "weight": 20,
        "explanation_en": "The message claims you won a prize or lottery you probably never entered. This is a common lure to make you pay a fee or share details.",
        "explanation_si": "ඔබ සහභාගී නොවූ තරඟයකින් ත්‍යාගයක් හෝ ලොතරැයියක් දිනා ඇති බව මෙම පණිවිඩය පවසයි. ගාස්තුවක් ගෙවීමට හෝ විස්තර බෙදා ගැනීමට ඔබව පොළඹවන සුලභ උපක්‍රමයකි.",
        "explanation_ta": "நீங்கள் பங்கேற்காத போட்டியில் பரிசு அல்லது லாட்டரியை வென்றதாக இந்தச் செய்தி கூறுகிறது. கட்டணம் செலுத்தவோ விவரங்களைப் பகிரவோ உங்களைத் தூண்டும் பொதுவான தந்திரம் இதுவாகும்.",
        "active": True,
    },
    {
        "category": "prize_lottery",
        "pattern": (
            r"\b(dinna|dinagaththa|dinumak|thiyagayak|thiyaga dinna)\b"
            # Prize-win claims in Singlish: a prize (thagaya/thagi mudala)
            # together with a winning verb (dinagena/dinapu/dinagaththa), or
            # a congratulations + prize/amount framing. Prize context is
            # required so everyday uses of "dinna" do not fire on their own
            # beyond the original standalone forms above.
            r"|\bthagaya\w*\b.{0,40}?\b(dinagena|dinapu|dinagaththa|dinala|dinna)\b"
            r"|\b(dinagena|dinapu|dinagaththa)\b.{0,40}?\bthagaya\w*\b"
            r"|\bthagi mudala\b"
            r"|\bsuba pathum\b.{0,60}?\bthagaya\w*\b"
            r"|\brs\.?\s*[\d,]+\s*(ka\s+)?thagaya\w*\b"
        ),
        "weight": 20,
        "explanation_en": "Romanized Sinhala prize claim (e.g. 'thagayak dinagena' -- you have won a prize) says you won something you probably never entered.",
        "explanation_si": "'දින්නා', 'දිනාගත්තා' වැනි වචනවලින් ඔබ යමක් දිනා ඇති බව පවසයි. නොදන්නා ත්‍යාග පණිවිඩ ගැන සැලකිලිමත් වන්න.",
        "explanation_ta": "‘thagayak dinagena’ போன்ற ரோமன் எழுத்தில் எழுதப்பட்ட சிங்களப் பரிசுக் கூற்று, நீங்கள் பங்கேற்காத ஒன்றை வென்றதாகக் கூறுகிறது.",
        "active": True,
    },
    {
        "category": "prize_lottery",
        "pattern": r"(ජයග්‍රහණය|ත්‍යාගය|ලොතරැයිය|ඔබ දිනා|දිනා ඇත)",
        "weight": 20,
        "explanation_en": "The message claims in Sinhala that you won a prize or lottery.",
        "explanation_si": "ඔබ ත්‍යාගයක් හෝ ලොතරැයියක් දිනා ඇති බව මෙම පණිවිඩය සිංහලෙන් පවසයි.",
        "explanation_ta": "பரிசு அல்லது லாட்டரியை வென்றதாக இந்தச் செய்தி சிங்களத்தில் கூறுகிறது.",
        "active": True,
    },
    # ------------------------------------------------------------------
    # Impersonation of banks / government / telecoms (weight 20)
    # ------------------------------------------------------------------
    {
        "category": "impersonation",
        "pattern": (
            r"\baccount (has been |is |will be )?"
            r"(frozen|suspended|blocked|locked|deactivated|closed)\b"
            r"|\b(frozen|suspended|blocked|locked) account\b"
        ),
        "weight": 20,
        "explanation_en": "The message claims your bank account is frozen, suspended or blocked to frighten you into acting. Contact your bank through its official number to check.",
        "explanation_si": "ඔබේ බැංකු ගිණුම අත්හිටුවා හෝ අවහිර කර ඇති බව පවසා ඔබව බිය ගන්වයි. පරීක්ෂා කිරීමට බැංකුවේ නිල අංකය හරහා අමතන්න.",
        "explanation_ta": "உங்கள் வங்கிக் கணக்கு முடக்கப்பட்டுள்ளது, நிறுத்தப்பட்டுள்ளது அல்லது தடை செய்யப்பட்டுள்ளது என்று கூறி உங்களை அச்சுறுத்துகிறது. சரிபார்க்க உங்கள் வங்கியின் அதிகாரப்பூர்வ எண்ணைத் தொடர்பு கொள்ளுங்கள்.",
        "active": True,
    },
    {
        "category": "impersonation",
        "pattern": (
            r"\b(verify|update|reactivate|confirm) your (bank )?account\b"
            r"|\baccount verification (required|needed)\b"
            r"|\b(update your kyc|kyc (update|verification))\b"
        ),
        "weight": 20,
        "explanation_en": "The message asks you to verify/update/reactivate your account, a common phishing pretext. Use the bank's official app or branch instead of message links.",
        "explanation_si": "ඔබේ ගිණුම සත්‍යාපනය/යාවත්කාලීන කරන ලෙස ඉල්ලීම සුලභ වංචා උපක්‍රමයකි. පණිවිඩ සබැඳි වෙනුවට බැංකුවේ නිල යෙදුම හෝ ශාඛාව භාවිතා කරන්න.",
        "explanation_ta": "உங்கள் கணக்கைச் சரிபார்க்க, புதுப்பிக்க அல்லது மீண்டும் செயல்படுத்துமாறு கேட்பது பொதுவான மோசடிச் சாக்குப்போக்காகும். செய்தி இணைப்புகளுக்குப் பதிலாக வங்கியின் அதிகாரப்பூர்வ செயலி அல்லது கிளையைப் பயன்படுத்துங்கள்.",
        "active": True,
    },
    {
        "category": "impersonation",
        "pattern": (
            r"\b(dialog|mobitel|hutch|sri lanka telecom|slt|central bank|ird|"
            r"inland revenue|customs|police|bank of ceylon|people'?s bank|"
            r"sampath bank|commercial bank)\b.{0,60}"
            r"\b(verify|update|blocked|suspended|frozen|prize|won|fee|pay|"
            r"claim|reactivate|confirm|action required)\b"
        ),
        "weight": 20,
        "explanation_en": "A well-known bank, telecom or government name is used together with an account action, prize or payment demand. The sender may be impersonating that organisation.",
        "explanation_si": "ප්‍රසිද්ධ බැංකුවක, විදුලි සංදේශ ආයතනයක හෝ රජයේ ආයතනයක නම ගිණුම් ක්‍රියාවක්, ත්‍යාගයක් හෝ ගෙවීමක් සමඟ භාවිතා කර ඇත. යවන්නා එම ආයතනය ලෙස පෙනී සිටිනවා විය හැකිය.",
        "explanation_ta": "பிரபலமான வங்கி, தொலைத்தொடர்பு நிறுவனம் அல்லது அரசு நிறுவனத்தின் பெயர் கணக்கு நடவடிக்கை, பரிசு அல்லது கட்டணக் கோரிக்கையுடன் பயன்படுத்தப்பட்டுள்ளது. அனுப்புநர் அந்த நிறுவனம் போல நடிக்கலாம்.",
        "active": True,
    },
    {
        "category": "impersonation",
        "pattern": (
            r"\b(bankuwa|bankuwen)\b"
            r"|\bginuma\b.{0,25}\b(block|nawaththala|ahira|close)\b"
        ),
        "weight": 20,
        "explanation_en": "Romanized Sinhala bank-account threat (e.g. 'ginuma block') is used to pressure you.",
        "explanation_si": "'ගිණුම බ්ලොක්' වැනි තර්ජනයකින් ඔබව බල කිරීමට උත්සාහ කරයි. බැංකුවේ නිල අංකය හරහා සත්‍යාපනය කරන්න.",
        "explanation_ta": "‘ginuma block’ போன்ற ரோமன் எழுத்தில் எழுதப்பட்ட சிங்கள வங்கிக் கணக்கு அச்சுறுத்தல் உங்களுக்கு அழுத்தம் கொடுக்கப் பயன்படுத்தப்படுகிறது.",
        "active": True,
    },
    {
        "category": "impersonation",
        "pattern": r"(ගිණුම.{0,25}(අත්හිටුවා|අවහිර|අගුළු|වසා)|බැංකුවෙන්|මහ බැංකුව)",
        "weight": 20,
        "explanation_en": "The message claims in Sinhala that your account is suspended/blocked, or invokes the bank/Central Bank.",
        "explanation_si": "ඔබේ ගිණුම අත්හිටුවා හෝ අවහිර කර ඇති බව, නැතහොත් බැංකුව/මහ බැංකුව ගැන සඳහන් කරමින් මෙම පණිවිඩය සිංහලෙන් පවසයි.",
        "explanation_ta": "உங்கள் கணக்கு நிறுத்தப்பட்டுள்ளது அல்லது தடை செய்யப்பட்டுள்ளது என்று, அல்லது வங்கி/மத்திய வங்கியைக் குறிப்பிட்டு, இந்தச் செய்தி சிங்களத்தில் கூறுகிறது.",
        "active": True,
    },
    {
        "category": "impersonation",
        "pattern": (
            r"\b(parcel|package|courier)\b.{0,60}"
            r"\b(held|customs|fee|pay|clearance|release)\b"
        ),
        "weight": 20,
        "explanation_en": "A parcel/courier problem is claimed, often with a fee to release it. Check with the courier through official channels before paying anything.",
        "explanation_si": "පාර්සලයක්/කුරියර් එකක් සම්බන්ධ ගැටලුවක් ඇති බවත් එය නිදහස් කිරීමට ගාස්තුවක් ඇති බවත් පවසයි. කිසිවක් ගෙවීමට පෙර නිල මාර්ග හරහා කුරියර් ආයතනයෙන් විමසන්න.",
        "explanation_ta": "பார்சல்/கூரியர் பிரச்சினை இருப்பதாகவும், அதை விடுவிக்கக் கட்டணம் இருப்பதாகவும் கூறப்படுகிறது. எதையும் செலுத்துவதற்கு முன் அதிகாரப்பூர்வ வழிகளில் கூரியர் நிறுவனத்திடம் சரிபார்க்கவும்.",
        "active": True,
    },
    # ------------------------------------------------------------------
    # Suspicious job offer (weight 20)
    # ------------------------------------------------------------------
    {
        "category": "suspicious_job_offer",
        "pattern": (
            r"\bwork from home\b.{0,60}\b(earn|income|rs\.?)\b"
            r"|\bearn rs\.?\s*[\d,]+.{0,25}\bper day\b"
            r"|\bgedara idan\b.{0,35}\bsalli\b"
            r"|ගෙදර සිට.{0,35}උපයන්න"
        ),
        "weight": 20,
        "explanation_en": "An unrealistic work-from-home income promise is a common job-scam lure, often followed by a registration or training fee request.",
        "explanation_si": "අසාමාන්‍ය ලෙස ඉහළ ගෙදර සිට වැඩ කර උපයන ආදායම් පොරොන්දුව රැකියා වංචාවල සුලභ උපක්‍රමයකි. බොහෝවිට ලියාපදිංචි හෝ පුහුණු ගාස්තුවක් ඉල්ලීම ඉන් පසුව සිදු වේ.",
        "explanation_ta": "நம்ப முடியாத அளவுக்கு வீட்டிலிருந்து வருமானம் ஈட்டும் வாக்குறுதி பொதுவான வேலை மோசடித் தந்திரமாகும்; பெரும்பாலும் பதிவு அல்லது பயிற்சிக் கட்டணக் கோரிக்கை அதைத் தொடரும்.",
        "active": True,
    },
    # ------------------------------------------------------------------
    # Pressure to click a link (weight 15)
    # ------------------------------------------------------------------
    {
        "category": "suspicious_link",
        "pattern": (
            r"\b(click (here|the link|below)|tap the link|link eka click|"
            r"link ekata yanna)\b"
            r"|මෙම සබැඳිය ක්ලික්"
        ),
        "weight": 15,
        "explanation_en": "The message pressures you to click a link. Do not open links from unknown senders; go to the official website or app yourself instead.",
        "explanation_si": "මෙම පණිවිඩය සබැඳියක් ක්ලික් කරන ලෙස බල කරයි. නොදන්නා යවන්නන්ගේ සබැඳි විවෘත නොකරන්න; ඔබම නිල වෙබ් අඩවියට හෝ යෙදුමට යන්න.",
        "explanation_ta": "இணைப்பைக் கிளிக் செய்ய இந்தச் செய்தி அழுத்தம் கொடுக்கிறது. தெரியாத அனுப்புநர்களின் இணைப்புகளைத் திறக்காதீர்கள்; அதற்குப் பதிலாக அதிகாரப்பூர்வ இணையதளம் அல்லது செயலிக்கு நீங்களே செல்லுங்கள்.",
        "active": True,
    },
    # ------------------------------------------------------------------
    # Tamil-script rules (extension beyond the proposal's Sinhala +
    # English scope). Patterns require scam context -- a request verb, a
    # named upfront fee, a prize-win claim, an account threat, etc. -- so
    # ordinary Tamil (including "do not share your OTP" warnings, which
    # use வேண்டாம் rather than a request verb) does not fire on its own.
    # ------------------------------------------------------------------
    {
        "category": "urgency",
        "pattern": r"(அவசரம்|அவசரமாக|உடனடியாக|கடைசி வாய்ப்பு|இறுதி எச்சரிக்கை|\d+\s*மணி நேரத்திற்குள்)",
        "weight": 15,
        "explanation_en": "Tamil urgency words (e.g. 'உடனடியாக', 'அவசரம்') pressure you to act at once.",
        "explanation_si": "'உடனடியாக', 'அவசரம்' වැනි දෙමළ හදිසි වචනවලින් වහාම ක්‍රියා කරන ලෙස බල කරයි.",
        "explanation_ta": "‘உடனடியாக’, ‘அவசரம்’ போன்ற தமிழ் அவசரச் சொற்கள் உடனடியாகச் செயல்பட அழுத்தம் கொடுக்கின்றன.",
        "active": True,
    },
    {
        "category": "advance_payment",
        "pattern": (
            r"(பணத்தை|பணம்|தொகையை).{0,35}(அனுப்பவும்|அனுப்புங்கள்|வைப்பு செய்யவும்|மாற்றவும்)"
            r"|ரூ\.?\s*[\d,]+.{0,35}(அனுப்பவும்|அனுப்புங்கள்|வைப்பு செய்யவும்)"
            r"|(முதலில்|முன்கூட்டியே).{0,45}(கட்டணம்|கட்டணத்தை|ரூ\.?|பணம்).{0,30}(செலுத்தவும்|செலுத்துங்கள்|அனுப்பவும்|அனுப்புங்கள்)"
            r"|(பதிவுக்|செயலாக்கக்|பயிற்சிக்|விண்ணப்பக்|கூரியர்|சுங்க|கடன் ஒப்புதல்)\s*கட்டணம்"
        ),
        "weight": 30,
        "explanation_en": "The message asks in Tamil to send money or pay an upfront fee (registration, processing, courier/customs, loan approval, etc.) before receiving anything.",
        "explanation_si": "මෙම පණිවිඩය දෙමළෙන් මුදල් එවන ලෙස හෝ කිසිවක් ලැබීමට පෙර ගාස්තුවක් (ලියාපදිංචි, සැකසුම්, කුරියර්/රේගු, ණය අනුමැති ආදිය) ගෙවන ලෙස ඉල්ලයි.",
        "explanation_ta": "எதையும் பெறுவதற்கு முன் பணத்தை அனுப்பவோ முன்கூட்டிய கட்டணத்தைச் (பதிவு, செயலாக்கம், கூரியர்/சுங்கம், கடன் ஒப்புதல் போன்றவை) செலுத்தவோ இந்தச் செய்தி தமிழில் கேட்கிறது.",
        "active": True,
    },
    {
        "category": "credential_request",
        "pattern": (
            r"(OTP|PIN|கடவுச்சொல்|கடவுச்சொல்லை|ரகசிய எண்|ரகசிய எண்ணை|சரிபார்ப்புக் குறியீடு|சரிபார்ப்புக் குறியீட்டை)"
            r".{0,40}(அனுப்பவும்|அனுப்புங்கள்|கூறவும்|சொல்லவும்|பகிரவும்|உள்ளிடவும்|தெரிவிக்கவும்)"
            r"|(அனுப்பவும்|அனுப்புங்கள்|கூறவும்|சொல்லவும்|பகிரவும்|உள்ளிடவும்|தெரிவிக்கவும்)"
            r".{0,40}(OTP|PIN|கடவுச்சொல்|கடவுச்சொல்லை|ரகசிய எண்|ரகசிய எண்ணை|சரிபார்ப்புக் குறியீடு|சரிபார்ப்புக் குறியீட்டை)"
        ),
        "weight": 40,
        "explanation_en": "The message asks in Tamil for your OTP, PIN, password or secret number. Banks and telecoms never ask for these. Never share them.",
        "explanation_si": "මෙම පණිවිඩය ඔබේ OTP, PIN අංකය, මුරපදය හෝ රහස් අංකය දෙමළෙන් ඉල්ලයි. බැංකු සහ විදුලි සංදේශ ආයතන මේවා කිසිවිටෙක ඉල්ලන්නේ නැත. කිසිවෙකු සමඟ බෙදා නොගන්න.",
        "explanation_ta": "உங்கள் OTP, PIN, கடவுச்சொல் அல்லது ரகசிய எண்ணை இந்தச் செய்தி தமிழில் கேட்கிறது. வங்கிகளும் தொலைத்தொடர்பு நிறுவனங்களும் இவற்றை ஒருபோதும் கேட்காது. ஒருபோதும் பகிராதீர்கள்.",
        "active": True,
    },
    {
        "category": "prize_lottery",
        "pattern": (
            r"(பரிசு|பரிசை|லொத்தர்|லாட்டரி).{0,45}(வென்றுள்ளீர்கள்|வெற்றி பெற்றுள்ளீர்கள்|கிடைத்துள்ளது)"
            r"|(வென்றுள்ளீர்கள்|வெற்றி பெற்றுள்ளீர்கள்|வெற்றியாளர்).{0,45}(பரிசு|பரிசை|லொத்தர்|லாட்டரி|ரூ\.?)"
            r"|வாழ்த்துகள்.{0,60}(பரிசு|பரிசை|வென்றுள்ளீர்கள்|வெற்றி)"
        ),
        "weight": 20,
        "explanation_en": "The message claims in Tamil that you won a prize or lottery you probably never entered.",
        "explanation_si": "ඔබ සහභාගී නොවූ ත්‍යාගයක් හෝ ලොතරැයියක් දිනා ඇති බව මෙම පණිවිඩය දෙමළෙන් පවසයි.",
        "explanation_ta": "நீங்கள் பங்கேற்காத பரிசு அல்லது லாட்டரியை வென்றதாக இந்தச் செய்தி தமிழில் கூறுகிறது.",
        "active": True,
    },
    {
        "category": "impersonation",
        "pattern": (
            r"(வங்கிக் கணக்கு|உங்கள் கணக்கு|கணக்கு).{0,40}"
            r"(முடக்கப்பட்டுள்ளது|முடக்கப்படும்|நிறுத்தப்பட்டுள்ளது|தடை செய்யப்பட்டுள்ளது|மூடப்படும்)"
            r"|(கணக்கை|அடையாளத்தை).{0,35}(சரிபார்க்கவும்|உறுதிப்படுத்தவும்|புதுப்பிக்கவும்)"
            r"|(Dialog|Mobitel|Hutch|டயலொக்|மொபிடெல்|மத்திய வங்கி|இலங்கை வங்கி|மக்கள் வங்கி|சுங்கத் திணைக்களம்|உள்நாட்டு வருவாய்|காவல்துறை)"
            r".{0,70}(முடக்க|பரிசு|பரிசா|பரிசை|கட்டணம்|செலுத்த|கணக்கைச் சரிபார்க்க|அடையாளத்தைச் சரிபார்க்க|உறுதிப்படுத்தவும்)"
            r"|(பார்சல்|பொதி|கூரியர்).{0,70}(சுங்க|கட்டணம்|செலுத்த|விடுவிக்க|நிறுத்தி வைக்கப்பட்டுள்ளது)"
        ),
        "weight": 20,
        "explanation_en": "The message uses a Tamil bank/government/telecom or parcel claim -- a frozen account, account verification, a brand-linked prize/fee, or a held parcel -- to pressure you. Verify through official channels.",
        "explanation_si": "මෙම පණිවිඩය දෙමළෙන් බැංකු/රජයේ/විදුලි සංදේශ ආයතනයක් හෝ පාර්සලයක් පිළිබඳ ප්‍රකාශයක් — අත්හිටවූ ගිණුමක්, ගිණුම් සත්‍යාපනයක්, සන්නාමයට සම්බන්ධ ත්‍යාගයක්/ගාස්තුවක් හෝ රඳවාගත් පාර්සලයක් — භාවිතා කර ඔබව බල කරයි. නිල මාර්ග හරහා සත්‍යාපනය කරන්න.",
        "explanation_ta": "முடக்கப்பட்ட கணக்கு, கணக்குச் சரிபார்ப்பு, பிரபல நிறுவனத்துடன் தொடர்புடைய பரிசு/கட்டணம் அல்லது நிறுத்தி வைக்கப்பட்ட பார்சல் போன்ற தமிழ் வங்கி/அரசு/தொலைத்தொடர்பு அல்லது பார்சல் கூற்றைப் பயன்படுத்தி இந்தச் செய்தி உங்களுக்கு அழுத்தம் கொடுக்கிறது. அதிகாரப்பூர்வ வழிகளில் சரிபார்க்கவும்.",
        "active": True,
    },
    {
        "category": "suspicious_job_offer",
        "pattern": (
            r"(வீட்டிலிருந்து|வீட்டில் இருந்து).{0,60}(சம்பாதிக்க|வருமானம்|ரூ\.?)"
            r"|(தினமும்|ஒரு நாளைக்கு).{0,25}ரூ\.?\s*[\d,]+.{0,40}(சம்பாதிக்க|வருமானம்)"
        ),
        "weight": 20,
        "explanation_en": "An unrealistic Tamil work-from-home income promise is a common job-scam lure, often followed by a registration or training fee request.",
        "explanation_si": "අසාමාන්‍ය ලෙස ඉහළ දෙමළ ගෙදර සිට වැඩ කර උපයන ආදායම් පොරොන්දුව රැකියා වංචාවල සුලභ උපක්‍රමයකි. බොහෝවිට ලියාපදිංචි හෝ පුහුණු ගාස්තුවක් ඉල්ලීම ඉන් පසුව සිදු වේ.",
        "explanation_ta": "நம்ப முடியாத அளவுக்குத் தமிழில் வீட்டிலிருந்து வருமானம் ஈட்டும் வாக்குறுதி பொதுவான வேலை மோசடித் தந்திரமாகும்; பெரும்பாலும் பதிவு அல்லது பயிற்சிக் கட்டணக் கோரிக்கை அதைத் தொடரும்.",
        "active": True,
    },
    {
        "category": "suspicious_link",
        "pattern": r"(இந்த இணைப்பை|இணைப்பை).{0,25}(கிளிக் செய்யவும்|அழுத்தவும்|திறக்கவும்)",
        "weight": 15,
        "explanation_en": "The message pressures you in Tamil to click a link. Do not open links from unknown senders; go to the official website or app yourself instead.",
        "explanation_si": "මෙම පණිවිඩය දෙමළෙන් සබැඳියක් ක්ලික් කරන ලෙස බල කරයි. නොදන්නා යවන්නන්ගේ සබැඳි විවෘත නොකරන්න; ඔබම නිල වෙබ් අඩවියට හෝ යෙදුමට යන්න.",
        "explanation_ta": "இணைப்பைக் கிளிக் செய்ய இந்தச் செய்தி தமிழில் அழுத்தம் கொடுக்கிறது. தெரியாத அனுப்புநர்களின் இணைப்புகளைத் திறக்காதீர்கள்; அதற்குப் பதிலாக அதிகாரப்பூர்வ இணையதளம் அல்லது செயலிக்கு நீங்களே செல்லுங்கள்.",
        "active": True,
    },
]
