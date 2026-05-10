// Weather Service
// Uses Open-Meteo APIs (free, no API key required)
// - Forecast API: weather, temperature, UV, wind
// - Air Quality API: PM2.5, PM10, dust, AQI
// Docs: https://open-meteo.com/en/docs

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

/**
 * Fetch comprehensive weather for given coordinates
 */
export async function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_gusts_10m',
      'uv_index',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation_probability',
      'weather_code',
      'wind_speed_10m',
      'uv_index',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: 7,
  });

  const res = await fetch(`${FORECAST_URL}?${params}`);
  if (!res.ok) throw new Error('Weather fetch failed');
  return res.json();
}

/**
 * Fetch air quality + dust for hot/desert climate awareness
 */
export async function fetchAirQuality(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: ['pm10', 'pm2_5', 'dust', 'us_aqi', 'european_aqi'].join(','),
    hourly: ['pm10', 'pm2_5', 'dust', 'us_aqi'].join(','),
    timezone: 'auto',
  });

  try {
    const res = await fetch(`${AIR_QUALITY_URL}?${params}`);
    if (!res.ok) return null;
    return res.json();
  } catch (e) {
    return null;
  }
}

/**
 * Translate WMO weather codes into human-friendly text + icon name
 */
export function describeWeatherCode(code, isDay = true) {
  const map = {
    0: { text: 'Clear', icon: isDay ? 'sun' : 'moon' },
    1: { text: 'Mostly clear', icon: isDay ? 'sun' : 'moon' },
    2: { text: 'Partly cloudy', icon: 'cloud' },
    3: { text: 'Overcast', icon: 'cloud' },
    45: { text: 'Foggy', icon: 'cloud-fog' },
    48: { text: 'Foggy', icon: 'cloud-fog' },
    51: { text: 'Light drizzle', icon: 'cloud-drizzle' },
    53: { text: 'Drizzle', icon: 'cloud-drizzle' },
    55: { text: 'Heavy drizzle', icon: 'cloud-drizzle' },
    61: { text: 'Light rain', icon: 'cloud-rain' },
    63: { text: 'Rain', icon: 'cloud-rain' },
    65: { text: 'Heavy rain', icon: 'cloud-rain-heavy' },
    71: { text: 'Light snow', icon: 'snowflake' },
    73: { text: 'Snow', icon: 'snowflake' },
    75: { text: 'Heavy snow', icon: 'snowflake' },
    80: { text: 'Showers', icon: 'cloud-rain' },
    81: { text: 'Heavy showers', icon: 'cloud-rain-heavy' },
    95: { text: 'Thunderstorm', icon: 'cloud-lightning' },
    96: { text: 'Storm with hail', icon: 'cloud-lightning' },
    99: { text: 'Storm with hail', icon: 'cloud-lightning' },
  };
  return map[code] || { text: 'Unknown', icon: 'cloud' };
}
