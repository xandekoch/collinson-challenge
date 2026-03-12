/**
 * index.ts — Application entry point.
 *
 * IMPORTANT: `setDefaultResultOrder('ipv4first')` MUST remain the first
 * executed statement. On Node v18+ the "Happy Eyeballs" algorithm tries IPv6
 * before IPv4. Many hosting environments (and some dev machines) have
 * unrouted IPv6, causing all outbound HTTPS requests to hang indefinitely.
 * Setting IPv4-first here ensures `fetch()` works regardless of environment.
 */
import { setDefaultResultOrder } from 'dns';
setDefaultResultOrder('ipv4first');

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { graphql, GraphQLError } from 'graphql';
import { schema } from './graphql/schema';
import { UserInputError, NotFoundError } from './errors';
import * as dotenv from 'dotenv';
import dns from "dns";

dns.setDefaultResultOrder("ipv4first");

dotenv.config();

const PORT = Number(process.env.PORT) || 4000;
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS?.split(',') ?? ['http://localhost:5173'];

const app = express();

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow Postman / curl (no origin) and whitelisted origins
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin ${origin} not allowed`));
      }
    },
    methods: ['POST', 'GET', 'OPTIONS'],
  })
);

app.use(express.json({ limit: '50kb' }));

// ---------------------------------------------------------------------------
// GraphQL endpoint
// ---------------------------------------------------------------------------

app.post('/graphql', async (req: Request, res: Response): Promise<void> => {
  const { query, variables, operationName } = req.body as {
    query?: string;
    variables?: Record<string, unknown>;
    operationName?: string;
  };

  if (typeof query !== 'string' || !query.trim()) {
    res.status(400).json({ errors: [{ message: 'Request body must include a "query" string.' }] });
    return;
  }

  const result = await graphql({
    schema,
    source: query,
    variableValues: variables,
    operationName,
  });

  // Map domain errors to appropriate GraphQL extensions
  if (result.errors) {
    result.errors = result.errors.map((err) => {
      const original = err.originalError;
      if (original instanceof UserInputError || original instanceof NotFoundError) {
        return new GraphQLError(original.message, {
          extensions: { code: original.code },
        });
      }
      // Log unexpected errors server-side but don't leak internals to the client
      console.error('[GraphQL error]', err);
      return new GraphQLError('An unexpected error occurred.', {
        extensions: { code: 'INTERNAL_SERVER_ERROR' },
      });
    });
  }

  res.json(result);
});

// ---------------------------------------------------------------------------
// Health check (useful for container orchestration probes)
// ---------------------------------------------------------------------------

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', port: PORT, timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------------
// Global error handler (catches Express-level errors, e.g. CORS rejection)
// ---------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Server error]', err.message);
  res.status(500).json({ errors: [{ message: err.message }] });
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`Server ready at http://localhost:${PORT}/graphql`);
});
