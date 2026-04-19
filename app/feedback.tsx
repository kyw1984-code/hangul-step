import * as MailComposer from 'expo-mail-composer';
import { Stack, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { APP_NAME, APP_VERSION } from '@/constants/app';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { track } from '@/services/analytics';
import { successHaptic, tapHaptic, warningHaptic } from '@/services/haptics';

const SUPPORT_EMAIL = 'support@hangulstep.app';

type Category = 'bug' | 'feature' | 'content' | 'other';

const CATEGORIES: { id: Category; label: string; icon: Parameters<typeof IconSymbol>[0]['name'] }[] = [
  { id: 'bug', label: 'Bug', icon: 'lock.fill' },
  { id: 'feature', label: 'Feature request', icon: 'star.fill' },
  { id: 'content', label: 'Content issue', icon: 'book.fill' },
  { id: 'other', label: 'Other', icon: 'person.fill' },
];

export default function FeedbackScreen() {
  const router = useRouter();
  const [category, setCategory] = useState<Category>('feature');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const handleSend = async () => {
    if (body.trim().length < 5 || sending) return;
    setSending(true);
    setError(null);
    tapHaptic();

    const available = await MailComposer.isAvailableAsync();
    if (!available) {
      warningHaptic();
      setError(
        `Mail is not set up on this device. Email ${SUPPORT_EMAIL} directly from your preferred mail app.`,
      );
      setSending(false);
      return;
    }

    const subject = `[${APP_NAME} v${APP_VERSION}] ${category} feedback`;
    const result = await MailComposer.composeAsync({
      recipients: [SUPPORT_EMAIL],
      subject,
      body: `${body.trim()}\n\n---\nCategory: ${category}\nPlatform: ${Platform.OS}\nApp: ${APP_NAME} ${APP_VERSION}`,
    });

    setSending(false);

    if (result.status === 'sent') {
      successHaptic();
      track('feedback_submitted', { category });
      router.back();
    } else if (result.status === 'cancelled') {
      // user backed out — no-op
    } else {
      warningHaptic();
      setError('Mail could not be sent. Please try again.');
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Send feedback', presentation: 'modal' }} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={styles.safe} edges={['bottom']}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>What&apos;s on your mind?</Text>
            <Text style={styles.subtitle}>
              We read every message. Bugs, ideas, awkward Korean — all welcome.
            </Text>

            <View style={styles.categoryRow}>
              {CATEGORIES.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => {
                    tapHaptic();
                    setCategory(c.id);
                  }}
                  style={[
                    styles.categoryPill,
                    category === c.id && styles.categoryPillActive,
                  ]}
                >
                  <IconSymbol
                    name={c.icon}
                    size={16}
                    color={category === c.id ? '#ffffff' : palette.textMuted}
                  />
                  <Text
                    style={[
                      styles.categoryLabel,
                      category === c.id && styles.categoryLabelActive,
                    ]}
                  >
                    {c.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder="Tell us what's going on…"
              placeholderTextColor={palette.textFaint}
              multiline
              textAlignVertical="top"
              style={styles.input}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Text style={styles.tipText}>
              We&apos;ll attach your platform and app version automatically. No
              account data is shared.
            </Text>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              disabled={sending || body.trim().length < 5}
              style={({ pressed }) => [
                styles.sendBtn,
                pressed && styles.pressed,
                (sending || body.trim().length < 5) && styles.sendBtnDisabled,
              ]}
              onPress={handleSend}
            >
              {sending ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.sendBtnText}>Open mail draft</Text>
              )}
            </Pressable>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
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
      padding: 20,
      gap: 14,
    },
    title: {
      fontSize: 22,
      fontWeight: '800',
      color: palette.text,
    },
    subtitle: {
      fontSize: 13,
      color: palette.textMuted,
      lineHeight: 19,
    },
    categoryRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 4,
    },
    categoryPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    categoryPillActive: {
      backgroundColor: palette.brand,
      borderColor: palette.brand,
    },
    categoryLabel: {
      fontSize: 13,
      color: palette.textMuted,
      fontWeight: '500',
    },
    categoryLabelActive: {
      color: '#ffffff',
      fontWeight: '600',
    },
    input: {
      minHeight: 180,
      padding: 14,
      borderRadius: 12,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      fontSize: 15,
      color: palette.text,
    },
    error: {
      color: palette.danger,
      fontSize: 13,
    },
    tipText: {
      fontSize: 11,
      color: palette.textFaint,
    },
    footer: {
      padding: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.border,
      backgroundColor: palette.bgElevated,
    },
    sendBtn: {
      backgroundColor: palette.brand,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    sendBtnText: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '700',
    },
    sendBtnDisabled: {
      backgroundColor: palette.locked,
    },
    pressed: {
      opacity: 0.85,
    },
  });
}
