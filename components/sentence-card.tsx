import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { FORMALITY_LABEL_EN } from '@/constants/formality';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { tapHaptic } from '@/services/haptics';
import type { Sentence } from '@/services/lessons';
import { playPronunciation } from '@/services/tts';

interface Props {
  sentence: Sentence;
}

export function SentenceCard({ sentence }: Props) {
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.formalityChip}>
          <Text style={styles.formalityText}>
            {FORMALITY_LABEL_EN[sentence.formality]}
          </Text>
        </View>
        <Pressable
          accessibilityLabel={`Play sentence ${sentence.hangul}`}
          style={({ pressed }) => [styles.audioBtn, pressed && styles.audioPressed]}
          onPress={() => {
            tapHaptic();
            void playPronunciation(sentence.hangul, sentence.audio_url);
          }}
        >
          <IconSymbol name="speaker.wave.2.fill" size={18} color={palette.brand} />
        </Pressable>
      </View>
      <Text style={styles.hangul}>{sentence.hangul}</Text>
      <Text style={styles.translation}>{sentence.translation_en}</Text>
    </View>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    card: {
      padding: 14,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      gap: 6,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    formalityChip: {
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 12,
      backgroundColor: palette.brandBg,
    },
    formalityText: {
      fontSize: 11,
      fontWeight: '700',
      color: palette.brand,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    hangul: {
      fontSize: 20,
      fontWeight: '600',
      color: palette.text,
    },
    translation: {
      fontSize: 13,
      color: palette.textMuted,
    },
    audioBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: palette.brandBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    audioPressed: {
      opacity: 0.6,
    },
  });
}
