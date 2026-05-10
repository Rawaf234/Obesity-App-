import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, Alert, Modal, Platform } from 'react-native';
import { Ionicons } from '../components/Icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import Card from '../components/Card';
import { getProfile, clearAll } from '../services/profile';
import { getStreakInfo } from '../services/liveData';

export default function ProfileScreen({ onReset }) {
  const { c, radius, mode, toggle } = useTheme();
  const [profile, setProfile] = useState(null);
  const [streak, setStreak] = useState(null);
  const [notifsOn, setNotifsOn] = useState(false);
  const [hapticsOn, setHapticsOn] = useState(true);
  const [healthSync, setHealthSync] = useState(false);
  const [modal, setModal] = useState(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    getProfile().then(setProfile);
    getStreakInfo().then(setStreak);
  }, []);

  // Cross-platform confirmation that actually works on web
  const confirmReset = () => {
    if (Platform.OS === 'web') {
      // Use a custom modal on web because Alert.alert doesn't work
      setConfirming(true);
    } else {
      Alert.alert(
        'Reset Aura',
        'This permanently removes your profile, activity, habits, and all settings. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Reset', style: 'destructive', onPress: doReset },
        ],
      );
    }
  };

  const doReset = async () => {
    try {
      await clearAll();
      setConfirming(false);
      // Trigger app to re-check onboarding
      if (typeof onReset === 'function') {
        onReset();
      }
    } catch (e) {
      console.error('Reset failed:', e);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={{ color: c.textTertiary, fontSize: 12, fontWeight: '600' }}>PROFILE</Text>
        <Text style={{ color: c.text, fontSize: 28, fontWeight: '500', marginTop: 4, letterSpacing: -0.5 }}>
          Settings
        </Text>

        {profile && (
          <Card tint="primary" style={{ marginTop: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.avatar, { backgroundColor: c.primary }]}>
                <Text style={{ color: '#fff', fontSize: 24, fontWeight: '600' }}>
                  {(profile.name || 'A').charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ marginLeft: 14, flex: 1 }}>
                <Text style={{ color: c.text, fontSize: 19, fontWeight: '600' }}>
                  {profile.name || 'You'}
                </Text>
                <Text style={{ color: c.textSecondary, fontSize: 13, marginTop: 2 }}>
                  {profile.age && `${profile.age} years · `}
                  {profile.height && `${profile.height} cm · `}
                  {profile.weight && `${profile.weight} kg`}
                </Text>
              </View>
            </View>
            <View style={[styles.profileStats, { borderTopColor: 'rgba(0,0,0,0.08)' }]}>
              <ProfileStat label="Streak" value={`${streak?.currentStreak || 0} days`} />
              <View style={[styles.divider, { backgroundColor: 'rgba(0,0,0,0.06)' }]} />
              <ProfileStat label="Fitness" value={cap(profile.fitness)} />
              <View style={[styles.divider, { backgroundColor: 'rgba(0,0,0,0.06)' }]} />
              <ProfileStat label="Goal" value={formatGoal(profile.goal)} />
            </View>
          </Card>
        )}

        <Section title="Preferences">
          <Row icon="moon" tint="lavender" label="Dark mode" sub="Easier on the eyes at night"
            right={<Switch value={mode === 'dark'} onValueChange={toggle} trackColor={{ true: c.primary }} thumbColor="#fff" />} />
          <Row icon="notifications" tint="accent" label="Reminders" sub="Gentle nudges throughout the day"
            right={<Switch value={notifsOn} onValueChange={setNotifsOn} trackColor={{ true: c.primary }} thumbColor="#fff" />} />
          <Row icon="phone-portrait" tint="sage" label="Haptics" sub="Subtle taps on interaction"
            right={<Switch value={hapticsOn} onValueChange={setHapticsOn} trackColor={{ true: c.primary }} thumbColor="#fff" />} />
          <Row icon="moon" tint="primary" label="Ramadan mode" sub={cap(profile?.ramadanMode || 'auto')} onPress={() => setModal('ramadan')} />
        </Section>

        <Section title="Health data">
          <Row icon="heart" tint="blush" label="Apple Health / Google Fit" sub={healthSync ? 'Connected · syncing' : 'Not connected'}
            right={<Switch value={healthSync} onValueChange={setHealthSync} trackColor={{ true: c.primary }} thumbColor="#fff" />} />
          <Row icon="bed" tint="lavender" label="Sleep tracking" sub="Manual entry" />
          <Row icon="footsteps" tint="primary" label="Step source" sub="Manual logging" />
          <Row icon="cellular" tint="accent" label="Activity history" sub={`${streak?.weekActiveDays || 0} active days this week`} onPress={() => setModal('history')} />
        </Section>

        <Section title="Privacy & data">
          <Row icon="lock-closed" tint="sage" label="Privacy policy" onPress={() => setModal('privacy')} />
          <Row icon="document-text" tint="primary" label="Terms of service" onPress={() => setModal('terms')} />
          <Row icon="shield-checkmark" tint="lavender" label="How we use your data" onPress={() => setModal('data')} />
          <Row icon="cloud-download" tint="accent" label="Export my data" onPress={() => setModal('export')} />
        </Section>

        <Section title="About Aura">
          <Row icon="information-circle" tint="primary" label="About this app" onPress={() => setModal('about')} />
          <Row icon="people" tint="sage" label="Credits & team" onPress={() => setModal('credits')} />
          <Row icon="mail" tint="accent" label="Send feedback" onPress={() => setModal('feedback')} />
          <Row icon="help-circle" tint="lavender" label="Help & FAQ" onPress={() => setModal('faq')} />
          <Row icon="phone-portrait" tint="blush" label="Version" sub="1.0.0 (build 24)" />
        </Section>

        <Pressable
          onPress={confirmReset}
          style={({ pressed }) => [{
            marginTop: 24,
            padding: 14,
            borderRadius: radius.md,
            backgroundColor: c.dangerDim,
            alignItems: 'center',
            opacity: pressed ? 0.7 : 1,
          }]}
        >
          <Text style={{ color: c.danger, fontWeight: '600' }}>Reset all data</Text>
        </Pressable>

        <Text style={{ color: c.textTertiary, fontSize: 11, textAlign: 'center', marginTop: 24, lineHeight: 18 }}>
          Aura is a wellness companion, not a medical device.{'\n'}
          For health concerns, consult a qualified professional.
        </Text>
        <Text style={{ color: c.textTertiary, fontSize: 11, textAlign: 'center', marginTop: 8 }}>
          Made with care · 2026
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>

      <ContentModal visible={!!modal} type={modal} onClose={() => setModal(null)} />

      {/* Reset confirmation modal — works on every platform */}
      <Modal visible={confirming} transparent animationType="fade" onRequestClose={() => setConfirming(false)}>
        <Pressable onPress={() => setConfirming(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
          <Pressable onPress={(e) => e.stopPropagation()} style={{ backgroundColor: c.bg, borderRadius: 20, padding: 24, width: '85%', maxWidth: 400 }}>
            <Text style={{ fontSize: 32, textAlign: 'center' }}>⚠️</Text>
            <Text style={{ color: c.text, fontSize: 19, fontWeight: '600', textAlign: 'center', marginTop: 12 }}>
              Reset Aura?
            </Text>
            <Text style={{ color: c.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 8, lineHeight: 19 }}>
              This permanently removes your profile, activity, habits, and all settings. You'll need to set up Aura again from scratch.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
              <Pressable onPress={() => setConfirming(false)} style={{ flex: 1, padding: 14, borderRadius: 999, alignItems: 'center', backgroundColor: c.surfaceTinted }}>
                <Text style={{ color: c.text, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Pressable onPress={doReset} style={{ flex: 1, padding: 14, borderRadius: 999, alignItems: 'center', backgroundColor: c.danger }}>
                <Text style={{ color: '#fff', fontWeight: '600' }}>Reset</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function Section({ title, children }) {
  const { c } = useTheme();
  return (
    <View style={{ marginTop: 24 }}>
      <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 10, marginLeft: 4 }}>
        {title}
      </Text>
      <Card padded={false}>{children}</Card>
    </View>
  );
}

function Row({ icon, tint, label, sub, right, onPress }) {
  const { c } = useTheme();
  const tintColor = c[tint] || c.primary;
  const tintBg = { primary: c.primaryDim, sage: c.sageDim, accent: c.accentDim, lavender: c.lavenderDim, blush: c.blushDim, butter: c.butterDim }[tint] || c.primaryDim;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, { borderBottomColor: c.border, opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={{ width: 32, height: 32, borderRadius: 999, backgroundColor: tintBg, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={16} color={tintColor} />
      </View>
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text style={{ color: c.text, fontSize: 14, fontWeight: '500' }}>{label}</Text>
        {sub && <Text style={{ color: c.textTertiary, fontSize: 12, marginTop: 2 }}>{sub}</Text>}
      </View>
      {right || <Ionicons name="chevron-forward" size={16} color={c.textTertiary} />}
    </Pressable>
  );
}

function ProfileStat({ label, value }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color: c.textSecondary, fontSize: 11, fontWeight: '500' }}>{label}</Text>
      <Text style={{ color: c.text, fontSize: 14, fontWeight: '600', marginTop: 4 }}>{value}</Text>
    </View>
  );
}

function ContentModal({ visible, type, onClose }) {
  const { c } = useTheme();

  const content = {
    privacy: {
      title: 'Privacy Policy',
      body: `Last updated: May 2026

Your privacy matters. Here's a clear summary of what Aura does with your data.

WHAT WE COLLECT
• Profile information you provide during onboarding (name, age, height, weight, gender, fitness level, goals)
• Activity data you log manually (steps, sleep, habits)
• Location data, used only to fetch local weather and air quality

WHERE YOUR DATA LIVES
All personal data stays on your device. We use AsyncStorage, encrypted at rest by your operating system. We do not run servers that store your health data.

WHAT WE SHARE
The only external service we contact is Open-Meteo, a free public weather service. We send only your latitude and longitude — no personal information, no account identifier.

WHAT WE DO NOT DO
• We do not sell your data
• We do not show advertisements
• We do not share data with third parties for marketing
• We do not track you across other apps

YOUR RIGHTS
Export all your data at any time. Tap "Reset all data" to permanently remove everything.

CHILDREN
Aura is intended for users aged 13 and above.`,
    },
    terms: {
      title: 'Terms of Service',
      body: `Last updated: May 2026

THE SERVICE
Aura is a personal wellness companion that provides activity recommendations, weather-aware planning, and progress insights. It is not a medical device or substitute for professional medical advice.

YOUR RESPONSIBILITY
Always listen to your body. If you have a medical condition or are starting a new exercise routine, consult a qualified healthcare provider.

ACCURACY
Weather data and AI-generated recommendations may contain errors. Use your judgment, especially in extreme weather.

LIMITATIONS
Aura is provided "as is" without warranty. We are not liable for any injury, illness, or loss resulting from use of the app.`,
    },
    data: {
      title: 'How We Use Your Data',
      body: `Plain language, no jargon.

YOUR PROFILE INPUTS
Used to personalize daily goals. For example, your age and weight help estimate calories; your fitness level shapes goal difficulty; your goal tunes which recommendations you see.

YOUR ACTIVITY DATA
Used to track progress, calculate streaks, generate insights, and adapt tomorrow's plan based on today's actual movement.

YOUR LOCATION
Used only to fetch local weather and air quality from Open-Meteo. Your coordinates are sent each time you refresh, then immediately discarded — Open-Meteo does not store them.

WHAT WE DON'T DO
We don't analyze your data for advertising. We don't sell anonymized aggregates. We don't have a backend server collecting your data.`,
    },
    about: {
      title: 'About Aura',
      body: `Aura is an intelligent wellness companion that helps you stay active and healthy through personalized, weather-aware recommendations.

The app was designed around three principles:

CALM
No streaks shaming you. No notifications shouting. Aura speaks softly and only when something useful needs saying.

INTELLIGENT
Every recommendation considers your profile, recent activity, sleep, weather, UV index, air quality, and time of day.

ADAPTIVE
Slept poorly? Today's goal shrinks. Skipped yesterday? Gentle re-entry, not punishment. Hot weather? Indoor alternatives appear.`,
    },
    credits: {
      title: 'Credits',
      body: `Aura was built as a school project to explore how AI can support everyday wellness without becoming overwhelming.

DESIGN
Soft pastel palette inspired by morning light, ocean blue accent for trust and calm, playful illustrations to keep things human.

DATA SOURCES
• Open-Meteo for weather forecasts
• Open-Meteo Air Quality API for PM2.5, dust, and pollutant data

TECHNOLOGY
• React Native (Expo)
• AsyncStorage for local-first persistence
• Expo Location for GPS

THANKS
To everyone who tested early versions and suggested features.`,
    },
    faq: {
      title: 'Help & FAQ',
      body: `WHY ARE MY STATS ZERO ON FIRST LAUNCH?
Aura starts empty so your data is real. Tap "Log steps" on the Home screen to enter your day's movement. After a few days you'll see trends.

WHY DOES THE BEST TIME CHANGE?
The scoring engine reruns whenever you refresh. New weather, new air quality readings, and the time of day all influence which window scores highest.

CAN I TURN OFF ALL NOTIFICATIONS?
Yes. In Preferences, toggle off Reminders.

DOES AURA WORK WITHOUT INTERNET?
Most of the app does. Weather and air quality require a connection to refresh.

CAN I USE THIS WITH MY APPLE WATCH OR FITBIT?
Connecting to Apple Health and Google Fit is in development.

I FOUND A BUG / HAVE A SUGGESTION
Tap "Send feedback" — we read every message.`,
    },
    feedback: {
      title: 'Send Feedback',
      body: `We want to hear from you.

What's working? What's frustrating? What's missing?

Email us at: hello@aura-wellness.app

When reporting a bug, please include:
• What you were trying to do
• What happened instead
• Your device and OS version
• A screenshot if relevant

Thank you for helping make Aura better.`,
    },
    history: {
      title: 'Activity History',
      body: `Aura stores your activity locally on your device.

WHAT'S STORED
• Daily step counts (manually logged or synced)
• Active minutes
• Estimated calories
• Sleep hours when logged
• Habit completion

WHY LOCAL
No servers means no breach risk, no leaks, no surveillance. Your data stays yours.

You can clear all history at any time using "Reset all data".`,
    },
    ramadan: {
      title: 'Ramadan Mode',
      body: `Aura adjusts your wellness plan during Ramadan to respect fasting hours.

WHEN ENABLED
• Light activity recommendations during daytime fasting
• Best-time scoring boosted for the post-Iftar window
• Hydration reminders concentrated between Iftar and Suhoor
• Sleep recommendations account for Suhoor timing

AUTO MODE
Detects Ramadan based on the Islamic calendar and your location.

ON / OFF
Manually enable or disable, regardless of date.`,
    },
    export: {
      title: 'Export Data',
      body: `Your data export is ready in JSON format.

For this prototype, exporting prints your data to the developer console.

In the production version, this would download a file containing:
• Profile information
• Full activity history
• Habit logs
• Saved preferences

You can also reset all data at any time, which removes everything permanently from your device.`,
    },
  };

  const c2 = content[type];
  if (!visible || !c2) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={[styles.modalHeader, { borderBottomColor: c.border }]}>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '600', flex: 1 }}>{c2.title}</Text>
          <Pressable onPress={onClose} style={{ padding: 8 }}>
            <Text style={{ color: c.text, fontSize: 22 }}>✕</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
          <Text style={{ color: c.text, fontSize: 14, lineHeight: 22 }}>
            {c2.body}
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function formatGoal(g) {
  return ({ weight_loss: 'Weight loss', stamina: 'Stamina', maintenance: 'Maintain', general: 'General' })[g] || cap(g);
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingTop: 8 },
  avatar: { width: 60, height: 60, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  profileStats: { flexDirection: 'row', marginTop: 16, paddingTop: 16, borderTopWidth: 1 },
  divider: { width: 1, height: 28 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
});
