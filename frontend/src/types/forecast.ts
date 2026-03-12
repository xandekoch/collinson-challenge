export interface ActivityScore {
  activity: string;
  score: number;
}

export interface DailyForecast {
  date: string;
  temperatureMax: number;
  temperatureMin: number;
  precipitationSum: number;
  snowfallSum: number;
  windspeedMax: number;
  waveHeightMax: number | null;
  activityScores: ActivityScore[];
}

export interface CityForecast {
  name: string;
  country: string | null;
  forecast: DailyForecast[];
}
