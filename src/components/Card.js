import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export default function Card({ children, style, padded = true, tint }) {
  const { c, radius, mode } = useTheme();

  const bg = {
    primary: c.primaryDim,
    sage: c.sageDim,
    accent: c.accentDim,
    blush: c.blushDim,
    lavender: c.lavenderDim,
    butter: c.butterDim,
    warm: c.bgWarm,
    surface: c.surface,
  }[tint] || c.surface;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: bg,
          borderRadius: radius.lg,
          padding: padded ? 18 : 0,
          // Soft shadow on light mode, subtle on dark
          ...(mode === 'light' ? styles.shadowLight : styles.shadowDark),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {},
  shadowLight: Platform.select({
    ios: {
      shadowColor: '#1F2937',
      shadowOpacity: 0.04,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    android: { elevation: 1 },
    default: {},
  }),
  shadowDark: {},
});
