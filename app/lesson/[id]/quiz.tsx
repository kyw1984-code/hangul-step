import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Palette } from '@/constants/palette';
import { XP_PER_REVIEW_CORRECT, XP_PER_REVIEW_FAIL } from '@/constants/xp';
import { usePalette } from '@/hooks/use-palette';
import { recordCardReview } from '@/services/activity';
import { track } from '@/services/analytics';
import { getDb } from '@/services/db';
import { errorHaptic, successHaptic, tapHaptic } from '@/services/haptics';
import { getLesson, type Word } from '@/services/lessons';
import { addXp } from '@/services/profile';
import {
  buildQuiz,
  checkAssembly,
  checkTyping,
  type QuizQuestion,
} from '@/services/quiz-generator';

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const { data: lesson } = useQuery({
    queryKey: ['lesson', id],
    queryFn: () => getLesson(id),
    enabled: !!id,
  });

  const { data: allWords = [] } = useQuery({
    queryKey: ['all-words'],
    queryFn: async (): Promise<Word[]> => {
      const db = await getDb();
      return db.getAllAsync<Word>('SELECT * FROM words');
    },
  });

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [assembled, setAssembled] = useState<string[]>([]);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  const [correct, setCorrect] = useState(0);
  const [totalXp, setTotalXp] = useState(0);

  useEffect(() => {
    if (lesson && allWords.length > 0 && questions.length === 0) {
      const q = buildQuiz(lesson, allWords, undefined, 8);
      setQuestions(q);
    }
  }, [lesson, allWords, questions.length]);

  const current = questions[idx];

  if (!lesson || !current) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  const resetQuestionState = () => {
    setSelected(null);
    setAssembled([]);
    setTypedAnswer('');
    setChecked(null);
  };

  const handleCheck = async () => {
    let isCorrect = false;
    if (current.type === 'multi-choice' || current.type === 'cloze') {
      isCorrect = selected === current.correctAnswer;
    } else if (current.type === 'typing') {
      isCorrect = checkTyping(typedAnswer, current.correctAnswer);
    } else if (current.type === 'assembly') {
      isCorrect = checkAssembly(assembled, current.correctAnswer);
    }

    setChecked(isCorrect);
    const xp = isCorrect ? XP_PER_REVIEW_CORRECT : XP_PER_REVIEW_FAIL;
    await addXp(xp);
    await recordCardReview(xp);
    if (isCorrect) {
      successHaptic();
      setCorrect((c) => c + 1);
    } else {
      errorHaptic();
    }
    setTotalXp((t) => t + xp);
    track('review_card_graded', {
      grade: isCorrect ? 4 : 0,
      xp,
      cardType: current.type === 'assembly' || current.type === 'cloze' ? 'sentence' : 'word',
    });
  };

  const handleNext = async () => {
    if (idx + 1 >= questions.length) {
      await Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: ['today-summary'] }),
        queryClient.invalidateQueries({ queryKey: ['profile'] }),
        queryClient.invalidateQueries({ queryKey: ['streak'] }),
      ]);
      router.replace({
        pathname: '/session-complete',
        params: {
          xp: String(totalXp),
          cards: String(questions.length),
          streak: String(0),
          title: `${correct}/${questions.length} correct`,
        },
      });
    } else {
      setIdx((i) => i + 1);
      resetQuestionState();
    }
  };

  const canCheck =
    (current.type === 'multi-choice' && selected !== null) ||
    (current.type === 'cloze' && selected !== null) ||
    (current.type === 'typing' && typedAnswer.trim().length > 0) ||
    (current.type === 'assembly' && assembled.length === current.tokens.length);

  return (
    <>
      <Stack.Screen options={{ title: `Quiz ${idx + 1}/${questions.length}` }} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={styles.safe} edges={['bottom']}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(idx / questions.length) * 100}%` }]} />
          </View>

          <View style={styles.content}>
            <Text style={styles.typeLabel}>{typeLabel(current.type)}</Text>
            <Text style={styles.prompt}>{current.prompt}</Text>
            {'promptSubtitle' in current ? (
              <Text style={styles.subtitle}>{current.promptSubtitle}</Text>
            ) : null}

            {current.type === 'multi-choice' ? (
              <View style={styles.choicesCol}>
                {current.choices.map((choice) => (
                  <ChoiceBtn
                    key={choice}
                    label={choice}
                    selected={selected === choice}
                    checked={checked}
                    isCorrect={choice === current.correctAnswer}
                    onPress={() => {
                      if (checked !== null) return;
                      tapHaptic();
                      setSelected(choice);
                    }}
                    palette={palette}
                    styles={styles}
                  />
                ))}
              </View>
            ) : null}

            {current.type === 'cloze' ? (
              <>
                <Text style={styles.clozeSentence}>{current.sentenceWithBlank}</Text>
                <View style={styles.choicesCol}>
                  {current.choices.map((choice) => (
                    <ChoiceBtn
                      key={choice}
                      label={choice}
                      selected={selected === choice}
                      checked={checked}
                      isCorrect={choice === current.correctAnswer}
                      onPress={() => {
                        if (checked !== null) return;
                        tapHaptic();
                        setSelected(choice);
                      }}
                      palette={palette}
                      styles={styles}
                    />
                  ))}
                </View>
              </>
            ) : null}

            {current.type === 'typing' ? (
              <TextInput
                value={typedAnswer}
                onChangeText={setTypedAnswer}
                editable={checked === null}
                placeholder="한글로 입력…"
                placeholderTextColor={palette.textFaint}
                style={styles.typingInput}
                autoFocus
                autoCorrect={false}
              />
            ) : null}

            {current.type === 'assembly' ? (
              <>
                <View style={styles.assembledRow}>
                  {assembled.length === 0 ? (
                    <Text style={styles.assembledEmpty}>Tap words below to build the sentence</Text>
                  ) : (
                    assembled.map((t, i) => (
                      <Pressable
                        key={`${t}-${i}`}
                        onPress={() => {
                          if (checked !== null) return;
                          tapHaptic();
                          setAssembled((arr) => arr.filter((_, idx2) => idx2 !== i));
                        }}
                      >
                        <Text style={styles.assembledChip}>{t}</Text>
                      </Pressable>
                    ))
                  )}
                </View>
                <View style={styles.tokenPool}>
                  {current.tokens.map((t, i) => {
                    const used = assembled.filter((a) => a === t).length >=
                      current.tokens.filter((tt) => tt === t).length;
                    return (
                      <Pressable
                        key={`${t}-pool-${i}`}
                        disabled={used || checked !== null}
                        onPress={() => {
                          tapHaptic();
                          setAssembled((arr) => [...arr, t]);
                        }}
                        style={[styles.tokenChip, used && styles.tokenChipUsed]}
                      >
                        <Text style={[styles.tokenChipText, used && styles.tokenChipTextUsed]}>
                          {t}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            {checked !== null ? (
              <View style={[styles.feedback, checked ? styles.feedbackOk : styles.feedbackBad]}>
                <IconSymbol
                  name={checked ? 'checkmark.circle.fill' : 'lock.fill'}
                  size={18}
                  color={checked ? palette.success : palette.danger}
                />
                <Text style={styles.feedbackText}>
                  {checked ? 'Correct!' : `Answer: ${current.correctAnswer}`}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.footer}>
            <Pressable
              disabled={checked === null ? !canCheck : false}
              style={({ pressed }) => [
                styles.cta,
                pressed && styles.pressed,
                checked === null && !canCheck && styles.ctaDisabled,
              ]}
              onPress={checked === null ? handleCheck : handleNext}
            >
              <Text style={styles.ctaText}>
                {checked === null
                  ? 'Check'
                  : idx + 1 >= questions.length
                    ? 'Finish'
                    : 'Next'}
              </Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </>
  );
}

function typeLabel(t: QuizQuestion['type']): string {
  switch (t) {
    case 'multi-choice':
      return 'CHOOSE THE MEANING';
    case 'typing':
      return 'TYPE IN KOREAN';
    case 'assembly':
      return 'BUILD THE SENTENCE';
    case 'cloze':
      return 'FILL IN THE BLANK';
  }
}

function ChoiceBtn({
  label,
  selected,
  checked,
  isCorrect,
  onPress,
  palette,
  styles,
}: {
  label: string;
  selected: boolean;
  checked: boolean | null;
  isCorrect: boolean;
  onPress: () => void;
  palette: Palette;
  styles: ReturnType<typeof makeStyles>;
}) {
  const showResult = checked !== null;
  const styleKey = (() => {
    if (!showResult) return selected ? styles.choiceSelected : null;
    if (isCorrect) return styles.choiceCorrect;
    if (selected && !isCorrect) return styles.choiceWrong;
    return null;
  })();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.choice, styleKey, pressed && styles.pressed]}
    >
      <Text style={styles.choiceText}>{label}</Text>
    </Pressable>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: palette.bg },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: palette.bg },
    progressTrack: { height: 4, backgroundColor: palette.overlayTrack },
    progressFill: { height: '100%', backgroundColor: palette.brand },
    content: { flex: 1, padding: 20, gap: 14 },
    typeLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: palette.textFaint,
      letterSpacing: 0.6,
    },
    prompt: { fontSize: 28, fontWeight: '800', color: palette.text },
    subtitle: { fontSize: 13, color: palette.textMuted },
    choicesCol: { gap: 10, marginTop: 8 },
    choice: {
      padding: 14,
      borderRadius: 12,
      backgroundColor: palette.bgElevated,
      borderWidth: 2,
      borderColor: palette.border,
    },
    choiceSelected: { borderColor: palette.brand, backgroundColor: palette.brandBg },
    choiceCorrect: { borderColor: palette.success, backgroundColor: palette.successBg },
    choiceWrong: { borderColor: palette.danger, backgroundColor: palette.dangerBg },
    choiceText: { fontSize: 16, color: palette.text },
    clozeSentence: {
      fontSize: 22,
      fontWeight: '600',
      color: palette.text,
      padding: 14,
      backgroundColor: palette.bgElevated,
      borderRadius: 12,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    typingInput: {
      fontSize: 22,
      padding: 16,
      borderRadius: 12,
      backgroundColor: palette.bgElevated,
      borderWidth: 2,
      borderColor: palette.border,
      color: palette.text,
      marginTop: 8,
    },
    assembledRow: {
      minHeight: 60,
      padding: 12,
      borderRadius: 12,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      alignItems: 'center',
      marginTop: 8,
    },
    assembledEmpty: { fontSize: 13, color: palette.textFaint },
    assembledChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: palette.brand,
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '600',
    },
    tokenPool: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
    tokenChip: {
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    tokenChipUsed: { opacity: 0.35 },
    tokenChipText: { fontSize: 16, color: palette.text },
    tokenChipTextUsed: { color: palette.textFaint },
    feedback: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 12,
      borderRadius: 10,
      marginTop: 8,
    },
    feedbackOk: { backgroundColor: palette.successBg },
    feedbackBad: { backgroundColor: palette.dangerBg },
    feedbackText: { fontSize: 14, color: palette.text, fontWeight: '600' },
    footer: {
      padding: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      backgroundColor: palette.bgElevated,
    },
    cta: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    ctaText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
    ctaDisabled: { backgroundColor: palette.locked },
    pressed: { opacity: 0.85 },
  });
}
