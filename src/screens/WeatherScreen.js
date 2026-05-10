import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Pressable } from 'react-native';
import { Ionicons } from '../components/Icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import Card from '../components/Card';
import { fetchWeather, fetchAirQuality, describeWeatherCode } from '../services/weather';
import { requestLocation, getCachedLocation } from '../services/location';
import { scoreHour } from '../services/aiEngine';
import { format12h, format12hShort } from '../utils/time';

export default function WeatherScreen() {
  const { c, radius } = useTheme();
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    let loc = await getCachedLocation();
    if (!loc) {
      const res = await requestLocation();
      if (res.error) {
        setError('Location permission needed for accurate weather');
        setLoading(false);
        return;
      }
      loc = res;
    }
    setLocation(loc);
    try {
      const [w, aq] = await Promise.all([
        fetchWeather(loc.latitude, loc.longitude),
        fetchAirQuality(loc.latitude, loc.longitude),
      ]);
      setWeather(w);
      setAirQuality(aq);
    } catch (e) {
      setError('Could not fetch weather. Check your connection.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  // Score every hour for the next 24 hours
  const hourlyScores = [];
  if (weather?.hourly) {
    const now = new Date();
    for (let i = 0; i < weather.hourly.time.length; i++) {
      const time = new Date(weather.hourly.time[i]);
      if (time < now || (time - now) > 24 * 3600 * 1000) continue;
      const airIdx = airQuality?.hourly?.time?.indexOf(weather.hourly.time[i]) ?? -1;
      const result = scoreHour({
        temperature: weather.hourly.temperature_2m[i],
        apparentTemperature: weather.hourly.apparent_temperature[i],
        humidity: weather.hourly.relative_humidity_2m[i],
        uv: weather.hourly.uv_index[i],
        windSpeed: weather.hourly.wind_speed_10m[i],
        precipitation: 0,
        precipProbability: weather.hourly.precipitation_probability?.[i] ?? 0,
        pm25: airIdx >= 0 ? airQuality.hourly.pm2_5[airIdx] : null,
        dust: airIdx >= 0 ? airQuality.hourly.dust[airIdx] : null,
        isDay: weather.hourly.is_day[i] === 1,
      });
      hourlyScores.push({
        time,
        ...result,
        temperature: weather.hourly.temperature_2m[i],
        apparent: weather.hourly.apparent_temperature[i],
        uv: weather.hourly.uv_index[i],
        wind: weather.hourly.wind_speed_10m[i],
        humidity: weather.hourly.relative_humidity_2m[i],
        precipProb: weather.hourly.precipitation_probability?.[i] ?? 0,
        weatherCode: weather.hourly.weather_code[i],
        isDay: weather.hourly.is_day[i] === 1,
      });
    }
  }

  // Top 3 best windows
  const topWindows = [...hourlyScores].sort((a, b) => b.score - a.score).slice(0, 3);

  // Danger detection
  let danger = null;
  if (weather?.current) {
    const t = weather.current.apparent_temperature ?? weather.current.temperature_2m;
    const uv = weather.current.uv_index;
    const pm = airQuality?.current?.pm2_5;
    const dust = airQuality?.current?.dust;
    if (t > 42) danger = { title: 'Extreme heat warning', body: `Feels like ${Math.round(t)}°C. Outdoor walking is unsafe.`, level: 'high' };
    else if (uv >= 11) danger = { title: 'Extreme UV', body: 'Avoid sun between 10 AM and 4 PM. Wear sunblock if you must go out.', level: 'high' };
    else if (dust > 250) danger = { title: 'Dust storm advisory', body: 'Visibility reduced. Stay indoors with windows closed.', level: 'high' };
    else if (pm > 75) danger = { title: 'Air quality alert', body: 'PM2.5 elevated. Limit outdoor time, especially if asthmatic.', level: 'medium' };
    else if (t > 38) danger = { title: 'Hot weather', body: 'Drink water frequently. Take breaks in shade.', level: 'medium' };
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <Text style={{ color: c.textTertiary, fontSize: 12, fontWeight: '600' }}>WEATHER</Text>
        <Text style={{ color: c.text, fontSize: 28, fontWeight: '500', marginTop: 4, letterSpacing: -0.5 }}>
          {location?.city || 'Conditions'}
        </Text>
        {location?.country && (
          <Text style={{ color: c.textSecondary, fontSize: 13, marginTop: 2 }}>
            {location.region ? `${location.region} · ` : ''}{location.country}
          </Text>
        )}

        {error && (
          <Card style={{ marginTop: 18, alignItems: 'center', paddingVertical: 28 }}>
            <Text style={{ fontSize: 32 }}>📍</Text>
            <Text style={{ color: c.text, fontSize: 14, marginTop: 8, textAlign: 'center' }}>{error}</Text>
            <Pressable
              onPress={load}
              style={{ marginTop: 14, backgroundColor: c.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 999 }}
            >
              <Text style={{ color: '#fff', fontWeight: '600' }}>Try again</Text>
            </Pressable>
          </Card>
        )}

        {loading && !error && (
          <Card style={{ marginTop: 18, alignItems: 'center', paddingVertical: 28 }}>
            <Text style={{ color: c.textSecondary, fontSize: 13 }}>Loading conditions…</Text>
          </Card>
        )}

        {weather && (
          <>
            {/* Now card */}
            <Card tint="primary" style={{ marginTop: 18 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.primaryDeep, fontSize: 11, letterSpacing: 2, fontWeight: '600' }}>
                    RIGHT NOW
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
                    <Text style={{ color: c.text, fontSize: 56, fontWeight: '300', letterSpacing: -1.5 }}>
                      {Math.round(weather.current.temperature_2m)}
                    </Text>
                    <Text style={{ color: c.text, fontSize: 24, fontWeight: '300', marginLeft: 2 }}>°C</Text>
                  </View>
                  <Text style={{ color: c.textSecondary, fontSize: 13 }}>
                    Feels like {Math.round(weather.current.apparent_temperature)}° · {describeWeatherCode(weather.current.weather_code, weather.current.is_day).text}
                  </Text>
                </View>
                <Text style={{ fontSize: 64 }}>
                  {emojiForCode(weather.current.weather_code, weather.current.is_day)}
                </Text>
              </View>
            </Card>

            {/* Danger banner */}
            {danger && <DangerCard alert={danger} />}

            {/* Best walking times — TOP 3 */}
            <Text style={[styles.sectionTitle, { color: c.text, marginTop: 28 }]}>
              Best times to walk
            </Text>
            <Text style={{ color: c.textSecondary, fontSize: 13, marginTop: 4, lineHeight: 20 }}>
              Ranked by comfort, UV, air quality, and wind.
            </Text>
            <View style={{ marginTop: 14, gap: 10 }}>
              {topWindows.map((w, i) => (
                <BestTimeRow key={i} rank={i + 1} window={w} />
              ))}
            </View>

            {/* Hourly forecast strip */}
            <Text style={[styles.sectionTitle, { color: c.text, marginTop: 28 }]}>
              Next 12 hours
            </Text>
            <Card padded={false} style={{ marginTop: 12 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 14, gap: 14 }}>
                {hourlyScores.slice(0, 12).map((h, i) => (
                  <HourCol key={i} hour={h} isFirst={i === 0} />
                ))}
              </ScrollView>
            </Card>

            {/* Detailed conditions grid */}
            <Text style={[styles.sectionTitle, { color: c.text, marginTop: 28 }]}>
              Right now in detail
            </Text>
            <View style={styles.detailGrid}>
              <DetailCard tint="butter" icon="sunny" label="UV index" value={Math.round(weather.current.uv_index)} sub={uvLabel(weather.current.uv_index)} />
              <DetailCard tint="primary" icon="water" label="Humidity" value={`${weather.current.relative_humidity_2m}%`} sub={humidityLabel(weather.current.relative_humidity_2m)} />
              <DetailCard tint="sage" icon="speedometer" label="Wind" value={`${Math.round(weather.current.wind_speed_10m)}`} sub="km/h" />
              <DetailCard tint="lavender" icon="cloud" label="Rain chance" value={`${weather.hourly?.precipitation_probability?.[0] ?? 0}%`} sub="next hour" />
              {airQuality?.current?.pm2_5 != null && (
                <DetailCard tint="accent" icon="leaf" label="Air (PM2.5)" value={Math.round(airQuality.current.pm2_5)} sub={pmLabel(airQuality.current.pm2_5)} />
              )}
              {airQuality?.current?.dust != null && (
                <DetailCard tint="blush" icon="warning" label="Dust" value={Math.round(airQuality.current.dust)} sub={dustLabel(airQuality.current.dust)} />
              )}
            </View>

            {/* 7-day forecast */}
            {weather.daily && (
              <>
                <Text style={[styles.sectionTitle, { color: c.text, marginTop: 28 }]}>
                  Next 7 days
                </Text>
                <Card padded={false} style={{ marginTop: 12 }}>
                  {weather.daily.weather_code.slice(0, 7).map((code, i) => {
                    const d = new Date(weather.daily.sunrise?.[i] || Date.now() + i * 86400000);
                    const dayName = i === 0 ? 'Today' : d.toLocaleDateString([], { weekday: 'long' });
                    const high = Math.round(weather.daily.temperature_2m_max[i]);
                    const low = Math.round(weather.daily.temperature_2m_min[i]);
                    return (
                      <View key={i} style={[styles.dayRow, i < 6 && { borderBottomColor: c.border, borderBottomWidth: 1 }]}>
                        <Text style={{ color: c.text, fontSize: 14, fontWeight: '500', flex: 1.4 }}>{dayName}</Text>
                        <Text style={{ fontSize: 22 }}>{emojiForCode(code, true)}</Text>
                        <View style={{ flex: 1, alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
                          <Text style={{ color: c.textTertiary, fontSize: 13 }}>{low}°</Text>
                          <View style={{ width: 50, height: 4, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 999 }}>
                            <View style={{
                              position: 'absolute',
                              left: `${((low + 5) / 50) * 100}%`,
                              right: `${100 - ((high + 5) / 50) * 100}%`,
                              height: '100%',
                              backgroundColor: c.accent,
                              borderRadius: 999,
                            }} />
                          </View>
                          <Text style={{ color: c.text, fontSize: 13, fontWeight: '600' }}>{high}°</Text>
                        </View>
                      </View>
                    );
                  })}
                </Card>
              </>
            )}

            {/* Sun times */}
            {weather.daily?.sunrise && (
              <View style={{ marginTop: 16, flexDirection: 'row', gap: 10 }}>
                <Card tint="butter" style={{ flex: 1, alignItems: 'center', padding: 14 }}>
                  <Text style={{ fontSize: 24 }}>🌅</Text>
                  <Text style={{ color: c.textSecondary, fontSize: 11, marginTop: 4, fontWeight: '500' }}>SUNRISE</Text>
                  <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', marginTop: 2 }}>
                    {format12h(weather.daily.sunrise[0])}
                  </Text>
                </Card>
                <Card tint="lavender" style={{ flex: 1, alignItems: 'center', padding: 14 }}>
                  <Text style={{ fontSize: 24 }}>🌇</Text>
                  <Text style={{ color: c.textSecondary, fontSize: 11, marginTop: 4, fontWeight: '500' }}>SUNSET</Text>
                  <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', marginTop: 2 }}>
                    {format12h(weather.daily.sunset[0])}
                  </Text>
                </Card>
              </View>
            )}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function BestTimeRow({ rank, window }) {
  const { c, radius } = useTheme();
  const color = window.score >= 75 ? c.success : window.score >= 50 ? c.warning : c.danger;
  const emoji = emojiForCode(window.weatherCode, window.isDay);

  return (
    <View style={{
      backgroundColor: rank === 1 ? c.primaryDim : c.surface,
      borderRadius: radius.lg,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
    }}>
      <View style={{
        width: 36, height: 36, borderRadius: 999,
        backgroundColor: rank === 1 ? c.primary : c.surfaceTinted,
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Text style={{ color: rank === 1 ? '#fff' : c.text, fontSize: 14, fontWeight: '700' }}>
          {rank}
        </Text>
      </View>
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text style={{ color: c.text, fontSize: 18, fontWeight: '600' }}>
          {format12h(window.time)}
        </Text>
        <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>
          {Math.round(window.temperature)}°C · UV {Math.round(window.uv)} · wind {Math.round(window.wind)} km/h
        </Text>
        {window.reasons.length > 0 && (
          <Text style={{ color: c.textTertiary, fontSize: 11, marginTop: 2 }}>
            {window.reasons.slice(0, 3).join(' · ')}
          </Text>
        )}
      </View>
      <Text style={{ fontSize: 28, marginRight: 8 }}>{emoji}</Text>
      <View style={{ alignItems: 'center', minWidth: 44 }}>
        <Text style={{ color, fontSize: 22, fontWeight: '600' }}>{window.score}</Text>
        <Text style={{ color: c.textTertiary, fontSize: 9, fontWeight: '600' }}>SCORE</Text>
      </View>
    </View>
  );
}

function HourCol({ hour, isFirst }) {
  const { c } = useTheme();
  const color = hour.score >= 75 ? c.success : hour.score >= 50 ? c.warning : c.danger;
  return (
    <View style={{ alignItems: 'center', minWidth: 56 }}>
      <Text style={{ color: c.textSecondary, fontSize: 11, fontWeight: '600' }}>
        {isFirst ? 'Now' : format12hShort(hour.time)}
      </Text>
      <Text style={{ fontSize: 22, marginVertical: 4 }}>{emojiForCode(hour.weatherCode, hour.isDay)}</Text>
      <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }}>{Math.round(hour.temperature)}°</Text>
      <View style={{ marginTop: 6, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: color + '22' }}>
        <Text style={{ color, fontSize: 10, fontWeight: '700' }}>{hour.score}</Text>
      </View>
    </View>
  );
}

function DetailCard({ tint, icon, label, value, sub }) {
  const { c } = useTheme();
  const tintColor = c[tint] || c.primary;
  return (
    <Card tint={tint} style={{ flexBasis: '47%', flexGrow: 1, padding: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{
          width: 28, height: 28, borderRadius: 999, backgroundColor: tintColor,
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Ionicons name={icon} size={14} color="#fff" />
        </View>
        <Text style={{ color: c.textSecondary, fontSize: 11, marginLeft: 8, fontWeight: '500' }}>
          {label}
        </Text>
      </View>
      <Text style={{ color: c.text, fontSize: 22, fontWeight: '600', marginTop: 10 }}>{value}</Text>
      <Text style={{ color: c.textTertiary, fontSize: 11, marginTop: 2 }}>{sub}</Text>
    </Card>
  );
}

function DangerCard({ alert }) {
  const { c, radius } = useTheme();
  const color = alert.level === 'high' ? c.danger : c.warning;
  const bg = alert.level === 'high' ? c.dangerDim : c.warningDim;
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.lg, padding: 16, flexDirection: 'row', alignItems: 'center', marginTop: 16 }}>
      <View style={{ width: 40, height: 40, borderRadius: 999, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="warning" size={20} color="#fff" />
      </View>
      <View style={{ marginLeft: 14, flex: 1 }}>
        <Text style={{ color, fontWeight: '600', fontSize: 14 }}>{alert.title}</Text>
        <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2, lineHeight: 18 }}>{alert.body}</Text>
      </View>
    </View>
  );
}

function emojiForCode(code, isDay = true) {
  if (code === 0 || code === 1) return isDay ? '☀️' : '🌙';
  if (code === 2) return isDay ? '⛅' : '☁️';
  if (code === 3) return '☁️';
  if (code === 45 || code === 48) return '🌫️';
  if (code >= 51 && code <= 55) return '🌦️';
  if (code >= 61 && code <= 65) return '🌧️';
  if (code >= 71 && code <= 75) return '🌨️';
  if (code >= 80 && code <= 82) return '🌧️';
  if (code >= 95) return '⛈️';
  return '🌤️';
}

function uvLabel(uv) {
  if (uv >= 11) return 'extreme';
  if (uv >= 8) return 'very high';
  if (uv >= 6) return 'high';
  if (uv >= 3) return 'moderate';
  return 'low';
}
function humidityLabel(h) {
  if (h > 80) return 'humid';
  if (h > 60) return 'comfortable';
  if (h > 30) return 'dry';
  return 'very dry';
}
function pmLabel(pm) {
  if (pm > 75) return 'unhealthy';
  if (pm > 35) return 'moderate';
  return 'good';
}
function dustLabel(d) {
  if (d > 250) return 'severe';
  if (d > 100) return 'high';
  return 'normal';
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingTop: 8 },
  sectionTitle: { fontSize: 19, fontWeight: '600', letterSpacing: -0.3 },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  dayRow: { flexDirection: 'row', alignItems: 'center', padding: 14 },
});
