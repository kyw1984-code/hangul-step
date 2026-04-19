import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSpeechRecognitionEvent } from 'expo-speech-recognition';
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
import type { Palette } from '@/constants/palette';
import { XP_PER_PRONUNCIATION_PASS } from '@/constants/xp';
import { usePalette } from '@/hooks/use-palette';
import { useIsPremium } from '@/hooks/use-premium';
import { recordPronunciationTry } from '@/services/activity';
import { track } from '@/services/analytics';
import { errorHaptic, successHaptic, tapHaptic } from '@/services/haptics';
import { getLesson } from '@/services/lessons';
import { checkLimit } from '@/services/limits';
import { addXp } from '@/services/profile';
import {
  abortListening,
  requestPronunciationPermissions,
  savePronunciationScore,
  scorePronunciation,
  startListening,
  stopListening,
} from '@/services/pronunciation';
import { speakKorean } from '@/services/tts';

const PASS_THRESHOLD = 0.7;

export default function PronunciationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isPremium = useIsPremium();
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const { data: lesson, isLoading } = useQuery({
    queryKey: ['lesson', id],
    queryFn: () => getLesson(id),
    enabled: !!id,
  });

  const [idx, setIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [permError, setPermError] = useState<string | null>(null);
  const [gateMessage, setGateMessage] = useState<string | null>(null);

  const current = lesson?.words[idx];

  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results?.[0]?.transcript ?? '';
    setTranscript(text);
    if (event.isFinal) {
      setListening(false);
    }
  });

  useSpeechRecognitionEvent('end', () => {
    setListening(false);
  });

  useSpeechRecognitionEvent('error', (event) => {
    setListening(false);
    if (event.error === 'not-allowed') {
      setPermError('Microphone permission denied.');
    }
  });

  useEffect(() => {
    return () => {
      abortListening();
    };
  }, []);

  const handleRecord = async () => {
    if (!current) return;
    setGateMessage(null);

    const limit = await checkLimit('pronunciation', isPremium);
    if (limit.hit) {
      setGateMessage(
        `Free plan: ${limit.cap} tries per day. Upgrade for unlimited practice.`,
      );
      return;
    }

    const granted = await requestPronunciationPermissions();
    if (!granted) {
      setPermError('Microphone permission denied.');
      return;
    }

    setTranscript('');
    setScore(null);
    setListening(true);
    tapHaptic();
    try {
      startListening();
    } catch (e) {
      // Always clean up native state on failure so recognizer isn't left running
      try {
        stopListening();
      } catch {
        // noop — recognizer may not be active
      }
      setListening(false);
      setPermError((e as Error).message);
    }
  };

  const handleSubmit = async () => {
    if (!current || !transcript) return;
    const computed = scorePronunciation(current.hangul, transcript);
    setScore(computed);
    const pass = computed >= PASS_THRESHOLD;
    if (pass) successHaptic();
    else errorHaptic();

    const xp = pass ? XP_PER_PRONUNCIATION_PASS : 0;
    await savePronunciationScore('word', current.id, computed, transcript);
    await recordPronunciationTry(xp);
    if (xp > 0) await addXp(xp);
    track('pronunciation_scored', { cardId: current.id, score: computed, pass });

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['today-summary'] }),
      queryClient.invalidateQueries({ queryKey: ['profile'] }),
    ]);
  };

  const goNext = () => {
    if (!lesson) return;
    stopListening();
    setTranscript('');
    setScore(null);
    setListening(false);
    if (idx + 1 >= lesson.words.length) {
      router.back();
    } else {
      setIdx(idx + 1);
    }
  };

  if (isLoading || !lesson) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  if (!current) {
    return (
      <>
        <Stack.Screen options={{ title: 'Pronunciation' }} />
        <SafeAreaView style={styles.center}>
          <Text style={styles.emptyTitle}>No words in this lesson</Text>
        </SafeAreaView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{ title: `Pronunciation ${idx + 1}/${lesson.words.length}` }}
      />
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.promptCard}>
            <Text style={styles.promptLabel}>Say this out loud</Text>
            <Text style={styles.prompt}>{current.hangul}</Text>
            {current.roman ? <Text style={styles.roman}>{current.roman}</Text> : null}
            <Text style={styles.meaning}>{current.meaning_en}</Text>
            <Pressable
              style={({ pressed }) => [styles.audioBtn, pressed && styles.pressed]}
              onPress={() => speakKorean(current.hangul)}
            >
              <IconSymbol name="speaker.wave.2.fill" size={22} color={palette.brand} />
            </Pressable>
          </View>

          <View style={styles.resultBox}>
            <Text style={styles.resultLabel}>You said</Text>
            <Text style={styles.transcript}>
              {transcript || (listening ? 'Listening…' : 'Tap the mic to start')}
            </Text>
            {score !== null ? (
              <View style={styles.scoreBlock}>
                <Text
                  style={[
                    styles.scoreText,
                    score >= PASS_THRESHOLD ? styles.scorePass : styles.scoreFail,
                  ]}
                >
                  {Math.round(score * 100)}%{' '}
                  {score >= PASS_THRESHOLD ? 'Nice!' : 'Try again'}
                </Text>
              </View>
            ) : null}
          </View>

          {permError ? <Text style={styles.error}>{permError}</Text> : null}
          {gateMessage ? (
            <View style={styles.gate}>
              <Text style={styles.gateText}>{gateMessage}</Text>
              <Pressable onPress={() => router.push('/paywall')}>
                <Text style={styles.gateLink}>Go Premium</Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.footer}>
          {listening ? (
            <Pressable
              style={({ pressed }) => [styles.stopBtn, pressed && styles.pressed]}
              onPress={() => {
                stopListening();
                setListening(false);
              }}
            >
              <Text style={styles.stopBtnText}>Stop</Text>
            </Pressable>
          ) : score === null ? (
            <Pressable
              style={({ pressed }) => [styles.recordBtn, pressed && styles.pressed]}
              onPress={transcript ? handleSubmit : handleRecord}
            >
              <Text style={styles.recordBtnText}>
                {transcript ? 'Check my pronunciation' : 'Record'}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.resultActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.retryBtn,
                  pressed && styles.pressed,
                ]}
                onPress={() => {
                  setTranscript('');
                  setScore(null);
                  setListening(false);
                  setPermError(null);
                  setGateMessage(null);
                }}
              >
                <Text style={styles.retryBtnText}>Retry</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.nextBtn, pressed && styles.pressed]}
                onPress={goNext}
              >
                <Text style={styles.nextBtnText}>
                  {idx + 1 >= lesson.words.length ? 'Finish' : 'Next word'}
                </Text>
              </Pressable>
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
      backgroundColor: palette.bg,
    },
    content: {
      padding: 20,
      gap: 16,
    },
    promptCard: {
      padding: 24,
      borderRadius: 16,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      alignItems: 'center',
      gap: 4,
      position: 'relative',
    },
    promptLabel: {
      fontSize: 11,
      color: palette.textFaint,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      fontWeight: '700',
      marginBottom: 4,
    },
    prompt: {
      fontSize: 38,
      fontWeight: '800',
      color: palette.text,
    },
    roman: {
      fontSize: 13,
      color: palette.textFaint,
      fontStyle: 'italic',
    },
    meaning: {
      fontSize: 14,
      color: palette.textMuted,
    },
    audioBtn: {
      position: 'absolute',
      top: 14,
      right: 14,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: palette.brandBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    resultBox: {
      padding: 16,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      gap: 6,
      minHeight: 100,
    },
    resultLabel: {
      fontSize: 11,
      color: palette.textFaint,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    transcript: {
      fontSize: 20,
      color: palette.text,
    },
    scoreBlock: {
      marginTop: 8,
    },
    scoreText: {
      fontSize: 18,
      fontWeight: '700',
    },
    scorePass: {
      color: palette.success,
    },
    scoreFail: {
      color: palette.danger,
    },
    error: {
      color: palette.danger,
      fontSize: 13,
      textAlign: 'center',
    },
    gate: {
      padding: 12,
      borderRadius: 10,
      backgroundColor: palette.warningBg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.warning,
      alignItems: 'center',
      gap: 4,
    },
    gateText: {
      fontSize: 13,
      color: palette.warning,
      textAlign: 'center',
    },
    gateLink: {
      fontSize: 13,
      color: palette.brand,
      fontWeight: '700',
    },
    footer: {
      padding: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      backgroundColor: palette.bgElevated,
    },
    recordBtn: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    recordBtnText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    stopBtn: {
      backgroundColor: palette.danger,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    stopBtnText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    resultActions: {
      flexDirection: 'row',
      gap: 10,
    },
    retryBtn: {
      flex: 1,
      backgroundColor: palette.brandBg,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    retryBtnText: {
      color: palette.brand,
      fontSize: 15,
      fontWeight: '700',
    },
    nextBtn: {
      flex: 2,
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    nextBtnText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    pressed: {
      opacity: 0.85,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
  });
}
