import { SEED_LESSONS, SEED_SENTENCES, SEED_WORDS } from '@/services/seed';

describe('Seed data integrity', () => {
  const wordIds = new Set(SEED_WORDS.map((w) => w.id));
  const sentenceIds = new Set(SEED_SENTENCES.map((s) => s.id));

  it('has 150 words, 290 sentences, 30 lessons', () => {
    expect(SEED_WORDS.length).toBe(150);
    expect(SEED_SENTENCES.length).toBe(290);
    expect(SEED_LESSONS.length).toBe(30);
  });

  it('has no duplicate word IDs', () => {
    expect(wordIds.size).toBe(SEED_WORDS.length);
  });

  it('has no duplicate sentence IDs', () => {
    expect(sentenceIds.size).toBe(SEED_SENTENCES.length);
  });

  it('every sentence.word_ids references an existing word', () => {
    for (const s of SEED_SENTENCES) {
      for (const wid of s.word_ids) {
        expect(wordIds.has(wid)).toBe(true);
      }
    }
  });

  it('every lesson.word_ids references an existing word', () => {
    for (const l of SEED_LESSONS) {
      for (const wid of l.word_ids) {
        expect(wordIds.has(wid)).toBe(true);
      }
    }
  });

  it('every lesson.sentence_ids references an existing sentence', () => {
    for (const l of SEED_LESSONS) {
      for (const sid of l.sentence_ids) {
        expect(sentenceIds.has(sid)).toBe(true);
      }
    }
  });

  it('every sentence has a valid formality tag', () => {
    const valid = new Set(['banmal', 'haeyo', 'hapsyo']);
    for (const s of SEED_SENTENCES) {
      expect(valid.has(s.formality)).toBe(true);
    }
  });

  it('lesson display_order values are unique and 1..30', () => {
    const orders = SEED_LESSONS.map((l) => l.display_order).sort((a, b) => a - b);
    for (let i = 0; i < orders.length; i++) {
      expect(orders[i]).toBe(i + 1);
    }
  });

  it('exactly 10 premium lessons (lessons 21-30)', () => {
    const premium = SEED_LESSONS.filter((l) => l.is_premium);
    expect(premium.length).toBe(10);
    for (const l of premium) {
      expect(l.display_order).toBeGreaterThanOrEqual(21);
    }
  });

  it('all sentences belong to at least one lesson', () => {
    const used = new Set(SEED_LESSONS.flatMap((l) => l.sentence_ids));
    for (const s of SEED_SENTENCES) {
      expect(used.has(s.id)).toBe(true);
    }
  });

  it('all words belong to at least one lesson', () => {
    const used = new Set(SEED_LESSONS.flatMap((l) => l.word_ids));
    for (const w of SEED_WORDS) {
      expect(used.has(w.id)).toBe(true);
    }
  });

  it('TOPIK levels are valid (1-6 or null)', () => {
    for (const w of SEED_WORDS) {
      expect([null, 1, 2, 3, 4, 5, 6]).toContain(w.topik_level);
    }
  });
});
