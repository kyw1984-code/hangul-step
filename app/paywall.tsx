import { useQueryClient } from '@tanstack/react-query';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { APP_NAME } from '@/constants/app';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { track } from '@/services/analytics';
import { successHaptic, tapHaptic, warningHaptic } from '@/services/haptics';
import { fetchOfferings, isRevenueCatConfigured, purchase, restorePurchases, type Offering } from '@/services/revenuecat';
import { useSubscriptionStore } from '@/stores/subscription-store';

const BENEFITS = [
  'All 100+ lessons unlocked',
  'Unlimited daily reviews',
  'Unlimited pronunciation scoring',
  'Offline lesson downloads',
  'No ads',
];

export default function PaywallScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setPremium = useSubscriptionStore((s) => s.setPremium);
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const [offerings, setOfferings] = useState<Offering[] | null>(null);
  const [selected, setSelected] = useState<string>('hangul_step_annual');
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOfferings().then(setOfferings);
    track('paywall_viewed');
  }, []);

  const handlePurchase = async () => {
    if (purchasing) return;
    setError(null);
    setPurchasing(true);
    tapHaptic();
    track('paywall_purchase_attempt', { productId: selected });

    const result = await purchase(selected);
    setPurchasing(false);

    if (result.success) {
      successHaptic();
      const expires = new Date();
      if (selected === 'hangul_step_annual') expires.setFullYear(expires.getFullYear() + 1);
      else if (selected === 'hangul_step_lifetime') expires.setFullYear(expires.getFullYear() + 100);
      else expires.setMonth(expires.getMonth() + 1);
      setPremium(true, expires.toISOString());
      track('paywall_purchased', { productId: selected });
      queryClient.invalidateQueries();
      router.back();
    } else {
      warningHaptic();
      setError(result.error ?? 'Purchase failed.');
    }
  };

  const handleRestore = async () => {
    setError(null);
    tapHaptic();
    const result = await restorePurchases();
    if (result.restored) {
      successHaptic();
      track('paywall_restored');
      queryClient.invalidateQueries();
      router.back();
    } else {
      setError('No purchases found to restore.');
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Go Premium', presentation: 'modal' }} />
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <View style={styles.heroBadge}>
              <IconSymbol name="star.fill" size={28} color="#ffffff" />
            </View>
            <Text style={styles.heroTitle}>{APP_NAME} Premium</Text>
            <Text style={styles.heroSubtitle}>
              Learn Korean without limits.
            </Text>
          </View>

          <View style={styles.benefitsCard}>
            {BENEFITS.map((b) => (
              <View key={b} style={styles.benefitRow}>
                <IconSymbol name="checkmark.circle.fill" size={18} color={palette.success} />
                <Text style={styles.benefitText}>{b}</Text>
              </View>
            ))}
          </View>

          <View style={styles.offerList}>
            {!offerings ? (
              <ActivityIndicator />
            ) : (
              offerings.map((o) => (
                <Pressable
                  key={o.productId}
                  onPress={() => {
                    tapHaptic();
                    setSelected(o.productId);
                  }}
                  style={[
                    styles.offer,
                    selected === o.productId && styles.offerSelected,
                    o.highlight && styles.offerHighlight,
                  ]}
                >
                  <View style={styles.offerBody}>
                    <Text style={styles.offerTitle}>{o.title}</Text>
                    {o.subtitle ? (
                      <Text style={styles.offerSubtitle}>{o.subtitle}</Text>
                    ) : null}
                    {o.trialDays ? (
                      <Text style={styles.offerTrial}>{o.trialDays}-day free trial</Text>
                    ) : null}
                  </View>
                  <Text style={styles.offerPrice}>{o.priceString}</Text>
                </Pressable>
              ))
            )}
          </View>

          {!isRevenueCatConfigured() ? (
            <View style={styles.devBanner}>
              <Text style={styles.devBannerText}>
                RevenueCat keys not set. Purchase simulates local premium state for testing.
              </Text>
            </View>
          ) : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            disabled={purchasing || !offerings}
            style={({ pressed }) => [
              styles.cta,
              pressed && styles.pressed,
              (purchasing || !offerings) && styles.ctaDisabled,
            ]}
            onPress={handlePurchase}
          >
            {purchasing ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.ctaText}>
                {selected === 'hangul_step_annual'
                  ? 'Start 7-day free trial'
                  : 'Unlock Premium'}
              </Text>
            )}
          </Pressable>
          <Pressable onPress={handleRestore}>
            <Text style={styles.restoreLink}>Restore purchases</Text>
          </Pressable>
          <Text style={styles.fineprint}>
            Cancel anytime in your App Store or Play Store subscriptions.
          </Text>
        </View>
      </SafeAreaView>
    </>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: palette.bg,
    },
    content: {
      padding: 20,
      gap: 18,
      paddingBottom: 40,
    },
    hero: {
      alignItems: 'center',
      gap: 8,
      marginTop: 8,
    },
    heroBadge: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: palette.brand,
      justifyContent: 'center',
      alignItems: 'center',
    },
    heroTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: palette.text,
    },
    heroSubtitle: {
      fontSize: 14,
      color: palette.textMuted,
    },
    benefitsCard: {
      padding: 16,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      gap: 10,
    },
    benefitRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    benefitText: {
      fontSize: 14,
      color: palette.text,
      flex: 1,
    },
    offerList: {
      gap: 10,
    },
    offer: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: 2,
      borderColor: palette.border,
    },
    offerSelected: {
      borderColor: palette.brand,
    },
    offerHighlight: {
      backgroundColor: palette.brandBg,
    },
    offerBody: {
      flex: 1,
      gap: 2,
    },
    offerTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.text,
    },
    offerSubtitle: {
      fontSize: 12,
      color: palette.success,
      fontWeight: '600',
    },
    offerTrial: {
      fontSize: 11,
      color: palette.brand,
    },
    offerPrice: {
      fontSize: 15,
      fontWeight: '700',
      color: palette.text,
    },
    devBanner: {
      padding: 12,
      borderRadius: 10,
      backgroundColor: palette.warningBg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.warning,
    },
    devBannerText: {
      fontSize: 12,
      color: palette.warning,
    },
    error: {
      color: palette.danger,
      fontSize: 13,
      textAlign: 'center',
    },
    footer: {
      padding: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      backgroundColor: palette.bgElevated,
      gap: 6,
    },
    cta: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    ctaDisabled: {
      backgroundColor: palette.locked,
    },
    ctaText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    pressed: {
      opacity: 0.85,
    },
    fineprint: {
      textAlign: 'center',
      fontSize: 11,
      color: palette.textFaint,
    },
    restoreLink: {
      textAlign: 'center',
      fontSize: 13,
      color: palette.brand,
      fontWeight: '600',
      paddingVertical: 6,
    },
  });
}
