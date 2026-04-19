import { useColorScheme } from 'nativewind';

import { darkPalette, lightPalette, type Palette } from '@/constants/palette';

export function usePalette(): Palette {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark' ? darkPalette : lightPalette;
}
