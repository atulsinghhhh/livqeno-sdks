/**
 * Every error `@livqeno/chat` raises is one of these. Nobody using it ever
 * sees a raw `CloseEvent`, a Postgres constraint name or a Redis timeout.
 * That's the infrastructure Livqeno is supposed to be hiding (Phase 12
 * spec §42).
 */
export type ChatErrorCode =
  | 'INVALID_TOKEN'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_REVOKED'
  | 'UNAUTHORIZED'
  | 'PERMISSION_DENIED'
  | 'ORIGIN_NOT_ALLOWED'
  | 'ROOM_NOT_FOUND'
  | 'NOT_IN_ROOM'
  | 'NOT_A_MEMBER'
  | 'TOO_MANY_SUBSCRIPTIONS'
  | 'MESSAGE_NOT_FOUND'
  | 'MESSAGE_DELETED'
  | 'INVALID_MESSAGE'
  | 'INVALID_MESSAGE_TYPE'
  | 'MESSAGE_TOO_LARGE'
  | 'INVALID_CURSOR'
  | 'RATE_LIMITED'
  | 'ATTACHMENT_NOT_FOUND'
  | 'ATTACHMENTS_NOT_CONFIGURED'
  | 'ATTACHMENT_TOO_LARGE'
  | 'CONVERSATION_ARCHIVED'
  // Phase 3 moderation and catch-up codes (docs/architecture/phase3-chat-contracts.md §8).
  | 'MUTED'
  | 'BANNED'
  | 'BLOCKED'
  | 'SLOW_MODE'
  | 'MESSAGE_BLOCKED'
  | 'EVENTS_EXPIRED'
  /** Client-side only: a queued send was cancelled with `outbox.cancel()` before it went out. */
  | 'MESSAGE_CANCELLED'
  | 'CONNECTION_FAILED'
  | 'CONNECTION_CLOSED'
  | 'TIMEOUT'
  | 'NETWORK_ERROR'
  | 'INTERNAL_ERROR';

/** Base class for every Livqeno Chat error. Catch this to catch them all. */
export class LivqenoChatError extends Error {
  readonly code: ChatErrorCode;
  readonly cause?: unknown;
  /**
   * Set on a `sendMessage()` rejection when the message did not fail for
   * good: it is still in the outbox and will be re-sent, with the same
   * idempotency key, the next time the connection comes up. A UI that
   * shows an error on every rejection should check this first — the
   * message is pending, not lost.
   */
  queued?: boolean;
  /** The idempotency key of the send this error belongs to, when it came from `sendMessage()`. */
  clientMessageId?: string;

  constructor(code: ChatErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = 'LivqenoChatError';
    this.code = code;
    this.cause = cause;
  }
}

/** The socket could not be opened, was lost, or gave up reconnecting. */
export class LivqenoChatConnectionError extends LivqenoChatError {
  constructor(message: string, code: ChatErrorCode = 'CONNECTION_FAILED', cause?: unknown) {
    super(code, message, cause);
    this.name = 'LivqenoChatConnectionError';
  }
}

/** The chat token is missing, malformed, expired or revoked. Mint a new one. */
export class LivqenoChatAuthenticationError extends LivqenoChatError {
  constructor(message: string, code: ChatErrorCode = 'INVALID_TOKEN', cause?: unknown) {
    super(code, message, cause);
    this.name = 'LivqenoChatAuthenticationError';
  }
}

/** Authenticated, but not allowed to do this. Wrong scope, or not a member. */
export class LivqenoChatPermissionError extends LivqenoChatError {
  constructor(message: string, code: ChatErrorCode = 'PERMISSION_DENIED', cause?: unknown) {
    super(code, message, cause);
    this.name = 'LivqenoChatPermissionError';
  }
}

/** A message operation failed: too large, not found, already deleted. */
export class LivqenoMessageError extends LivqenoChatError {
  constructor(message: string, code: ChatErrorCode = 'INVALID_MESSAGE', cause?: unknown) {
    super(code, message, cause);
    this.name = 'LivqenoMessageError';
  }
}

/** Slow down. `retryAfterSeconds` is how long, when the server told us. */
export class LivqenoRateLimitError extends LivqenoChatError {
  readonly retryAfterSeconds?: number;
  /**
   * Which limit tripped, when the server says. `"conversation"` is the
   * per-conversation send cap (§6) — everybody in the room is being held
   * back, not just this user — as opposed to this user's own rate.
   */
  readonly scope?: string;

  constructor(message: string, retryAfterSeconds?: number, scope?: string) {
    super('RATE_LIMITED', message);
    this.name = 'LivqenoRateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
    this.scope = scope;
  }
}

