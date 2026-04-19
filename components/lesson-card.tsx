import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { useIsPremium } from '@/hooks/use-premium';
import type { Lesson } from '@/services/lessons';
import { tapHaptic } from '@/services/haptics';

interface Props {
  lesson: Lesson;
  completed?: boolean;
  subtitle?: string;
}

export function LessonCard({ lesson, completed = false, subtitle }: Props) {
  const router = useRouter();
  const isPremium = useIsPremium();
  const locked = lesson.is_premium && !isPremium;
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        locked
          ? `${lesson.title}. Premium lesson — tap to upgrade.`
          : `Open lesson ${lesson.display_order}: ${lesson.title}`
      }
      onPress={() => {
        tapHaptic();
        if (locked) {
          router.push('/paywall');
        } else {
          router.push(`/lesson/${lesson.id}`);
        }
      }}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
        locked && styles.cardLocked,
      ]}
    >
      <View style={styles.indexBubble}>
        <Text style={styles.indexText}>{lesson.display_order}</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {lesson.title}
          </Text>
          {lesson.is_premium ? (
            <IconSymbol name="lock.fill" size={14} color={palette.warning} />
          ) : null}
          {completed ? (
            <IconSymbol name="checkmark.circle.fill" size={16} color={palette.success} />
          ) : null}
        </View>
        {lesson.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {lesson.description}
          </Text>
        ) : null}
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <IconSymbol name="chevron.right" size={18} color={palette.textFaint} />
    </Pressable>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    cardPressed: {
      opacity: 0.7,
    },
    cardLocked: {
      backgroundColor: palette.bgMuted,
    },
    indexBubble: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: palette.brandBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    indexText: {
      color: palette.brand,
      fontWeight: '700',
      fontSize: 14,
    },
    body: {
      flex: 1,
      gap: 2,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    title: {
      fontSize: 15,
      fontWeight: '600',
      color: palette.text,
    },
    description: {
      fontSize: 13,
      color: palette.textMuted,
    },
    subtitle: {
      fontSize: 12,
      color: palette.brand,
      marginTop: 2,
    },
  });
}
