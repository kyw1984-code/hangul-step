import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Palette } from '@/constants/palette';
import { xpProgress } from '@/constants/xp';
import { usePalette } from '@/hooks/use-palette';

interface Props {
  xp: number;
}

export function XpBar({ xp }: Props) {
  const { level, currentLevelXp, nextLevelXp, progress } = xpProgress(xp);
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>Lv {level}</Text>
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>{xp} XP</Text>
          <Text style={styles.subtitle}>
            {nextLevelXp - xp} XP to level {level + 1}
          </Text>
        </View>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
      <View style={styles.labels}>
        <Text style={styles.label}>{currentLevelXp}</Text>
        <Text style={styles.label}>{nextLevelXp}</Text>
      </View>
    </View>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    container: {
      padding: 16,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      gap: 8,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    levelBadge: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
      backgroundColor: palette.brand,
    },
    levelText: {
      color: '#ffffff',
      fontSize: 12,
      fontWeight: '700',
    },
    copy: {
      flex: 1,
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.text,
    },
    subtitle: {
      fontSize: 12,
      color: palette.textMuted,
    },
    track: {
      height: 8,
      borderRadius: 4,
      backgroundColor: palette.overlayTrack,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      backgroundColor: palette.brand,
    },
    labels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    label: {
      fontSize: 11,
      color: palette.textFaint,
    },
  });
}
