import { levelForXp, xpForLevel, xpProgress } from '@/constants/xp';

describe('XP curve', () => {
  it('level 1 requires 0 XP', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(levelForXp(0)).toBe(1);
  });

  it('level 2 requires 100 XP', () => {
    expect(xpForLevel(2)).toBe(100);
    expect(levelForXp(99)).toBe(1);
    expect(levelForXp(100)).toBe(2);
  });

  it('higher levels require more XP (monotonically increasing)', () => {
    const thresholds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(xpForLevel);
    for (let i = 1; i < thresholds.length; i++) {
      expect(thresholds[i]).toBeGreaterThan(thresholds[i - 1]);
    }
  });

  it('growth factor of 1.35 matches expected level 10 threshold', () => {
    expect(xpForLevel(10)).toBeGreaterThan(3000);
    expect(xpForLevel(10)).toBeLessThan(5000);
  });

  describe('xpProgress()', () => {
    it('returns 0 progress at level start', () => {
      const p = xpProgress(0);
      expect(p.level).toBe(1);
      expect(p.currentLevelXp).toBe(0);
      expect(p.progress).toBe(0);
    });

    it('returns ~50% progress at halfway point', () => {
      const mid = Math.round((xpForLevel(2) + xpForLevel(3)) / 2);
      const p = xpProgress(mid);
      expect(p.level).toBe(2);
      expect(p.progress).toBeCloseTo(0.5, 1);
    });

    it('returns full progress (1.0) at threshold edge', () => {
      const p = xpProgress(xpForLevel(3) - 1);
      expect(p.level).toBe(2);
      expect(p.progress).toBeLessThan(1);
      expect(p.progress).toBeGreaterThan(0.9);
    });

    it('nextLevelXp is always > currentLevelXp', () => {
      for (const xp of [0, 50, 150, 500, 1500, 5000]) {
        const p = xpProgress(xp);
        expect(p.nextLevelXp).toBeGreaterThan(p.currentLevelXp);
      }
    });
  });
});
