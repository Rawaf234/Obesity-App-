// Location service — works on web (browser geolocation) and native (expo-location)
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEY = '@aura/last_location';
const isWeb = Platform.OS === 'web';

function getExpoLocation() {
  if (isWeb) return null;
  try {
    // eslint-disable-next-line global-require
    return require('expo-location');
  } catch (e) {
    return null;
  }
}

// Web reverse geocode using Open-Meteo's free geocoding API
async function reverseGeocodeWeb(lat, lon) {
  try {
    // Open-Meteo offers a free reverse geocoding endpoint via city name search
    // Since they don't have direct reverse, we use the Big Data Cloud free endpoint
    const r = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    if (!r.ok) return {};
    const j = await r.json();
    return {
      city: j.city || j.locality || j.principalSubdivision,
      region: j.principalSubdivision,
      country: j.countryName,
    };
  } catch {
    return {};
  }
}

export async function requestLocation() {
  // ---- WEB ----
  if (isWeb) {
    if (!navigator?.geolocation) {
      return { error: 'Geolocation not supported by this browser' };
    }
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const data = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            timestamp: Date.now(),
          };
          const place = await reverseGeocodeWeb(data.latitude, data.longitude);
          Object.assign(data, place);
          try {
            await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
          } catch {}
          resolve(data);
        },
        (err) => {
          resolve({ error: err.message || 'Permission denied' });
        },
        { timeout: 10000, maximumAge: 5 * 60 * 1000 }
      );
    });
  }

  // ---- NATIVE ----
  const Location = getExpoLocation();
  if (!Location) return { error: 'Location unavailable' };

  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return { error: 'Permission denied' };

  try {
    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const data = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      timestamp: Date.now(),
    };
    try {
      const places = await Location.reverseGeocodeAsync(loc.coords);
      if (places && places[0]) {
        data.city = places[0].city || places[0].subregion;
        data.region = places[0].region;
        data.country = places[0].country;
      }
    } catch {}
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
    return data;
  } catch (e) {
    return { error: e.message };
  }
}

export async function getCachedLocation() {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
