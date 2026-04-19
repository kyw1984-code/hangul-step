# Privacy Policy — Hangul Step

**Last updated: {YYYY-MM-DD}**
**Effective: {YYYY-MM-DD}**

> **Draft — requires attorney review before publication.** Bracketed placeholders
> must be filled in. Key decisions (data controller entity, data retention
> period, transfer mechanisms) are business decisions and should be confirmed
> with legal counsel in your jurisdiction.

This Privacy Policy describes how **Shoktree / {LEGAL_ENTITY}** ("we", "us", "our")
collects, uses, and protects your information when you use the Hangul Step
mobile application ("App").

## 1. Scope and age restriction
Hangul Step is intended for users aged **13 and older**. We do not knowingly
collect personal information from children under 13 (COPPA) or under 16 in the
EEA/UK without parental consent (GDPR-K). An age gate on first launch blocks
access to users who state they are under 13.

## 2. Information we collect

**On-device data (never transmitted unless you choose to sync):**
- Learning progress (lessons completed, cards reviewed, SRS schedule)
- Pronunciation scores (numeric 0–1 similarity values; audio itself is not stored)
- Preference settings (formality, daily goal, haptics, reminder time)
- Daily activity counters (for streaks, XP, and free-tier limits)

**Account data (if you sign in, post-launch):**
- Email address (for authentication via Apple, Google, or email magic link)
- Locale preference

**Purchase data (via RevenueCat):**
- Subscription status, product ID, renewal/expiration date
- Apple / Google receipt verification (handled by platform)
- We never see your payment card details — those stay with Apple/Google

**Microphone data (pronunciation practice only):**
- Audio is processed by on-device speech recognition (Apple SFSpeechRecognizer
  or Google on-device ASR)
- Only the recognized text is scored; the raw audio is not recorded or sent
  to our servers

**Analytics (aggregated, if enabled):**
- App open, lesson completion, review session, paywall view/purchase events
- Device platform and app version (no precise location, no IDFA/GAID)

## 3. How we use information
- To operate the App and personalize your learning experience
- To enforce free-tier limits and subscription entitlements
- To fix bugs and improve the product (via aggregated analytics and crash reports)
- To send you a daily study reminder (only if you opt in)

## 4. Legal bases (GDPR/UK)
- **Contract**: providing the App and processing subscriptions
- **Legitimate interests**: fraud prevention, service security, aggregated analytics
- **Consent**: push notifications, pronunciation microphone access

## 5. Sharing with third parties
We share data with the following processors under data-processing agreements:

| Processor     | Purpose                           | Data                               |
|---------------|-----------------------------------|------------------------------------|
| Supabase Inc. | Backend auth + data sync          | Email, progress data, locale       |
| RevenueCat    | Subscription entitlement routing  | User ID, purchase events           |
| Apple / Google| IAP billing                       | Payment info (we receive receipt only) |
| Sentry        | Crash and error diagnostics       | Device platform, stack traces      |
| Mixpanel      | Aggregated product analytics      | Event name, user ID, app version   |
| Cloudflare R2 | CDN for audio assets              | IP addresses (transient)           |

We do **not** sell personal information.

## 6. International data transfers
If you reside in the EEA, UK, or Switzerland, your data may be processed in the
United States. Transfers are safeguarded by Standard Contractual Clauses and
the processors' binding corporate rules where applicable.

## 7. Your rights

**GDPR (EEA/UK):** Access, rectification, erasure, portability, objection,
restriction, withdraw consent.

**CCPA/CPRA (California):** Know, delete, correct, opt out of sale/share
(we do not sell/share), limit sensitive data use, non-discrimination.

**In the App:** Tap **Profile → Export my data** (JSON download) or **Profile
→ Delete all my data** (local erase). For server-side deletion after account
sync launches, email {SUPPORT_EMAIL}.

## 8. Data retention
- On-device data persists until you delete the App or tap "Delete all my data".
- Server-side account data: retained until you request deletion. We may retain
  billing records for 7 years to comply with tax law.

## 9. Security
We use TLS in transit, encryption at rest (Supabase Postgres + R2),
least-privilege service accounts, and regular dependency audits. No method is
100% secure; we notify users and regulators of material breaches as required.

## 10. Children's privacy
We do not knowingly collect data from users under 13. If you believe a child
under 13 has provided us information, email {SUPPORT_EMAIL} and we will delete
it immediately.

## 11. Changes to this policy
We will post changes here and update the "Last updated" date. Material changes
will be announced in-app before taking effect.

## 12. Contact
- Support: {SUPPORT_EMAIL}
- Mailing address: {COMPANY_ADDRESS}
- EU/UK representative (if applicable): {REPRESENTATIVE_DETAILS}
- Data Protection Officer (if applicable): {DPO_CONTACT}
