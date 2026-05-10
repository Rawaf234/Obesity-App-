import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, ActivityIndicator } from 'react-native';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { isOnboarded } from './src/services/profile';
import OnboardingScreen from './src/screens/OnboardingScreen';
import MainTabs from './src/navigation/MainTabs';

function Inner() {
  const { c, mode } = useTheme();
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const done = await isOnboarded();
        setOnboarded(done);
      } catch (_) {}
      setReady(true);
    })();
  }, [refreshKey]);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={c.primary} />
      </View>
    );
  }

  const navTheme = mode === 'dark'
    ? { ...DarkTheme, colors: { ...DarkTheme.colors, background: c.bg, card: c.bgElevated, text: c.text, border: c.border, primary: c.primary } }
    : { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: c.bg, card: c.bgElevated, text: c.text, border: c.border, primary: c.primary } };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      {onboarded ? (
        <MainTabs onReset={() => { setOnboarded(false); setRefreshKey((k) => k + 1); }} />
      ) : (
        <OnboardingScreen onComplete={() => setOnboarded(true)} />
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <Inner />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
