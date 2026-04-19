import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { useSettingsStore } from '@/stores/settings-store';

function enabled(): boolean {
  return Platform.OS !== 'web' && useSettingsStore.getState().hapticsEnabled;
}

export function tapHaptic(): void {
  if (!enabled()) return;
  Haptics.selectionAsync();
}

export function successHaptic(): void {
  if (!enabled()) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

export function warningHaptic(): void {
  if (!enabled()) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}

export function errorHaptic(): void {
  if (!enabled()) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
}
