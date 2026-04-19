import { useEffect } from 'react';
import { AppState } from 'react-native';

import { getProfile } from '@/services/profile';
import { useSubscriptionStore } from '@/stores/subscription-store';

async function refreshPremium(
  setPremium: (premium: boolean, expiresAt: string | null) => void,
): Promise<void> {
  const profile = await getProfile();
  const active = !!profile.premium_until && new Date(profile.premium_until) > new Date();
  setPremium(active, profile.premium_until);
}

export function useHydratePremium(): void {
  const setPremium = useSubscriptionStore((s) => s.setPremium);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await refreshPremium((active, expires) => {
        if (!cancelled) setPremium(active, expires);
      });
    })();

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshPremium(setPremium).catch(() => {});
      }
    });

    return () => {
      cancelled = true;
      sub.remove();
    };
  }, [setPremium]);
}

export function useIsPremium(): boolean {
  return useSubscriptionStore((s) => s.isPremium);
}
