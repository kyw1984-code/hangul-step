import { Stack, useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { APP_NAME } from '@/constants/app';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { track } from '@/services/analytics';
import { tapHaptic, warningHaptic } from '@/services/haptics';
import { useSettingsStore } from '@/stores/settings-store';

export default function AgeGateScreen() {
  const router = useRouter();
  const setAgeVerified = useSettingsStore((s) => s.setAgeVerified);
  const setAgeBlocked = useSettingsStore((s) => s.setAgeBlocked);
  const ageBlocked = useSettingsStore((s) => s.ageBlocked);
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  if (ageBlocked) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          <View style={styles.block}>
            <IconSymbol name="lock.fill" size={56} color={palette.danger} />
            <Text style={styles.blockTitle}>{APP_NAME} is not available</Text>
            <Text style={styles.blockBody}>
              Users must be at least 13 years old to use {APP_NAME}. This
              restriction is required by child online privacy laws (COPPA /
              GDPR-K). Thank you for your interest.
            </Text>
          </View>
        </SafeAreaView>
      </>
    );
  }

  const confirm = () => {
    tapHaptic();
    setAgeVerified();
    router.replace('/onboarding');
  };

  const decline = () => {
    warningHaptic();
    track('age_gate_blocked');
    setAgeBlocked();
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.content}>
          <View style={styles.hero}>
            <IconSymbol name="person.fill" size={48} color={palette.brand} />
          </View>
          <Text style={styles.title}>Before we start</Text>
          <Text style={styles.body}>
            To comply with online privacy laws, {APP_NAME} is only available to
            users aged 13 and older.
          </Text>
          <Text style={styles.body}>
            Please confirm that you are at least 13 years old.
          </Text>
        </View>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
            onPress={confirm}
          >
            <Text style={styles.primaryText}>Yes, I am 13 or older</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
            onPress={decline}
          >
            <Text style={styles.secondaryText}>I am under 13</Text>
          </Pressable>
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
    content: {
      flex: 1,
      padding: 24,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 14,
    },
    hero: {
      width: 90,
      height: 90,
      borderRadius: 45,
      backgroundColor: palette.brandBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
    },
    title: {
      fontSize: 26,
      fontWeight: '800',
      color: palette.text,
      textAlign: 'center',
    },
    body: {
      fontSize: 15,
      color: palette.textMuted,
      textAlign: 'center',
      lineHeight: 22,
      maxWidth: 320,
    },
    footer: {
      padding: 20,
      gap: 10,
    },
    primary: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    primaryText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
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
    block: {
      flex: 1,
      padding: 32,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 12,
    },
    blockTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: palette.text,
      textAlign: 'center',
      marginTop: 8,
    },
    blockBody: {
      fontSize: 14,
      color: palette.textMuted,
      textAlign: 'center',
      lineHeight: 22,
      maxWidth: 320,
    },
  });
}
