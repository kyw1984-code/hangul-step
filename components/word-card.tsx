import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { tapHaptic } from '@/services/haptics';
import type { Word } from '@/services/lessons';
import { playPronunciation } from '@/services/tts';

interface Props {
  word: Word;
}

export function WordCard({ word }: Props) {
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  return (
    <View style={styles.card}>
      <View style={styles.textCol}>
        <Text style={styles.hangul}>{word.hangul}</Text>
        {word.roman ? <Text style={styles.roman}>{word.roman}</Text> : null}
        <Text style={styles.meaning}>{word.meaning_en}</Text>
      </View>
      <Pressable
        accessibilityLabel={`Play pronunciation of ${word.hangul}`}
        style={({ pressed }) => [styles.audioBtn, pressed && styles.audioPressed]}
        onPress={() => {
          tapHaptic();
          void playPronunciation(word.hangul, word.audio_url);
        }}
      >
        <IconSymbol name="speaker.wave.2.fill" size={20} color={palette.brand} />
      </Pressable>
    </View>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderRadius: 14,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    textCol: {
      flex: 1,
      gap: 2,
    },
    hangul: {
      fontSize: 22,
      fontWeight: '700',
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
      marginTop: 2,
    },
    audioBtn: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: palette.brandBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    audioPressed: {
      opacity: 0.6,
    },
  });
}
