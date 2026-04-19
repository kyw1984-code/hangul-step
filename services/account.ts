import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { getDb, resetDb } from './db';
import { cancelDailyReminder } from './notifications';

export async function exportUserData(): Promise<string> {
  const db = await getDb();
  const [profile, activity, cards, lessonProgress, pronunciation] = await Promise.all([
    db.getFirstAsync('SELECT xp_total, level, premium_until FROM user_profile WHERE id = 1'),
    db.getAllAsync('SELECT * FROM daily_activity ORDER BY day ASC'),
    db.getAllAsync('SELECT * FROM user_cards'),
    db.getAllAsync('SELECT * FROM lesson_progress'),
    db.getAllAsync('SELECT * FROM pronunciation_scores ORDER BY created_at ASC'),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    profile,
    dailyActivity: activity,
    cards,
    lessonProgress,
    pronunciationScores: pronunciation,
  };

  const file = new File(Paths.cache, `hangul-step-export-${Date.now()}.json`);
  file.create({ overwrite: true });
  file.write(JSON.stringify(payload, null, 2));

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Export Hangul Step data',
      UTI: 'public.json',
    });
  }

  return file.uri;
}

export async function deleteAccount(): Promise<void> {
  await cancelDailyReminder().catch(() => {});
  await resetDb();
}
