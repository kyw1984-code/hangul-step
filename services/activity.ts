import { getDb } from './db';

function todayKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export async function recordCardReview(xp: number, minutes: number = 0): Promise<void> {
  const db = await getDb();
  const day = todayKey();
  await db.runAsync(
    `INSERT INTO daily_activity(day, cards_reviewed, minutes_studied, lessons_completed, xp_earned, pronunciation_tries)
     VALUES (?, 1, ?, 0, ?, 0)
     ON CONFLICT(day) DO UPDATE SET
       cards_reviewed = cards_reviewed + 1,
       minutes_studied = minutes_studied + excluded.minutes_studied,
       xp_earned = xp_earned + excluded.xp_earned`,
    day,
    minutes,
    xp,
  );
}

export async function recordLessonComplete(xp: number): Promise<void> {
  const db = await getDb();
  const day = todayKey();
  await db.runAsync(
    `INSERT INTO daily_activity(day, cards_reviewed, minutes_studied, lessons_completed, xp_earned, pronunciation_tries)
     VALUES (?, 0, 0, 1, ?, 0)
     ON CONFLICT(day) DO UPDATE SET
       lessons_completed = lessons_completed + 1,
       xp_earned = xp_earned + excluded.xp_earned`,
    day,
    xp,
  );
}

export async function recordPronunciationTry(xp: number): Promise<void> {
  const db = await getDb();
  const day = todayKey();
  await db.runAsync(
    `INSERT INTO daily_activity(day, cards_reviewed, minutes_studied, lessons_completed, xp_earned, pronunciation_tries)
     VALUES (?, 0, 0, 0, ?, 1)
     ON CONFLICT(day) DO UPDATE SET
       pronunciation_tries = pronunciation_tries + 1,
       xp_earned = xp_earned + excluded.xp_earned`,
    day,
    xp,
  );
}

export interface DailySummary {
  day: string;
  cards_reviewed: number;
  minutes_studied: number;
  lessons_completed: number;
  xp_earned: number;
  pronunciation_tries: number;
}

export async function getTodaySummary(): Promise<DailySummary> {
  const db = await getDb();
  const day = todayKey();
  const row = await db.getFirstAsync<DailySummary>(
    `SELECT day, cards_reviewed, minutes_studied, lessons_completed, xp_earned, pronunciation_tries
     FROM daily_activity WHERE day = ?`,
    day,
  );
  return (
    row ?? {
      day,
      cards_reviewed: 0,
      minutes_studied: 0,
      lessons_completed: 0,
      xp_earned: 0,
      pronunciation_tries: 0,
    }
  );
}

export async function getStreakDays(): Promise<number> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ day: string }>(
    'SELECT day FROM daily_activity WHERE cards_reviewed > 0 OR lessons_completed > 0 ORDER BY day DESC LIMIT 365',
  );
  if (rows.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < rows.length; i++) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - i);
    const expectedKey = expected.toISOString().slice(0, 10);
    if (rows[i].day === expectedKey) {
      streak++;
    } else if (i === 0 && rows[i].day === new Date(today.getTime() - 86400000).toISOString().slice(0, 10)) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
