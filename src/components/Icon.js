// Icon shim — replaces @expo/vector-icons with emoji for web compatibility
import React from 'react';
import { Text } from 'react-native';

const ICON_MAP = {
  // Navigation
  'home': '🏠', 'home-outline': '🏠',
  'calendar': '📅', 'calendar-outline': '📅',
  'compass': '🧭', 'compass-outline': '🧭',
  'analytics': '📊', 'analytics-outline': '📊',
  'person': '👤', 'person-outline': '👤',

  // Activity
  'walk': '🚶', 'walk-outline': '🚶',
  'flame': '🔥', 'flame-outline': '🔥',
  'heart': '❤️', 'heart-outline': '🤍',
  'flash': '⚡', 'flash-outline': '⚡',
  'footsteps': '👣', 'footsteps-outline': '👣',
  'body': '🧘', 'body-outline': '🧘',
  'leaf': '🍃', 'leaf-outline': '🍃',
  'water': '💧', 'water-outline': '💧',

  // Weather
  'sunny': '☀️', 'sunny-outline': '☀️',
  'moon': '🌙', 'moon-outline': '🌙',
  'thermometer': '🌡️', 'thermometer-outline': '🌡️',
  'speedometer': '🌬️', 'speedometer-outline': '🌬️',
  'cloud': '☁️', 'cloud-outline': '☁️',
  'cloudy': '☁️', 'cloudy-outline': '☁️',
  'rainy': '🌧️', 'rainy-outline': '🌧️',
  'snow': '❄️', 'snow-outline': '❄️',
  'thunderstorm': '⛈️', 'thunderstorm-outline': '⛈️',
  'sparkles': '✨', 'sparkles-outline': '✨',
  'bulb': '💡', 'bulb-outline': '💡',

  // Places
  'location': '📍', 'location-outline': '📍',
  'business': '🏛️', 'business-outline': '🏛️',
  'storefront': '🏬', 'storefront-outline': '🏬',
  'home-sharp': '🏠',
  'triangle': '⛰️', 'triangle-outline': '⛰️',

  // Status / nav
  'checkmark': '✓', 'checkmark-outline': '✓',
  'checkmark-done': '✅', 'checkmark-done-outline': '✅',
  'checkmark-circle': '✅',
  'close': '✕',
  'chevron-forward': '›',
  'chevron-back': '‹',
  'arrow-forward': '→',
  'arrow-back': '←',
  'play': '▶',
  'pause': '⏸',

  // Profile / system
  'bed': '🛏️', 'bed-outline': '🛏️',
  'cellular': '📶', 'cellular-outline': '📶',
  'phone-portrait': '📱', 'phone-portrait-outline': '📱',
  'notifications': '🔔', 'notifications-outline': '🔔',
  'lock-closed': '🔒', 'lock-closed-outline': '🔒',
  'document-text': '📄', 'document-text-outline': '📄',
  'shield-checkmark': '🛡️', 'shield-checkmark-outline': '🛡️',
  'cloud-download': '⬇️', 'cloud-download-outline': '⬇️',
  'cloud-offline': '☁️', 'cloud-offline-outline': '☁️',
  'information-circle': 'ⓘ', 'information-circle-outline': 'ⓘ',
  'people': '👥', 'people-outline': '👥',
  'mail': '✉️', 'mail-outline': '✉️',
  'help-circle': '?', 'help-circle-outline': '?',
  'trophy': '🏆', 'trophy-outline': '🏆',
  'map': '🗺️', 'map-outline': '🗺️',
  'restaurant': '🍽️', 'restaurant-outline': '🍽️',
  'warning': '⚠️', 'warning-outline': '⚠️',
  'trending-up': '📈',
};

export function Ionicons({ name, size = 16, color = '#000', style }) {
  const emoji = ICON_MAP[name] || '•';
  return (
    <Text
      style={[{
        fontSize: size * 0.9,
        lineHeight: size * 1.1,
        textAlign: 'center',
        width: size * 1.2,
        // Some emoji ignore color, but symbol-style ones (chevrons, arrows) honor it
        color,
      }, style]}
      selectable={false}
    >
      {emoji}
    </Text>
  );
}

// Default export for convenience
export default { Ionicons };
