export const SRS_INITIAL_EF = 2.5;
export const SRS_MIN_EF = 1.3;
export const SRS_FIRST_INTERVAL_DAYS = 1;
export const SRS_SECOND_INTERVAL_DAYS = 3;

export type SrsGrade = 0 | 1 | 2 | 3 | 4 | 5;

export interface SrsCardState {
  ef: number;
  interval: number;
  reviews: number;
  dueAt: string;
}

export function reviewCard(state: SrsCardState, grade: SrsGrade, now: Date = new Date()): SrsCardState {
  const nextEf = Math.max(
    SRS_MIN_EF,
    state.ef + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)),
  );

  if (grade < 3) {
    return {
      ef: nextEf,
      interval: SRS_FIRST_INTERVAL_DAYS,
      reviews: state.reviews + 1,
      dueAt: addDays(now, SRS_FIRST_INTERVAL_DAYS).toISOString(),
    };
  }

  let nextInterval: number;
  if (state.reviews === 0) {
    nextInterval = SRS_FIRST_INTERVAL_DAYS;
  } else if (state.reviews === 1) {
    nextInterval = SRS_SECOND_INTERVAL_DAYS;
  } else {
    nextInterval = Math.round(state.interval * nextEf);
  }

  return {
    ef: nextEf,
    interval: nextInterval,
    reviews: state.reviews + 1,
    dueAt: addDays(now, nextInterval).toISOString(),
  };
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}
