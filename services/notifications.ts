import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const DAILY_CHANNEL_ID = 'daily-reminder';
const DAILY_IDENTIFIER = 'hangul-step-daily-reminder';

export async function setupNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(DAILY_CHANNEL_ID, {
    name: 'Daily study reminder',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#2b55e0',
    vibrationPattern: [0, 250, 250, 250],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyReminder(hour: number = 19, minute: number = 0): Promise<void> {
  await cancelDailyReminder();

  const trigger: Notifications.DailyTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour,
    minute,
    channelId: DAILY_CHANNEL_ID,
  };

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_IDENTIFIER,
    content: {
      title: 'Keep your streak alive 🔥',
      body: 'Just 5 minutes of Korean — your brain will thank you.',
      sound: 'default',
    },
    trigger,
  });
}

export async function cancelDailyReminder(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(DAILY_IDENTIFIER);
  } catch {
    // not scheduled yet
  }
}

export async function isDailyReminderScheduled(): Promise<boolean> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all.some((n) => n.identifier === DAILY_IDENTIFIER);
}

const ABSENCE_IDENTIFIER = 'hangul-step-absence-nudge';

export async function scheduleAbsenceNudge(hour: number = 20, minute: number = 0): Promise<void> {
  await cancelAbsenceNudge();

  const trigger: Notifications.DailyTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour,
    minute,
    channelId: DAILY_CHANNEL_ID,
  };

  await Notifications.scheduleNotificationAsync({
    identifier: ABSENCE_IDENTIFIER,
    content: {
      title: 'You haven’t studied yet today',
      body: 'Even 3 minutes keeps your streak alive — one quick review.',
      sound: 'default',
    },
    trigger,
  });
}

export async function cancelAbsenceNudge(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(ABSENCE_IDENTIFIER);
  } catch {
    // not scheduled
  }
}
