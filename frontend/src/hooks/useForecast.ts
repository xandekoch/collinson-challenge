import { useState, useCallback } from 'react';
import type { CityForecast } from '../types/forecast';
import { GET_CITY_FORECAST, GRAPHQL_URL } from '../constants/graphql';

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string; extensions?: { code: string } }>;
}

interface UseForecastResult {
  data: CityForecast | null;
  loading: boolean;
  error: string | null;
  fetchForecast: (city: string) => Promise<void>;
}

/**
 * Custom hook encapsulating all forecast fetching logic.
 * Separates data-fetching concerns from the presentational App component.
 */
export function useForecast(): UseForecastResult {
  const [data, setData] = useState<CityForecast | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchForecast = useCallback(async (city: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(GRAPHQL_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: GET_CITY_FORECAST, variables: { city } }),
      });

      if (!response.ok) {
        throw new Error(`Network error: ${response.status} ${response.statusText}`);
      }

      const result: GraphQLResponse<{ getCityForecast: CityForecast | null }> =
        await response.json();

      if (result.errors?.length) {
        const code = result.errors[0].extensions?.code;
        if (code === 'NOT_FOUND') {
          throw new Error(`City "${city}" was not found. Please check the spelling and try again.`);
        }
        throw new Error(result.errors[0].message);
      }

      if (!result.data?.getCityForecast) {
        throw new Error(`City "${city}" was not found. Please check the spelling and try again.`);
      }

      setData(result.data.getCityForecast);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetchForecast };
}
