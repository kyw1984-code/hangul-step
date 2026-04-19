import * as SQLite from 'expo-sqlite';

const DB_NAME = 'hangulstep.db';
const SCHEMA_VERSION = 3;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        const db = await SQLite.openDatabaseAsync(DB_NAME);
        await migrate(db);
        return db;
      } catch (err) {
        // Reset so subsequent calls can retry instead of returning the cached rejection forever
        dbPromise = null;
        throw err;
      }
    })();
  }
  return dbPromise;
}

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM meta WHERE key = ?',
    'schema_version',
  );
  const current = row ? parseInt(row.value, 10) : 0;

  if (current < 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS words (
        id TEXT PRIMARY KEY,
        hangul TEXT NOT NULL UNIQUE,
        roman TEXT,
        meaning_en TEXT NOT NULL,
        audio_url TEXT,
        topik_level INTEGER,
        category TEXT
      );
      CREATE INDEX IF NOT EXISTS words_topik_idx ON words(topik_level);
      CREATE INDEX IF NOT EXISTS words_category_idx ON words(category);

      CREATE TABLE IF NOT EXISTS sentences (
        id TEXT PRIMARY KEY,
        hangul TEXT NOT NULL,
        formality TEXT NOT NULL CHECK (formality IN ('banmal','haeyo','hapsyo')),
        audio_url TEXT,
        translation_en TEXT NOT NULL,
        topik_level INTEGER
      );
      CREATE INDEX IF NOT EXISTS sentences_formality_idx ON sentences(formality);

      CREATE TABLE IF NOT EXISTS sentence_words (
        sentence_id TEXT NOT NULL REFERENCES sentences(id) ON DELETE CASCADE,
        word_id TEXT NOT NULL REFERENCES words(id) ON DELETE CASCADE,
        position INTEGER NOT NULL,
        PRIMARY KEY (sentence_id, word_id, position)
      );

      CREATE TABLE IF NOT EXISTS lessons (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        display_order INTEGER NOT NULL DEFAULT 0,
        is_premium INTEGER NOT NULL DEFAULT 0,
        theme TEXT
      );

      CREATE TABLE IF NOT EXISTS lesson_items (
        lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
        item_type TEXT NOT NULL CHECK (item_type IN ('word','sentence')),
        item_id TEXT NOT NULL,
        position INTEGER NOT NULL,
        PRIMARY KEY (lesson_id, item_type, item_id)
      );

      CREATE TABLE IF NOT EXISTS user_cards (
        card_type TEXT NOT NULL CHECK (card_type IN ('word','sentence')),
        card_id TEXT NOT NULL,
        ef REAL NOT NULL DEFAULT 2.5,
        interval_days INTEGER NOT NULL DEFAULT 0,
        reviews INTEGER NOT NULL DEFAULT 0,
        due_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (card_type, card_id)
      );
      CREATE INDEX IF NOT EXISTS user_cards_due_idx ON user_cards(due_at);

      CREATE TABLE IF NOT EXISTS lesson_progress (
        lesson_id TEXT PRIMARY KEY REFERENCES lessons(id) ON DELETE CASCADE,
        completed_at TEXT,
        last_opened_at TEXT
      );

      CREATE TABLE IF NOT EXISTS daily_activity (
        day TEXT PRIMARY KEY,
        cards_reviewed INTEGER NOT NULL DEFAULT 0,
        minutes_studied INTEGER NOT NULL DEFAULT 0,
        lessons_completed INTEGER NOT NULL DEFAULT 0,
        xp_earned INTEGER NOT NULL DEFAULT 0,
        pronunciation_tries INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS user_profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        xp_total INTEGER NOT NULL DEFAULT 0,
        level INTEGER NOT NULL DEFAULT 1,
        premium_until TEXT
      );

      CREATE TABLE IF NOT EXISTS pronunciation_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        card_type TEXT NOT NULL CHECK (card_type IN ('word','sentence')),
        card_id TEXT NOT NULL,
        score REAL NOT NULL,
        recognized_text TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS pronunciation_card_idx ON pronunciation_scores(card_type, card_id);
    `);

    await db.runAsync(
      'INSERT OR IGNORE INTO user_profile(id, xp_total, level) VALUES (1, 0, 1)',
    );
  }

  if (current < 2) {
    const cols = await db.getAllAsync<{ name: string }>(
      "PRAGMA table_info('daily_activity')",
    );
    const colNames = new Set(cols.map((c) => c.name));
    if (!colNames.has('xp_earned')) {
      await db.execAsync(
        'ALTER TABLE daily_activity ADD COLUMN xp_earned INTEGER NOT NULL DEFAULT 0',
      );
    }
    if (!colNames.has('pronunciation_tries')) {
      await db.execAsync(
        'ALTER TABLE daily_activity ADD COLUMN pronunciation_tries INTEGER NOT NULL DEFAULT 0',
      );
    }

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS user_profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        xp_total INTEGER NOT NULL DEFAULT 0,
        level INTEGER NOT NULL DEFAULT 1,
        premium_until TEXT
      );

      CREATE TABLE IF NOT EXISTS pronunciation_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        card_type TEXT NOT NULL CHECK (card_type IN ('word','sentence')),
        card_id TEXT NOT NULL,
        score REAL NOT NULL,
        recognized_text TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS pronunciation_card_idx ON pronunciation_scores(card_type, card_id);
    `);

    await db.runAsync(
      'INSERT OR IGNORE INTO user_profile(id, xp_total, level) VALUES (1, 0, 1)',
    );
  }

  if (current < 3) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS streak_freeze (
        day TEXT PRIMARY KEY,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  }

  await db.runAsync(
    'INSERT OR REPLACE INTO meta(key, value) VALUES (?, ?)',
    'schema_version',
    String(SCHEMA_VERSION),
  );
}

export async function resetDb(): Promise<void> {
  const db = await getDb();
  await db.execAsync(`
    DELETE FROM streak_freeze;
    DELETE FROM pronunciation_scores;
    DELETE FROM user_cards;
    DELETE FROM lesson_progress;
    DELETE FROM daily_activity;
    DELETE FROM lesson_items;
    DELETE FROM lessons;
    DELETE FROM sentence_words;
    DELETE FROM sentences;
    DELETE FROM words;
    UPDATE user_profile SET xp_total = 0, level = 1, premium_until = NULL WHERE id = 1;
  `);
}
