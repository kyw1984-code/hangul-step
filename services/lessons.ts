import type { Formality } from '@/constants/formality';
import { getDb } from './db';

export interface Word {
  id: string;
  hangul: string;
  roman: string | null;
  meaning_en: string;
  audio_url: string | null;
  topik_level: number | null;
  category: string | null;
}

export interface Sentence {
  id: string;
  hangul: string;
  formality: Formality;
  audio_url: string | null;
  translation_en: string;
  topik_level: number | null;
  word_ids: string[];
}

export interface Lesson {
  id: string;
  title: string;
  description: string | null;
  display_order: number;
  is_premium: boolean;
  theme: string | null;
}

export interface LessonDetail extends Lesson {
  words: Word[];
  sentences: Sentence[];
}

export async function listLessons(): Promise<Lesson[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    id: string;
    title: string;
    description: string | null;
    display_order: number;
    is_premium: number;
    theme: string | null;
  }>('SELECT id, title, description, display_order, is_premium, theme FROM lessons ORDER BY display_order ASC');
  return rows.map((r) => ({ ...r, is_premium: r.is_premium === 1 }));
}

export async function getLesson(id: string): Promise<LessonDetail | null> {
  const db = await getDb();
  const lesson = await db.getFirstAsync<{
    id: string;
    title: string;
    description: string | null;
    display_order: number;
    is_premium: number;
    theme: string | null;
  }>('SELECT id, title, description, display_order, is_premium, theme FROM lessons WHERE id = ?', id);
  if (!lesson) return null;

  const wordRows = await db.getAllAsync<Word>(
    `SELECT w.* FROM words w
     INNER JOIN lesson_items li ON li.item_id = w.id
     WHERE li.lesson_id = ? AND li.item_type = 'word'
     ORDER BY li.position ASC`,
    id,
  );

  const sentenceRows = await db.getAllAsync<Omit<Sentence, 'word_ids'>>(
    `SELECT s.* FROM sentences s
     INNER JOIN lesson_items li ON li.item_id = s.id
     WHERE li.lesson_id = ? AND li.item_type = 'sentence'
     ORDER BY li.position ASC`,
    id,
  );

  const sentences: Sentence[] = [];
  for (const s of sentenceRows) {
    const links = await db.getAllAsync<{ word_id: string }>(
      'SELECT word_id FROM sentence_words WHERE sentence_id = ? ORDER BY position ASC',
      s.id,
    );
    sentences.push({ ...s, word_ids: links.map((l) => l.word_id) });
  }

  return {
    ...lesson,
    is_premium: lesson.is_premium === 1,
    words: wordRows,
    sentences,
  };
}

export async function markLessonOpened(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO lesson_progress(lesson_id, last_opened_at) VALUES (?, datetime('now'))
     ON CONFLICT(lesson_id) DO UPDATE SET last_opened_at = datetime('now')`,
    id,
  );
}

export async function markLessonCompleted(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO lesson_progress(lesson_id, completed_at, last_opened_at)
     VALUES (?, datetime('now'), datetime('now'))
     ON CONFLICT(lesson_id) DO UPDATE SET completed_at = datetime('now')`,
    id,
  );
}

export async function isLessonCompleted(id: string): Promise<boolean> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ completed_at: string | null }>(
    'SELECT completed_at FROM lesson_progress WHERE lesson_id = ?',
    id,
  );
  return !!row?.completed_at;
}

export async function countCompletedLessons(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM lesson_progress WHERE completed_at IS NOT NULL',
  );
  return row?.count ?? 0;
}

export async function getNextUncompletedLesson(): Promise<Lesson | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{
    id: string;
    title: string;
    description: string | null;
    display_order: number;
    is_premium: number;
    theme: string | null;
  }>(
    `SELECT l.id, l.title, l.description, l.display_order, l.is_premium, l.theme
     FROM lessons l
     LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id
     WHERE lp.completed_at IS NULL
     ORDER BY l.display_order ASC
     LIMIT 1`,
  );
  return row ? { ...row, is_premium: row.is_premium === 1 } : null;
}
