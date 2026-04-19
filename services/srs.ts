import { reviewCard, SRS_INITIAL_EF, type SrsGrade } from '@/constants/srs';
import { getDb } from './db';
import type { Word, Sentence } from './lessons';

export type CardType = 'word' | 'sentence';

export interface DueCard {
  card_type: CardType;
  card_id: string;
  ef: number;
  interval_days: number;
  reviews: number;
  due_at: string;
  word?: Word;
  sentence?: Sentence;
}

export async function countDueCards(now: Date = new Date()): Promise<number> {
  const db = await getDb();
  const iso = now.toISOString();
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM user_cards WHERE due_at <= ?",
    iso,
  );
  return row?.count ?? 0;
}

export async function listDueCards(limit: number = 20, now: Date = new Date()): Promise<DueCard[]> {
  const db = await getDb();
  const iso = now.toISOString();
  const rows = await db.getAllAsync<{
    card_type: CardType;
    card_id: string;
    ef: number;
    interval_days: number;
    reviews: number;
    due_at: string;
  }>(
    'SELECT card_type, card_id, ef, interval_days, reviews, due_at FROM user_cards WHERE due_at <= ? ORDER BY due_at ASC LIMIT ?',
    iso,
    limit,
  );

  const results: DueCard[] = [];
  for (const r of rows) {
    if (r.card_type === 'word') {
      const word = await db.getFirstAsync<Word>('SELECT * FROM words WHERE id = ?', r.card_id);
      if (word) results.push({ ...r, word });
    } else {
      const s = await db.getFirstAsync<Omit<Sentence, 'word_ids'>>(
        'SELECT * FROM sentences WHERE id = ?',
        r.card_id,
      );
      if (s) {
        const links = await db.getAllAsync<{ word_id: string }>(
          'SELECT word_id FROM sentence_words WHERE sentence_id = ?',
          r.card_id,
        );
        results.push({
          ...r,
          sentence: { ...s, word_ids: links.map((l) => l.word_id) },
        });
      }
    }
  }
  return results;
}

export async function ensureCard(card_type: CardType, card_id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR IGNORE INTO user_cards(card_type, card_id, ef, interval_days, reviews, due_at, updated_at)
     VALUES (?, ?, ?, 0, 0, datetime('now'), datetime('now'))`,
    card_type,
    card_id,
    SRS_INITIAL_EF,
  );
}

export async function gradeCard(card_type: CardType, card_id: string, grade: SrsGrade): Promise<void> {
  const db = await getDb();
  const row = await db.getFirstAsync<{
    ef: number;
    interval_days: number;
    reviews: number;
    due_at: string;
  }>(
    'SELECT ef, interval_days, reviews, due_at FROM user_cards WHERE card_type = ? AND card_id = ?',
    card_type,
    card_id,
  );

  const current = row
    ? { ef: row.ef, interval: row.interval_days, reviews: row.reviews, dueAt: row.due_at }
    : { ef: SRS_INITIAL_EF, interval: 0, reviews: 0, dueAt: new Date().toISOString() };

  const next = reviewCard(current, grade);

  await db.runAsync(
    `INSERT INTO user_cards(card_type, card_id, ef, interval_days, reviews, due_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(card_type, card_id) DO UPDATE SET
       ef = excluded.ef,
       interval_days = excluded.interval_days,
       reviews = excluded.reviews,
       due_at = excluded.due_at,
       updated_at = datetime('now')`,
    card_type,
    card_id,
    next.ef,
    next.interval,
    next.reviews,
    next.dueAt,
  );
}

export async function totalCardsLearned(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM user_cards WHERE reviews > 0',
  );
  return row?.count ?? 0;
}
