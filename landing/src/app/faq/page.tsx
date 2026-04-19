import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ — Hangul Step',
  description: 'Common questions about Hangul Step, the Korean learning app.',
};

const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: 'Is Hangul Step free?',
    a: (
      <>
        Yes, the free tier includes 20 lessons, 20 SRS reviews per day, and 5
        pronunciation tries per day. Premium ($6.99/mo or $39.99/yr with a 7-day
        free trial) unlocks everything. No ads at any tier.
      </>
    ),
  },
  {
    q: 'Do I need an account?',
    a: (
      <>
        No. The app runs fully offline on first launch. Cloud sync with an email
        sign-in is coming in v1.1 and will be optional.
      </>
    ),
  },
  {
    q: 'What level is Hangul Step for?',
    a: (
      <>
        Complete beginners through TOPIK Level 1. If you can already read 한글
        and know ~100 words, you&apos;ll start in lesson 1 and have the full
        vocabulary set (~150 words, ~290 sentences) internalized in 6–10 weeks
        at a relaxed pace.
      </>
    ),
  },
  {
    q: 'How is this different from Duolingo?',
    a: (
      <>
        Duolingo is great for daily habit. Hangul Step is built specifically for
        Korean — particularly the three politeness levels (banmal/haeyo/hapsyo)
        and K-drama vocabulary that Duolingo&apos;s broad-stroke curriculum
        doesn&apos;t cover. We&apos;re a companion to Duolingo, not a replacement.
      </>
    ),
  },
  {
    q: 'Does pronunciation scoring send my voice to a server?',
    a: (
      <>
        No. Speech recognition runs on-device (Apple SFSpeechRecognizer / Google
        on-device ASR). Only the transcribed text is scored. Your audio never
        leaves your phone.
      </>
    ),
  },
  {
    q: 'Is there a web version?',
    a: (
      <>
        iOS and Android are our primary platforms. A web version is on the
        roadmap but not a priority — most learners use the app on a phone
        during commutes, which plays to spaced-repetition strengths.
      </>
    ),
  },
  {
    q: 'Can I cancel a subscription?',
    a: (
      <>
        Anytime, in your App Store or Play Store subscription settings. The
        7-day free trial on annual can be cancelled before it renews at no
        charge.
      </>
    ),
  },
  {
    q: 'I&apos;m under 13. Can I use the app?',
    a: (
      <>
        No — Hangul Step is 13+. A brief age gate appears on first launch. This
        complies with COPPA (US) and GDPR-K (EU/UK).
      </>
    ),
  },
  {
    q: 'How often do you add new content?',
    a: (
      <>
        Beta ships with 30 lessons. We plan monthly releases of 5–10 new
        lessons plus seasonal K-drama vocabulary packs. Premium subscribers get
        everything.
      </>
    ),
  },
];

export default function FaqPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-16">
      <a href="/" className="text-sm font-semibold text-brand-600 hover:text-brand-600/80">
        ← Back
      </a>
      <h1 className="mt-6 text-4xl font-black text-slate-900">FAQ</h1>
      <div className="mt-10 space-y-8">
        {FAQ.map((item, i) => (
          <section key={i}>
            <h2 className="text-lg font-bold text-slate-900">{item.q}</h2>
            <p className="mt-2 text-slate-600 leading-relaxed">{item.a}</p>
          </section>
        ))}
      </div>

      <p className="mt-12 text-sm text-slate-500">
        More questions? Email{' '}
        <a href="mailto:support@hangulstep.app" className="text-brand-600 hover:underline">
          support@hangulstep.app
        </a>
        .
      </p>
    </main>
  );
}
