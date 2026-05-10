import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, TextInput,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '../components/Icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { saveProfile } from '../services/profile';
import { requestLocation } from '../services/location';
import { SunIllustration, CloudIllustration, LeafIllustration } from '../components/Illustrations';

const STEPS = ['welcome', 'basics', 'fitness', 'goal', 'schedule', 'location', 'done'];

export default function OnboardingScreen({ onComplete }) {
  const { c, radius } = useTheme();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    height: '',
    weight: '',
    gender: '',
    fitness: 'light',
    goal: 'general',
    sleepStart: '23',
    sleepEnd: '7',
    schedule: 'flexible',
    ramadanMode: 'auto',
  });

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));
  const update = (k, v) => setProfile((p) => ({ ...p, [k]: v }));

  const finish = async () => {
    await saveProfile(profile);
    onComplete?.();
  };

  const current = STEPS[step];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.bg }]}>
      {/* Decorative background elements */}
      <View style={styles.deco1} pointerEvents="none">
        <CloudIllustration size={120} color={c.primaryDimmer} />
      </View>
      <View style={styles.deco2} pointerEvents="none">
        <LeafIllustration size={50} color={c.sage} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Progress indicator */}
        <View style={styles.progressRow}>
          {STEPS.map((_, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                height: 3,
                backgroundColor: i <= step ? c.primary : 'rgba(0,0,0,0.08)',
                marginHorizontal: 2,
                borderRadius: 999,
              }}
            />
          ))}
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {current === 'welcome' && (
            <View style={styles.stepBlock}>
              <View style={{ alignItems: 'center', marginBottom: 32 }}>
                <SunIllustration size={120} />
              </View>
              <Text style={[styles.kicker, { color: c.primary }]}>WELCOME TO AURA</Text>
              <Text style={[styles.title, { color: c.text }]}>
                A calmer way to{'\n'}move through your day
              </Text>
              <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                Aura learns your rhythm, watches the weather, and gently
                suggests when and how to move — never demanding, never noisy.
              </Text>
            </View>
          )}

          {current === 'basics' && (
            <View style={styles.stepBlock}>
              <Text style={[styles.kicker, { color: c.primary }]}>STEP 1 OF 5</Text>
              <Text style={[styles.title, { color: c.text }]}>The basics</Text>
              <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                Used only for personalized recommendations.
              </Text>

              <Field label="What should we call you?" value={profile.name} onChangeText={(v) => update('name', v)} placeholder="Your name" />

              <View style={styles.row}>
                <Field label="Age" value={profile.age} onChangeText={(v) => update('age', v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" placeholder="25" style={{ flex: 1 }} />
                <View style={{ width: 12 }} />
                <Field label="Height (cm)" value={profile.height} onChangeText={(v) => update('height', v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" placeholder="170" style={{ flex: 1 }} />
              </View>

              <Field label="Weight (kg)" value={profile.weight} onChangeText={(v) => update('weight', v.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" placeholder="65" />

              <Label>Gender</Label>
              <PillRow
                options={[
                  { label: 'Female', value: 'female' },
                  { label: 'Male', value: 'male' },
                  { label: 'Prefer not to say', value: 'other' },
                ]}
                value={profile.gender}
                onChange={(v) => update('gender', v)}
              />
            </View>
          )}

          {current === 'fitness' && (
            <View style={styles.stepBlock}>
              <Text style={[styles.kicker, { color: c.primary }]}>STEP 2 OF 5</Text>
              <Text style={[styles.title, { color: c.text }]}>How active are you?</Text>
              <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                We'll set goals you can actually keep.
              </Text>
              <PillColumn
                options={[
                  { label: 'Mostly sedentary', desc: 'Desk job, little exercise', value: 'sedentary' },
                  { label: 'Lightly active', desc: 'Some walking, occasional movement', value: 'light' },
                  { label: 'Moderately active', desc: 'Regular walks or light workouts', value: 'moderate' },
                  { label: 'Very active', desc: 'Frequent training', value: 'active' },
                  { label: 'Athletic', desc: 'Daily intense training', value: 'athlete' },
                ]}
                value={profile.fitness}
                onChange={(v) => update('fitness', v)}
              />
            </View>
          )}

          {current === 'goal' && (
            <View style={styles.stepBlock}>
              <Text style={[styles.kicker, { color: c.primary }]}>STEP 3 OF 5</Text>
              <Text style={[styles.title, { color: c.text }]}>What matters most?</Text>
              <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                Your focus shapes the daily plan.
              </Text>
              <PillColumn
                options={[
                  { label: 'General health', desc: 'Stay well, feel good', value: 'general' },
                  { label: 'Weight loss', desc: 'Sustainable progress', value: 'weight_loss' },
                  { label: 'Build stamina', desc: 'More endurance, more energy', value: 'stamina' },
                  { label: 'Maintain', desc: 'Keep current fitness', value: 'maintenance' },
                ]}
                value={profile.goal}
                onChange={(v) => update('goal', v)}
              />
            </View>
          )}

          {current === 'schedule' && (
            <View style={styles.stepBlock}>
              <Text style={[styles.kicker, { color: c.primary }]}>STEP 4 OF 5</Text>
              <Text style={[styles.title, { color: c.text }]}>Your rhythm</Text>
              <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                Helps us pick times that fit your day.
              </Text>

              <Label>Schedule type</Label>
              <PillRow
                options={[
                  { label: 'Flexible', value: 'flexible' },
                  { label: 'Work', value: 'work' },
                  { label: 'School', value: 'school' },
                ]}
                value={profile.schedule}
                onChange={(v) => update('schedule', v)}
              />

              <Label>Sleep window (24h)</Label>
              <View style={styles.row}>
                <Field label="From" value={profile.sleepStart} onChangeText={(v) => update('sleepStart', v.replace(/[^0-9]/g, '').slice(0, 2))} keyboardType="number-pad" placeholder="23" style={{ flex: 1 }} />
                <View style={{ width: 12 }} />
                <Field label="To" value={profile.sleepEnd} onChangeText={(v) => update('sleepEnd', v.replace(/[^0-9]/g, '').slice(0, 2))} keyboardType="number-pad" placeholder="7" style={{ flex: 1 }} />
              </View>

              <Label>Ramadan-aware planning</Label>
              <PillRow
                options={[
                  { label: 'Auto', value: 'auto' },
                  { label: 'On', value: 'on' },
                  { label: 'Off', value: 'off' },
                ]}
                value={profile.ramadanMode}
                onChange={(v) => update('ramadanMode', v)}
              />
            </View>
          )}

          {current === 'location' && (
            <View style={styles.stepBlock}>
              <Text style={[styles.kicker, { color: c.primary }]}>STEP 5 OF 5</Text>
              <Text style={[styles.title, { color: c.text }]}>Local conditions</Text>
              <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                We use weather, UV, and air quality to find safe windows for you.
                Your location stays on your device.
              </Text>
              <Pressable
                onPress={async () => {
                  const result = await requestLocation();
                  if (!result.error) {
                    update('locationGranted', true);
                    next();
                  } else {
                    next();
                  }
                }}
                style={({ pressed }) => [
                  styles.locationCard,
                  {
                    backgroundColor: c.primaryDim,
                    borderRadius: radius.lg,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View style={{ width: 48, height: 48, borderRadius: 999, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="location" size={22} color="#fff" />
                </View>
                <View style={{ marginLeft: 14, flex: 1 }}>
                  <Text style={{ color: c.text, fontWeight: '600', fontSize: 15 }}>Allow location</Text>
                  <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>
                    Required for weather-aware recommendations
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={18} color={c.primary} />
              </Pressable>
              <Pressable onPress={next} style={{ alignSelf: 'center', marginTop: 24 }}>
                <Text style={{ color: c.textTertiary, fontSize: 13, fontWeight: '500' }}>Skip for now</Text>
              </Pressable>
            </View>
          )}

          {current === 'done' && (
            <View style={[styles.stepBlock, { alignItems: 'center', paddingTop: 60 }]}>
              <View style={[styles.checkCircle, { backgroundColor: c.primary }]}>
                <Ionicons name="checkmark" size={44} color="#fff" />
              </View>
              <Text style={[styles.title, { color: c.text, textAlign: 'center', marginTop: 28 }]}>
                You're all set,{'\n'}{profile.name || 'friend'}!
              </Text>
              <Text style={[styles.subtitle, { color: c.textSecondary, textAlign: 'center' }]}>
                Aura is quietly building today's plan in the background.
                Open the app any time — it adapts to you.
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          {step > 0 && step < STEPS.length - 1 && (
            <Pressable onPress={back} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={20} color={c.textSecondary} />
              <Text style={{ color: c.textSecondary, marginLeft: 4, fontWeight: '500' }}>Back</Text>
            </Pressable>
          )}
          <View style={{ flex: 1 }} />
          <Pressable
            onPress={current === 'done' ? finish : next}
            style={({ pressed }) => [
              styles.nextBtn,
              { backgroundColor: c.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>
              {current === 'done' ? 'Enter Aura' : current === 'welcome' ? 'Get started' : 'Continue'}
            </Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" style={{ marginLeft: 8 }} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, style, ...props }) {
  const { c, radius } = useTheme();
  return (
    <View style={[{ marginTop: 18 }, style]}>
      {label && <Label>{label}</Label>}
      <TextInput
        placeholderTextColor={c.textTertiary}
        style={{
          backgroundColor: c.surface,
          borderRadius: radius.md,
          padding: 14,
          fontSize: 16,
          color: c.text,
        }}
        {...props}
      />
    </View>
  );
}

function Label({ children }) {
  const { c } = useTheme();
  return (
    <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '600', marginTop: 18, marginBottom: 8 }}>
      {children}
    </Text>
  );
}

function PillRow({ options, value, onChange }) {
  const { c, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => {
        const sel = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={{
              backgroundColor: sel ? c.primary : c.surface,
              borderRadius: radius.full,
              paddingHorizontal: 16,
              paddingVertical: 10,
            }}
          >
            <Text style={{ color: sel ? '#fff' : c.text, fontSize: 14, fontWeight: '500' }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function PillColumn({ options, value, onChange }) {
  const { c, radius } = useTheme();
  return (
    <View style={{ marginTop: 16, gap: 10 }}>
      {options.map((o) => {
        const sel = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={{
              backgroundColor: sel ? c.primaryDim : c.surface,
              borderRadius: radius.lg,
              padding: 16,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <View style={{
              width: 22, height: 22, borderRadius: 999,
              borderWidth: 2,
              borderColor: sel ? c.primary : c.borderStrong,
              backgroundColor: sel ? c.primary : 'transparent',
              alignItems: 'center', justifyContent: 'center',
            }}>
              {sel && <Ionicons name="checkmark" size={14} color="#fff" />}
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={{ color: c.text, fontWeight: '600', fontSize: 15 }}>{o.label}</Text>
              {o.desc && (
                <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>
                  {o.desc}
                </Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  deco1: { position: 'absolute', top: 100, right: -30, opacity: 0.6 },
  deco2: { position: 'absolute', bottom: 200, left: -10, opacity: 0.4, transform: [{ rotate: '-25deg' }] },
  progressRow: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  scroll: { padding: 24, paddingBottom: 40 },
  stepBlock: { paddingTop: 24 },
  kicker: { fontSize: 11, letterSpacing: 2, fontWeight: '600', marginBottom: 16 },
  title: { fontSize: 30, fontWeight: '500', lineHeight: 38, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, lineHeight: 22, marginTop: 12 },
  row: { flexDirection: 'row' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', padding: 8 },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 999,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    marginTop: 24,
  },
  checkCircle: {
    width: 88,
    height: 88,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
