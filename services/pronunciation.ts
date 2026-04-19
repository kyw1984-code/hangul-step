import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';

import { getDb } from './db';
import type { CardType } from './srs';

function normalizeKorean(text: string): string {
  return text.replace(/[^\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/g, '').trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = new Array(b.length + 1).fill(0).map((_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr.push(Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost));
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

export function scorePronunciation(expected: string, recognized: string): number {
  const a = normalizeKorean(expected);
  const b = normalizeKorean(recognized);
  if (!a) return 0;
  if (!b) return 0;
  const distance = levenshtein(a, b);
  const similarity = 1 - distance / Math.max(a.length, b.length);
  return Math.max(0, Math.min(1, similarity));
}

export async function requestPronunciationPermissions(): Promise<boolean> {
  const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
  return perm.granted;
}

export function startListening(): void {
  ExpoSpeechRecognitionModule.start({
    lang: 'ko-KR',
    interimResults: true,
    continuous: false,
  });
}

export function stopListening(): void {
  ExpoSpeechRecognitionModule.stop();
}

export function abortListening(): void {
  ExpoSpeechRecognitionModule.abort();
}

export async function savePronunciationScore(
  card_type: CardType,
  card_id: string,
  score: number,
  recognized_text: string,
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO pronunciation_scores(card_type, card_id, score, recognized_text) VALUES (?, ?, ?, ?)',
    card_type,
    card_id,
    score,
    recognized_text,
  );
}

export async function latestScoreFor(
  card_type: CardType,
  card_id: string,
): Promise<number | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ score: number }>(
    'SELECT score FROM pronunciation_scores WHERE card_type = ? AND card_id = ? ORDER BY created_at DESC LIMIT 1',
    card_type,
    card_id,
  );
  return row?.score ?? null;
}
