import type { DailyWeather, CityForecast } from '../types';
import { NotFoundError } from '../errors';
import { calculateScores } from './scoring.service';
import * as https from 'https';
import axios from 'axios';

// --- Open-Meteo API types ---------------------------------------------------

interface GeocodeResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

interface OpenMeteoForecastDaily {
  time: string[];
  temperature_2m_max: (number | null)[];
  temperature_2m_min: (number | null)[];
  precipitation_sum: (number | null)[];
  snowfall_sum: (number | null)[];
  // NOTE: Open-Meteo renamed windspeed_10m_max → wind_speed_10m_max
  wind_speed_10m_max: (number | null)[];
}

interface MarineDaily {
  wave_height_max?: (number | null)[];
}

// --- HTTP helper ------------------------------------------------------------
const agent = new https.Agent({
  family: 4
});


/**
 * Performs an HTTP GET request with a timeout and robust error handling.
 * Uses axios which provides a reliable timeout option and connection management.
 * @param url The URL to fetch JSON from.
 * @param timeoutMs Request timeout in milliseconds (default 8000ms).
 */
async function getJson<T>(url: string, timeoutMs: number = 8000): Promise<T> {
  try {
    const response = await axios.get<T>(url, {
      timeout: timeoutMs,
      httpsAgent: agent,
    });
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.response) {
        let reason = err.response.statusText;
        if (err.response.data && typeof err.response.data === 'object' && 'reason' in err.response.data) {
          reason = (err.response.data as { reason: string }).reason;
        }
        throw new Error(`Open-Meteo API error (${err.response.status}): ${reason}`);
      }
      throw new Error(`Network request failed for ${url}: ${err.message}`);
    }
    throw err;
  }
}

// --- Service ----------------------------------------------------------------

const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';
const MARINE_API = 'https://marine-api.open-meteo.com/v1/marine';

const WEATHER_DAILY_FIELDS = [
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_sum',
  'snowfall_sum',
  'wind_speed_10m_max',
].join(',');

/**
 * Fetches a 7-day activity forecast for the given city by:
 * 1. Geocoding the city name to coordinates (Open-Meteo Geocoding API)
 * 2. Fetching daily weather variables (Open-Meteo Forecast API)
 * 3. Attempting to fetch marine wave data (Open-Meteo Marine API — fails gracefully for landlocked cities)
 * 4. Scoring each day for four activities using the scoring service
 */
export async function getCityForecast(cityName: string): Promise<CityForecast> {
  // 1. Geocoding
  const geoData = await getJson<{ results?: GeocodeResult[] }>(
    `${GEOCODING_API}?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
  );

  if (!geoData.results?.length) {
    throw new NotFoundError(`City "${cityName}"`);
  }

  const { name, latitude, longitude, country } = geoData.results[0];

  // 2. Weather forecast (run concurrently with marine to reduce latency)
  const [weatherData, marineData] = await Promise.allSettled([
    getJson<{ daily: OpenMeteoForecastDaily }>(
      `${FORECAST_API}?latitude=${latitude}&longitude=${longitude}` +
      `&daily=${WEATHER_DAILY_FIELDS}&forecast_days=7&timezone=auto`
    ),
    getJson<{ daily: MarineDaily }>(
      `${MARINE_API}?latitude=${latitude}&longitude=${longitude}` +
      `&daily=wave_height_max&forecast_days=7&timezone=auto`
    ),
  ]);

  if (weatherData.status === 'rejected') {
    throw new Error(`Failed to fetch weather data: ${weatherData.reason}`);
  }

  const daily = weatherData.value.daily;
  const marineDaily = marineData.status === 'fulfilled' ? marineData.value.daily : null;

  // 3. Build per-day forecast with activity scores
  const forecast = daily.time.map((date, i): DailyWeather & { activityScores: ReturnType<typeof calculateScores> } => {
    const weather: DailyWeather = {
      date,
      temperatureMax: daily.temperature_2m_max[i] ?? 0,
      temperatureMin: daily.temperature_2m_min[i] ?? 0,
      precipitationSum: daily.precipitation_sum[i] ?? 0,
      snowfallSum: daily.snowfall_sum[i] ?? 0,
      windspeedMax: daily.wind_speed_10m_max[i] ?? 0,
      waveHeightMax: marineDaily?.wave_height_max?.[i] ?? null,
    };

    return { ...weather, activityScores: calculateScores(weather) };
  });

  return { name, latitude, longitude, country, forecast };
}
