import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormalityToggle } from '@/components/formality-toggle';
import { SentenceCard } from '@/components/sentence-card';
import { WordCard } from '@/components/word-card';
import type { Formality } from '@/constants/formality';
import type { Palette } from '@/constants/palette';
import { XP_PER_LESSON_COMPLETE } from '@/constants/xp';
import { usePalette } from '@/hooks/use-palette';
import { useIsPremium } from '@/hooks/use-premium';
import { recordLessonComplete } from '@/services/activity';
import { track } from '@/services/analytics';
import { successHaptic, tapHaptic, warningHaptic } from '@/services/haptics';
import {
  getLesson,
  isLessonCompleted,
  markLessonCompleted,
  markLessonOpened,
} from '@/services/lessons';
import { checkLimit } from '@/services/limits';
import { addXp } from '@/services/profile';
import { ensureCard } from '@/services/srs';
import { useSettingsStore } from '@/stores/settings-store';

export default function LessonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isPremium = useIsPremium();
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);
  const defaultFormality = useSettingsStore((s) => s.formality);
  const [filter, setFilter] = useState<Formality | 'all'>(defaultFormality);
  const [saving, setSaving] = useState(false);
  const [gateMessage, setGateMessage] = useState<string | null>(null);
  const savingRef = useRef(false);

  const { data: lesson, isLoading } = useQuery({
    queryKey: ['lesson', id],
    queryFn: () => getLesson(id),
    enabled: !!id,
  });

  const { data: completed = false } = useQuery({
    queryKey: ['lesson-completed', id],
    queryFn: () => isLessonCompleted(id),
    enabled: !!id,
  });

  useEffect(() => {
    if (id) {
      markLessonOpened(id).catch(() => {});
      track('lesson_opened', { lessonId: id });
    }
  }, [id]);

  const filteredSentences = useMemo(() => {
    if (!lesson) return [];
    if (filter === 'all') return lesson.sentences;
    return lesson.sentences.filter((s) => s.formality === filter);
  }, [lesson, filter]);

  const handleComplete = async () => {
    if (!lesson || savingRef.current) return;
    savingRef.current = true;
    setGateMessage(null);

    const lessonLimit = await checkLimit('lesson', isPremium);
    if (lessonLimit.hit) {
      warningHaptic();
      setGateMessage(
        `Free plan: ${lessonLimit.cap} lesson per day. Upgrade for unlimited learning.`,
      );
      savingRef.current = false;
      return;
    }

    setSaving(true);
    tapHaptic();
    try {
      for (const w of lesson.words) {
        await ensureCard('word', w.id);
      }
      for (const s of lesson.sentences) {
        await ensureCard('sentence', s.id);
      }
      await markLessonCompleted(lesson.id);
      await addXp(XP_PER_LESSON_COMPLETE);
      await recordLessonComplete(XP_PER_LESSON_COMPLETE);
      track('lesson_completed', { lessonId: lesson.id, words: lesson.words.length, sentences: lesson.sentences.length });
      successHaptic();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['lesson-completed', lesson.id] }),
        queryClient.invalidateQueries({ queryKey: ['completed-lessons'] }),
        queryClient.invalidateQueries({ queryKey: ['due-count'] }),
        queryClient.invalidateQueries({ queryKey: ['learned-count'] }),
        queryClient.invalidateQueries({ queryKey: ['today-summary'] }),
        queryClient.invalidateQueries({ queryKey: ['streak'] }),
        queryClient.invalidateQueries({ queryKey: ['profile'] }),
        queryClient.invalidateQueries({ queryKey: ['next-lesson'] }),
      ]);
      router.back();
    } finally {
      setSaving(false);
      savingRef.current = false;
    }
  };

  if (isLoading || !lesson) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: lesson.title }} />
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.headerBlock}>
            <Text style={styles.title}>{lesson.title}</Text>
            {lesson.description ? (
              <Text style={styles.description}>{lesson.description}</Text>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              Words · {lesson.words.length}
            </Text>
            <View style={styles.list}>
              {lesson.words.map((word) => (
                <WordCard key={word.id} word={word} />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sentenceHeader}>
              <Text style={styles.sectionLabel}>
                Sentences · {filteredSentences.length}
              </Text>
            </View>
            <FormalityToggle value={filter} onChange={setFilter} />
            <View style={styles.list}>
              {filteredSentences.length === 0 ? (
                <Text style={styles.empty}>
                  No sentences in this formality for this lesson.
                </Text>
              ) : (
                filteredSentences.map((s) => (
                  <SentenceCard key={s.id} sentence={s} />
                ))
              )}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {gateMessage ? (
            <>
              <Text style={styles.gateMessage}>{gateMessage}</Text>
              <Pressable
                style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
                onPress={() => router.push('/paywall')}
              >
                <Text style={styles.ctaText}>Unlock Premium</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                completed ? 'Add cards back to review' : 'Mark lesson complete and add to review'
              }
              accessibilityState={{ disabled: saving }}
              disabled={saving}
              style={({ pressed }) => [
                styles.cta,
                pressed && styles.ctaPressed,
                saving && styles.ctaDisabled,
              ]}
              onPress={handleComplete}
            >
              <Text style={styles.ctaText}>
                {completed ? 'Add back to review' : 'Mark complete & add to review'}
              </Text>
            </Pressable>
          )}

          {lesson.words.length > 0 ? (
            <View style={styles.secondaryRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Take a quiz on this lesson"
                style={({ pressed }) => [styles.secondaryCta, pressed && styles.ctaPressed]}
                onPress={() => {
                  tapHaptic();
                  router.push(`/lesson/${lesson.id}/quiz`);
                }}
              >
                <Text style={styles.secondaryCtaText}>Quiz me</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Practice pronunciation for this lesson"
                style={({ pressed }) => [styles.secondaryCta, pressed && styles.ctaPressed]}
                onPress={() => {
                  tapHaptic();
                  router.push(`/pronunciation/${lesson.id}`);
                }}
              >
                <Text style={styles.secondaryCtaText}>Pronunciation</Text>
              </Pressable>
            </View>
          ) : null}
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
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: palette.bg,
    },
    content: {
      padding: 16,
      gap: 20,
      paddingBottom: 40,
    },
    headerBlock: {
      gap: 4,
    },
    title: {
      fontSize: 24,
      fontWeight: '800',
      color: palette.text,
    },
    description: {
      fontSize: 14,
      color: palette.textMuted,
      lineHeight: 20,
    },
    section: {
      gap: 10,
    },
    sentenceHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: palette.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    list: {
      gap: 10,
    },
    empty: {
      textAlign: 'center',
      color: palette.textFaint,
      fontSize: 13,
      paddingVertical: 24,
    },
    footer: {
      padding: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      backgroundColor: palette.bgElevated,
      gap: 10,
    },
    gateMessage: {
      fontSize: 13,
      color: palette.textMuted,
      textAlign: 'center',
    },
    cta: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    secondaryRow: {
      flexDirection: 'row',
      gap: 10,
    },
    secondaryCta: {
      flex: 1,
      backgroundColor: palette.brandBg,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    secondaryCtaText: {
      color: palette.brand,
      fontSize: 14,
      fontWeight: '700',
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
  });
}
