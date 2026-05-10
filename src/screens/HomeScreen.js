import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl, Pressable, Modal, TextInput,
} from 'react-native';
import { Ionicons } from '../components/Icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import Card from '../components/Card';
import ActivityRing from '../components/ActivityRing';
import { BestTimeCard } from '../components/BestTimeCard';
import { WeatherStrip, DangerBanner } from '../components/WeatherStrip';
import MicroHabits from '../components/MicroHabits';
import { fetchWeather, fetchAirQuality, describeWeatherCode } from '../services/weather';
import { requestLocation, getCachedLocation } from '../services/location';
import { getProfile } from '../services/profile';
import {
  getTodayStats, addSteps, logSleep, getHistory, getStreakInfo,
} from '../services/liveData';
import {
  findBestWindows, generateDailyGoal, generateInsights,
  applyRamadanAdjustment, isRamadanLikely,
} from '../services/aiEngine';
import { format12h } from '../utils/time';

export default function HomeScreen({ navigation }) {
  const { c, radius } = useTheme();
  const [profile, setProfile] = useState(null);
  const [weather, setWeather] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [location, setLocation] = useState(null);
  const [stats, setStats] = useState(null);
  const [streak, setStreak] = useState(null);
  const [activity, setActivity] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [logModal, setLogModal] = useState(null);

  const loadAll = useCallback(async () => {
    const p = await getProfile();
    setProfile(p);

    const todayStats = await getTodayStats();
    setStats(todayStats);

    const history = await getHistory();
    setActivity(history);

    const streakData = await getStreakInfo();
    setStreak(streakData);

    let loc = await getCachedLocation();
    if (!loc) {
      const res = await requestLocation();
      if (!res.error) loc = res;
    }
    if (loc) {
      setLocation(loc);
      try {
        const [w, aq] = await Promise.all([
          fetchWeather(loc.latitude, loc.longitude),
          fetchAirQuality(loc.latitude, loc.longitude),
        ]);
        setWeather(w);
        setAirQuality(aq);
      } catch (_) {}
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  const handleAddSteps = async (amount) => {
    const updated = await addSteps(amount);
    setStats(updated);
    setLogModal(null);
    // Refresh streak in background
    getStreakInfo().then(setStreak);
    getHistory().then(setActivity);
  };

  const handleLogSleep = async (hours) => {
    const updated = await logSleep(hours);
    setStats(updated);
    setLogModal(null);
  };

  // AI outputs
  let bestWindows = [];
  let goal = null;
  let insights = [];
  let danger = null;
  if (weather) {
    bestWindows = findBestWindows(weather, airQuality, { preferredHours: [7, 8, 17, 18, 19] });
    if (isRamadanLikely(profile)) {
      const sunset = weather.daily?.sunset?.[0] ? new Date(weather.daily.sunset[0]) : null;
      bestWindows = applyRamadanAdjustment(bestWindows, sunset);
    }
    goal = generateDailyGoal({
      profile,
      sleepHours: stats?.sleepLastNight,
      weather,
      recentActivity: activity,
    });
    insights = generateInsights({ recentActivity: activity, profile, weather });

    const t = weather.current?.apparent_temperature ?? weather.current?.temperature_2m;
    const uv = weather.current?.uv_index;
    const pm = airQuality?.current?.pm2_5;
    const dust = airQuality?.current?.dust;
    if (t > 42) danger = { title: 'Extreme heat', body: `Feels like ${Math.round(t)}°C — try indoor activity.` };
    else if (uv >= 11) danger = { title: 'Extreme UV', body: 'Avoid sun between 10 AM and 4 PM.' };
    else if (dust > 250) danger = { title: 'Dust advisory', body: 'Air is dusty — go indoors.' };
    else if (pm > 75) danger = { title: 'Air quality alert', body: 'PM2.5 elevated — limit outdoor time.' };
  }

  const moveProgress = goal && stats ? Math.min(stats.steps / goal.steps, 1) : 0;
  const energyProgress = goal && stats ? Math.min(stats.activeMinutes / goal.minutes, 1) : 0;
  const mindProgress = 0;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 5) return 'Late night';
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    if (h < 21) return 'Good evening';
    return 'Evening';
  };

  const isNewUser = !streak?.hasData && (stats?.steps || 0) === 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.textTertiary, fontSize: 13 }}>{greeting()}</Text>
            <Text style={{ color: c.text, fontSize: 28, fontWeight: '500', marginTop: 2, letterSpacing: -0.5 }}>
              {profile?.name || 'there'} <Text style={{ fontWeight: '300' }}>👋</Text>
            </Text>
            {location?.city && (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                <Ionicons name="location" size={11} color={c.primary} />
                <Text style={{ color: c.textSecondary, fontSize: 12, marginLeft: 4 }}>
                  {location.city}
                  {weather?.current && ` · ${describeWeatherCode(weather.current.weather_code, weather.current.is_day).text}`}
                </Text>
              </View>
            )}
          </View>
          <Pressable onPress={() => navigation.navigate('Profile')}>
            <View style={[styles.avatar, { backgroundColor: c.primary }]}>
              <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>
                {(profile?.name || 'A').charAt(0).toUpperCase()}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Welcome card for new users */}
        {isNewUser && (
          <Card tint="sage" style={{ marginTop: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 32 }}>🌱</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: c.text, fontWeight: '600', fontSize: 15 }}>
                  Welcome to Aura
                </Text>
                <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 }}>
                  Log your first activity to start tracking. As you build a few days of data, Aura will learn your rhythm.
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Streak banner — only show if there's data */}
        {!isNewUser && streak?.currentStreak > 0 && (
          <View style={[styles.streakBanner, { backgroundColor: c.accentDim, borderRadius: radius.md }]}>
            <Text style={{ fontSize: 16 }}>🔥</Text>
            <Text style={{ color: c.text, fontSize: 13, marginLeft: 8 }}>
              <Text style={{ fontWeight: '600' }}>{streak.currentStreak} day streak</Text>
              <Text style={{ color: c.textSecondary }}> · {streak.consistency}% consistent this week</Text>
            </Text>
          </View>
        )}

        {/* Danger banner */}
        <DangerBanner alert={danger} />

        {/* Best time hero */}
        {bestWindows[0] && (
          <BestTimeCard
            window={bestWindows[0]}
            onStart={() => navigation.navigate('Weather')}
          />
        )}

        {/* Activity ring */}
        <Card style={{ marginTop: 16, alignItems: 'center', paddingVertical: 24 }}>
          <Text style={{ color: c.textTertiary, fontSize: 11, letterSpacing: 2, fontWeight: '600' }}>
            TODAY · {new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })}
          </Text>

          <View style={{ marginTop: 16 }}>
            <ActivityRing
              size={210}
              progress={{ move: moveProgress, energy: energyProgress, mind: mindProgress }}
              centerLabel="Steps"
              centerValue={stats ? stats.steps.toLocaleString() : '0'}
              centerSub={goal ? `of ${goal.steps.toLocaleString()}` : ''}
            />
          </View>

          <View style={styles.ringLegend}>
            <LegendItem color={c.moveRing} label="Steps" value={stats?.steps?.toLocaleString() ?? '0'} sub={`of ${goal?.steps?.toLocaleString() ?? '—'}`} />
            <LegendItem color={c.energyRing} label="Active" value={`${stats?.activeMinutes ?? 0}`} sub={`of ${goal?.minutes ?? '—'} min`} />
            <LegendItem color={c.mindRing} label="Sleep" value={stats?.sleepLastNight ? `${stats.sleepLastNight}h` : '—'} sub="last night" />
          </View>

          {/* Quick log buttons */}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18, width: '100%' }}>
            <Pressable
              onPress={() => setLogModal('steps')}
              style={({ pressed }) => [styles.logBtn, { backgroundColor: c.primary, opacity: pressed ? 0.85 : 1 }]}
            >
              <Ionicons name="footsteps" size={14} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600', marginLeft: 6 }}>Log steps</Text>
            </Pressable>
            <Pressable
              onPress={() => setLogModal('sleep')}
              style={({ pressed }) => [styles.logBtnSecondary, { backgroundColor: c.lavenderDim, opacity: pressed ? 0.85 : 1 }]}
            >
              <Ionicons name="moon" size={14} color={c.lavender} />
              <Text style={{ color: c.text, fontSize: 13, fontWeight: '600', marginLeft: 6 }}>Log sleep</Text>
            </Pressable>
          </View>

          {goal?.adjustments?.length > 0 && (
            <View style={{ marginTop: 14, paddingHorizontal: 8 }}>
              <Text style={{ color: c.primary, fontSize: 12, fontStyle: 'italic', textAlign: 'center' }}>
                ✨ {goal.adjustments[0]}
              </Text>
            </View>
          )}
        </Card>

        {/* Mini stats — only when there's data */}
        {stats && stats.steps > 0 && (
          <View style={styles.miniGrid}>
            <MiniCard icon="flame" color={c.accent} label="Calories" value={`${stats.calories}`} unit="kcal" tint="accent" />
            <MiniCard icon="footsteps" color={c.primary} label="Distance" value={`${stats.distance}`} unit="km" tint="primary" />
            <MiniCard icon="walk" color={c.sage} label="Active" value={`${stats.activeMinutes}`} unit="min" tint="sage" />
            <MiniCard icon="moon" color={c.lavender} label="Sleep" value={stats.sleepLastNight ? `${stats.sleepLastNight}` : '—'} unit="hrs" tint="lavender" />
          </View>
        )}

        {/* Conditions */}
        <View style={{ marginTop: 20 }}>
          <SectionLabel>Conditions now</SectionLabel>
          <WeatherStrip current={weather?.current} airQuality={airQuality} />
        </View>

        {/* Insight */}
        {insights[0] && (
          <Card tint="sage" style={{ marginTop: 16, flexDirection: 'row', alignItems: 'flex-start' }}>
            <View style={[styles.insightIcon, { backgroundColor: c.sage }]}>
              <Text style={{ fontSize: 14 }}>✨</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ color: c.textTertiary, fontSize: 11, letterSpacing: 1.5, fontWeight: '600' }}>
                INSIGHT
              </Text>
              <Text style={{ color: c.text, fontSize: 14, lineHeight: 21, marginTop: 4 }}>
                {insights[0]}
              </Text>
            </View>
          </Card>
        )}

        {/* Habits */}
        <View style={{ marginTop: 20 }}>
          <SectionLabel>Daily small habits</SectionLabel>
          <MicroHabits />
        </View>

        {/* Top windows */}
        {bestWindows.length > 0 && (
          <View style={{ marginTop: 24 }}>
            <SectionLabel>Recommended windows</SectionLabel>
            <Card padded={false} style={{ overflow: 'hidden' }}>
              {bestWindows.map((w, i) => (
                <View key={i} style={[styles.windowRow, i < bestWindows.length - 1 && { borderBottomColor: c.border, borderBottomWidth: 1 }]}>
                  <View style={[styles.rankBadge, { backgroundColor: i === 0 ? c.primary : c.surfaceTinted }]}>
                    <Text style={{ color: i === 0 ? '#fff' : c.textSecondary, fontSize: 12, fontWeight: '600' }}>
                      {i + 1}
                    </Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>
                      {format12h(w.time)}
                    </Text>
                    <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>
                      {Math.round(w.temperature)}°C · UV {Math.round(w.uv)}
                      {w.reasons.length > 0 && ` · ${w.reasons.slice(0, 2).join(', ')}`}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ color: w.score >= 75 ? c.success : w.score >= 50 ? c.warning : c.danger, fontSize: 22, fontWeight: '500' }}>
                      {w.score}
                    </Text>
                    <Text style={{ color: c.textTertiary, fontSize: 9, letterSpacing: 1 }}>SCORE</Text>
                  </View>
                </View>
              ))}
            </Card>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      <LogModal
        visible={!!logModal}
        type={logModal}
        onClose={() => setLogModal(null)}
        onSubmit={(value) => {
          if (logModal === 'steps') handleAddSteps(value);
          else if (logModal === 'sleep') handleLogSleep(value);
        }}
      />
    </SafeAreaView>
  );
}

