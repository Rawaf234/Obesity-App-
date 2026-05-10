import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Ionicons } from './Icon';
import { useTheme } from '../theme/ThemeContext';
import { getHabits, tickHabit } from '../services/liveData';

const HABIT_STYLES = {
  hydration: { tintKey: 'primaryDim', colorKey: 'primary', icon: 'water', target: 8, unit: 'glasses' },
  stretch: { tintKey: 'sageDim', colorKey: 'sage', icon: 'body', target: 3, unit: 'sessions' },
  standup: { tintKey: 'butterDim', colorKey: 'accent', icon: 'walk', target: 8, unit: 'breaks' },
  breathing: { tintKey: 'lavenderDim', colorKey: 'lavender', icon: 'leaf', target: 2, unit: 'sessions' },
};

const HABIT_TITLES = {
  hydration: 'Hydration',
  stretch: 'Stretch',
  standup: 'Stand up',
  breathing: 'Breathing',
};

export default function MicroHabits() {
  const { c, radius } = useTheme();
  const [progress, setProgress] = useState({});

  useEffect(() => {
    getHabits().then(setProgress);
  }, []);

  const tick = async (id, target) => {
    const current = progress[id] || 0;
    if (current >= target) return;
    const updated = await tickHabit(id);
    setProgress(updated);
  };

  const habits = Object.keys(HABIT_STYLES);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {habits.map((id) => {
        const style = HABIT_STYLES[id];
        const done = Math.min(progress[id] || 0, style.target);
        const ratio = done / style.target;
        const tint = c[style.tintKey];
        const color = c[style.colorKey];

        return (
          <Pressable
            key={id}
            onPress={() => tick(id, style.target)}
            style={({ pressed }) => [
              styles.tile,
              {
                backgroundColor: tint,
                borderRadius: radius.lg,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View style={[styles.iconCircle, { backgroundColor: color }]}>
              <Ionicons name={style.icon} size={18} color="#fff" />
            </View>
            <Text style={{ color: c.text, fontSize: 14, fontWeight: '600', marginTop: 12 }}>
              {HABIT_TITLES[id]}
            </Text>
            <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>
              {done} / {style.target} {style.unit}
            </Text>
            <View style={[styles.track, { backgroundColor: 'rgba(0,0,0,0.06)' }]}>
              <View
                style={{
                  width: `${Math.min(ratio * 100, 100)}%`,
                  height: '100%',
                  backgroundColor: color,
                  borderRadius: 999,
                }}
              />
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 4, gap: 12 },
  tile: { width: 138, padding: 16 },
  iconCircle: {
    width: 36, height: 36, borderRadius: 999,
    alignItems: 'center', justifyContent: 'center',
  },
  track: { height: 4, borderRadius: 999, marginTop: 12, overflow: 'hidden' },
});
