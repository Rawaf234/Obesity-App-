import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '../components/Icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import Card from '../components/Card';
import { fetchWeather, fetchAirQuality } from '../services/weather';
import { getCachedLocation } from '../services/location';
import { getProfile } from '../services/profile';
import { getTodayStats, getHistory } from '../services/liveData';
import {
  findBestWindows, generateDailyGoal, isRamadanLikely, applyRamadanAdjustment,
} from '../services/aiEngine';
import { hourTo12 } from '../utils/time';

const SAMPLE_PLAN = [
  { time: 7, title: 'Morning stretch', desc: 'Wake up the body, 5 minutes', icon: 'sunny', color: 'butter' },
  { time: 9, title: 'Mindful breathing', desc: '4-7-8 pattern, calms morning rush', icon: 'leaf', color: 'sage' },
  { time: 12, title: 'Midday walk', desc: '10-15 min to break the sit', icon: 'walk', color: 'primary' },
  { time: 18, title: 'Main activity', desc: 'Your best window today', icon: 'flash', color: 'accent' },
  { time: 21, title: 'Wind-down', desc: 'Light stretching before bed', icon: 'moon', color: 'lavender' },
];

const MEALS = [
  { time: '7:30 AM', title: 'Breakfast', desc: 'Protein + complex carbs', icon: 'sunny' },
  { time: '12:30 PM', title: 'Lunch', desc: 'Veggies + lean protein', icon: 'restaurant' },
  { time: '4:00 PM', title: 'Snack', desc: 'Fruit or nuts', icon: 'leaf' },
  { time: '7:00 PM', title: 'Dinner', desc: 'Light, before sunset', icon: 'moon' },
];

