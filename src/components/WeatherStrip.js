import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from './Icon';
import { useTheme } from '../theme/ThemeContext';

export function WeatherStrip({ current, airQuality }) {
  const { c, radius } = useTheme();
  if (!current) return null;

  const items = [
    { label: 'Temp', value: `${Math.round(current.temperature_2m)}°`, icon: 'thermometer-outline', tint: c.blushDim, color: c.blush },
    { label: 'Feels', value: `${Math.round(current.apparent_temperature)}°`, icon: 'flame-outline', tint: c.accentDim, color: c.accent },
    { label: 'UV', value: Math.round(current.uv_index), icon: 'sunny-outline', tint: c.butterDim, color: '#C99A2D' },
    { label: 'Humidity', value: `${current.relative_humidity_2m}%`, icon: 'water-outline', tint: c.primaryDim, color: c.primary },
    { label: 'Wind', value: `${Math.round(current.wind_speed_10m)}`, icon: 'speedometer-outline', tint: c.sageDim, color: c.sage },
  ];

  if (airQuality?.current?.pm2_5 != null) {
    items.push({ label: 'PM2.5', value: Math.round(airQuality.current.pm2_5), icon: 'leaf-outline', tint: c.lavenderDim, color: c.lavender });
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
      {items.map((item, i) => (
        <View
          key={i}
          style={[styles.chip, { backgroundColor: item.tint, borderRadius: radius.lg }]}
        >
          <Ionicons name={item.icon} size={14} color={item.color} />
          <View style={{ marginLeft: 8 }}>
            <Text style={{ color: c.textSecondary, fontSize: 10, letterSpacing: 0.5 }}>
              {item.label.toUpperCase()}
            </Text>
            <Text style={{ color: c.text, fontSize: 14, fontWeight: '600', marginTop: 1 }}>
              {item.value}
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

export function DangerBanner({ alert }) {
  const { c, radius } = useTheme();
  if (!alert) return null;

  return (
    <View
      style={{
        backgroundColor: c.dangerDim,
        borderRadius: radius.lg,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
      }}
    >
      <View style={{
        width: 36, height: 36, borderRadius: 999,
        backgroundColor: c.danger,
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Ionicons name="warning" size={18} color="#fff" />
      </View>
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={{ color: c.danger, fontWeight: '600', fontSize: 13 }}>{alert.title}</Text>
        <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>{alert.body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    paddingVertical: 4,
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 88,
  },
});
