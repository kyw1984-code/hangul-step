import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { DebugPanel } from '@/components/debug-panel';
import { ErrorBoundary } from '@/components/error-boundary';
import type { Palette } from '@/constants/palette';
import { useDbBootstrap } from '@/hooks/use-db-bootstrap';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePalette } from '@/hooks/use-palette';
import { useHydratePremium } from '@/hooks/use-premium';
import { initAnalytics, track } from '@/services/analytics';
import { setupNotificationChannels } from '@/services/notifications';
import { initRevenueCat } from '@/services/revenuecat';
import { useSettingsStore } from '@/stores/settings-store';
import '../global.css';

export const unstable_settings = {
  anchor: '(tabs)',
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

function OnboardingGate() {
  const router = useRouter();
  const segments = useSegments();
  const onboardingComplete = useSettingsStore((s) => s.onboardingComplete);
  const ageVerified = useSettingsStore((s) => s.ageVerified);
  const ageBlocked = useSettingsStore((s) => s.ageBlocked);

  useEffect(() => {
    const current = segments[0];
    if (!ageVerified || ageBlocked) {
      if (current !== 'age-gate') router.replace('/age-gate');
      return;
    }
    if (!onboardingComplete && current !== 'onboarding') {
      router.replace('/onboarding');
    }
  }, [ageVerified, ageBlocked, onboardingComplete, segments, router]);

  return null;
}

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const { ready, error } = useDbBootstrap();
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);
  useHydratePremium();

  useEffect(() => {
    void initAnalytics();
    void initRevenueCat();
    setupNotificationChannels().catch(() => {});
    track('app_open');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          {error ? (
            <View style={styles.center}>
              <Text style={styles.errorTitle}>Failed to load database</Text>
              <Text style={styles.errorBody}>{error.message}</Text>
            </View>
          ) : !ready ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" />
              <Text style={styles.loading}>Loading…</Text>
            </View>
          ) : (
            <ErrorBoundary>
              <OnboardingGate />
              <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="age-gate"
                  options={{ headerShown: false, presentation: 'card' }}
                />
                <Stack.Screen
                  name="onboarding"
                  options={{ headerShown: false, presentation: 'card' }}
                />
                <Stack.Screen
                  name="lesson/[id]"
                  options={{ presentation: 'card', title: 'Lesson' }}
                />
                <Stack.Screen
                  name="review/session"
                  options={{ presentation: 'card', title: 'Review' }}
                />
                <Stack.Screen
                  name="pronunciation/[id]"
                  options={{ presentation: 'card', title: 'Pronunciation' }}
                />
                <Stack.Screen
                  name="paywall"
                  options={{ presentation: 'modal', title: 'Go Premium' }}
                />
                <Stack.Screen
                  name="feedback"
                  options={{ presentation: 'modal', title: 'Feedback' }}
                />
                <Stack.Screen
                  name="session-complete"
                  options={{ presentation: 'modal', headerShown: false }}
                />
                <Stack.Screen
                  name="lesson/[id]/quiz"
                  options={{ presentation: 'card', title: 'Quiz' }}
                />
                <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
              </Stack>
            </ErrorBoundary>
          )}
          <StatusBar style="auto" />
          <DebugPanel />
        </ThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      backgroundColor: palette.bg,
    },
    loading: {
      marginTop: 12,
      fontSize: 14,
      color: palette.textMuted,
    },
    errorTitle: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 8,
      color: palette.text,
    },
    errorBody: {
      fontSize: 14,
      textAlign: 'center',
      color: palette.textMuted,
    },
  });
}