export default function TodayScreen() {
  const { c, radius } = useTheme();
  const [windows, setWindows] = useState([]);
  const [goal, setGoal] = useState(null);
  const [profile, setProfile] = useState(null);
  const [weather, setWeather] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const p = await getProfile();
      setProfile(p);
      const todayStats = await getTodayStats();
      setStats(todayStats);
      const acts = await getHistory();
      const loc = await getCachedLocation();
      let w = null;
      if (loc) {
        try {
          const [weatherData, aq] = await Promise.all([
            fetchWeather(loc.latitude, loc.longitude),
            fetchAirQuality(loc.latitude, loc.longitude),
          ]);
          w = weatherData;
          setWeather(w);
          let wins = findBestWindows(w, aq, { preferredHours: [7, 8, 17, 18, 19] });
          if (isRamadanLikely(p)) {
            const sunset = w.daily?.sunset?.[0] ? new Date(w.daily.sunset[0]) : null;
            wins = applyRamadanAdjustment(wins, sunset);
          }
          setWindows(wins);
        } catch (_) {}
      }
      setGoal(generateDailyGoal({
        profile: p,
        sleepHours: todayStats?.sleepLastNight,
        weather: w,
        recentActivity: acts,
      }));
    })();
  }, []);

  const stepsProgress = goal && stats ? Math.min(stats.steps / goal.steps, 1) : 0;
  const minutesProgress = goal && stats ? Math.min(stats.activeMinutes / goal.minutes, 1) : 0;
  const calProgress = goal && stats ? Math.min(stats.calories / goal.calories, 1) : 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={{ color: c.textTertiary, fontSize: 12, fontWeight: '600' }}>
          TODAY · {new Date().toLocaleDateString([], { weekday: 'long' })}
        </Text>
        <Text style={{ color: c.text, fontSize: 28, fontWeight: '500', marginTop: 4, letterSpacing: -0.5 }}>
          Your plan
        </Text>

        {goal && stats && (
          <Card tint="primary" style={{ marginTop: 16 }}>
            <Text style={{ color: c.primaryDeep, fontSize: 11, letterSpacing: 2, fontWeight: '600' }}>
              TODAY'S GOAL
            </Text>
            <View style={{ marginTop: 14 }}>
              <ProgressRow label="Steps" value={stats.steps.toLocaleString()} target={goal.steps.toLocaleString()} progress={stepsProgress} color={c.primary} />
              <ProgressRow label="Active min" value={stats.activeMinutes} target={goal.minutes} progress={minutesProgress} color={c.accent} />
              <ProgressRow label="Calories" value={stats.calories} target={goal.calories} progress={calProgress} color={c.sage} />
            </View>
            {goal.adjustments?.length > 0 && (
              <View style={{ marginTop: 12, padding: 10, backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 10, flexDirection: 'row' }}>
                <Ionicons name="information-circle" size={16} color={c.primaryDeep} />
                <Text style={{ color: c.text, fontSize: 12, marginLeft: 8, flex: 1 }}>
                  {goal.adjustments[0]}
                </Text>
              </View>
            )}
          </Card>
        )}

        <Text style={[styles.sectionTitle, { color: c.text, marginTop: 28 }]}>
          Today's rhythm
        </Text>
        <View style={{ marginTop: 12 }}>
          {SAMPLE_PLAN.map((s, i) => {
            const now = new Date().getHours();
            const done = s.time < now;
            const tintColor = c[s.color] || c.primary;
            const tintBg = {
              butter: c.butterDim, sage: c.sageDim, primary: c.primaryDim,
              accent: c.accentDim, lavender: c.lavenderDim,
            }[s.color] || c.primaryDim;

            return (
              <View key={i} style={styles.tlRow}>
                <View style={styles.tlLeft}>
                  <Text style={{ color: c.text, fontSize: 13, fontWeight: '600' }}>
                    {hourTo12(s.time)}
                  </Text>
                </View>
                <View style={styles.tlDotCol}>
                  <View style={[styles.tlDot, {
                    backgroundColor: done ? c.primary : c.bg,
                    borderColor: tintColor,
                  }]}>
                    {done && <Text style={{ color: '#fff', fontSize: 10 }}>✓</Text>}
                  </View>
                  {i < SAMPLE_PLAN.length - 1 && <View style={[styles.tlLine, { backgroundColor: c.border }]} />}
                </View>
                <View style={[styles.tlCard, { backgroundColor: tintBg, borderRadius: radius.md }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={[styles.tlIcon, { backgroundColor: tintColor }]}>
                      <Ionicons name={s.icon} size={14} color="#fff" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>{s.title}</Text>
                      <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>{s.desc}</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: c.text, marginTop: 28 }]}>
          Eating rhythm
        </Text>
        <Text style={{ color: c.textSecondary, fontSize: 13, marginTop: 4, lineHeight: 20 }}>
          Suggested timing — not a strict diet. Listen to your body.
        </Text>
        <View style={{ marginTop: 14, gap: 10 }}>
          {MEALS.map((m, i) => (
            <Card key={i} style={{ flexDirection: 'row', alignItems: 'center', padding: 14 }}>
              <View style={{
                width: 38, height: 38, borderRadius: 999,
                backgroundColor: c.sageDim, alignItems: 'center', justifyContent: 'center',
              }}>
                <Ionicons name={m.icon} size={18} color={c.sage} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: c.text, fontWeight: '600' }}>{m.title}</Text>
                <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>{m.desc}</Text>
              </View>
              <Text style={{ color: c.primary, fontSize: 13, fontWeight: '600' }}>{m.time}</Text>
            </Card>
          ))}
        </View>

        {weather?.current?.temperature_2m > 38 && (
          <View style={{ marginTop: 28 }}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>
              Indoor alternatives
            </Text>
            <Text style={{ color: c.textSecondary, fontSize: 13, marginTop: 4, lineHeight: 20 }}>
              It's too hot for outdoor activity right now. Try one of these instead.
            </Text>
            <View style={{ marginTop: 14, gap: 10 }}>
              <IndoorOption tint="primary" title="Mall walking" desc="Climate-controlled · 30-45 min" icon="storefront" />
              <IndoorOption tint="sage" title="Treadmill session" desc="Adjustable pace · 20 min" icon="walk" />
              <IndoorOption tint="accent" title="Home workout" desc="Bodyweight circuit · 15 min" icon="home" />
              <IndoorOption tint="lavender" title="Stretch routine" desc="Gentle mobility · 10 min" icon="body" />
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function ProgressRow({ label, value, target, progress, color }) {
  const { c } = useTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '500' }}>{label}</Text>
        <Text style={{ color: c.text, fontSize: 13 }}>
          <Text style={{ fontWeight: '600' }}>{value}</Text>
          <Text style={{ color: c.textTertiary }}> / {target}</Text>
        </Text>
      </View>
      <View style={{ height: 6, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 999, marginTop: 6, overflow: 'hidden' }}>
        <View style={{ width: `${Math.min(progress * 100, 100)}%`, height: '100%', backgroundColor: color, borderRadius: 999 }} />
      </View>
    </View>
  );
}

function IndoorOption({ title, desc, icon, tint }) {
  const { c, radius } = useTheme();
  const tintColor = c[tint] || c.primary;
  const tintBg = { primary: c.primaryDim, sage: c.sageDim, accent: c.accentDim, lavender: c.lavenderDim }[tint] || c.primaryDim;
  return (
    <Pressable style={({ pressed }) => [{
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: tintBg, borderRadius: radius.md, padding: 14,
      opacity: pressed ? 0.85 : 1,
    }]}>
      <View style={{ width: 38, height: 38, borderRadius: 999, backgroundColor: tintColor, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color="#fff" />
      </View>
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={{ color: c.text, fontWeight: '600' }}>{title}</Text>
        <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>{desc}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={c.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingTop: 8 },
  sectionTitle: { fontSize: 19, fontWeight: '600', letterSpacing: -0.3 },
  tlRow: { flexDirection: 'row', marginBottom: 4 },
  tlLeft: { width: 76, paddingTop: 12 },
  tlDotCol: { alignItems: 'center', width: 24 },
  tlDot: {
    width: 16, height: 16, borderRadius: 999,
    borderWidth: 2,
    marginTop: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  tlLine: { width: 2, flex: 1, marginTop: 4 },
  tlCard: { flex: 1, padding: 12, marginBottom: 12 },
  tlIcon: {
    width: 28, height: 28, borderRadius: 999,
    alignItems: 'center', justifyContent: 'center',
  },
});
