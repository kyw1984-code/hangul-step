import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { tapHaptic } from '@/services/haptics';

export default function SessionCompleteScreen() {
  const router = useRouter();
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);
  const { xp, cards, streak, title } = useLocalSearchParams<{
    xp?: string;
    cards?: string;
    streak?: string;
    title?: string;
  }>();

  const xpNum = parseInt(xp ?? '0', 10);
  const cardsNum = parseInt(cards ?? '0', 10);
  const streakNum = parseInt(streak ?? '0', 10);
  const displayTitle = title ?? 'Nice session!';

  return (
    <>
      <Stack.Screen options={{ headerShown: false, presentation: 'modal' }} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.content}>
          <View style={styles.hero}>
            <IconSymbol name="checkmark.circle.fill" size={96} color={palette.success} />
          </View>
          <Text style={styles.title}>{displayTitle}</Text>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{xpNum}</Text>
              <Text style={styles.statLabel}>XP earned</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{cardsNum}</Text>
              <Text style={styles.statLabel}>cards</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{streakNum}</Text>
              <Text style={styles.statLabel}>day streak</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to home"
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
            onPress={() => {
              tapHaptic();
              router.replace('/(tabs)');
            }}
          >
            <Text style={styles.ctaText}>Back to home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: palette.bg },
    content: {
      flex: 1,
      padding: 24,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 12,
    },
    hero: {
      marginBottom: 12,
    },
    title: {
      fontSize: 28,
      fontWeight: '800',
      color: palette.text,
      textAlign: 'center',
    },
    stats: {
      flexDirection: 'row',
      marginTop: 24,
      padding: 20,
      borderRadius: 16,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      alignSelf: 'stretch',
    },
    stat: { flex: 1, alignItems: 'center', gap: 2 },
    statDivider: { width: StyleSheet.hairlineWidth, backgroundColor: palette.border },
    statValue: { fontSize: 32, fontWeight: '800', color: palette.text },
    statLabel: { fontSize: 12, color: palette.textMuted },
    footer: { padding: 20 },
    cta: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    ctaText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
    pressed: { opacity: 0.85 },
  });
}
