import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { tapHaptic } from '@/services/haptics';
import { countDueCards, totalCardsLearned } from '@/services/srs';

export default function ReviewScreen() {
  const router = useRouter();
  const { data: due = 0 } = useQuery({ queryKey: ['due-count'], queryFn: () => countDueCards() });
  const { data: learned = 0 } = useQuery({ queryKey: ['learned-count'], queryFn: totalCardsLearned });
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Review</Text>
          <Text style={styles.subtitle}>
            Spaced repetition keeps words in long-term memory.
          </Text>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <IconSymbol name="arrow.clockwise" size={32} color={palette.brand} />
          </View>
          <Text style={styles.heroCount}>{due}</Text>
          <Text style={styles.heroLabel}>
            card{due === 1 ? '' : 's'} due now
          </Text>
          <Pressable
            disabled={due === 0}
            style={({ pressed }) => [
              styles.cta,
              pressed && styles.ctaPressed,
              due === 0 && styles.ctaDisabled,
            ]}
            onPress={() => {
              tapHaptic();
              router.push('/review/session');
            }}
          >
            <Text style={styles.ctaText}>
              {due > 0 ? 'Start review' : 'All caught up'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>How it works</Text>
          <Text style={styles.infoBody}>
            Each card is shown based on an SM-2 schedule. Rate how well you knew
            it; cards you find easy come back later, tricky ones sooner.
          </Text>
          <Text style={styles.metaLine}>
            {learned} total card{learned === 1 ? '' : 's'} in your deck
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: palette.bg,
    },
    content: {
      padding: 16,
      gap: 18,
    },
    header: {
      gap: 4,
    },
    title: {
      fontSize: 26,
      fontWeight: '800',
      color: palette.text,
    },
    subtitle: {
      fontSize: 13,
      color: palette.textMuted,
    },
    hero: {
      padding: 24,
      borderRadius: 20,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      alignItems: 'center',
      gap: 8,
    },
    heroIcon: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: palette.brandBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 4,
    },
    heroCount: {
      fontSize: 48,
      fontWeight: '800',
      color: palette.text,
    },
    heroLabel: {
      fontSize: 14,
      color: palette.textMuted,
      marginBottom: 16,
    },
    cta: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      paddingHorizontal: 32,
      borderRadius: 14,
      minWidth: 200,
      alignItems: 'center',
    },
    ctaPressed: {
      opacity: 0.85,
    },
    ctaDisabled: {
      backgroundColor: palette.locked,
    },
    ctaText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    infoCard: {
      padding: 16,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      gap: 6,
    },
    infoTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: palette.text,
    },
    infoBody: {
      fontSize: 13,
      color: palette.textMuted,
      lineHeight: 19,
    },
    metaLine: {
      fontSize: 12,
      color: palette.textFaint,
      marginTop: 6,
    },
  });
}
