/**
 * GraphQL query document for getCityForecast.
 * Kept in a constants file so it can be updated in one place,
 * tested independently, and reused (e.g. if Apollo Client is adopted).
 */
export const GET_CITY_FORECAST = /* GraphQL */ `
  query GetCityForecast($city: String!) {
    getCityForecast(city: $city) {
      name
      country
      forecast {
        date
        temperatureMax
        temperatureMin
        precipitationSum
        snowfallSum
        windspeedMax
        waveHeightMax
        activityScores {
          activity
          score
        }
      }
    }
  }
`;

/** Base URL for the GraphQL endpoint — reads from env, falls back to localhost. */
export const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ?? 'http://localhost:4000/graphql';
