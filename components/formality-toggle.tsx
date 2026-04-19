import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  FORMALITY_LABEL_EN,
  FORMALITY_LEVELS,
  type Formality,
} from '@/constants/formality';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';
import { tapHaptic } from '@/services/haptics';

interface Props {
  value: Formality | 'all';
  onChange: (next: Formality | 'all') => void;
  allowAll?: boolean;
}

export function FormalityToggle({ value, onChange, allowAll = true }: Props) {
  const options: (Formality | 'all')[] = allowAll
    ? ['all', ...FORMALITY_LEVELS]
    : [...FORMALITY_LEVELS];
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);

  return (
    <View style={styles.row}>
      {options.map((opt) => (
        <Pressable
          key={opt}
          onPress={() => {
            tapHaptic();
            onChange(opt);
          }}
          style={[styles.pill, value === opt && styles.pillActive]}
        >
          <Text style={[styles.label, value === opt && styles.labelActive]}>
            {opt === 'all' ? 'All' : FORMALITY_LABEL_EN[opt]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 6,
      padding: 4,
      borderRadius: 12,
      backgroundColor: palette.bgMuted,
    },
    pill: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 9,
      alignItems: 'center',
    },
    pillActive: {
      backgroundColor: palette.bgElevated,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 2,
      shadowOffset: { width: 0, height: 1 },
      elevation: 1,
    },
    label: {
      fontSize: 12,
      color: palette.textMuted,
      fontWeight: '500',
    },
    labelActive: {
      color: palette.text,
      fontWeight: '700',
    },
  });
}
