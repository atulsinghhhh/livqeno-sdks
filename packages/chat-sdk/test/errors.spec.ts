import {
  LivqenoAttachmentError,
  LivqenoChatAuthenticationError,
  LivqenoChatConnectionError,
  LivqenoChatError,
  LivqenoChatPermissionError,
  LivqenoMessageError,
  LivqenoRateLimitError,
  LivqenoRoomError,
  isLivqenoChatError,
  toLivqenoChatError,
} from '../src/errors';

describe('toLivqenoChatError', () => {
  it.each([
    ['INVALID_TOKEN', LivqenoChatAuthenticationError],
    ['TOKEN_EXPIRED', LivqenoChatAuthenticationError],
    ['TOKEN_REVOKED', LivqenoChatAuthenticationError],
    ['UNAUTHORIZED', LivqenoChatAuthenticationError],
    ['PERMISSION_DENIED', LivqenoChatPermissionError],
    ['NOT_A_MEMBER', LivqenoChatPermissionError],
    ['ROOM_NOT_FOUND', LivqenoRoomError],
    ['NOT_IN_ROOM', LivqenoRoomError],
    ['CONVERSATION_ARCHIVED', LivqenoRoomError],
    ['MESSAGE_TOO_LARGE', LivqenoMessageError],
    ['MESSAGE_NOT_FOUND', LivqenoMessageError],
    ['INVALID_CURSOR', LivqenoMessageError],
    ['ATTACHMENT_TOO_LARGE', LivqenoAttachmentError],
    ['ATTACHMENTS_NOT_CONFIGURED', LivqenoAttachmentError],
    ['CONNECTION_FAILED', LivqenoChatConnectionError],
    ['TIMEOUT', LivqenoChatConnectionError],
  ])('maps %s to the specific error class a developer would catch', (code, expected) => {
    const error = toLivqenoChatError(code, 'something happened');
    expect(error).toBeInstanceOf(expected);
    expect(error.code).toBe(code);
  });

  it('carries retryAfterSeconds through on a rate limit', () => {
    const error = toLivqenoChatError('RATE_LIMITED', 'slow down', { retryAfterSeconds: 12 });
    expect(error).toBeInstanceOf(LivqenoRateLimitError);
    expect((error as LivqenoRateLimitError).retryAfterSeconds).toBe(12);
  });

  it('falls back to the base class for a code this SDK version does not know', () => {
    const error = toLivqenoChatError('SOME_FUTURE_CODE', 'from a newer server');
    expect(error).toBeInstanceOf(LivqenoChatError);
    expect(error.code).toBe('SOME_FUTURE_CODE');
  });

  it('defaults to INTERNAL_ERROR when the server sent no code at all', () => {
    expect(toLivqenoChatError(undefined, 'unknown').code).toBe('INTERNAL_ERROR');
  });
});

describe('isLivqenoChatError', () => {
  it('recognises every subclass, so one catch covers the whole SDK', () => {
    expect(isLivqenoChatError(new LivqenoRateLimitError('x'))).toBe(true);
    expect(isLivqenoChatError(new LivqenoRoomError('x'))).toBe(true);
    expect(isLivqenoChatError(new Error('plain'))).toBe(false);
    expect(isLivqenoChatError('not an error')).toBe(false);
  });
});

describe('error surface', () => {
  it('keeps the underlying cause without exposing it in the message', () => {
    const cause = new TypeError('fetch failed: ECONNREFUSED 10.0.0.1:5432');
    const error = new LivqenoChatConnectionError('Could not reach Livqeno', 'NETWORK_ERROR', cause);
    expect(error.message).toBe('Could not reach Livqeno');
    expect(error.cause).toBe(cause);
  });

  it('sets a distinct name per class so stack traces and logs read clearly', () => {
    expect(new LivqenoChatAuthenticationError('x').name).toBe('LivqenoChatAuthenticationError');
    expect(new LivqenoRateLimitError('x').name).toBe('LivqenoRateLimitError');
  });
});

describe('deprecated Raven* aliases', () => {
  it('are the same classes and functions as the Livqeno* names', async () => {
    const legacy = await import('../src/index');
    expect(legacy.RavenChatError).toBe(legacy.LivqenoChatError);
    expect(legacy.RavenRateLimitError).toBe(legacy.LivqenoRateLimitError);
    expect(legacy.isRavenChatError).toBe(legacy.isLivqenoChatError);
    const error = new legacy.RavenRoomError('x');
    expect(error).toBeInstanceOf(legacy.LivqenoRoomError);
    expect(error).toBeInstanceOf(legacy.RavenChatError);
  });
});
