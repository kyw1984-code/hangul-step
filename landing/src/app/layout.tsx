import type { Metadata } from 'next';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://hangulstep.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Hangul Step — Learn Korean Words & Sentences',
  description:
    'Learn Korean the way Koreans actually speak. 30 lessons, spaced repetition, K-drama phrases, pronunciation scoring. 7-day free trial.',
  openGraph: {
    title: 'Hangul Step — Learn Korean',
    description:
      'Words, sentences, and K-drama phrases in three politeness levels. Built for TOPIK 1 learners and K-culture fans.',
    url: 'https://hangulstep.app',
    siteName: 'Hangul Step',
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hangul Step — Learn Korean',
    description: 'Spaced repetition + K-drama phrases. 7-day free trial.',
    images: ['/og-image.png'],
  },
};

const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const PLAUSIBLE_SRC = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC ?? 'https://plausible.io/js/script.js';

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {PLAUSIBLE_DOMAIN ? (
          <script
            defer
            data-domain={PLAUSIBLE_DOMAIN}
            src={PLAUSIBLE_SRC}
          />
        ) : null}
      </head>
      <body className="bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
