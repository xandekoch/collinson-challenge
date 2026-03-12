import type { GraphQLResolveInfo } from 'graphql';
import { getCityForecast } from '../services/meteo.service';
import { NotFoundError, UserInputError } from '../errors';

type QueryArgs = { city: string };

/**
 * Resolvers map.
 * Errors from the service layer are re-thrown as-is; GraphQL will include the
 * message in the `errors` array. Only unexpected errors are wrapped generically.
 */
export const resolvers = {
  Query: {
    getCityForecast: async (
      _parent: unknown,
      { city }: QueryArgs,
      _context: unknown,
      _info: GraphQLResolveInfo
    ) => {
      const trimmed = city.trim();
      if (!trimmed) {
        throw new UserInputError('City name must not be empty');
      }

      return getCityForecast(trimmed);
    },
  },
};
