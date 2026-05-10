# Aura — Wellness Companion

Soft, pastel, ocean-blue AI wellness app built with React Native (Expo). Runs on iOS, Android, and web.

## Quick start (local development)

```bash
unzip aura-app.zip
cd aura-app
npm install
npx expo start
```

- `w` — open in browser
- Scan QR with Expo Go (iOS Camera or Android Expo Go app) for native

## Deploy to Vercel

The project is pre-configured for Vercel. Two ways to deploy:

### Option A — Deploy via Vercel website (easiest)

1. Push the project to a GitHub / GitLab / Bitbucket repo
2. Go to https://vercel.com/new
3. Import your repo
4. Vercel auto-detects the build settings from `vercel.json` — just click **Deploy**
5. Done. Your app is live at `your-project.vercel.app`

### Option B — Deploy via Vercel CLI

```bash
npm i -g vercel
cd aura-app
vercel
```

Follow the prompts. First deploy creates the project; subsequent deploys are instant with `vercel --prod`.

### How the build works

- Build command: `npx expo export --platform web`
- Output directory: `dist/`
- Configured in `vercel.json` — no manual settings needed
- All routes rewrite to `/` for client-side navigation

## What works on web vs native

| Feature | Web | Native |
|---|---|---|
| All UI screens | ✅ | ✅ |
| Onboarding flow | ✅ | ✅ |
| Manual step / sleep logging | ✅ | ✅ |
| AI window scoring | ✅ | ✅ |
| Live weather (Open-Meteo) | ✅ | ✅ |
| Geolocation | ✅ (browser API) | ✅ (expo-location) |
| Reverse geocoding | ✅ (BigDataCloud) | ✅ (expo-location) |
| Local data persistence | ✅ (localStorage) | ✅ (AsyncStorage) |
| Push notifications | ❌ (no-op) | ✅ |
| Dark mode toggle | ✅ | ✅ |
| Reset all data | ✅ | ✅ |

The web build automatically uses the browser's geolocation API and a free reverse-geocoding service to figure out your city. Notifications gracefully no-op on web.

## File structure

```
aura-app/
├── App.js                       # Root component
├── app.json                     # Expo config (web bundler set)
├── package.json                 # Dependencies + build scripts
├── babel.config.js
├── vercel.json                  # Vercel deployment config
├── .gitignore
└── src/
    ├── theme/                   # Pastel color palette + light/dark mode
    ├── services/
    │   ├── weather.js           # Open-Meteo API
    │   ├── location.js          # Web + native geolocation
    │   ├── liveData.js          # Real persisted activity data
    │   ├── profile.js           # Profile + clearAll for reset
    │   ├── notifications.js     # Web-safe (no-op on web)
    │   └── aiEngine.js          # Window scoring, goal generation
    ├── components/              # Card, ActivityRing, BestTimeCard, MicroHabits, Icon (emoji shim), Illustrations
    ├── utils/time.js            # 12-hour format helpers
    ├── navigation/MainTabs.js   # Bottom tabs: Home / Today / Weather / Insights / Profile
    └── screens/
        ├── OnboardingScreen.js
        ├── HomeScreen.js
        ├── TodayScreen.js
        ├── WeatherScreen.js
        ├── InsightsScreen.js
        └── ProfileScreen.js
```

## Tech notes

- No SVG, no native fonts, no native vector icons — uses emoji and pure View for everything visual, so the web bundle works without extra Webpack config
- Open-Meteo for weather + air quality (free, no API key)
- BigDataCloud for web reverse geocoding (free tier, no key)
- AsyncStorage on native, localStorage shim on web (handled by `@react-native-async-storage/async-storage`)
