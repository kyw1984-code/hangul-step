import { levelForXp } from '@/constants/xp';
import { getDb } from './db';

export interface UserProfile {
  xp_total: number;
  level: number;
  premium_until: string | null;
}

export async function getProfile(): Promise<UserProfile> {
  const db = await getDb();
  const row = await db.getFirstAsync<UserProfile>(
    'SELECT xp_total, level, premium_until FROM user_profile WHERE id = 1',
  );
  return row ?? { xp_total: 0, level: 1, premium_until: null };
}

export async function addXp(amount: number): Promise<{ xp: number; level: number; leveledUp: boolean }> {
  if (amount <= 0) {
    const profile = await getProfile();
    return { xp: profile.xp_total, level: profile.level, leveledUp: false };
  }

  const db = await getDb();
  const profile = await getProfile();
  const nextXp = profile.xp_total + amount;
  const nextLevel = levelForXp(nextXp);
  const leveledUp = nextLevel > profile.level;

  await db.runAsync(
    'UPDATE user_profile SET xp_total = ?, level = ? WHERE id = 1',
    nextXp,
    nextLevel,
  );
  return { xp: nextXp, level: nextLevel, leveledUp };
}

export async function setPremiumUntil(until: string | null): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE user_profile SET premium_until = ? WHERE id = 1', until);
}

export async function isPremiumActive(now: Date = new Date()): Promise<boolean> {
  const profile = await getProfile();
  if (!profile.premium_until) return false;
  return new Date(profile.premium_until) > now;
}
