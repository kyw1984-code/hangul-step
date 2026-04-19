import * as Notifications from 'expo-notifications';
import { Alert, Linking, Platform } from 'react-native';

export async function ensureNotificationPermission(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;

  if (existing.canAskAgain) {
    const req = await Notifications.requestPermissionsAsync();
    return req.granted;
  }

  return new Promise((resolve) => {
    Alert.alert(
      'Notifications are off',
      'To receive your daily study reminder, enable notifications for Hangul Step in Settings.',
      [
        { text: 'Not now', style: 'cancel', onPress: () => resolve(false) },
        {
          text: 'Open Settings',
          onPress: async () => {
            if (Platform.OS === 'ios') await Linking.openURL('app-settings:');
            else await Linking.openSettings();
            resolve(false);
          },
        },
      ],
    );
  });
}
