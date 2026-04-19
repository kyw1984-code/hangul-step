import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LessonCard } from '@/components/lesson-card';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { listLessons } from '@/services/lessons';

export default function LearnScreen() {
  const { data: lessons = [] } = useQuery({ queryKey: ['lessons'], queryFn: listLessons });
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const grouped = new Map<string, typeof lessons>();
  for (const lesson of lessons) {
    const theme = lesson.theme ?? 'other';
    const list = grouped.get(theme) ?? [];
    list.push(lesson);
    grouped.set(theme, list);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Learn</Text>
          <Text style={styles.subtitle}>
            {lessons.length} lessons · TOPIK 1 basics
          </Text>
        </View>

        {lessons.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Preparing your lessons…</Text>
            <Text style={styles.emptyBody}>
              Seed content is loading. This usually takes a few seconds on first launch.
            </Text>
          </View>
        ) : (
          [...grouped.entries()].map(([theme, list]) => (
            <View key={theme} style={styles.section}>
              <Text style={styles.sectionTitle}>{formatTheme(theme)}</Text>
              <View style={styles.list}>
                {list.map((lesson) => (
                  <LessonCard key={lesson.id} lesson={lesson} />
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function formatTheme(theme: string): string {
  return theme
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: palette.bg,
    },
    content: {
      padding: 16,
      gap: 20,
    },
    header: {
      gap: 2,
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
    section: {
      gap: 10,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: palette.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    list: {
      gap: 10,
    },
    empty: {
      padding: 40,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      alignItems: 'center',
      gap: 6,
    },
    emptyTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: palette.text,
    },
    emptyBody: {
      fontSize: 13,
      color: palette.textMuted,
      textAlign: 'center',
    },
  });
}
