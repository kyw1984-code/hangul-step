import {
  SRS_INITIAL_EF,
  SRS_MIN_EF,
  SRS_FIRST_INTERVAL_DAYS,
  SRS_SECOND_INTERVAL_DAYS,
  reviewCard,
  type SrsCardState,
} from '@/constants/srs';

const fresh = (): SrsCardState => ({
  ef: SRS_INITIAL_EF,
  interval: 0,
  reviews: 0,
  dueAt: new Date('2026-01-01T00:00:00Z').toISOString(),
});

describe('SM-2 SRS algorithm', () => {
  it('uses initial EF of 2.5', () => {
    expect(SRS_INITIAL_EF).toBe(2.5);
  });

  it('enforces minimum EF of 1.3', () => {
    expect(SRS_MIN_EF).toBe(1.3);
  });

  describe('reviewCard() — failure paths (grade < 3)', () => {
    it('resets interval to 1 day on grade 0 (Again)', () => {
      const next = reviewCard(fresh(), 0, new Date('2026-04-19'));
      expect(next.interval).toBe(SRS_FIRST_INTERVAL_DAYS);
      expect(next.reviews).toBe(1);
      expect(new Date(next.dueAt).getDate()).toBe(20); // +1 day
    });

    it('lowers EF below initial on repeated failures', () => {
      let state = fresh();
      state = reviewCard(state, 0, new Date('2026-04-19'));
      state = reviewCard(state, 0, new Date('2026-04-20'));
      state = reviewCard(state, 0, new Date('2026-04-21'));
      expect(state.ef).toBeLessThan(SRS_INITIAL_EF);
    });

    it('clamps EF at SRS_MIN_EF (never below 1.3)', () => {
      let state = fresh();
      for (let i = 0; i < 20; i++) state = reviewCard(state, 0);
      expect(state.ef).toBeGreaterThanOrEqual(SRS_MIN_EF);
    });
  });

  describe('reviewCard() — success paths (grade ≥ 3)', () => {
    it('first success yields 1-day interval', () => {
      const next = reviewCard(fresh(), 4, new Date('2026-04-19'));
      expect(next.interval).toBe(SRS_FIRST_INTERVAL_DAYS);
      expect(next.reviews).toBe(1);
    });

    it('second success yields 3-day interval', () => {
      let state = reviewCard(fresh(), 4, new Date('2026-04-19'));
      state = reviewCard(state, 4, new Date('2026-04-20'));
      expect(state.interval).toBe(SRS_SECOND_INTERVAL_DAYS);
      expect(state.reviews).toBe(2);
    });

    it('third success multiplies prior interval by EF', () => {
      let state = reviewCard(fresh(), 4);
      state = reviewCard(state, 4);
      const priorInterval = state.interval;
      const priorEf = state.ef;
      state = reviewCard(state, 4);
      expect(state.interval).toBe(Math.round(priorInterval * priorEf));
    });

    it('grade 5 (Easy) increases EF slightly', () => {
      const next = reviewCard(fresh(), 5);
      expect(next.ef).toBeGreaterThan(SRS_INITIAL_EF);
    });

    it('grade 3 (Hard) decreases EF slightly', () => {
      const next = reviewCard(fresh(), 3);
      expect(next.ef).toBeLessThan(SRS_INITIAL_EF);
    });

    it('dueAt reflects the next interval in days', () => {
      const now = new Date('2026-04-19T00:00:00Z');
      let state = reviewCard(fresh(), 4, now);
      state = reviewCard(state, 4, new Date('2026-04-20T00:00:00Z'));
      const due = new Date(state.dueAt);
      expect(due.getUTCDate()).toBe(23); // +3 days
    });
  });
});
