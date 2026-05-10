import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '../components/Icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import Card from '../components/Card';
import { getHistory, getStreakInfo } from '../services/liveData';

export default function InsightsScreen() {
  const { c } = useTheme();
  const [activity, setActivity] = useState([]);
  const [streak, setStreak] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getHistory(), getStreakInfo()]).then(([h, s]) => {
      setActivity(h);
      setStreak(s);
      setLoading(false);
    });
  }, []);

  const last7 = activity.slice(-7);
  const totalSteps = last7.reduce((s, d) => s + (d.steps || 0), 0);
  const avgSteps = last7.length ? Math.round(totalSteps / last7.length) : 0;
  const sleepEntries = last7.filter(d => d.sleepHours);
  const avgSleep = sleepEntries.length
    ? (sleepEntries.reduce((s, d) => s + d.sleepHours, 0) / sleepEntries.length).toFixed(1)
    : null;
  const totalKm = (totalSteps * 0.0007).toFixed(1);

  const isEmpty = !loading && (!streak?.hasData);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={{ color: c.textTertiary, fontSize: 12, fontWeight: '600' }}>INSIGHTS</Text>
        <Text style={{ color: c.text, fontSize: 28, fontWeight: '500', marginTop: 4, letterSpacing: -0.5 }}>
          This week
        </Text>

        {isEmpty ? (
          <Card style={{ marginTop: 24, alignItems: 'center', paddingVertical: 36 }}>
            <Text style={{ fontSize: 48 }}>📊</Text>
            <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', marginTop: 12 }}>
              No data yet
            </Text>
            <Text style={{ color: c.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 8, paddingHorizontal: 20, lineHeight: 19 }}>
              Log some steps from the Home screen to start seeing your patterns. After a few days, Aura will show trends, energy peaks, and weekly progress.
            </Text>
          </Card>
        ) : (
          <>
            {/* Big highlight */}
            <Card tint="primary" style={{ marginTop: 18 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.primaryDeep, fontSize: 11, letterSpacing: 2, fontWeight: '600' }}>
                    7-DAY TOTAL
                  </Text>
                  <Text style={{ color: c.text, fontSize: 38, fontWeight: '500', marginTop: 4, letterSpacing: -0.5 }}>
                    {totalSteps.toLocaleString()}
                  </Text>
                  <Text style={{ color: c.textSecondary, fontSize: 13 }}>steps · {totalKm} km</Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <View style={{
                    width: 56, height: 56, borderRadius: 999,
                    backgroundColor: c.primary,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Ionicons name="trending-up" size={26} color="#fff" />
                  </View>
                </View>
              </View>
            </Card>

            <View style={styles.statGrid}>
              <StatCard tint="sage" icon="walk" label="Avg steps" value={avgSteps.toLocaleString()} />
              <StatCard tint="accent" icon="flame" label="Streak" value={`${streak?.currentStreak || 0} days`} />
              <StatCard tint="lavender" icon="moon" label="Avg sleep" value={avgSleep ? `${avgSleep} h` : '—'} />
              <StatCard tint="blush" icon="checkmark-done" label="Active days" value={`${streak?.weekActiveDays || 0}/7`} />
            </View>

            <Text style={[styles.sectionTitle, { color: c.text }]}>Daily activity</Text>
            <Card style={{ marginTop: 12 }}>
              <BarChart data={last7} />
            </Card>

            {avgSleep && (
              <>
                <Text style={[styles.sectionTitle, { color: c.text, marginTop: 24 }]}>
                  Sleep & movement
                </Text>
                <Card tint="lavender" style={{ marginTop: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                    <View style={{ width: 40, height: 40, borderRadius: 999, backgroundColor: c.lavender, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="bulb" size={18} color="#fff" />
                    </View>
                    <Text style={{ color: c.text, fontSize: 14, marginLeft: 12, flex: 1, lineHeight: 21 }}>
                      You're averaging <Text style={{ fontWeight: '600' }}>{avgSleep} hours</Text> of sleep this week. Aim for at least 7 hours to support recovery and energy.
                    </Text>
                  </View>
                </Card>
              </>
            )}

            <Text style={[styles.sectionTitle, { color: c.text, marginTop: 24 }]}>Milestones</Text>
            <View style={{ marginTop: 12, gap: 10 }}>
              <Milestone tint="primary" icon="trophy" title="First week" desc={`${streak?.weekActiveDays || 0} of 7 active days`} progress={(streak?.weekActiveDays || 0) / 7} />
              <Milestone tint="sage" icon="map" title="50 km walked" desc={`${totalKm} km this week`} progress={Math.min(parseFloat(totalKm) / 50, 1)} />
              <Milestone tint="accent" icon="flame" title="Streak goal" desc={`${streak?.currentStreak || 0} of 30 days`} progress={(streak?.currentStreak || 0) / 30} />
            </View>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function BarChart({ data }) {
  const { c } = useTheme();
  const max = Math.max(...data.map(d => d.steps || 0), 1);
  const chartH = 160;

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: chartH, gap: 6 }}>
        {data.map((d, i) => {
          const pct = (d.steps || 0) / max;
          const isToday = i === data.length - 1;
          return (
            <View key={i} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ color: c.text, fontSize: 10, fontWeight: '600', marginBottom: 4 }}>
                {(d.steps && (isToday || pct > 0.3)) ? (d.steps >= 1000 ? `${(d.steps/1000).toFixed(1)}k` : d.steps) : ''}
              </Text>
              <View style={{
                width: '100%',
                height: Math.max(2, pct * (chartH - 40)),
                backgroundColor: c.primary,
                opacity: isToday ? 1 : (d.steps > 0 ? 0.45 : 0.15),
                borderRadius: 6,
              }} />
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', marginTop: 8, gap: 6 }}>
        {data.map((d, i) => (
          <Text key={i} style={{ flex: 1, textAlign: 'center', color: c.textTertiary, fontSize: 10, fontWeight: '600' }}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

function StatCard({ tint, icon, label, value }) {
  const { c } = useTheme();
  const tintColor = c[tint] || c.primary;
  return (
    <Card tint={tint} style={{ flexBasis: '47%', flexGrow: 1, padding: 16 }}>
      <View style={{ width: 32, height: 32, borderRadius: 999, backgroundColor: tintColor, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={16} color="#fff" />
      </View>
      <Text style={{ color: c.text, fontSize: 22, fontWeight: '600', marginTop: 12, letterSpacing: -0.3 }}>{value}</Text>
      <Text style={{ color: c.textSecondary, fontSize: 11, marginTop: 4, fontWeight: '500' }}>{label}</Text>
    </Card>
  );
}

function Milestone({ tint, icon, title, desc, progress }) {
  const { c } = useTheme();
  const tintColor = c[tint] || c.primary;
  return (
    <Card tint={tint} style={{ flexDirection: 'row', alignItems: 'center', padding: 14 }}>
      <View style={{ width: 40, height: 40, borderRadius: 999, backgroundColor: tintColor, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color="#fff" />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>{title}</Text>
          <Text style={{ color: tintColor, fontSize: 12, fontWeight: '600' }}>{Math.round(progress * 100)}%</Text>
        </View>
        <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>{desc}</Text>
        <View style={{ marginTop: 8, height: 4, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 999, overflow: 'hidden' }}>
          <View style={{ width: `${Math.min(progress * 100, 100)}%`, height: '100%', backgroundColor: tintColor }} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingTop: 8 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 },
  sectionTitle: { fontSize: 19, fontWeight: '600', marginTop: 28, letterSpacing: -0.3 },
});
