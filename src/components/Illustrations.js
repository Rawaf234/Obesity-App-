import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

// All illustrations use emoji + styled Views — zero SVG, works everywhere

export function SunIllustration({ size = 80 }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.75 }}>🌤️</Text>
    </View>
  );
}

export function CloudIllustration({ size = 60 }) {
  const { c } = useTheme();
  return (
    <View style={{ width: size, height: size * 0.65, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.65, opacity: 0.4 }}>☁️</Text>
    </View>
  );
}

export function LeafIllustration({ size = 40 }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.8 }}>🌿</Text>
    </View>
  );
}

export function MoonIllustration({ size = 60 }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.7 }}>🌙</Text>
    </View>
  );
}

export function DropIllustration({ size = 24 }) {
  return <Text style={{ fontSize: size }}>💧</Text>;
}

export function WalkerIllustration({ size = 60 }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.7 }}>🚶</Text>
    </View>
  );
}

// Decorative wave banner — pure View gradient simulation
export function WaveBg({ color }) {
  const { c } = useTheme();
  return (
    <View style={{
      height: 80,
      backgroundColor: color || c.primaryDimmer,
      borderBottomLeftRadius: 80,
      borderBottomRightRadius: 80,
    }} />
  );
}