function LogModal({ visible, type, onClose, onSubmit }) {
  const { c, radius } = useTheme();
  const [val, setVal] = useState('');

  useEffect(() => { if (!visible) setVal(''); }, [visible]);

  if (!visible) return null;

  const isSteps = type === 'steps';
  const presets = isSteps ? [500, 1000, 2500, 5000] : [6, 7, 8, 9];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' }}>
        <Pressable onPress={(e) => e.stopPropagation()} style={{ backgroundColor: c.bg, borderRadius: 20, padding: 22, width: '85%', maxWidth: 400 }}>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '600' }}>
            {isSteps ? 'Log steps' : 'Log sleep'}
          </Text>
          <Text style={{ color: c.textSecondary, fontSize: 13, marginTop: 4 }}>
            {isSteps ? 'How many steps to add?' : 'Hours slept last night'}
          </Text>

          <TextInput
            value={val}
            onChangeText={(t) => setVal(t.replace(isSteps ? /[^0-9]/g : /[^0-9.]/g, ''))}
            keyboardType={isSteps ? 'number-pad' : 'decimal-pad'}
            placeholder={isSteps ? '2500' : '7.5'}
            placeholderTextColor={c.textTertiary}
            style={{
              backgroundColor: c.surface,
              borderRadius: 12,
              padding: 14,
              fontSize: 18,
              color: c.text,
              marginTop: 16,
            }}
          />

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            {presets.map((p) => (
              <Pressable
                key={p}
                onPress={() => setVal(String(p))}
                style={{
                  flex: 1,
                  backgroundColor: c.primaryDim,
                  paddingVertical: 10,
                  borderRadius: 999,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: c.primary, fontSize: 13, fontWeight: '600' }}>
                  {isSteps ? (p >= 1000 ? `${p / 1000}k` : p) : `${p}h`}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
            <Pressable onPress={onClose} style={{ flex: 1, padding: 14, borderRadius: 999, alignItems: 'center', backgroundColor: c.surfaceTinted }}>
              <Text style={{ color: c.text, fontWeight: '600' }}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                const num = parseFloat(val);
                if (!isNaN(num) && num > 0) onSubmit(num);
              }}
              style={{ flex: 1, padding: 14, borderRadius: 999, alignItems: 'center', backgroundColor: c.primary }}
            >
              <Text style={{ color: '#fff', fontWeight: '600' }}>Save</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function SectionLabel({ children }) {
  const { c } = useTheme();
  return (
    <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 12 }}>
      {children}
    </Text>
  );
}

