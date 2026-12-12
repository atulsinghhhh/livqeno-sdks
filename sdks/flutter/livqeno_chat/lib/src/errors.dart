/// Stable error codes, identical to `@livqeno/chat`'s on the web.
///
/// A team shipping web and Flutter should be reading one vocabulary, and
/// a support conversation shouldn't depend on which platform the user was
/// on. `unknown` is the deliberate escape hatch: a code this version
/// predates becomes `unknown` with the original string preserved on
/// [LivqenoChatException.rawCode], rather than crashing an app that a
/// server upgrade moved underneath.
enum LivqenoChatErrorCode {
  invalidToken,
  tokenExpired,
  tokenRevoked,
  unauthorized,
  permissionDenied,
  notAMember,
  roomNotFound,
  notInRoom,
  conversationArchived,
  messageNotFound,
  messageDeleted,
  messageTooLarge,
  invalidMessage,
  invalidCursor,
  rateLimited,
  attachmentNotFound,

  /// A moderator muted this user in the conversation. They can still read.
  muted,

  /// Banned from the conversation, or app-wide.
  banned,

  /// A DIRECT conversation where one side has blocked the other.
  blocked,

  /// The conversation is in slow mode; see
  /// [LivqenoChatException.retryAfterSeconds].
  slowMode,

  /// The project's pre-send moderation hook refused the message; see
  /// [LivqenoChatException.reason].
  messageBlocked,

  /// The event log no longer reaches the resume point. The SDK handles
  /// this itself by re-reading history; you see it only if you call the
  /// events endpoint yourself.
  eventsExpired,

  /// Client-side only: a queued send was cancelled before it went out.
  messageCancelled,
  connectionFailed,
  connectionClosed,
  networkError,
  timeout,
  internalError,
  unknown,
}

/// The one error type this package throws.
///
/// Never a raw `WebSocketException`, a `SocketException`, or an HTTP
/// status: those are infrastructure Livqeno is meant to be hiding.
class LivqenoChatException implements Exception {
  const LivqenoChatException(
    this.code,
    this.message, {
    this.rawCode,
    this.retryAfterSeconds,
    this.reason,
    this.scope,
    this.queued = false,
    this.clientMessageId,
    this.cause,
  });

  /// Builds one from a server error payload: a WebSocket `error` frame or
  /// an HTTP error body.
  ///
  /// Over HTTP the API reports the canonical `RAVEN_*` code in `code` and
  /// the chat plane's own code in `legacyCode`. Reading `code` alone turned
  /// every REST failure into [LivqenoChatErrorCode.unknown], so the chat
  /// code wins when there is one, and a bare `RAVEN_` prefix is stripped
  /// as the fallback.
  factory LivqenoChatException.fromServer(Map<String, dynamic> json) {
    final legacy = json['legacyCode'] as String?;
    final code = json['code'] as String?;
    final raw = legacy ??
        (code != null && code.startsWith('RAVEN_')
            ? code.substring('RAVEN_'.length)
            : code);
    return LivqenoChatException(
      parseChatErrorCode(raw),
      json['message'] as String? ?? 'The chat request failed.',
      rawCode: raw,
      retryAfterSeconds: (json['retryAfterSeconds'] as num?)?.toInt(),
      reason: json['reason'] as String?,
      scope: json['scope'] as String?,
    );
  }

  /// A copy marked as belonging to a send that is still queued in the
  /// outbox. See [queued].
  LivqenoChatException asQueued(String clientMessageId) => LivqenoChatException(
        code,
        message,
        rawCode: rawCode,
        retryAfterSeconds: retryAfterSeconds,
        reason: reason,
        scope: scope,
        queued: true,
        clientMessageId: clientMessageId,
        cause: cause,
      );

  /// A copy tagged with the send it belongs to.
  LivqenoChatException forMessage(String clientMessageId) =>
      LivqenoChatException(
        code,
        message,
        rawCode: rawCode,
        retryAfterSeconds: retryAfterSeconds,
        reason: reason,
        scope: scope,
        queued: queued,
        clientMessageId: clientMessageId,
        cause: cause,
      );

  final LivqenoChatErrorCode code;
  final String message;

  /// The server's original code string. Set when [code] is
  /// [LivqenoChatErrorCode.unknown], so a developer can still see what
  /// arrived.
  final String? rawCode;

  /// Set on [LivqenoChatErrorCode.rateLimited] and
  /// [LivqenoChatErrorCode.slowMode]: how long to wait.
  final int? retryAfterSeconds;

  /// Set on [LivqenoChatErrorCode.messageBlocked]: what the moderation hook
  /// said, or `moderation_unavailable` when it could not be reached and
  /// the project fails closed.
  final String? reason;

