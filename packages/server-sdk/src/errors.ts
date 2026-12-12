export interface LivqenoErrorOptions {
  code?: string;
  statusCode?: number;
  requestId?: string;
  details?: unknown;
  cause?: unknown;
}

/**
 * The only error type this SDK throws.
 *
 * Built purely from the parsed response body (`{message, code}`, matching
 * `AppError` on the API side) plus response metadata. Never from anything
 * that could be carrying the API key, so there's no route by which a key
 * ends up in here. And never a server stack trace, a database error, or
 * TURN/RTC credentials (Phase 10 spec §10).
 */
export class LivqenoError extends Error {
  readonly code: string;
  readonly statusCode?: number;
  readonly requestId?: string;
  readonly details?: unknown;

  constructor(message: string, options: LivqenoErrorOptions = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = 'LivqenoError';
    this.code = options.code ?? 'RAVEN_UNKNOWN_ERROR';
    this.statusCode = options.statusCode;
    this.requestId = options.requestId;
    this.details = options.details;
  }
}

export function isLivqenoError(value: unknown): value is LivqenoError {
  return value instanceof LivqenoError;
}

/** @deprecated Renamed to {@link LivqenoError}. Same class, so `instanceof` keeps working. */
export const RavenError = LivqenoError;
/** @deprecated Renamed to {@link LivqenoError}. */
export type RavenError = LivqenoError;
/** @deprecated Renamed to {@link LivqenoErrorOptions}. */
export type RavenErrorOptions = LivqenoErrorOptions;
/** @deprecated Renamed to {@link isLivqenoError}. */
export const isRavenError = isLivqenoError;