function LegendItem({ color, label, value, sub }) {
  const { c } = useTheme();
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color, marginRight: 6 }} />
        <Text style={{ color: c.textSecondary, fontSize: 11, fontWeight: '500' }}>{label}</Text>
      </View>
      <Text style={{ color: c.text, fontSize: 15, fontWeight: '600', marginTop: 4 }}>{value}</Text>
      <Text style={{ color: c.textTertiary, fontSize: 10 }}>{sub}</Text>
    </View>
  );
}

function MiniCard({ icon, color, label, value, unit, tint }) {
  const { c } = useTheme();
  return (
    <Card tint={tint} style={{ flexBasis: '47%', flexGrow: 1, padding: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{
          width: 28, height: 28, borderRadius: 999, backgroundColor: color,
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Ionicons name={icon} size={14} color="#fff" />
        </View>
        <Text style={{ color: c.textSecondary, fontSize: 11, marginLeft: 8, fontWeight: '500' }}>
          {label}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 10 }}>
        <Text style={{ color: c.text, fontSize: 22, fontWeight: '500' }}>{value}</Text>
        <Text style={{ color: c.textSecondary, fontSize: 12, marginLeft: 4 }}>{unit}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingTop: 8 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    paddingTop: 4,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 999,
    alignItems: 'center', justifyContent: 'center',
  },
  streakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginTop: 10,
    marginBottom: 14,
  },
  ringLegend: {
    flexDirection: 'row',
    marginTop: 18,
    width: '100%',
    paddingHorizontal: 10,
  },
  miniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  insightIcon: {
    width: 28, height: 28, borderRadius: 999,
    alignItems: 'center', justifyContent: 'center',
  },
  windowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  rankBadge: {
    width: 28, height: 28, borderRadius: 999,
    alignItems: 'center', justifyContent: 'center',
  },
  logBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 999,
  },
  logBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 999,
  },
});
