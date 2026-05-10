// Real data layer — pulls from AsyncStorage, no fake history for new users.
// Users log activity manually (or once HealthKit is wired in, automatically).

import AsyncStorage from '@react-native-async-storage/async-storage';

const ACTIVITY_KEY = '@aura/activity_log';
const TODAY_KEY = '@aura/today_stats';
const STREAK_KEY = '@aura/streak';
const HABITS_KEY = '@aura/habits_today';

// ---- Today stats ----

const DEFAULT_TODAY = {
  steps: 0,
  activeMinutes: 0,
  calories: 0,
  distance: 0,         // km
  heartRate: null,
  sleepLastNight: null,
  date: new Date().toISOString().slice(0, 10),
};

export async function getTodayStats() {
  const raw = await AsyncStorage.getItem(TODAY_KEY);
  if (!raw) return { ...DEFAULT_TODAY };
  const stats = JSON.parse(raw);
  // If saved stats are from a previous day, snapshot them and reset
  const today = new Date().toISOString().slice(0, 10);
  if (stats.date !== today) {
    if (stats.steps > 0) {
      await logActivity(stats);
    }
    const fresh = { ...DEFAULT_TODAY };
    await AsyncStorage.setItem(TODAY_KEY, JSON.stringify(fresh));
    return fresh;
  }
  return stats;
}

export async function updateTodayStats(updates) {
  const current = await getTodayStats();
  const merged = { ...current, ...updates };
  // recompute derived
  if (updates.steps != null) {
    merged.distance = +(merged.steps * 0.0007).toFixed(2);
    merged.calories = Math.round(merged.steps * 0.04);
    merged.activeMinutes = Math.max(merged.activeMinutes || 0, Math.round(merged.steps / 110));
  }
  await AsyncStorage.setItem(TODAY_KEY, JSON.stringify(merged));
  return merged;
}

export async function addSteps(amount) {
  const current = await getTodayStats();
  return updateTodayStats({ steps: (current.steps || 0) + amount });
}

export async function logSleep(hours) {
  return updateTodayStats({ sleepLastNight: hours });
}

// ---- History ----

export async function logActivity(entry) {
  const raw = await AsyncStorage.getItem(ACTIVITY_KEY);
  const list = raw ? JSON.parse(raw) : [];
  const date = entry.date || new Date().toISOString().slice(0, 10);
  // Replace existing entry for this date
  const filtered = list.filter(e => e.date !== date);
  filtered.push({ ...entry, date });
  // Keep last 90 days
  const trimmed = filtered.slice(-90);
  await AsyncStorage.setItem(ACTIVITY_KEY, JSON.stringify(trimmed));
}

export async function getHistory(days = 14) {
  const raw = await AsyncStorage.getItem(ACTIVITY_KEY);
  const list = raw ? JSON.parse(raw) : [];
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  const cutoffStr = cutoffDate.toISOString().slice(0, 10);

  // Build full last-N-days array, filling empty days
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const found = list.find(e => e.date === dateStr);
    out.push({
      date: dateStr,
      label: d.toLocaleDateString([], { weekday: 'short' }).slice(0, 3),
      steps: found?.steps || 0,
      minutes: found?.minutes || found?.activeMinutes || 0,
      calories: found?.calories || 0,
      sleepHours: found?.sleepHours || found?.sleepLastNight || null,
    });
  }
  // Today comes from todayStats, not history
  const todayStats = await getTodayStats();
  out[out.length - 1] = {
    ...out[out.length - 1],
    steps: todayStats.steps,
    minutes: todayStats.activeMinutes,
    calories: todayStats.calories,
    sleepHours: todayStats.sleepLastNight,
  };
  return out;
}

// ---- Streak ----

export async function getStreakInfo() {
  const history = await getHistory(30);
  // Active day = at least 2000 steps
  const activeThreshold = 2000;

  // Current streak (counting back from today)
  let currentStreak = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].steps >= activeThreshold) currentStreak++;
    else break;
  }

  // Longest streak in last 30 days
  let longest = 0;
  let running = 0;
  for (const day of history) {
    if (day.steps >= activeThreshold) {
      running++;
      longest = Math.max(longest, running);
    } else {
      running = 0;
    }
  }

  // Consistency (this week)
  const last7 = history.slice(-7);
  const activeDaysThisWeek = last7.filter(d => d.steps >= activeThreshold).length;
  const consistency = Math.round((activeDaysThisWeek / 7) * 100);

  return {
    currentStreak,
    longestStreak: longest,
    consistency,
    weekActiveDays: activeDaysThisWeek,
    hasData: history.some(d => d.steps > 0),
  };
}

// ---- Habits ----

const DEFAULT_HABITS = { hydration: 0, stretch: 0, standup: 0, breathing: 0, date: '' };

export async function getHabits() {
  const raw = await AsyncStorage.getItem(HABITS_KEY);
  const today = new Date().toISOString().slice(0, 10);
  if (!raw) return { ...DEFAULT_HABITS, date: today };
  const h = JSON.parse(raw);
  if (h.date !== today) return { ...DEFAULT_HABITS, date: today };
  return h;
}

export async function tickHabit(name) {
  const current = await getHabits();
  const next = { ...current, [name]: (current[name] || 0) + 1 };
  await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(next));
  return next;
}

// ---- Reset ----

export async function clearAllActivity() {
  await AsyncStorage.multiRemove([ACTIVITY_KEY, TODAY_KEY, STREAK_KEY, HABITS_KEY]);
}
