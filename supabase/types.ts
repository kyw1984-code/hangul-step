import type { Formality } from '@/constants/formality';

export interface UserRow {
  id: string;
  email: string;
  locale: string;
  level: number;
  streak_days: number;
  last_active_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WordRow {
  id: string;
  hangul: string;
  roman: string | null;
  meaning_en: string;
  audio_url: string | null;
  topik_level: number | null;
  category: string | null;
  created_at: string;
}

export interface SentenceRow {
  id: string;
  hangul: string;
  formality: Formality;
  audio_url: string | null;
  translation_en: string;
  word_ids: string[];
  topik_level: number | null;
  created_at: string;
}

export interface LessonRow {
  id: string;
  title: string;
  description: string | null;
  word_ids: string[];
  sentence_ids: string[];
  display_order: number;
  is_premium: boolean;
  theme: string | null;
  created_at: string;
}

export type CardType = 'word' | 'sentence';

export interface UserCardRow {
  user_id: string;
  card_type: CardType;
  card_id: string;
  ef: number;
  interval_days: number;
  reviews: number;
  due_at: string;
  updated_at: string;
}

export type SubscriptionStatus = 'active' | 'trialing' | 'canceled' | 'expired';
export type SubscriptionPlatform = 'ios' | 'android' | 'web';

export interface SubscriptionRow {
  user_id: string;
  product_id: string;
  platform: SubscriptionPlatform;
  status: SubscriptionStatus;
  expires_at: string | null;
  updated_at: string;
}
