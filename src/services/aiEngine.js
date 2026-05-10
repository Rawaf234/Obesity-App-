// =============================================================
// Aura AI Recommendation Engine
// =============================================================
// Combines weather, environment, user profile, schedule, sleep,
// and historical activity into personalized daily wellness plans.
// =============================================================

/**
 * Score a single hour for outdoor activity (0–100).
 * Inputs: hourly weather data point + air quality (optional).
 */
export function scoreHour({
  temperature,         // °C
  apparentTemperature, // °C
  humidity,            // %
  uv,                  // index
  windSpeed,           // km/h
  precipitation,       // mm
  precipProbability,   // %
  pm25,                // µg/m³
  dust,                // µg/m³
  isDay,
}) {
  let score = 100;
  const reasons = [];

  // Temperature comfort (ideal: 18–24°C)
  const t = apparentTemperature ?? temperature;
  if (t > 40) { score -= 60; reasons.push('extreme heat'); }
  else if (t > 35) { score -= 40; reasons.push('very hot'); }
  else if (t > 30) { score -= 20; reasons.push('hot'); }
  else if (t > 27) { score -= 8; }
  else if (t < 5) { score -= 25; reasons.push('cold'); }
  else if (t < 10) { score -= 10; }

  // UV exposure (only matters in daylight)
  if (isDay) {
    if (uv >= 11) { score -= 35; reasons.push('extreme UV'); }
    else if (uv >= 8) { score -= 20; reasons.push('high UV'); }
    else if (uv >= 6) { score -= 10; }
  }

  // Humidity
  if (humidity > 85) { score -= 10; reasons.push('humid'); }
  else if (humidity < 15) { score -= 5; reasons.push('very dry'); }

  // Wind
  if (windSpeed > 40) { score -= 25; reasons.push('strong wind'); }
  else if (windSpeed > 25) { score -= 10; reasons.push('windy'); }

  // Precipitation
  if (precipitation > 2) { score -= 35; reasons.push('rain'); }
  else if (precipProbability > 60) { score -= 15; reasons.push('rain likely'); }

  // Air quality
  if (pm25 != null) {
    if (pm25 > 75) { score -= 35; reasons.push('poor air'); }
    else if (pm25 > 35) { score -= 15; reasons.push('moderate air'); }
  }
  if (dust != null && dust > 200) {
    score -= 30; reasons.push('dust');
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    reasons,
    safe: score >= 50,
  };
}

/**
 * Find the best 3 outdoor windows in the next 24 hours.
 */
export function findBestWindows(hourlyWeather, hourlyAir, userPrefs = {}) {
  const { hourly } = hourlyWeather;
  if (!hourly) return [];

  const now = new Date();
  const windows = [];

  for (let i = 0; i < hourly.time.length; i++) {
    const time = new Date(hourly.time[i]);
    if (time < now) continue;
    if ((time - now) > 24 * 3600 * 1000) break;

    const airIdx = hourlyAir?.hourly?.time?.indexOf(hourly.time[i]) ?? -1;

    const result = scoreHour({
      temperature: hourly.temperature_2m[i],
      apparentTemperature: hourly.apparent_temperature[i],
      humidity: hourly.relative_humidity_2m[i],
      uv: hourly.uv_index[i],
      windSpeed: hourly.wind_speed_10m[i],
      precipitation: 0,
      precipProbability: hourly.precipitation_probability?.[i] ?? 0,
      pm25: airIdx >= 0 ? hourlyAir.hourly.pm2_5[airIdx] : null,
      dust: airIdx >= 0 ? hourlyAir.hourly.dust[airIdx] : null,
      isDay: hourly.is_day[i] === 1,
    });

    windows.push({
      time,
      hour: time.getHours(),
      ...result,
      temperature: hourly.temperature_2m[i],
      uv: hourly.uv_index[i],
      isDay: hourly.is_day[i] === 1,
    });
  }

  // Apply user preference bias (e.g. energy patterns)
  if (userPrefs.preferredHours) {
    windows.forEach((w) => {
      if (userPrefs.preferredHours.includes(w.hour)) {
        w.score = Math.min(100, w.score + 8);
      }
    });
  }

  return windows.sort((a, b) => b.score - a.score).slice(0, 3);
}

/**
 * Generate today's adaptive activity goal based on profile + context.
 */
