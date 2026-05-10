import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

/**
 * Pure React Native activity ring — no SVG.
 * Uses border + overflow trick for arc-like appearance.
 */
export default function ActivityRing({
  size = 200,
  progress = { move: 0.6, energy: 0.4, mind: 0.8 },
  centerLabel,
  centerValue,
  centerSub,
}) {
  const { c } = useTheme();
  const strokeW = 12;
  const gap = 8;

  const rings = [
    { r: size / 2, color: c.moveRing, value: progress.move },
    { r: size / 2 - strokeW - gap, color: c.energyRing, value: progress.energy },
    { r: size / 2 - (strokeW + gap) * 2, color: c.mindRing, value: progress.mind },
  ];

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      {rings.map((ring, idx) => {
        const d = ring.r * 2;
        const pct = Math.min(ring.value, 1);
        return (
          <View key={idx} style={{
            position: 'absolute',
            width: d,
            height: d,
            borderRadius: ring.r,
            borderWidth: strokeW,
            borderColor: ring.color,
            opacity: 0.18,
          }} />
        );
      })}
      {rings.map((ring, idx) => {
        const d = ring.r * 2;
        const pct = Math.min(ring.value, 1);
        // Show filled ring using opacity on top of track
        return (
          <View key={`f-${idx}`} style={{
            position: 'absolute',
            width: d,
            height: d,
            borderRadius: ring.r,
            borderWidth: strokeW,
            borderColor: ring.color,
            borderTopColor: pct < 0.25 ? 'transparent' : ring.color,
            borderRightColor: pct < 0.5 ? 'transparent' : ring.color,
            borderBottomColor: pct < 0.75 ? 'transparent' : ring.color,
            borderLeftColor: pct < 1 ? 'transparent' : ring.color,
            transform: [{ rotate: '-90deg' }],
          }} />
        );
      })}

      {/* Center text */}
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        {centerLabel && (
          <Text style={{ color: c.textTertiary, fontSize: 10, letterSpacing: 2, fontWeight: '600' }}>
            {centerLabel.toUpperCase()}
          </Text>
        )}
        <Text style={{ color: c.text, fontSize: 34, fontWeight: '300', marginTop: 2, letterSpacing: -0.5 }}>
          {centerValue || `${Math.round(progress.move * 100)}%`}
        </Text>
        {centerSub && (
          <Text style={{ color: c.textSecondary, fontSize: 11, marginTop: 2 }}>
            {centerSub}
          </Text>
        )}
      </View>
    </View>
  );
}
