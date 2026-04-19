import { EmailCaptureForm } from '@/components/email-capture-form';

const FEATURES = [
  {
    title: 'K-drama & K-pop phrases',
    body: 'Learn the exact lines you hear on screen, in three politeness levels.',
  },
  {
    title: 'Spaced repetition',
    body: 'SM-2 keeps every word in long-term memory — no cramming, no forgetting.',
  },
  {
    title: 'Pronunciation scoring',
    body: 'On-device speech recognition scores your Korean without uploading audio.',
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-brand-600" />
          <span className="text-lg font-bold">Hangul Step</span>
        </div>
        <a
          href="#waitlist"
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Join waitlist
        </a>
      </header>

      <section className="mx-auto max-w-4xl px-6 pb-20 pt-10 text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600 ring-1 ring-brand-500/20">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
          Early-access launch offer
        </p>
        <h1 className="mt-6 text-4xl font-black leading-tight text-slate-900 sm:text-6xl">
          Learn Korean the way
          <br />
          Koreans actually speak.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          30 lessons, 290 sentences, native audio in three politeness levels,
          and spaced repetition that quietly keeps everything in your long-term
          memory. Built for K-drama fans and TOPIK Level 1 learners.
        </p>

        <div id="waitlist" className="mt-10">
          <EmailCaptureForm />
        </div>

        <p className="mt-4 text-sm text-slate-500">
          Launch-week subscribers get <strong>50% off the first year</strong>.
        </p>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-24 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="rounded-2xl bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,.04),0_8px_32px_rgba(15,23,42,.06)] ring-1 ring-slate-200/60"
          >
            <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{f.body}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-slate-200/60 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Shoktree. Hangul Step.</p>
          <nav className="flex gap-4">
            <a href="/about" className="hover:text-slate-900">
              About
            </a>
            <a href="/faq" className="hover:text-slate-900">
              FAQ
            </a>
            <a href="/privacy" className="hover:text-slate-900">
              Privacy
            </a>
            <a href="/terms" className="hover:text-slate-900">
              Terms
            </a>
            <a href="mailto:support@hangulstep.app" className="hover:text-slate-900">
              Support
            </a>
          </nav>
        </div>
      </footer>
    </main>
  );
}
