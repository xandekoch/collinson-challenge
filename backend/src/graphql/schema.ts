import { makeExecutableSchema } from '@graphql-tools/schema';
import { resolvers } from './resolvers';

/**
 * GraphQL schema definition.
 *
 * Design notes:
 * - `score` is Int (0–100) — a bounded ordinal value, never fractional.
 * - `waveHeightMax` is nullable — landlocked cities have no marine data.
 * - `country` is nullable — geocoding doesn't always return a country.
 * - `getCityForecast` returns nullable City so the client can distinguish
 *   "city not found" (null) from a server error (errors array).
 */
const typeDefs = /* GraphQL */ `
  type ActivityScore {
    """Human-readable activity name."""
    activity: String!
    """Desirability score from 0 (worst) to 100 (best)."""
    score: Int!
  }

  type DailyForecast {
    """ISO 8601 date string (YYYY-MM-DD)."""
    date: String!
    """Max temperature in °C."""
    temperatureMax: Float!
    """Min temperature in °C."""
    temperatureMin: Float!
    """Total precipitation in mm."""
    precipitationSum: Float!
    """Total snowfall in cm."""
    snowfallSum: Float!
    """Max wind speed in km/h."""
    windspeedMax: Float!
    """Max wave height in metres. Null for landlocked cities."""
    waveHeightMax: Float
    """Activity desirability scores for this day."""
    activityScores: [ActivityScore!]!
  }

  type City {
    name: String!
    latitude: Float!
    longitude: Float!
    country: String
    """7-day daily forecast with activity scores."""
    forecast: [DailyForecast!]!
  }

  type Query {
    """
    Returns a 7-day activity forecast for the given city name.
    Returns null if the city cannot be found.
    """
    getCityForecast(city: String!): City
  }
`;

export const schema = makeExecutableSchema({ typeDefs, resolvers });
