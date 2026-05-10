import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_KEY = '@aura/profile';
const ONBOARDING_KEY = '@aura/onboarded';

export async function saveProfile(profile) {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
}

export async function getProfile() {
  const raw = await AsyncStorage.getItem(PROFILE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function isOnboarded() {
  return (await AsyncStorage.getItem(ONBOARDING_KEY)) === 'true';
}

/**
 * Wipe everything Aura has stored — profile, onboarding flag, activity,
 * today stats, streak, habits, location cache, theme. Used by the Reset button.
 */
export async function clearAll() {
  // Get every key, remove anything starting with @aura/
  try {
    const keys = await AsyncStorage.getAllKeys();
    const ours = keys.filter(k => k.startsWith('@aura'));
    if (ours.length > 0) {
      await AsyncStorage.multiRemove(ours);
    }
  } catch (e) {
    // Fallback: explicitly remove the known keys
    await AsyncStorage.multiRemove([
      PROFILE_KEY,
      ONBOARDING_KEY,
      '@aura/activity_log',
      '@aura/today_stats',
      '@aura/streak',
      '@aura/habits_today',
      '@aura/last_location',
      '@aura/theme',
    ]);
  }
}
