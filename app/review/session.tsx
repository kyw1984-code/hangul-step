import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { FORMALITY_LABEL_EN } from '@/constants/formality';
import type { Palette } from '@/constants/palette';
import type { SrsGrade } from '@/constants/srs';
import {
  XP_PER_REVIEW_CORRECT,
  XP_PER_REVIEW_EASY,
  XP_PER_REVIEW_FAIL,
  XP_PER_REVIEW_GOOD,
} from '@/constants/xp';
import { usePalette } from '@/hooks/use-palette';
import { useIsPremium } from '@/hooks/use-premium';
import { recordCardReview } from '@/services/activity';
import { track } from '@/services/analytics';
import { errorHaptic, successHaptic, tapHaptic } from '@/services/haptics';
import { checkLimit } from '@/services/limits';
import { addXp } from '@/services/profile';
import { gradeCard, listDueCards, type DueCard } from '@/services/srs';
import { speakKorean } from '@/services/tts';

function xpForGrade(grade: SrsGrade): number {
  if (grade < 3) return XP_PER_REVIEW_FAIL;
  if (grade === 3) return XP_PER_REVIEW_CORRECT;
  if (grade === 4) return XP_PER_REVIEW_GOOD;
  return XP_PER_REVIEW_EASY;
}

export default function ReviewSessionScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isPremium = useIsPremium();
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const gradeOptions: { grade: SrsGrade; label: string; color: string; hint: string }[] = useMemo(
    () => [
      { grade: 0, label: 'Again', color: palette.danger, hint: "Didn't know" },
      { grade: 3, label: 'Hard', color: palette.warning, hint: 'Barely recalled' },
      { grade: 4, label: 'Good', color: palette.brand, hint: 'Correct' },
      { grade: 5, label: 'Easy', color: palette.success, hint: 'Instant' },
    ],
    [palette],
  );

  const { data: initialQueue, isLoading } = useQuery({
    queryKey: ['review-queue'],
    queryFn: async () => {
      const status = await checkLimit('srs', isPremium);
      const cap = Number.isFinite(status.remaining) ? status.remaining : 30;
      if (cap <= 0) return [];
      return listDueCards(Math.min(30, cap));
    },
    staleTime: 0,
  });

  const [queue, setQueue] = useState<DueCard[]>([]);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(0);

  useEffect(() => {
    if (initialQueue) {
      setQueue(initialQueue);
      track('review_session_started', { queueSize: initialQueue.length });
    }
  }, [initialQueue]);

  const current = queue[idx];

  const handleReveal = () => {
    tapHaptic();
    if (current) {
      const text = current.word?.hangul ?? current.sentence?.hangul ?? '';
      if (text) speakKorean(text);
    }
    setRevealed(true);
  };

  const handleGrade = async (grade: SrsGrade) => {
    if (!current) return;
    if (grade < 3) errorHaptic();
    else successHaptic();

    const xp = xpForGrade(grade);
    await gradeCard(current.card_type, current.card_id, grade);
    await addXp(xp);
    await recordCardReview(xp);
    track('review_card_graded', { grade, xp, cardType: current.card_type });
    setDone((d) => d + 1);
    setRevealed(false);

    if (idx + 1 >= queue.length) {
      try {
        await Promise.allSettled([
          queryClient.invalidateQueries({ queryKey: ['due-count'] }),
          queryClient.invalidateQueries({ queryKey: ['learned-count'] }),
          queryClient.invalidateQueries({ queryKey: ['today-summary'] }),
          queryClient.invalidateQueries({ queryKey: ['streak'] }),
          queryClient.invalidateQueries({ queryKey: ['review-queue'] }),
          queryClient.invalidateQueries({ queryKey: ['profile'] }),
        ]);
      } finally {
        router.back();
      }
    } else {
      setIdx((i) => i + 1);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  if (!current || queue.length === 0) {
    const capHit = !isPremium && done === 0;
    return (
      <>
        <Stack.Screen options={{ title: 'Review' }} />
        <SafeAreaView style={styles.center}>
          <IconSymbol
            name={capHit ? 'lock.fill' : 'checkmark.circle.fill'}
            size={56}
            color={capHit ? palette.warning : palette.success}
          />
          <Text style={styles.emptyTitle}>
            {capHit ? 'Daily limit reached' : 'All caught up'}
          </Text>
          <Text style={styles.emptyBody}>
            {capHit
              ? 'Upgrade to Premium for unlimited reviews.'
              : 'No cards due right now.'}
          </Text>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
            onPress={() => (capHit ? router.replace('/paywall') : router.back())}
          >
            <Text style={styles.backBtnText}>
              {capHit ? 'Go Premium' : 'Back'}
            </Text>
          </Pressable>
        </SafeAreaView>
      </>
    );
  }

  const promptText = current.word?.hangul ?? current.sentence?.hangul ?? '';
  const answerText =
    current.word?.meaning_en ?? current.sentence?.translation_en ?? '';
  const subText = current.word?.roman
    ? current.word.roman
    : current.sentence
      ? FORMALITY_LABEL_EN[current.sentence.formality]
      : '';

  return (
    <>
      <Stack.Screen options={{ title: `Review ${idx + 1}/${queue.length}` }} />
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${(done / queue.length) * 100}%` },
            ]}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.typeLabel}>
            {current.card_type === 'word' ? 'Word' : 'Sentence'}
          </Text>
          <Text style={styles.prompt}>{promptText}</Text>
          {subText ? <Text style={styles.sub}>{subText}</Text> : null}

          {revealed ? (
            <View style={styles.answerBlock}>
              <View style={styles.divider} />
              <Text style={styles.answer}>{answerText}</Text>
            </View>
          ) : null}

          <Pressable
            accessibilityLabel="Play pronunciation"
            style={({ pressed }) => [styles.audioBtn, pressed && styles.pressed]}
            onPress={() => {
              tapHaptic();
              speakKorean(promptText);
            }}
          >
            <IconSymbol name="speaker.wave.2.fill" size={22} color={palette.brand} />
          </Pressable>
        </View>

        <View style={styles.footer}>
          {!revealed ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Show answer"
              style={({ pressed }) => [styles.revealBtn, pressed && styles.pressed]}
              onPress={handleReveal}
            >
              <Text style={styles.revealText}>Show answer</Text>
            </Pressable>
          ) : (
            <View style={styles.grades}>
              {gradeOptions.map((g) => (
                <Pressable
                  key={g.grade}
                  accessibilityRole="button"
                  accessibilityLabel={`${g.label}. ${g.hint}`}
                  style={({ pressed }) => [
                    styles.gradeBtn,
                    { backgroundColor: g.color },
                    pressed && styles.pressed,
                  ]}
                  onPress={() => handleGrade(g.grade)}
                >
                  <Text style={styles.gradeLabel}>{g.label}</Text>
                  <Text style={styles.gradeHint}>{g.hint}</Text>
                </Pressable>
              ))}
            </View>
          )}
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
      padding: 24,
      gap: 8,
      backgroundColor: palette.bg,
    },
    progressTrack: {
      height: 4,
      backgroundColor: palette.overlayTrack,
    },
    progressFill: {
      height: '100%',
      backgroundColor: palette.brand,
    },
    card: {
      flex: 1,
      margin: 16,
      padding: 24,
      borderRadius: 20,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    typeLabel: {
      fontSize: 12,
      color: palette.textFaint,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      fontWeight: '700',
    },
    prompt: {
      fontSize: 36,
      fontWeight: '700',
      color: palette.text,
      textAlign: 'center',
    },
    sub: {
      fontSize: 14,
      color: palette.textMuted,
      fontStyle: 'italic',
    },
    answerBlock: {
      alignItems: 'center',
      gap: 12,
      marginTop: 12,
    },
    divider: {
      width: 60,
      height: StyleSheet.hairlineWidth,
      backgroundColor: palette.border,
    },
    answer: {
      fontSize: 20,
      color: palette.brand,
      textAlign: 'center',
      fontWeight: '600',
    },
    audioBtn: {
      position: 'absolute',
      top: 16,
      right: 16,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: palette.brandBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    footer: {
      padding: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      backgroundColor: palette.bgElevated,
    },
    revealBtn: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    revealText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    grades: {
      flexDirection: 'row',
      gap: 8,
    },
    gradeBtn: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 6,
      borderRadius: 10,
      alignItems: 'center',
    },
    gradeLabel: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '700',
    },
    gradeHint: {
      color: '#ffffffcc',
      fontSize: 10,
      marginTop: 2,
    },
    pressed: {
      opacity: 0.85,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
      marginTop: 12,
    },
    emptyBody: {
      fontSize: 14,
      color: palette.textMuted,
      marginBottom: 16,
    },
    backBtn: {
      backgroundColor: palette.brand,
      paddingVertical: 12,
      paddingHorizontal: 32,
      borderRadius: 12,
    },
    backBtnText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
  });
}
