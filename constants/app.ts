export const APP_NAME = 'Hangul Step';
export const APP_TAGLINE = 'Words & Sentences for Korean Learners';
export const APP_VERSION = '1.0.0';

export const SUPPORTED_LOCALES = ['en'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const DAILY_FREE_MINUTES = 15;
export const DAILY_FREE_LESSON_LIMIT = 1;
export const DAILY_FREE_SRS_CARDS = 20;
export const DAILY_FREE_PRONUNCIATION_TRIES = 5;

export const FREE_LESSON_RATIO = 0.3;
