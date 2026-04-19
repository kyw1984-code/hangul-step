import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LessonCard } from '@/components/lesson-card';
import { StatPill } from '@/components/stat-pill';
import { XpBar } from '@/components/xp-bar';
import { APP_NAME } from '@/constants/app';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { useIsPremium } from '@/hooks/use-premium';
import { getStreakDays, getTodaySummary } from '@/services/activity';
import { tapHaptic } from '@/services/haptics';
import { getNextUncompletedLesson, listLessons } from '@/services/lessons';
import { getProfile } from '@/services/profile';
import { countDueCards, totalCardsLearned } from '@/services/srs';
import { useSettingsStore } from '@/stores/settings-store';

export default function HomeScreen() {
  const router = useRouter();
  const dailyGoal = useSettingsStore((s) => s.dailyGoalCards);
  const isPremium = useIsPremium();
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const { data: streak = 0 } = useQuery({ queryKey: ['streak'], queryFn: getStreakDays });
  const { data: due = 0 } = useQuery({ queryKey: ['due-count'], queryFn: () => countDueCards() });
  const { data: learned = 0 } = useQuery({ queryKey: ['learned-count'], queryFn: totalCardsLearned });
  const { data: today } = useQuery({ queryKey: ['today-summary'], queryFn: getTodaySummary });
  const { data: lessons = [] } = useQuery({ queryKey: ['lessons'], queryFn: listLessons });
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });
  const { data: nextLesson } = useQuery({
    queryKey: ['next-lesson'],
    queryFn: getNextUncompletedLesson,
  });

  const cardsToday = today?.cards_reviewed ?? 0;
  const goalProgress = Math.min(1, cardsToday / dailyGoal);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Good to see you</Text>
          <Text style={styles.appName}>{APP_NAME}</Text>
        </View>

        <View style={styles.statsRow}>
          <StatPill icon="flame.fill" value={streak} label="day streak" tint={palette.flame} />
          <StatPill icon="star.fill" value={learned} label="cards learned" tint={palette.brand} />
        </View>

        <XpBar xp={profile?.xp_total ?? 0} />

        {!isPremium ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Upgrade to Premium"
            style={({ pressed }) => [styles.premiumBanner, pressed && styles.pressed]}
            onPress={() => {
              tapHaptic();
              router.push('/paywall');
            }}
          >
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumBadgeText}>NEW</Text>
            </View>
            <View style={styles.premiumBody}>
              <Text style={styles.premiumTitle}>Go Premium</Text>
              <Text style={styles.premiumSub}>Unlimited lessons, reviews, and pronunciation</Text>
            </View>
          </Pressable>
        ) : null}

        <View style={styles.goalCard}>
          <View style={styles.goalHeader}>
            <Text style={styles.goalTitle}>Today&apos;s goal</Text>
            <Text style={styles.goalCount}>
              {cardsToday} / {dailyGoal} cards
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${goalProgress * 100}%` }]} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              due > 0
                ? `Start review session. ${due} card${due === 1 ? '' : 's'} due.`
                : 'Start a lesson'
            }
            style={({ pressed }) => [styles.primaryCta, pressed && styles.pressed]}
            onPress={() => {
              tapHaptic();
              router.push('/review/session');
            }}
          >
            <Text style={styles.primaryCtaText}>
              {due > 0 ? `Review ${due} card${due === 1 ? '' : 's'}` : 'Start a lesson'}
            </Text>
          </Pressable>
        </View>

        {nextLesson ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Continue learning</Text>
            <LessonCard lesson={nextLesson} subtitle={`${nextLesson.theme ?? ''} · Tap to open`} />
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All lessons</Text>
          <View style={styles.lessonList}>
            {lessons.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>Loading lessons…</Text>
              </View>
            ) : (
              lessons.map((lesson) => (
                <LessonCard key={lesson.id} lesson={lesson} />
              ))
            )}
          </View>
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
      gap: 16,
    },
    header: {
      gap: 2,
    },
    greeting: {
      fontSize: 13,
      color: palette.textMuted,
    },
    appName: {
      fontSize: 26,
      fontWeight: '800',
      color: palette.text,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    goalCard: {
      padding: 16,
      borderRadius: 16,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      gap: 12,
    },
    goalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    goalTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: palette.text,
    },
    goalCount: {
      fontSize: 13,
      color: palette.textMuted,
    },
    progressTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: palette.overlayTrack,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: palette.brand,
    },
    primaryCta: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 4,
    },
    pressed: {
      opacity: 0.85,
    },
    primaryCtaText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    section: {
      gap: 10,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.text,
    },
    lessonList: {
      gap: 10,
    },
    emptyBox: {
      padding: 32,
      borderRadius: 12,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      alignItems: 'center',
    },
    emptyText: {
      fontSize: 13,
      color: palette.textFaint,
    },
    premiumBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderRadius: 14,
      backgroundColor: '#0b0d12',
    },
    premiumBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: '#ffc857',
    },
    premiumBadgeText: {
      color: '#121417',
      fontSize: 11,
      fontWeight: '800',
    },
    premiumBody: {
      flex: 1,
    },
    premiumTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: '#ffffff',
    },
    premiumSub: {
      fontSize: 12,
      color: '#b6bbcb',
    },
  });
}
