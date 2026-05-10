// Notifications service — no-ops on web, native only
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

// Lazy require so web bundle doesn't try to evaluate native-only code at load time
function getNotifications() {
  if (isWeb) return null;
  try {
    // eslint-disable-next-line global-require
    return require('expo-notifications');
  } catch (e) {
    return null;
  }
}

let handlerSet = false;
function ensureHandler() {
  if (handlerSet || isWeb) return;
  const N = getNotifications();
  if (!N) return;
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  handlerSet = true;
}

export async function requestNotifPermission() {
  if (isWeb) return false;
  const N = getNotifications();
  if (!N) return false;
  ensureHandler();
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync('aura-default', {
      name: 'Aura reminders',
      importance: N.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 100, 100, 100],
    });
  }
  const { status } = await N.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleHabitReminder({ title, body, hour, minute }) {
  if (isWeb) return null;
  const N = getNotifications();
  if (!N) return null;
  ensureHandler();
  return N.scheduleNotificationAsync({
    content: { title, body, sound: false },
    trigger: { hour, minute, repeats: true },
  });
}

export async function scheduleBestWindow({ title, body, date }) {
  if (isWeb) return null;
  const N = getNotifications();
  if (!N) return null;
  ensureHandler();
  return N.scheduleNotificationAsync({
    content: { title, body, sound: false },
    trigger: date,
  });
}

export async function cancelAll() {
  if (isWeb) return;
  const N = getNotifications();
  if (!N) return;
  await N.cancelAllScheduledNotificationsAsync();
}
