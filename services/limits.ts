import {
  DAILY_FREE_LESSON_LIMIT,
  DAILY_FREE_MINUTES,
  DAILY_FREE_PRONUNCIATION_TRIES,
  DAILY_FREE_SRS_CARDS,
} from '@/constants/app';
import { getTodaySummary } from './activity';

export interface LimitStatus {
  usage: number;
  cap: number;
  remaining: number;
  hit: boolean;
}

export type LimitKind = 'lesson' | 'srs' | 'pronunciation' | 'minutes';

export async function checkLimit(
  kind: LimitKind,
  isPremium: boolean,
): Promise<LimitStatus> {
  const cap = capFor(kind);
  if (isPremium) {
    return { usage: 0, cap: Number.POSITIVE_INFINITY, remaining: Number.POSITIVE_INFINITY, hit: false };
  }
  const summary = await getTodaySummary();
  const usage = usageFor(kind, summary);
  const remaining = Math.max(0, cap - usage);
  return { usage, cap, remaining, hit: usage >= cap };
}

function capFor(kind: LimitKind): number {
  switch (kind) {
    case 'lesson':
      return DAILY_FREE_LESSON_LIMIT;
    case 'srs':
      return DAILY_FREE_SRS_CARDS;
    case 'pronunciation':
      return DAILY_FREE_PRONUNCIATION_TRIES;
    case 'minutes':
      return DAILY_FREE_MINUTES;
  }
}

function usageFor(kind: LimitKind, summary: Awaited<ReturnType<typeof getTodaySummary>>): number {
  switch (kind) {
    case 'lesson':
      return summary.lessons_completed;
    case 'srs':
      return summary.cards_reviewed;
    case 'pronunciation':
      return summary.pronunciation_tries;
    case 'minutes':
      return summary.minutes_studied;
  }
}
