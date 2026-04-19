import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Palette } from '@/constants/palette';
import { usePalette } from '@/hooks/use-palette';

type IconName = React.ComponentProps<typeof IconSymbol>['name'];

interface Props {
  icon: IconName;
  value: string | number;
  label: string;
  tint?: string;
}

export function StatPill({ icon, value, label, tint }: Props) {
  const palette = usePalette();
  const styles = useMemo(() => makeStyles(palette), [palette]);
  const resolvedTint = tint ?? palette.brand;

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: resolvedTint + '1a' }]}>
        <IconSymbol name={icon} size={18} color={resolvedTint} />
      </View>
      <View style={styles.body}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

function makeStyles(palette: Palette) {
  return StyleSheet.create({
    container: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 12,
      borderRadius: 12,
      backgroundColor: palette.bgElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    iconWrap: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
    },
    body: {
      flex: 1,
    },
    value: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
    label: {
      fontSize: 12,
      color: palette.textMuted,
    },
  });
}