export function generateDailyGoal({ profile, sleepHours, weather, recentActivity = [] }) {
  // Base goal by fitness level
  const baseSteps = {
    sedentary: 5000,
    light: 7500,
    moderate: 9000,
    active: 11000,
    athlete: 13000,
  }[profile?.fitness || 'light'] ?? 7500;

  let goalSteps = baseSteps;
  let goalMinutes = profile?.fitness === 'athlete' ? 60 : 30;
  const adjustments = [];

  // Sleep adjustment
  if (sleepHours != null) {
    if (sleepHours < 5) {
      goalSteps = Math.round(goalSteps * 0.65);
      goalMinutes = Math.round(goalMinutes * 0.65);
      adjustments.push("You slept poorly — taking it easy today");
    } else if (sleepHours < 6.5) {
      goalSteps = Math.round(goalSteps * 0.85);
      goalMinutes = Math.round(goalMinutes * 0.85);
      adjustments.push('Lower sleep — slightly easier goal');
    }
  }

  // Recent inactivity → gentle re-entry, never punish
  const skippedDays = recentActivity.filter((d) => d.steps < baseSteps * 0.4).length;
  if (skippedDays >= 3) {
    goalSteps = Math.round(goalSteps * 0.75);
    adjustments.push('Easing back in — gentle goal today');
  }

  // Extreme weather
  if (weather?.current?.temperature_2m > 38 || weather?.current?.uv_index > 9) {
    adjustments.push('Hot day — split into shorter sessions');
  }

  // Goal type modifier
  if (profile?.goal === 'weight_loss') goalMinutes += 10;
  if (profile?.goal === 'stamina') goalMinutes += 15;

  return {
    steps: goalSteps,
    minutes: goalMinutes,
    calories: Math.round(goalSteps * 0.04),
    adjustments,
  };
}

/**
 * Generate the day's micro-habits (hydration, stretch, breathing).
 */
export function generateMicroHabits({ profile, weather }) {
  const habits = [];
  const isHot = weather?.current?.temperature_2m > 32;

  habits.push({
    id: 'hydration',
    title: 'Hydration',
    target: isHot ? 10 : 8,
    unit: 'glasses',
    icon: 'water-outline',
    note: isHot ? 'Hot day — drink extra' : 'Steady throughout the day',
  });

  habits.push({
    id: 'stretch',
    title: 'Stretch',
    target: 3,
    unit: 'sessions',
    icon: 'body-outline',
    note: 'Morning, midday, evening',
  });

  habits.push({
    id: 'standup',
    title: 'Stand up',
    target: 8,
    unit: 'breaks',
    icon: 'walk-outline',
    note: 'Every hour of sitting',
  });

  habits.push({
    id: 'breathing',
    title: 'Breathing',
    target: 2,
    unit: 'sessions',
    icon: 'leaf-outline',
    note: '5 minutes each, calm focus',
  });

  return habits;
}

/**
 * Generate insight sentences from activity history.
 */
export function generateInsights({ recentActivity = [], profile, weather }) {
  const insights = [];

  if (recentActivity.length >= 3) {
    const avg = recentActivity.reduce((s, d) => s + (d.steps || 0), 0) / recentActivity.length;
    const last = recentActivity[recentActivity.length - 1]?.steps || 0;

    if (last > avg * 1.15) {
      insights.push('You moved more than usual yesterday — strong momentum.');
    } else if (last < avg * 0.6) {
      insights.push('Lighter day yesterday. A gentle walk today restores rhythm.');
    }
  }

  // Energy pattern insight
  if (recentActivity.length >= 7) {
    const peakHours = recentActivity
      .flatMap((d) => d.peakHours || [])
      .reduce((acc, h) => { acc[h] = (acc[h] || 0) + 1; return acc; }, {});
    const topHour = Object.entries(peakHours).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (topHour) {
      const hr = parseInt(topHour);
      const period = hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : 'evening';
      insights.push(`You usually feel most energetic in the ${period}.`);
    }
  }

  // Weather-based
  if (weather?.current?.temperature_2m > 38) {
    insights.push('Today is exceptionally hot. Indoor activity recommended.');
  }

  // Default fallback
  if (insights.length === 0) {
    insights.push('Small consistent steps build lasting wellness.');
  }

  return insights;
}

/**
 * Detect if Ramadan mode should adjust planning (lightweight check).
 * Real implementation would use a hijri calendar library.
 */
export function isRamadanLikely(profile, date = new Date()) {
  if (!profile?.ramadanMode) return false;
  return profile.ramadanMode === 'on';
}

/**
 * Adapt schedule for Ramadan: light during day, post-Iftar window.
 */
export function applyRamadanAdjustment(windows, sunset) {
  if (!sunset) return windows;
  // Boost score for windows 30 min after sunset
  return windows.map((w) => {
    const minsAfterSunset = (w.time - sunset) / 60000;
    if (minsAfterSunset > 30 && minsAfterSunset < 180) {
      return { ...w, score: Math.min(100, w.score + 15), ramadanFavored: true };
    }
    if (w.isDay) {
      return { ...w, score: Math.max(0, w.score - 25) };
    }
    return w;
  }).sort((a, b) => b.score - a.score);
}
