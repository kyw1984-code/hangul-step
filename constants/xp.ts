export const XP_PER_REVIEW_CORRECT = 10;
export const XP_PER_REVIEW_GOOD = 15;
export const XP_PER_REVIEW_EASY = 20;
export const XP_PER_REVIEW_FAIL = 2;
export const XP_PER_LESSON_COMPLETE = 50;
export const XP_PER_PRONUNCIATION_PASS = 12;

const BASE_XP = 100;
const GROWTH = 1.35;

export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.round(BASE_XP * ((Math.pow(GROWTH, level - 1) - 1) / (GROWTH - 1)));
}

export function levelForXp(xp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  return level;
}

export function xpProgress(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
} {
  const level = levelForXp(xp);
  const currentLevelXp = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const span = nextLevelXp - currentLevelXp || 1;
  const progress = Math.min(1, Math.max(0, (xp - currentLevelXp) / span));
  return { level, currentLevelXp, nextLevelXp, progress };
}
