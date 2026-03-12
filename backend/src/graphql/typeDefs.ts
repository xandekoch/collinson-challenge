export const typeDefs = `#graphql
  type ActivityScore {
    activity: String!
    score: Int!
  }

  type DailyForecast {
    date: String!
    temperatureMax: Float!
    temperatureMin: Float!
    precipitationSum: Float!
    snowfallSum: Float!
    windspeedMax: Float!
    waveHeightMax: Float
    activityScores: [ActivityScore!]!
  }

  type City {
    name: String!
    latitude: Float!
    longitude: Float!
    country: String
    forecast: [DailyForecast!]!
  }

  type Query {
    getCityForecast(city: String!): City
  }
`;
