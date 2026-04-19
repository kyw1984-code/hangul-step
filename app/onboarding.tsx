import { Stack, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { APP_NAME } from '@/constants/app';
import {
  FORMALITY_DESCRIPTION_EN,
  FORMALITY_LABEL_EN,
  FORMALITY_LEVELS,
  type Formality,
} from '@/constants/formality';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { track } from '@/services/analytics';
import { successHaptic, tapHaptic } from '@/services/haptics';
import {
  requestNotificationPermissions,
  scheduleDailyReminder,
} from '@/services/notifications';
import { useSettingsStore } from '@/stores/settings-store';

const GOALS = [10, 15, 25, 40];

export default function OnboardingScreen() {
  const router = useRouter();
  const { formality: savedFormality, dailyGoalCards: savedGoal } = useSettingsStore();
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const setFormality = useSettingsStore((s) => s.setFormality);
  const setDailyGoal = useSettingsStore((s) => s.setDailyGoalCards);
  const setReminderEnabled = useSettingsStore((s) => s.setReminderEnabled);
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const [step, setStep] = useState(0);
  const [formality, setLocalFormality] = useState<Formality>(savedFormality);
  const [goal, setLocalGoal] = useState(savedGoal);

  const next = () => {
    tapHaptic();
    if (step < 3) {
      setStep(step + 1);
    } else {
      finish(false);
    }
  };

  const finish = async (enableReminder: boolean) => {
    setFormality(formality);
    setDailyGoal(goal);

    if (enableReminder) {
      const granted = await requestNotificationPermissions();
      if (granted) {
        await scheduleDailyReminder(19, 0);
        setReminderEnabled(true);
      }
    }

    successHaptic();
    track('onboarding_completed', {
      formality,
      dailyGoal: goal,
      reminderEnabled: enableReminder,
    });
    completeOnboarding();
    router.replace('/(tabs)');
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.progress}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {step === 0 && (
            <View style={styles.slide}>
              <View style={styles.hero}>
                <IconSymbol name="star.fill" size={56} color={palette.brand} />
              </View>
              <Text style={styles.title}>Welcome to {APP_NAME}</Text>
              <Text style={styles.body}>
                Learn Korean words and sentences through a simple daily routine.
                In a few weeks you&apos;ll understand K-drama scenes without
                subtitles.
              </Text>
            </View>
          )}

          {step === 1 && (
            <View style={styles.slide}>
              <Text style={styles.title}>Pick your politeness level</Text>
              <Text style={styles.body}>
                Korean has three common levels. You can switch anytime.
              </Text>
              <View style={styles.pickerList}>
                {FORMALITY_LEVELS.map((level) => (
                  <Pressable
                    key={level}
                    onPress={() => {
                      tapHaptic();
                      setLocalFormality(level);
                    }}
                    style={[
                      styles.pickerCard,
                      formality === level && styles.pickerCardActive,
                    ]}
                  >
                    <View style={styles.pickerText}>
                      <Text style={styles.pickerTitle}>
                        {FORMALITY_LABEL_EN[level]}
                      </Text>
                      <Text style={styles.pickerSub}>
                        {FORMALITY_DESCRIPTION_EN[level]}
                      </Text>
                    </View>
                    {formality === level ? (
                      <IconSymbol
                        name="checkmark.circle.fill"
                        size={22}
                        color={palette.brand}
                      />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.slide}>
              <Text style={styles.title}>Daily goal</Text>
              <Text style={styles.body}>
                How many cards will you review per day? Most learners stick with
                10–15 for the first month.
              </Text>
              <View style={styles.goalRow}>
                {GOALS.map((n) => (
                  <Pressable
                    key={n}
                    onPress={() => {
                      tapHaptic();
                      setLocalGoal(n);
                    }}
                    style={[
                      styles.goalPill,
                      goal === n && styles.goalPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.goalText,
                        goal === n && styles.goalTextActive,
                      ]}
                    >
                      {n}
                    </Text>
                    <Text
                      style={[
                        styles.goalCaption,
                        goal === n && styles.goalCaptionActive,
                      ]}
                    >
                      cards / day
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.slide}>
              <View style={styles.hero}>
                <IconSymbol name="flame.fill" size={56} color={palette.flame} />
              </View>
              <Text style={styles.title}>Daily reminder</Text>
              <Text style={styles.body}>
                Streaks work best with consistency. Want a nudge each evening at
                7 PM?
              </Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step < 3 ? (
            <Pressable
              style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
              onPress={next}
            >
              <Text style={styles.ctaText}>Continue</Text>
            </Pressable>
          ) : (
            <View style={styles.stackedCta}>
              <Pressable
                style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                onPress={() => finish(true)}
              >
                <Text style={styles.ctaText}>Yes, remind me at 7 PM</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.secondary,
                  pressed && styles.pressed,
                ]}
                onPress={() => finish(false)}
              >
                <Text style={styles.secondaryText}>Not now</Text>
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
    progress: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 14,
    },
    dot: {
      width: 20,
      height: 4,
      borderRadius: 2,
      backgroundColor: palette.border,
    },
    dotActive: {
      backgroundColor: palette.brand,
    },
    content: {
      flexGrow: 1,
      padding: 24,
    },
    slide: {
      gap: 12,
      marginTop: 20,
    },
    hero: {
      width: 90,
      height: 90,
      borderRadius: 45,
      backgroundColor: palette.brandBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    title: {
      fontSize: 24,
      fontWeight: '800',
      color: palette.text,
    },
    body: {
      fontSize: 15,
      color: palette.textMuted,
      lineHeight: 22,
    },
    pickerList: {
      gap: 10,
      marginTop: 16,
    },
    pickerCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: 2,
      borderColor: palette.border,
    },
    pickerCardActive: {
      borderColor: palette.brand,
      backgroundColor: palette.brandBg,
    },
    pickerText: {
      flex: 1,
      gap: 2,
    },
    pickerTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: palette.text,
    },
    pickerSub: {
      fontSize: 12,
      color: palette.textMuted,
    },
    goalRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginTop: 16,
    },
    goalPill: {
      flexBasis: '48%',
      paddingVertical: 16,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: 2,
      borderColor: palette.border,
      alignItems: 'center',
    },
    goalPillActive: {
      borderColor: palette.brand,
      backgroundColor: palette.brand,
    },
    goalText: {
      fontSize: 28,
      fontWeight: '800',
      color: palette.text,
    },
    goalTextActive: {
      color: '#ffffff',
    },
    goalCaption: {
      fontSize: 11,
      color: palette.textMuted,
      marginTop: 4,
    },
    goalCaptionActive: {
      color: palette.brandMuted,
    },
    footer: {
      padding: 20,
    },
    cta: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    ctaText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    stackedCta: {
      gap: 10,
    },
    secondary: {
      paddingVertical: 12,
      alignItems: 'center',
    },
    secondaryText: {
      color: palette.textMuted,
      fontSize: 14,
    },
    pressed: {
      opacity: 0.85,
    },
  });
}
