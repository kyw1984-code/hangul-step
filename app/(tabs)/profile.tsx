import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StatPill } from '@/components/stat-pill';
import { XpBar } from '@/components/xp-bar';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { APP_NAME, APP_VERSION } from '@/constants/app';
import { FORMALITY_LABEL_EN, FORMALITY_LEVELS } from '@/constants/formality';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { useIsPremium } from '@/hooks/use-premium';
import { deleteAccount, exportUserData } from '@/services/account';
import { getStreakDays, getTodaySummary } from '@/services/activity';
import { track } from '@/services/analytics';
import { countCompletedLessons } from '@/services/lessons';
import {
  cancelDailyReminder,
  scheduleDailyReminder,
} from '@/services/notifications';
import { ensureNotificationPermission } from '@/services/permissions';
import { getProfile } from '@/services/profile';
import { totalCardsLearned } from '@/services/srs';
import { tapHaptic, warningHaptic } from '@/services/haptics';
import { useSettingsStore } from '@/stores/settings-store';

export default function ProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isPremium = useIsPremium();
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);
  const formality = useSettingsStore((s) => s.formality);
  const setFormality = useSettingsStore((s) => s.setFormality);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const toggleHaptics = useSettingsStore((s) => s.toggleHaptics);
  const dailyGoal = useSettingsStore((s) => s.dailyGoalCards);
  const setDailyGoal = useSettingsStore((s) => s.setDailyGoalCards);
  const reminderEnabled = useSettingsStore((s) => s.reminderEnabled);
  const setReminderEnabled = useSettingsStore((s) => s.setReminderEnabled);
  const resetAll = useSettingsStore((s) => s.resetAll);

  const toggleReminder = async (next: boolean) => {
    if (next) {
      const granted = await ensureNotificationPermission();
      if (!granted) {
        setReminderEnabled(false);
        return;
      }
      await scheduleDailyReminder(19, 0);
    } else {
      await cancelDailyReminder();
    }
    setReminderEnabled(next);
  };

  const handleExport = async () => {
    tapHaptic();
    try {
      await exportUserData();
      track('data_exported');
    } catch (e) {
      Alert.alert('Export failed', (e as Error).message);
    }
  };

  const handleDelete = () => {
    warningHaptic();
    Alert.alert(
      'Delete account data?',
      'This will erase all your progress, reviews, pronunciation scores, and premium status on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteAccount();
            track('account_deleted');
            await queryClient.invalidateQueries();
            queryClient.clear();
            resetAll();
            router.replace('/age-gate');
          },
        },
      ],
    );
  };

  const { data: streak = 0 } = useQuery({ queryKey: ['streak'], queryFn: getStreakDays });
  const { data: learned = 0 } = useQuery({ queryKey: ['learned-count'], queryFn: totalCardsLearned });
  const { data: completed = 0 } = useQuery({
    queryKey: ['completed-lessons'],
    queryFn: countCompletedLessons,
  });
  const { data: today } = useQuery({ queryKey: ['today-summary'], queryFn: getTodaySummary });
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Your progress and preferences.</Text>
        </View>

        <View style={styles.statsGrid}>
          <StatPill icon="flame.fill" value={streak} label="day streak" tint={palette.flame} />
          <StatPill icon="star.fill" value={learned} label="cards" tint={palette.brand} />
        </View>
        <View style={styles.statsGrid}>
          <StatPill
            icon="checkmark.circle.fill"
            value={completed}
            label="lessons"
            tint={palette.success}
          />
          <StatPill
            icon="arrow.clockwise"
            value={today?.cards_reviewed ?? 0}
            label="today"
            tint={palette.accent}
          />
        </View>

        <XpBar xp={profile?.xp_total ?? 0} />

        <Pressable
          style={({ pressed }) => [
            styles.premiumCard,
            pressed && styles.cardPressed,
            isPremium && styles.premiumActive,
          ]}
          onPress={() => {
            tapHaptic();
            if (!isPremium) router.push('/paywall');
          }}
        >
          <IconSymbol name="star.fill" size={22} color={isPremium ? palette.success : '#ffc857'} />
          <View style={styles.premiumBody}>
            <Text style={styles.premiumTitle}>
              {isPremium ? 'Premium is active' : 'Upgrade to Premium'}
            </Text>
            <Text style={styles.premiumSub}>
              {isPremium
                ? 'Thanks for supporting Hangul Step.'
                : 'Unlock everything. 7-day free trial.'}
            </Text>
          </View>
          {!isPremium ? (
            <IconSymbol name="chevron.right" size={18} color={palette.textFaint} />
          ) : null}
        </Pressable>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Default formality</Text>
          <View style={styles.formalityRow}>
            {FORMALITY_LEVELS.map((level) => (
              <Pressable
                key={level}
                onPress={() => {
                  tapHaptic();
                  setFormality(level);
                }}
                style={[
                  styles.formalityPill,
                  formality === level && styles.formalityPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.formalityLabel,
                    formality === level && styles.formalityLabelActive,
                  ]}
                >
                  {FORMALITY_LABEL_EN[level]}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily goal</Text>
          <View style={styles.formalityRow}>
            {[10, 15, 25, 40].map((n) => (
              <Pressable
                key={n}
                onPress={() => {
                  tapHaptic();
                  setDailyGoal(n);
                }}
                style={[
                  styles.formalityPill,
                  dailyGoal === n && styles.formalityPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.formalityLabel,
                    dailyGoal === n && styles.formalityLabelActive,
                  ]}
                >
                  {n} cards
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingBody}>
            <Text style={styles.settingTitle}>Haptics</Text>
            <Text style={styles.settingSub}>Vibrate on taps and correct answers.</Text>
          </View>
          <Switch value={hapticsEnabled} onValueChange={toggleHaptics} />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingBody}>
            <Text style={styles.settingTitle}>Daily reminder</Text>
            <Text style={styles.settingSub}>Nudge me at 7 PM to keep my streak.</Text>
          </View>
          <Switch value={reminderEnabled} onValueChange={toggleReminder} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Pressable
            style={({ pressed }) => [styles.actionRow, pressed && styles.cardPressed]}
            onPress={() => {
              tapHaptic();
              router.push('/feedback');
            }}
          >
            <IconSymbol name="star.fill" size={18} color={palette.brand} />
            <Text style={styles.actionLabel}>Send feedback</Text>
            <IconSymbol name="chevron.right" size={16} color={palette.textFaint} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.actionRow, pressed && styles.cardPressed]}
            onPress={handleExport}
          >
            <IconSymbol name="book.fill" size={18} color={palette.success} />
            <Text style={styles.actionLabel}>Export my data (JSON)</Text>
            <IconSymbol name="chevron.right" size={16} color={palette.textFaint} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.actionRow, pressed && styles.cardPressed]}
            onPress={handleDelete}
          >
            <IconSymbol name="lock.fill" size={18} color={palette.danger} />
            <Text style={[styles.actionLabel, styles.destructive]}>Delete all my data</Text>
            <IconSymbol name="chevron.right" size={16} color={palette.textFaint} />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <IconSymbol name="book.fill" size={14} color={palette.textFaint} />
          <Text style={styles.footerText}>
            {APP_NAME} · v{APP_VERSION}
          </Text>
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
      paddingBottom: 40,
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
    statsGrid: {
      flexDirection: 'row',
      gap: 10,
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
    formalityRow: {
      flexDirection: 'row',
      gap: 8,
      flexWrap: 'wrap',
    },
    formalityPill: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    formalityPillActive: {
      backgroundColor: palette.brand,
      borderColor: palette.brand,
    },
    formalityLabel: {
      fontSize: 13,
      color: palette.textMuted,
      fontWeight: '500',
    },
    formalityLabelActive: {
      color: '#ffffff',
      fontWeight: '600',
    },
    settingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: palette.bgElevated,
      borderRadius: 14,
      padding: 14,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    settingBody: {
      flex: 1,
      gap: 2,
    },
    settingTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: palette.text,
    },
    settingSub: {
      fontSize: 12,
      color: palette.textMuted,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginTop: 16,
    },
    footerText: {
      fontSize: 12,
      color: palette.textFaint,
    },
    premiumCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    premiumActive: {
      borderColor: palette.success,
      backgroundColor: palette.successBg,
    },
    cardPressed: {
      opacity: 0.85,
    },
    premiumBody: {
      flex: 1,
    },
    premiumTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: palette.text,
    },
    premiumSub: {
      fontSize: 12,
      color: palette.textMuted,
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderRadius: 12,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    actionLabel: {
      flex: 1,
      fontSize: 14,
      fontWeight: '600',
      color: palette.text,
    },
    destructive: {
      color: palette.danger,
    },
  });
}
