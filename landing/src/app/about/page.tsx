import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About — Hangul Step',
  description: 'Why we built Hangul Step and who it’s for.',
};

export default function AboutPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-16">
      <a href="/" className="text-sm font-semibold text-brand-600 hover:text-brand-600/80">
        ← Back
      </a>

      <h1 className="mt-6 text-4xl font-black text-slate-900">About Hangul Step</h1>
      <div className="prose prose-slate mt-8 max-w-none">
        <p>
          Hangul Step is a Korean learning app for English speakers who want to
          understand K-dramas, K-pop, and everyday Korean the way it&apos;s actually
          spoken — not the sanitized version in most textbooks.
        </p>

        <h2>Who we are</h2>
        <p>
          Built by <strong>Shoktree</strong>, the team behind the Hangul alphabet
          app that helped thousands of learners master 한글. Hangul Step is the next
          layer — words, sentences, and the three politeness levels that trip up
          every beginner.
        </p>

        <h2>Why three politeness levels?</h2>
        <p>
          <strong>Banmal</strong> (casual), <strong>haeyo</strong> (polite), and
          <strong> hapsyo</strong> (formal) are the three speech levels you&apos;ll
          actually hear in Korean life. Using the wrong one can confuse — or
          unintentionally offend — a native speaker. Every sentence in Hangul Step
          is presented in the right level for its context, so you learn when to
          switch without thinking.
        </p>

        <h2>How it works</h2>
        <ul>
          <li>
            <strong>Bite-size lessons</strong> built around themes you care about
            — food, K-drama phrases, time, family, work
          </li>
          <li>
            <strong>Spaced repetition (SM-2)</strong> quietly moves words from
            short-term to long-term memory
          </li>
          <li>
            <strong>Pronunciation scoring</strong> uses on-device speech recognition
            — your voice never leaves your phone
          </li>
          <li>
            <strong>Four quiz types</strong> (multiple choice, typing, sentence
            assembly, fill-in-the-blank) keep reviews fresh
          </li>
        </ul>

        <h2>What we don&apos;t do</h2>
        <ul>
          <li>No ads, anywhere.</li>
          <li>No social features. Learning Korean is personal — no leaderboards.</li>
          <li>No data selling. Ever. See the <a href="/privacy">Privacy Policy</a>.</li>
          <li>No AI chatbots pretending to be human. When Claude API enters the app
          (planned v1.2), it&apos;ll be clearly labelled as AI.</li>
        </ul>

        <h2>Support</h2>
        <p>
          Ideas, bugs, awkward Korean — we read every message. Email{' '}
          <a href="mailto:support@hangulstep.app">support@hangulstep.app</a>
          &nbsp;or tap <strong>Profile → Send feedback</strong> in the app.
        </p>
      </div>
    </main>
  );
}