  /// Set on [LivqenoChatErrorCode.rateLimited] when the server says which
  /// limit tripped. `conversation` is the per-conversation send cap.
  final String? scope;

  /// True on a `send()` failure that did not fail for good: the message is
  /// still in the outbox and goes out again, with the same idempotency
  /// key, when the connection comes back. Check this before showing an
  /// error — the message is pending, not lost.
  final bool queued;

  /// The idempotency key of the send this error belongs to, when it came
  /// from `send()`.
  final String? clientMessageId;

  final Object? cause;

  /// True when retrying could plausibly succeed. A rejected token or a
  /// message that's too large will fail identically forever.
  bool get isRetryable =>
      code == LivqenoChatErrorCode.networkError ||
      code == LivqenoChatErrorCode.timeout ||
      code == LivqenoChatErrorCode.connectionClosed ||
      code == LivqenoChatErrorCode.rateLimited ||
      code == LivqenoChatErrorCode.internalError;

  @override
  String toString() =>
      'LivqenoChatException(${rawCode ?? code.name}): $message';
}

/// Maps a server code string onto the enum.
LivqenoChatErrorCode parseChatErrorCode(String? raw) {
  switch (raw) {
    case 'INVALID_TOKEN':
      return LivqenoChatErrorCode.invalidToken;
    case 'TOKEN_EXPIRED':
      return LivqenoChatErrorCode.tokenExpired;
    case 'TOKEN_REVOKED':
      return LivqenoChatErrorCode.tokenRevoked;
    case 'UNAUTHORIZED':
      return LivqenoChatErrorCode.unauthorized;
    case 'PERMISSION_DENIED':
      return LivqenoChatErrorCode.permissionDenied;
    case 'NOT_A_MEMBER':
      return LivqenoChatErrorCode.notAMember;
    case 'ROOM_NOT_FOUND':
      return LivqenoChatErrorCode.roomNotFound;
    case 'NOT_IN_ROOM':
      return LivqenoChatErrorCode.notInRoom;
    case 'CONVERSATION_ARCHIVED':
      return LivqenoChatErrorCode.conversationArchived;
    case 'MESSAGE_NOT_FOUND':
      return LivqenoChatErrorCode.messageNotFound;
    case 'MESSAGE_DELETED':
      return LivqenoChatErrorCode.messageDeleted;
    case 'MESSAGE_TOO_LARGE':
      return LivqenoChatErrorCode.messageTooLarge;
    case 'INVALID_MESSAGE':
    case 'INVALID_MESSAGE_TYPE':
      return LivqenoChatErrorCode.invalidMessage;
    case 'INVALID_CURSOR':
      return LivqenoChatErrorCode.invalidCursor;
    case 'RATE_LIMITED':
      return LivqenoChatErrorCode.rateLimited;
    case 'MUTED':
      return LivqenoChatErrorCode.muted;
    case 'BANNED':
      return LivqenoChatErrorCode.banned;
    case 'BLOCKED':
      return LivqenoChatErrorCode.blocked;
    case 'SLOW_MODE':
      return LivqenoChatErrorCode.slowMode;
    case 'MESSAGE_BLOCKED':
      return LivqenoChatErrorCode.messageBlocked;
    case 'EVENTS_EXPIRED':
      return LivqenoChatErrorCode.eventsExpired;
    case 'MESSAGE_CANCELLED':
      return LivqenoChatErrorCode.messageCancelled;
    case 'ATTACHMENT_NOT_FOUND':
    case 'ATTACHMENTS_NOT_CONFIGURED':
    case 'ATTACHMENT_TOO_LARGE':
      return LivqenoChatErrorCode.attachmentNotFound;
    case 'CONNECTION_FAILED':
      return LivqenoChatErrorCode.connectionFailed;
    case 'CONNECTION_CLOSED':
      return LivqenoChatErrorCode.connectionClosed;
    case 'NETWORK_ERROR':
      return LivqenoChatErrorCode.networkError;
    case 'TIMEOUT':
      return LivqenoChatErrorCode.timeout;
    case 'INTERNAL_ERROR':
      return LivqenoChatErrorCode.internalError;
    default:
      return LivqenoChatErrorCode.unknown;
  }
}

/// Failures a retry can fix by itself: the connection, not the request,
/// was the problem. These are the ones the outbox keeps a send queued for;
/// any other code means the server looked at the message and said no.
///
/// `internalError` is deliberately not here: replaying the same frame at a
/// server bug on every reconnect turns one bad deploy into a retry storm.
bool isConnectivityError(Object error) =>
    error is LivqenoChatException &&
    (error.code == LivqenoChatErrorCode.connectionClosed ||
        error.code == LivqenoChatErrorCode.connectionFailed ||
        error.code == LivqenoChatErrorCode.networkError ||
        error.code == LivqenoChatErrorCode.timeout);