/**
 * A moderation rule refused this. `MUTED`: a moderator muted this user in
 * the conversation (they can still read). `BANNED`: banned from it, or
 * app-wide. `BLOCKED`: a DIRECT conversation where one side has blocked
 * the other.
 *
 * Retrying will not help until a moderator (or the other user) changes
 * their mind, which is why the outbox marks these sends `failed` rather
 * than queueing them.
 */
export class LivqenoModerationError extends LivqenoChatError {
  constructor(message: string, code: 'MUTED' | 'BANNED' | 'BLOCKED' = 'MUTED', cause?: unknown) {
    super(code, message, cause);
    this.name = 'LivqenoModerationError';
  }
}

/**
 * The conversation is in slow mode and this user sent too recently.
 *
 * Separate from `LivqenoRateLimitError` on purpose: a rate limit is the
 * platform protecting itself, slow mode is a moderator's choice the UI
 * usually shows as a countdown on the send button.
 */
export class LivqenoSlowModeError extends LivqenoChatError {
  readonly retryAfterSeconds?: number;

  constructor(message: string, retryAfterSeconds?: number) {
    super('SLOW_MODE', message);
    this.name = 'LivqenoSlowModeError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * The project's pre-send moderation hook (or the built-in profanity
 * filter) refused the message. `reason` is whatever the hook said, or
 * `"moderation_unavailable"` when the hook could not be reached and the
 * project is configured to fail closed.
 */
export class LivqenoMessageBlockedError extends LivqenoChatError {
  readonly reason?: string;

  constructor(message: string, reason?: string) {
    super('MESSAGE_BLOCKED', message);
    this.name = 'LivqenoMessageBlockedError';
    this.reason = reason;
  }
}

/** The room/conversation doesn't exist, or this connection isn't in it. */
export class LivqenoRoomError extends LivqenoChatError {
  constructor(message: string, code: ChatErrorCode = 'ROOM_NOT_FOUND', cause?: unknown) {
    super(code, message, cause);
    this.name = 'LivqenoRoomError';
  }
}

/** An attachment upload, download, or reference failed. */
export class LivqenoAttachmentError extends LivqenoChatError {
  constructor(message: string, code: ChatErrorCode = 'ATTACHMENT_NOT_FOUND', cause?: unknown) {
    super(code, message, cause);
    this.name = 'LivqenoAttachmentError';
  }
}

export function isLivqenoChatError(value: unknown): value is LivqenoChatError {
  return value instanceof LivqenoChatError;
}

/**
 * Turns a server error code into the most specific class we have.
 *
 * One mapping, shared by the WebSocket and REST paths, so
 * `catch (e) { if (e instanceof LivqenoRateLimitError) ... }` behaves the same
 * no matter how the call was made.
 */
export function toLivqenoChatError(
  code: string | undefined,
  message: string,
  extra: { retryAfterSeconds?: number; reason?: string; scope?: string } = {},
): LivqenoChatError {
  const chatCode = (code ?? 'INTERNAL_ERROR') as ChatErrorCode;

  switch (chatCode) {
    case 'INVALID_TOKEN':
    case 'TOKEN_EXPIRED':
    case 'TOKEN_REVOKED':
    case 'UNAUTHORIZED':
      return new LivqenoChatAuthenticationError(message, chatCode);

    case 'PERMISSION_DENIED':
    case 'NOT_A_MEMBER':
    case 'ORIGIN_NOT_ALLOWED':
      return new LivqenoChatPermissionError(message, chatCode);

    case 'ROOM_NOT_FOUND':
    case 'NOT_IN_ROOM':
    case 'TOO_MANY_SUBSCRIPTIONS':
    case 'CONVERSATION_ARCHIVED':
      return new LivqenoRoomError(message, chatCode);

    case 'RATE_LIMITED':
      return new LivqenoRateLimitError(message, extra.retryAfterSeconds, extra.scope);

    case 'MUTED':
    case 'BANNED':
    case 'BLOCKED':
      return new LivqenoModerationError(message, chatCode);

    case 'SLOW_MODE':
      return new LivqenoSlowModeError(message, extra.retryAfterSeconds);

    case 'MESSAGE_BLOCKED':
      return new LivqenoMessageBlockedError(message, extra.reason);

    case 'ATTACHMENT_NOT_FOUND':
    case 'ATTACHMENTS_NOT_CONFIGURED':
    case 'ATTACHMENT_TOO_LARGE':
      return new LivqenoAttachmentError(message, chatCode);

    case 'MESSAGE_NOT_FOUND':
    case 'MESSAGE_DELETED':
    case 'MESSAGE_TOO_LARGE':
    case 'INVALID_MESSAGE':
    case 'INVALID_MESSAGE_TYPE':
    case 'INVALID_CURSOR':
    case 'MESSAGE_CANCELLED':
    case 'EVENTS_EXPIRED':
      return new LivqenoMessageError(message, chatCode);

    case 'CONNECTION_FAILED':
    case 'CONNECTION_CLOSED':
    case 'NETWORK_ERROR':
    case 'TIMEOUT':
      return new LivqenoChatConnectionError(message, chatCode);

    default:
      return new LivqenoChatError(chatCode, message);
  }
}

/**
 * Errors a retry can fix by itself: the connection, not the request, was
 * the problem. These are the ones the outbox keeps a send queued for; any
 * other code means the server looked at the message and said no.
 *
 * `INTERNAL_ERROR` is deliberately not here. It is a server bug, and
 * replaying the same frame at it on every reconnect is how a client turns
 * one bad deploy into a retry storm.
 */
export function isConnectivityError(error: unknown): boolean {
  if (!(error instanceof LivqenoChatError)) return false;
  return (
    error.code === 'CONNECTION_CLOSED' ||
    error.code === 'CONNECTION_FAILED' ||
    error.code === 'NETWORK_ERROR' ||
    error.code === 'TIMEOUT'
  );
}

// --- Deprecated Raven* aliases (renamed to Livqeno*). Same classes, so `instanceof` keeps working. ---
/** @deprecated Renamed to {@link LivqenoChatError}. */
export const RavenChatError = LivqenoChatError;
/** @deprecated Renamed to {@link LivqenoChatError}. */
export type RavenChatError = LivqenoChatError;
/** @deprecated Renamed to {@link LivqenoChatConnectionError}. */
export const RavenChatConnectionError = LivqenoChatConnectionError;
/** @deprecated Renamed to {@link LivqenoChatConnectionError}. */
export type RavenChatConnectionError = LivqenoChatConnectionError;
/** @deprecated Renamed to {@link LivqenoChatAuthenticationError}. */
export const RavenChatAuthenticationError = LivqenoChatAuthenticationError;
/** @deprecated Renamed to {@link LivqenoChatAuthenticationError}. */
export type RavenChatAuthenticationError = LivqenoChatAuthenticationError;
/** @deprecated Renamed to {@link LivqenoChatPermissionError}. */
export const RavenChatPermissionError = LivqenoChatPermissionError;
/** @deprecated Renamed to {@link LivqenoChatPermissionError}. */
export type RavenChatPermissionError = LivqenoChatPermissionError;
/** @deprecated Renamed to {@link LivqenoMessageError}. */
export const RavenMessageError = LivqenoMessageError;
/** @deprecated Renamed to {@link LivqenoMessageError}. */
export type RavenMessageError = LivqenoMessageError;
/** @deprecated Renamed to {@link LivqenoRateLimitError}. */
export const RavenRateLimitError = LivqenoRateLimitError;
/** @deprecated Renamed to {@link LivqenoRateLimitError}. */
export type RavenRateLimitError = LivqenoRateLimitError;
/** @deprecated Renamed to {@link LivqenoModerationError}. */
export const RavenModerationError = LivqenoModerationError;
/** @deprecated Renamed to {@link LivqenoModerationError}. */
export type RavenModerationError = LivqenoModerationError;
/** @deprecated Renamed to {@link LivqenoSlowModeError}. */
export const RavenSlowModeError = LivqenoSlowModeError;
/** @deprecated Renamed to {@link LivqenoSlowModeError}. */
export type RavenSlowModeError = LivqenoSlowModeError;
/** @deprecated Renamed to {@link LivqenoMessageBlockedError}. */
export const RavenMessageBlockedError = LivqenoMessageBlockedError;
/** @deprecated Renamed to {@link LivqenoMessageBlockedError}. */
export type RavenMessageBlockedError = LivqenoMessageBlockedError;
/** @deprecated Renamed to {@link LivqenoRoomError}. */
export const RavenRoomError = LivqenoRoomError;
/** @deprecated Renamed to {@link LivqenoRoomError}. */
export type RavenRoomError = LivqenoRoomError;
/** @deprecated Renamed to {@link LivqenoAttachmentError}. */
export const RavenAttachmentError = LivqenoAttachmentError;
/** @deprecated Renamed to {@link LivqenoAttachmentError}. */
export type RavenAttachmentError = LivqenoAttachmentError;
/** @deprecated Renamed to {@link isLivqenoChatError}. */
export const isRavenChatError = isLivqenoChatError;
/** @deprecated Renamed to {@link toLivqenoChatError}. */
export const toRavenChatError = toLivqenoChatError;
