import type { DailyWeather, ActivityScore } from '../types';

/**
 * Scoring configuration — externalised so thresholds are easy to tune
 * or source from configuration without touching logic.
 */
const SKIING = {
  BASE_SNOW: 50,
  SNOW_BONUS_PER_CM: 2,     // up to 30pts
  MAX_SNOW_BONUS: 30,
  COLD_BONUS: 20,            // tempMax < 5°C
  COLD_THRESHOLD: 5,
  RAIN_PENALTY: 25,          // rain dominating over snow
  RAIN_TEMP_THRESHOLD: 2,    // above this = rain not snow
} as const;

const SURFING = {
  COASTAL_BASE: 30,          // base score just for having wave data
  IDEAL_MIN: 1.0,            // metres
  IDEAL_MAX: 3.0,
  IDEAL_BONUS: 50,
  SMALL_WAVE_MAX: 0.5,
  SMALL_WAVE_PENALTY: 20,
  LARGE_WAVE_THRESHOLD: 4.0, // dangerous
  LARGE_WAVE_PENALTY: 30,
  HIGH_WIND_THRESHOLD: 40,   // km/h — choppy conditions
  HIGH_WIND_PENALTY: 20,
  RAIN_THRESHOLD: 5,
  RAIN_PENALTY: 10,
} as const;

const OUTDOOR = {
  BASE: 100,
  PRECIP_FACTOR: 10,         // pts lost per mm (capped)
  PRECIP_CAP: 60,
  IDEAL_TEMP_MIN: 15,
  IDEAL_TEMP_MAX: 28,
  HOT_FACTOR: 4,             // pts lost per °C above ideal max
  COLD_FACTOR: 3,            // pts lost per °C below ideal min
  HIGH_WIND_THRESHOLD: 30,
  HIGH_WIND_PENALTY: 20,
} as const;

const INDOOR = {
  BASE: 50,
  RAIN_BONUS: 30,
  RAIN_THRESHOLD: 2,
  EXTREME_COLD: 5,
  EXTREME_HOT: 32,
  EXTREME_BONUS: 20,
} as const;

/** Clamp a value to 0–100 and round to integer. */
function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function skiingScore(w: DailyWeather): number {
  let score = 0;

  if (w.snowfallSum > 0) {
    const snowBonus = Math.min(w.snowfallSum * SKIING.SNOW_BONUS_PER_CM, SKIING.MAX_SNOW_BONUS);
    score += SKIING.BASE_SNOW + snowBonus;
  }

  if (w.temperatureMax < SKIING.COLD_THRESHOLD) {
    score += SKIING.COLD_BONUS;
  }

  // Rain dominating over snow on a marginally warm day ruins the slope
  if (w.precipitationSum > w.snowfallSum && w.temperatureMax > SKIING.RAIN_TEMP_THRESHOLD) {
    score -= SKIING.RAIN_PENALTY;
  }

  return clamp(score);
}

function surfingScore(w: DailyWeather): number {
  // Without coastal Marine data, surfing is not assessable
  if (w.waveHeightMax === null) return 0;

  let score = SURFING.COASTAL_BASE;

  if (w.waveHeightMax >= SURFING.IDEAL_MIN && w.waveHeightMax <= SURFING.IDEAL_MAX) {
    score += SURFING.IDEAL_BONUS;
  } else if (w.waveHeightMax < SURFING.SMALL_WAVE_MAX) {
    score -= SURFING.SMALL_WAVE_PENALTY;
  } else if (w.waveHeightMax > SURFING.LARGE_WAVE_THRESHOLD) {
    score -= SURFING.LARGE_WAVE_PENALTY;
  }

  if (w.windspeedMax > SURFING.HIGH_WIND_THRESHOLD) {
    score -= SURFING.HIGH_WIND_PENALTY;
  }

  if (w.precipitationSum > SURFING.RAIN_THRESHOLD) {
    score -= SURFING.RAIN_PENALTY;
  }

  return clamp(score);
}

function outdoorScore(w: DailyWeather): number {
  let score = OUTDOOR.BASE;

  // Rain degrades outdoor experience proportionally
  score -= Math.min(w.precipitationSum * OUTDOOR.PRECIP_FACTOR, OUTDOOR.PRECIP_CAP);

  // Temperature comfort band
  if (w.temperatureMax > OUTDOOR.IDEAL_TEMP_MAX) {
    score -= (w.temperatureMax - OUTDOOR.IDEAL_TEMP_MAX) * OUTDOOR.HOT_FACTOR;
  } else if (w.temperatureMax < OUTDOOR.IDEAL_TEMP_MIN) {
    score -= (OUTDOOR.IDEAL_TEMP_MIN - w.temperatureMax) * OUTDOOR.COLD_FACTOR;
  }

  if (w.windspeedMax > OUTDOOR.HIGH_WIND_THRESHOLD) {
    score -= OUTDOOR.HIGH_WIND_PENALTY;
  }

  return clamp(score);
}

function indoorScore(w: DailyWeather): number {
  let score = INDOOR.BASE;

  // Bad outdoor weather makes indoor more attractive
  if (w.precipitationSum > INDOOR.RAIN_THRESHOLD) {
    score += INDOOR.RAIN_BONUS;
  }

  if (w.temperatureMax < INDOOR.EXTREME_COLD || w.temperatureMax > INDOOR.EXTREME_HOT) {
    score += INDOOR.EXTREME_BONUS;
  }

  return clamp(score);
}

export function calculateScores(weather: DailyWeather): ActivityScore[] {
  return [
    { activity: 'Skiing', score: skiingScore(weather) },
    { activity: 'Surfing', score: surfingScore(weather) },
    { activity: 'Outdoor Sightseeing', score: outdoorScore(weather) },
    { activity: 'Indoor Sightseeing', score: indoorScore(weather) },
  ];
}
