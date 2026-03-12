/**
 * Custom error class used to distinguish user-facing (4xx) errors from
 * unexpected server (5xx) errors in the GraphQL resolver layer.
 */
export class UserInputError extends Error {
  readonly code = 'USER_INPUT_ERROR';

  constructor(message: string) {
    super(message);
    this.name = 'UserInputError';
  }
}

export class NotFoundError extends Error {
  readonly code = 'NOT_FOUND';

  constructor(entity: string) {
    super(`${entity} not found`);
    this.name = 'NotFoundError';
  }
}
