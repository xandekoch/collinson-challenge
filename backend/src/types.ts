/**
 * Shared domain types used across meteo and scoring services.
 * Centralised here to avoid duplication and ensure type consistency.
 */

export interface DailyWeather {
  date: string;
  temperatureMax: number;
  temperatureMin: number;
  precipitationSum: number; // mm
  snowfallSum: number;       // cm
  windspeedMax: number;      // km/h
  waveHeightMax: number | null; // null when no marine data (landlocked)
}

export interface ActivityScore {
  activity: string;
  score: number; // 0–100 integer
}

export interface CityForecastDay extends DailyWeather {
  activityScores: ActivityScore[];
}

export interface CityForecast {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  forecast: CityForecastDay[];
}
