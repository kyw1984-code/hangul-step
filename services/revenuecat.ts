import { Platform } from 'react-native';

import { ENTITLEMENT_PREMIUM } from '@/constants/entitlements';
import { getProfile, setPremiumUntil } from './profile';

const IOS_KEY = process.env.EXPO_PUBLIC_RC_IOS_API_KEY;
const ANDROID_KEY = process.env.EXPO_PUBLIC_RC_ANDROID_API_KEY;

export function isRevenueCatConfigured(): boolean {
  return !!(Platform.OS === 'ios' ? IOS_KEY : ANDROID_KEY);
}

let rcRef: unknown = null;
let initialized = false;

async function getRc(): Promise<
  | {
      configure: (opts: { apiKey: string }) => void;
      getOfferings: () => Promise<unknown>;
      purchasePackage: (pkg: unknown) => Promise<unknown>;
      restorePurchases: () => Promise<unknown>;
      getCustomerInfo: () => Promise<unknown>;
    }
  | null
> {
  if (rcRef) return rcRef as never;
  try {
    const mod = await import('react-native-purchases');
    const rc = (mod as unknown as { default?: unknown }).default ?? mod;
    rcRef = rc;
    return rc as never;
  } catch {
    return null;
  }
}

export async function initRevenueCat(): Promise<void> {
  if (initialized) return;
  if (!isRevenueCatConfigured()) return;

  const rc = await getRc();
  if (!rc) return;

  const apiKey = Platform.OS === 'ios' ? IOS_KEY : ANDROID_KEY;
  if (!apiKey) return;

  try {
    rc.configure({ apiKey });
    initialized = true;
  } catch {
    // silently fall through; caller should keep mock behavior
  }
}

export interface Offering {
  productId: string;
  priceString: string;
  title: string;
  subtitle?: string;
  trialDays?: number;
  highlight?: boolean;
}

const MOCK_OFFERINGS: Offering[] = [
  {
    productId: 'hangul_step_annual',
    priceString: '$39.99 / yr',
    title: 'Annual',
    subtitle: 'Best value · 52% off',
    trialDays: 7,
    highlight: true,
  },
  { productId: 'hangul_step_monthly', priceString: '$6.99 / mo', title: 'Monthly' },
  {
    productId: 'hangul_step_lifetime',
    priceString: '$89.99',
    title: 'Lifetime',
    subtitle: 'One-time purchase',
  },
];

export async function fetchOfferings(): Promise<Offering[]> {
  if (!isRevenueCatConfigured()) return MOCK_OFFERINGS;
  await initRevenueCat();
  const rc = await getRc();
  if (!rc) return MOCK_OFFERINGS;
  try {
    const offerings = (await rc.getOfferings()) as {
      current?: {
        availablePackages?: Array<{
          identifier: string;
          product: { priceString: string; title: string; description?: string };
        }>;
      };
    };
    const pkgs = offerings.current?.availablePackages ?? [];
    if (pkgs.length === 0) return MOCK_OFFERINGS;
    return pkgs.map((p) => ({
      productId: p.identifier,
      priceString: p.product.priceString,
      title: p.product.title,
      subtitle: p.product.description,
    }));
  } catch (err) {
    if (__DEV__) console.warn('[revenuecat] fetchOfferings failed, using mock:', err);
    return MOCK_OFFERINGS;
  }
}

export async function purchase(productId: string): Promise<{ success: boolean; error?: string }> {
  if (!isRevenueCatConfigured()) {
    // Dev / preview fallback: simulate a successful purchase for local testing
    const expires = new Date();
    if (productId === 'hangul_step_annual') expires.setFullYear(expires.getFullYear() + 1);
    else if (productId === 'hangul_step_lifetime') expires.setFullYear(expires.getFullYear() + 100);
    else expires.setMonth(expires.getMonth() + 1);
    await setPremiumUntil(expires.toISOString());
    return { success: true };
  }

  await initRevenueCat();
  const rc = await getRc();
  if (!rc) return { success: false, error: 'RevenueCat SDK unavailable.' };

  try {
    const offerings = (await rc.getOfferings()) as {
      current?: { availablePackages?: Array<{ identifier: string }> };
    };
    const pkg = offerings.current?.availablePackages?.find((p) => p.identifier === productId);
    if (!pkg) return { success: false, error: `Product ${productId} not found` };

    const result = (await rc.purchasePackage(pkg)) as {
      customerInfo?: { entitlements?: { active?: Record<string, { expirationDate?: string }> } };
    };
    const active = result.customerInfo?.entitlements?.active?.[ENTITLEMENT_PREMIUM];
    if (active?.expirationDate) {
      await setPremiumUntil(active.expirationDate);
    }
    return { success: true };
  } catch (e) {
    const msg = (e as { userCancelled?: boolean; message?: string }).userCancelled
      ? 'Purchase cancelled.'
      : ((e as Error).message ?? 'Purchase failed.');
    return { success: false, error: msg };
  }
}

export async function restorePurchases(): Promise<{ restored: boolean }> {
  if (!isRevenueCatConfigured()) {
    const profile = await getProfile();
    if (profile.premium_until && new Date(profile.premium_until) > new Date()) {
      return { restored: true };
    }
    return { restored: false };
  }

  await initRevenueCat();
  const rc = await getRc();
  if (!rc) return { restored: false };

  try {
    const info = (await rc.restorePurchases()) as {
      entitlements?: { active?: Record<string, { expirationDate?: string }> };
    };
    const active = info.entitlements?.active?.[ENTITLEMENT_PREMIUM];
    if (active?.expirationDate) {
      await setPremiumUntil(active.expirationDate);
      return { restored: true };
    }
    return { restored: false };
  } catch {
    return { restored: false };
  }
}

export { ENTITLEMENT_PREMIUM };
