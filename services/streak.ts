import { getDb } from './db';

const FREE_FREEZES_PER_WEEK = 1;
const PREMIUM_FREEZES_PER_WEEK = 3;

export async function getStreakWithFreeze(): Promise<{
  streak: number;
  atRisk: boolean;
  freezesRemaining: number;
}> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ day: string }>(
    `SELECT day FROM daily_activity
     WHERE cards_reviewed > 0 OR lessons_completed > 0
     ORDER BY day DESC LIMIT 365`,
  );

  const frozenRows = await db.getAllAsync<{ day: string }>(
    'SELECT day FROM streak_freeze ORDER BY day DESC LIMIT 52',
  );
  const frozen = new Set(frozenRows.map((r) => r.day));

  if (rows.length === 0) {
    return { streak: 0, atRisk: false, freezesRemaining: FREE_FREEZES_PER_WEEK };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  const activeDays = new Set(rows.map((r) => r.day));

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (activeDays.has(key) || frozen.has(key)) {
      streak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  const todayKey = today.toISOString().slice(0, 10);
  const yesterdayKey = new Date(today.getTime() - 86400000).toISOString().slice(0, 10);
  const atRisk = streak > 0 && !activeDays.has(todayKey) && activeDays.has(yesterdayKey);

  const oneWeekAgo = new Date(today);
  oneWeekAgo.setDate(today.getDate() - 7);
  const freezesUsedThisWeek = frozenRows.filter((r) => r.day >= oneWeekAgo.toISOString().slice(0, 10)).length;

  return {
    streak,
    atRisk,
    freezesRemaining: Math.max(0, FREE_FREEZES_PER_WEEK - freezesUsedThisWeek),
  };
}

export async function applyStreakFreeze(day?: string): Promise<{ ok: boolean; reason?: string }> {
  const db = await getDb();
  const targetDay = day ?? new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  const existing = await db.getFirstAsync(
    'SELECT day FROM streak_freeze WHERE day = ?',
    targetDay,
  );
  if (existing) return { ok: false, reason: 'Already frozen' };

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const recentRows = await db.getAllAsync<{ day: string }>(
    'SELECT day FROM streak_freeze WHERE day >= ?',
    oneWeekAgo.toISOString().slice(0, 10),
  );
  if (recentRows.length >= FREE_FREEZES_PER_WEEK) {
    return { ok: false, reason: 'Out of freezes this week' };
  }

  await db.runAsync('INSERT INTO streak_freeze(day) VALUES (?)', targetDay);
  return { ok: true };
}

export { FREE_FREEZES_PER_WEEK, PREMIUM_FREEZES_PER_WEEK };
