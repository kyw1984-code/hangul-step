/**
 * Analytics wrapper. Sentry and Mixpanel are env-gated:
 * - If SENTRY_DSN is set → Sentry SDK initializes and captures errors.
 * - If EXPO_PUBLIC_MIXPANEL_TOKEN is set → Mixpanel SDK initializes and
 *   tracks events.
 * - Otherwise both are no-ops (console logs in __DEV__).
 *
 * Real SDKs are dynamically imported so the bundle still works without
 * credentials — if the SDK native module isn't set up on a device build,
 * initialization silently fails and the wrapper falls back to no-op.
 */

import { Platform } from 'react-native';

const MIXPANEL_TOKEN = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN;
const SENTRY_DSN = process.env.SENTRY_DSN;

let initialized = false;

interface SentryLike {
  captureException: (e: unknown, options?: { extra?: Record<string, unknown> }) => void;
}
interface MixpanelLike {
  track: (event: string, props: Record<string, unknown>) => Promise<void> | void;
  identify: (userId: string) => Promise<void> | void;
  getPeople: () => { set: (traits: Record<string, unknown>) => void };
}

let sentryRef: SentryLike | null = null;
let mixpanelRef: MixpanelLike | null = null;

export function isAnalyticsConfigured(): boolean {
  return !!MIXPANEL_TOKEN || !!SENTRY_DSN;
}

export async function initAnalytics(): Promise<void> {
  if (initialized) return;
  initialized = true;

  if (SENTRY_DSN) {
    try {
      const mod = await import('@sentry/react-native');
      mod.init({
        dsn: SENTRY_DSN,
        tracesSampleRate: 0.1,
        enableAutoSessionTracking: true,
      });
      sentryRef = mod as unknown as SentryLike;
    } catch (e) {
      if (__DEV__) console.warn('[analytics] Sentry init failed', e);
    }
  }

  if (MIXPANEL_TOKEN) {
    try {
      const { Mixpanel } = await import('mixpanel-react-native');
      const instance = new Mixpanel(MIXPANEL_TOKEN, true);
      await instance.init();
      mixpanelRef = instance as unknown as MixpanelLike;
    } catch (e) {
      if (__DEV__) console.warn('[analytics] Mixpanel init failed', e);
    }
  }

  if (__DEV__ && !isAnalyticsConfigured()) {
    console.log('[analytics] running in no-op mode (no MIXPANEL_TOKEN / SENTRY_DSN)');
  }
}

export type EventName =
  | 'app_open'
  | 'lesson_opened'
  | 'lesson_completed'
  | 'review_session_started'
  | 'review_card_graded'
  | 'pronunciation_started'
  | 'pronunciation_scored'
  | 'paywall_viewed'
  | 'paywall_purchase_attempt'
  | 'paywall_purchased'
  | 'paywall_restored'
  | 'onboarding_completed'
  | 'account_deleted'
  | 'data_exported'
  | 'feedback_submitted'
  | 'age_gate_blocked';

export function track(event: EventName, props: Record<string, unknown> = {}): void {
  const payload = { ...props, platform: Platform.OS };
  if (__DEV__) console.log('[track]', event, payload);
  if (mixpanelRef) {
    void Promise.resolve(mixpanelRef.track(event, payload));
  }
}

export function identify(userId: string, traits: Record<string, unknown> = {}): void {
  if (__DEV__) console.log('[identify]', userId, traits);
  if (mixpanelRef) {
    void Promise.resolve(mixpanelRef.identify(userId));
    if (Object.keys(traits).length > 0) {
      mixpanelRef.getPeople().set(traits);
    }
  }
}

export function captureError(error: unknown, context?: Record<string, unknown>): void {
  if (__DEV__) console.error('[captureError]', error, context);
  if (sentryRef) {
    sentryRef.captureException(error, context ? { extra: context } : undefined);
  }
}
