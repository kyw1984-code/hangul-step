import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LessonCard } from '@/components/lesson-card';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { getDb } from '@/services/db';
import { listLessons, type Lesson } from '@/services/lessons';
import { tapHaptic } from '@/services/haptics';

const THEMES = ['all', 'daily-life', 'food', 'verbs', 'numbers', 'time', 'people', 'body', 'descriptions', 'nature', 'travel', 'emotions', 'lifestyle', 'places', 'school', 'grammar', 'topik', 'k-culture', 'work'] as const;
type ThemeFilter = (typeof THEMES)[number];

type TopikFilter = 'all' | 1 | 2;

export default function ExploreScreen() {
  const [themeFilter, setThemeFilter] = useState<ThemeFilter>('all');
  const [topikFilter, setTopikFilter] = useState<TopikFilter>('all');
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const { data: lessons = [] } = useQuery({ queryKey: ['lessons'], queryFn: listLessons });

  const { data: lessonTopikMap = {} } = useQuery({
    queryKey: ['lesson-topik-map'],
    queryFn: async () => {
      const db = await getDb();
      const rows = await db.getAllAsync<{ lesson_id: string; topik_level: number }>(
        `SELECT li.lesson_id, MIN(s.topik_level) as topik_level
         FROM lesson_items li
         JOIN sentences s ON li.item_type = 'sentence' AND li.item_id = s.id
         WHERE s.topik_level IS NOT NULL
         GROUP BY li.lesson_id`,
      );
      const map: Record<string, number> = {};
      for (const r of rows) map[r.lesson_id] = r.topik_level;
      return map;
    },
  });

  const availableThemes = useMemo(() => {
    const set = new Set<string>(['all']);
    for (const l of lessons) if (l.theme) set.add(l.theme);
    return THEMES.filter((t) => set.has(t));
  }, [lessons]);

  const filtered = useMemo(() => {
    return lessons.filter((l) => {
      if (themeFilter !== 'all' && l.theme !== themeFilter) return false;
      if (topikFilter !== 'all' && lessonTopikMap[l.id] !== topikFilter) return false;
      return true;
    });
  }, [lessons, themeFilter, topikFilter, lessonTopikMap]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Explore</Text>
          <Text style={styles.subtitle}>
            Filter lessons by theme or TOPIK level.
          </Text>
        </View>

        <Text style={styles.filterHeader}>TOPIK level</Text>
        <View style={styles.chipRow}>
          {(['all', 1, 2] as const).map((lvl) => (
            <Pressable
              key={lvl}
              onPress={() => {
                tapHaptic();
                setTopikFilter(lvl);
              }}
              style={[styles.chip, topikFilter === lvl && styles.chipActive]}
              accessibilityLabel={`TOPIK ${lvl === 'all' ? 'all levels' : `level ${lvl}`}`}
            >
              <Text style={[styles.chipLabel, topikFilter === lvl && styles.chipLabelActive]}>
                {lvl === 'all' ? 'All' : `Level ${lvl}`}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.filterHeader}>Theme</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {availableThemes.map((theme) => (
            <Pressable
              key={theme}
              onPress={() => {
                tapHaptic();
                setThemeFilter(theme);
              }}
              style={[styles.chip, themeFilter === theme && styles.chipActive]}
              accessibilityLabel={`Theme ${formatTheme(theme)}`}
            >
              <Text style={[styles.chipLabel, themeFilter === theme && styles.chipLabelActive]}>
                {formatTheme(theme)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.resultHeader}>
          <Text style={styles.resultCount}>
            {filtered.length} lesson{filtered.length === 1 ? '' : 's'}
          </Text>
          {themeFilter !== 'all' || topikFilter !== 'all' ? (
            <Pressable
              onPress={() => {
                tapHaptic();
                setThemeFilter('all');
                setTopikFilter('all');
              }}
              accessibilityLabel="Clear filters"
            >
              <Text style={styles.clearLink}>Clear filters</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.list}>
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No lessons match these filters</Text>
              <Text style={styles.emptyBody}>
                Try clearing one of the filters above.
              </Text>
            </View>
          ) : (
            filtered.map((lesson: Lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function formatTheme(theme: string): string {
  if (theme === 'all') return 'All';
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
      gap: 12,
    },
    header: {
      gap: 2,
      marginBottom: 4,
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
    filterHeader: {
      fontSize: 11,
      fontWeight: '700',
      color: palette.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginTop: 4,
    },
    chipRow: {
      flexDirection: 'row',
      gap: 8,
      paddingVertical: 2,
    },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    chipActive: {
      backgroundColor: palette.brand,
      borderColor: palette.brand,
    },
    chipLabel: {
      fontSize: 13,
      color: palette.textMuted,
      fontWeight: '500',
    },
    chipLabelActive: {
      color: '#ffffff',
      fontWeight: '600',
    },
    resultHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 4,
    },
    resultCount: {
      fontSize: 13,
      color: palette.textMuted,
      fontWeight: '600',
    },
    clearLink: {
      fontSize: 13,
      color: palette.brand,
      fontWeight: '600',
    },
    list: {
      gap: 10,
    },
    empty: {
      padding: 40,
      alignItems: 'center',
      gap: 4,
    },
    emptyTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: palette.text,
    },
    emptyBody: {
      fontSize: 13,
      color: palette.textFaint,
      textAlign: 'center',
    },
  });
}
