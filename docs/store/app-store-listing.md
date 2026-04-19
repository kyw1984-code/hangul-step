# Store Listing — Hangul Step (App Store + Play Store)

> Copy this into App Store Connect and Google Play Console during submission.
> English (US) primary. Keep characters within platform limits noted below.

## App name
- **Full:** `Hangul Step: Learn Korean`
- **Subtitle (iOS, 30 char):** `Words, sentences, SRS`
- **Short description (Play, 80 char):** `Learn Korean words and sentences with spaced repetition and K-drama phrases.`

## Promotional text (iOS, 170 char, editable anytime without review)
> 30 bite-size lessons · spaced repetition · 7-day free trial. Built for K-drama fans and TOPIK Level 1 learners. No ads, no distractions.

## Description (~4000 char, English US)

```
Learn Korean the way you'd actually use it — not endless grammar drills.

Hangul Step teaches you the exact words and sentences you hear in K-dramas,
K-pop, and everyday Korean conversation. Every sentence comes in three
politeness levels (casual · polite · formal) so you always know which one
to use with friends, co-workers, or strangers.

WHAT YOU GET
• 30 lessons covering TOPIK Level 1 core vocabulary
• 150+ words and 290+ sentences, each with native audio
• Spaced repetition (SM-2) that quietly keeps everything in long-term memory
• Pronunciation scoring with on-device speech recognition — no audio leaves
  your phone
• Streaks, XP, levels, and a daily 7-PM study nudge
• Clean, fast UI — no ads, ever

WHO IT'S FOR
• K-drama and K-pop fans who want to catch phrases without subtitles
• TOPIK 1 candidates building foundation vocabulary
• Anyone curious about Korean who doesn't have time for a 60-minute class

PREMIUM
Unlock unlimited reviews, unlimited pronunciation practice, all 30 lessons,
and offline access. 7-day free trial, then $6.99/month or $39.99/year.
Cancel anytime in your App Store subscription settings.

ABOUT HANGUL STEP
Built by Shoktree, the team behind the Hangul alphabet app trusted by
thousands of learners. Hangul Step is the next step — words and sentences,
the way Koreans actually speak.

Support: support@hangulstep.app
Privacy: hangulstep.app/privacy
Terms:   hangulstep.app/terms
```

## Keywords (iOS — 100 char, comma-separated, no spaces after comma)
```
learn korean,korean language,kdrama korean,topik,hangul,kpop korean,korean words,korean phrases,seoul
```

> **ASO strategy:** "learn korean" is the top-volume head term; "kdrama korean"
> is a lower-competition mid-tail with strong intent. Avoid "translate" /
> "dictionary" (different intent). Track Sensor Tower or AppFollow weekly.

## Play Store tags (up to 5)
`Education`, `Language learning`, `Korean`, `K-culture`, `Vocabulary`

## Category
- **Primary (iOS):** Education
- **Secondary (iOS):** Reference
- **Primary (Play):** Education
- **Tags (Play):** Language Learning

## Age rating
- **iOS:** 4+ (we restrict under-13 at the age gate; no adult content)
- **Play:** Everyone (Data safety: no data collected if user denies account sync)

## Content advisory answers
- No violence, no sexual content, no profanity, no drug references
- No unrestricted web access (in-app web-search disabled)
- No user-generated content
- No gambling
- Age gate: yes (13+ self-attestation)
- Data collected: see Privacy Policy and Play Data Safety disclosure

## Support / marketing URLs
- **Support URL:** `https://hangulstep.app/support`
- **Marketing URL:** `https://hangulstep.app`
- **Privacy URL:** `https://hangulstep.app/privacy`
- **Terms URL:** `https://hangulstep.app/terms`

## In-App Purchase display
| Product                          | Price (USD) | Subscription group |
|----------------------------------|-------------|--------------------|
| Hangul Step Premium — Monthly    | $6.99       | `hangul_step_premium` |
| Hangul Step Premium — Annual     | $39.99      | `hangul_step_premium` |
| Hangul Step Lifetime (launch 100)| $89.99      | Non-consumable IAP (not in subscription group) |

Subscription display name: **Hangul Step Premium**
Group level: Annual > Monthly (annual is default surfaced tier)

## Review notes (for App Review)
```
Demo account: not required — the app works fully on first launch without login.
Test notes:
1. On first launch, age gate appears. Confirm 13+ to proceed.
2. Complete 4-step onboarding (formality, goal, reminder).
3. Home shows 30 lessons. First 20 are free; lessons 21-30 require Premium.
4. Tap any free lesson, use "Mark complete" to add cards to SRS.
5. Review tab works without Premium (up to 20 cards/day on free tier).
6. Pronunciation practice requires microphone permission.
7. Premium purchase: modal with 3 products — all marked for sandbox testing.

The app contains no ads, no external accounts, and no social features.
All data is stored on-device by default.
```

## What's New (first release)
```
Welcome to Hangul Step! This is our launch release.

• 30 lessons covering TOPIK Level 1 essentials
• Spaced repetition with SM-2 algorithm
• Pronunciation scoring with on-device speech recognition
• Three politeness levels (casual, polite, formal) for every sentence
• 7-day free trial of Premium

Love it or have ideas? Profile → Send feedback.
```

## Screenshot plan (required: 6.7" iPhone + 2.9" iPad + Android phone)

Capture these six screens in this order (all three device classes):

1. **Hero / Home**: streak = 12, XP bar at Level 3, "Review 8 cards" CTA, lesson list visible
   - Overlay text: *"Learn Korean — the way you'll actually use it"*
2. **Lesson detail (Food & Drinks)**: formality toggle on "Polite", word cards visible, first sentence expanded
   - Overlay: *"Every sentence in 3 politeness levels"*
3. **Review session**: "먹어요" prompt visible, grade buttons (Again/Hard/Good/Easy)
   - Overlay: *"Spaced repetition keeps words in long-term memory"*
4. **Pronunciation**: "안녕하세요" prompt, 87% score visible
   - Overlay: *"Score your pronunciation — audio never leaves your phone"*
5. **Profile / XP**: Level 5, streak 30, XP bar, stat pills
   - Overlay: *"Track streaks and level up daily"*
6. **Paywall**: Annual highlighted with "7-day free trial" badge
   - Overlay: *"7-day free trial · cancel anytime"*

**Style guide:**
- Background: soft gradient `#eef4ff → #ffffff`
- Device frame: Apple Marketing frame for iOS, Pixel 8 for Android
- Overlay font: Pretendard Bold 42pt (iPhone), white text on `#121417` @ 0.8 alpha
- All screenshots taken on a seeded demo account with streak=12, XP=2400
