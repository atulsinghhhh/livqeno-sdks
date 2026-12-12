// Models for the Phase 3 chat surface (docs/architecture/phase3-chat-contracts.md):
// inbox, moderation, push, pins, search, presence counts and recovery.
// Shapes match `@livqeno/chat`'s types one for one.

import 'errors.dart';
import 'models.dart';
import 'seq.dart';

// ---------------------------------------------------------------------------
// Inbox (§2)
// ---------------------------------------------------------------------------

/// Per-conversation push preference (§4.1). A muted conversation behaves
/// as [none].
enum LivqenoNotificationLevel { all, mentions, none }

/// The newest message in an inbox row: a summary, not the full message.
class LivqenoInboxLastMessage {
  const LivqenoInboxLastMessage({
    required this.id,
    required this.senderId,
    required this.type,
    required this.createdAt,
    this.seq,
    this.content,
  });

  factory LivqenoInboxLastMessage.fromJson(Map<String, dynamic> json) =>
      LivqenoInboxLastMessage(
        id: json['id'] as String? ?? '',
        seq: parseSeq(json['seq'])?.toString(),
        senderId: json['senderId'] as String? ?? '',
        content: json['content'] as String?,
        type: json['type'] as String? ?? 'TEXT',
        createdAt: DateTime.tryParse(json['createdAt'] as String? ?? '') ??
            DateTime.fromMillisecondsSinceEpoch(0, isUtc: true),
      );

  final String id;
  final String? seq;
  final String senderId;
  final String? content;
  final String type;
  final DateTime createdAt;
}

/// One conversation in this user's inbox.
class LivqenoInboxConversation {
  const LivqenoInboxConversation({
    required this.id,
    required this.type,
    required this.updatedAt,
    this.name,
    this.metadata = const {},
    this.role = 'MEMBER',
    this.muted = false,
    this.notifications = LivqenoNotificationLevel.all,
    this.lastMessage,
    this.unreadCount = 0,
    this.unreadMentions = 0,
    this.lastReadSeq,
  });

  factory LivqenoInboxConversation.fromJson(Map<String, dynamic> json) {
    final last = json['lastMessage'];
    return LivqenoInboxConversation(
      id: json['id'] as String,
      name: json['name'] as String?,
      type: json['type'] as String? ?? 'CHANNEL',
      metadata: json['metadata'] as Map<String, dynamic>? ?? const {},
      role: json['role'] as String? ?? 'MEMBER',
      muted: json['muted'] as bool? ?? false,
      notifications: parseNotificationLevel(json['notifications'] as String?),
      lastMessage: last is Map<String, dynamic>
          ? LivqenoInboxLastMessage.fromJson(last)
          : null,
      unreadCount: (json['unreadCount'] as num?)?.toInt() ?? 0,
      unreadMentions: (json['unreadMentions'] as num?)?.toInt() ?? 0,
      lastReadSeq: parseSeq(json['lastReadSeq'])?.toString(),
      updatedAt: DateTime.tryParse(json['updatedAt'] as String? ?? '') ??
          DateTime.fromMillisecondsSinceEpoch(0, isUtc: true),
    );
  }

  final String id;
  final String? name;

  /// `DIRECT`, `CHANNEL` or `ROOM`.
  final String type;
  final Map<String, dynamic> metadata;

  /// `MEMBER`, `MODERATOR` or `ADMIN`.
  final String role;
  final bool muted;
  final LivqenoNotificationLevel notifications;
  final LivqenoInboxLastMessage? lastMessage;
  final int unreadCount;

  /// Unread messages that mention this user.
  final int unreadMentions;
  final String? lastReadSeq;
  final DateTime updatedAt;

  /// Newest of the last message and the row's own update, which is what
  /// the inbox is sorted by.
  DateTime get lastActivity {
    final last = lastMessage?.createdAt;
    return last != null && last.isAfter(updatedAt) ? last : updatedAt;
  }

  LivqenoInboxConversation copyWith({
    bool? muted,
    LivqenoNotificationLevel? notifications,
    LivqenoInboxLastMessage? lastMessage,
    int? unreadCount,
    int? unreadMentions,
    String? lastReadSeq,
    DateTime? updatedAt,
  }) =>
      LivqenoInboxConversation(
        id: id,
        name: name,
        type: type,
        metadata: metadata,
        role: role,
        muted: muted ?? this.muted,
        notifications: notifications ?? this.notifications,
        lastMessage: lastMessage ?? this.lastMessage,
        unreadCount: unreadCount ?? this.unreadCount,
        unreadMentions: unreadMentions ?? this.unreadMentions,
        lastReadSeq: lastReadSeq ?? this.lastReadSeq,
        updatedAt: updatedAt ?? this.updatedAt,
      );
}

class LivqenoInboxPage {
  const LivqenoInboxPage({required this.conversations, this.nextCursor});

  factory LivqenoInboxPage.fromJson(Map<String, dynamic> json) =>
      LivqenoInboxPage(
        conversations: (json['conversations'] as List<dynamic>? ?? const [])
            .whereType<Map<String, dynamic>>()
            .map(LivqenoInboxConversation.fromJson)
            .toList(growable: false),
        nextCursor: json['nextCursor'] as String?,
      );

  final List<LivqenoInboxConversation> conversations;

  /// Pass back as `cursor` for the next page. Null once there are no more.
  final String? nextCursor;
}

// ---------------------------------------------------------------------------
// Moderation (§3)
// ---------------------------------------------------------------------------

enum LivqenoModerationKind { banned, unbanned, muted, unmuted }

/// A moderator action broadcast to the conversation.
class LivqenoMemberModerationEvent {
  const LivqenoMemberModerationEvent({
    required this.kind,
    required this.roomId,
    required this.userId,
    this.by,
    this.expiresAt,
  });

  final LivqenoModerationKind kind;
  final String roomId;
  final String userId;

  /// Who did it.
  final String? by;

  /// When a timed ban or mute lifts. Null for permanent ones.
  final DateTime? expiresAt;
}

/// This user lost access to a room they had not asked to leave.
class LivqenoRoomRemovedEvent {
  const LivqenoRoomRemovedEvent({required this.roomId, required this.reason});

  final String roomId;

  /// `BANNED` when a moderator banned them; `REMOVED` when their
  /// membership was revoked. Treat unknown values as "removed".
  final String reason;
}

/// This user's own standing in one conversation, as far as this client has
/// been told: a `member.*` event about them, or a refused send.
class LivqenoModerationState {
  const LivqenoModerationState({
    this.muted = false,
    this.mutedUntil,
    this.banned = false,
    this.bannedUntil,
  });

  final bool muted;
  final DateTime? mutedUntil;
  final bool banned;
  final DateTime? bannedUntil;
}

enum LivqenoFlagReason { spam, harassment, hate, sexual, violence, other }

class LivqenoBlock {
  const LivqenoBlock({required this.userId, this.createdAt});

  factory LivqenoBlock.fromJson(Map<String, dynamic> json) => LivqenoBlock(
        userId: (json['userId'] ?? json['blockedId'] ?? '') as String,
        createdAt: DateTime.tryParse(json['createdAt'] as String? ?? ''),
      );

  final String userId;
  final DateTime? createdAt;
}

// ---------------------------------------------------------------------------
// Push (§4)
// ---------------------------------------------------------------------------

enum LivqenoPushProvider { apns, fcm }

enum LivqenoDevicePlatform { ios, android, web }

class LivqenoDevice {
  const LivqenoDevice({
    required this.provider,
    required this.token,
    required this.platform,
    this.appBundleId,
    this.lastSeenAt,
    this.createdAt,
  });

  factory LivqenoDevice.fromJson(Map<String, dynamic> json) => LivqenoDevice(
        provider: json['provider'] == 'apns'
            ? LivqenoPushProvider.apns
            : LivqenoPushProvider.fcm,
        token: json['token'] as String? ?? '',
        platform: switch (json['platform']) {
          'ios' => LivqenoDevicePlatform.ios,
          'web' => LivqenoDevicePlatform.web,
          _ => LivqenoDevicePlatform.android,
        },
        appBundleId: json['appBundleId'] as String?,
        lastSeenAt: DateTime.tryParse(json['lastSeenAt'] as String? ?? ''),
        createdAt: DateTime.tryParse(json['createdAt'] as String? ?? ''),
      );

  final LivqenoPushProvider provider;
  final String token;
  final LivqenoDevicePlatform platform;
  final String? appBundleId;
  final DateTime? lastSeenAt;
  final DateTime? createdAt;
}

class LivqenoNotificationPreferences {
  const LivqenoNotificationPreferences({
    required this.roomId,
    required this.notifications,
    required this.muted,
  });

  final String roomId;
  final LivqenoNotificationLevel notifications;
  final bool muted;
}

LivqenoNotificationLevel parseNotificationLevel(String? value) {
  switch (value) {
    case 'mentions':
      return LivqenoNotificationLevel.mentions;
    case 'none':
      return LivqenoNotificationLevel.none;
    default:
      return LivqenoNotificationLevel.all;
  }
}

// ---------------------------------------------------------------------------
// Messages (§5)
// ---------------------------------------------------------------------------

/// A cursor-paginated list: search results, a thread, pins.
class LivqenoCursorPage<T> {
  const LivqenoCursorPage({
    required this.items,
    this.nextCursor,
    this.hasMore = false,
  });

  final List<T> items;

  /// Pass back as `cursor` for the next page.
  final String? nextCursor;
  final bool hasMore;
}

/// A `message.updated`, with why it happened.
class LivqenoMessageUpdate {
  const LivqenoMessageUpdate({required this.message, this.reason});

  final LivqenoMessage message;

  /// `link_preview` when the server's unfurl landed; usually absent for an
  /// edit (older servers only ever sent edits).
  final String? reason;
}

/// A message was pinned to, or unpinned from, its conversation.
class LivqenoPinEvent {
  const LivqenoPinEvent({
    required this.pinned,
    required this.roomId,
    required this.messageId,
    this.message,
    this.by,
    this.at,
  });

  final bool pinned;
  final String roomId;
  final String messageId;

  /// The full message, when the server includes it.
  final LivqenoMessage? message;
  final String? by;
  final DateTime? at;
}

// ---------------------------------------------------------------------------
// Presence (§6)
// ---------------------------------------------------------------------------

/// In a large room the server sends a count instead of one frame per
/// arrival, at most every five seconds.
class LivqenoPresenceCount {
  const LivqenoPresenceCount({required this.roomId, required this.online});

  final String roomId;
  final int online;
}

class LivqenoPresencePage {
  const LivqenoPresencePage({required this.presence, this.nextCursor});

  final List<LivqenoPresence> presence;
  final String? nextCursor;
}

// ---------------------------------------------------------------------------
// Recovery (§1)
// ---------------------------------------------------------------------------

/// The SDK could not catch up a room's edits and reactions — the client
/// was away longer than the server's 7-day event log — so it re-read the
/// newest page of history instead. A view holding its own copy of the
/// conversation should replace it with [page].
class LivqenoResyncEvent {
  const LivqenoResyncEvent({required this.roomId, required this.page});

  final String roomId;
  final LivqenoMessagePage page;
}

/// How one room's catch-up went.
class LivqenoRoomRecoveryResult {
  const LivqenoRoomRecoveryResult({
    required this.room,
    this.recovered = 0,
    this.gap = false,
    this.error,
  });

  final String room;
  final int recovered;

  /// The resume point was rejected and catch-up restarted from the
  /// newest page, so older missed messages were skipped.
  final bool gap;
  final LivqenoChatException? error;
}

/// Catch-up after a reconnect has finished. Anything recovered has already
/// been delivered through the usual streams.
class LivqenoRecoverySummary {
  const LivqenoRecoverySummary({
    this.recovered = 0,
    this.events = 0,
    this.resynced = const [],
    this.perRoom = const [],
    this.gap = false,
    this.errors = const [],
  });

  /// Missed messages delivered, across every room.
  final int recovered;

  /// Missed edits, deletes, reactions and moderation events applied from
  /// the event log.
  final int events;

  /// Rooms whose event log had expired, so history was re-read.
  final List<String> resynced;
  final List<LivqenoRoomRecoveryResult> perRoom;

  /// Some messages or events could not be recovered; reload the view.
  final bool gap;

  /// Rooms whose catch-up did not complete; retried on the next reconnect.
  final List<LivqenoRoomRecoveryResult> errors;
}

// ---------------------------------------------------------------------------
// Attachments
// ---------------------------------------------------------------------------

/// Step 1 of an upload: where to PUT the bytes.
class LivqenoAttachmentUploadTicket {
  const LivqenoAttachmentUploadTicket({
    required this.id,
    required this.filename,
    required this.mimeType,
    required this.size,
    required this.status,
    required this.uploadUrl,
    this.uploadMethod = 'PUT',
    this.uploadHeaders = const {},
    this.roomId,
    this.storageKey,
    this.expiresAt,
  });

  factory LivqenoAttachmentUploadTicket.fromJson(Map<String, dynamic> json) =>
      LivqenoAttachmentUploadTicket(
        id: json['id'] as String,
        roomId: json['roomId'] as String?,
        filename: json['filename'] as String? ?? 'upload',
        mimeType: json['mimeType'] as String? ?? 'application/octet-stream',
        size: (json['size'] as num?)?.toInt() ?? 0,
        storageKey: json['storageKey'] as String?,
        status: json['status'] as String? ?? 'pending',
        uploadUrl: json['uploadUrl'] as String? ?? '',
        uploadMethod: json['uploadMethod'] as String? ?? 'PUT',
        uploadHeaders:
            (json['uploadHeaders'] as Map<String, dynamic>? ?? const {})
                .map((key, value) => MapEntry(key, '$value')),
        expiresAt: DateTime.tryParse(json['expiresAt'] as String? ?? ''),
      );

  /// The `att_…` id to pass as `send(attachmentId: …)` once uploaded.
  final String id;
  final String? roomId;
  final String filename;
  final String mimeType;
  final int size;
  final String? storageKey;
  final String status;
  final String uploadUrl;
  final String uploadMethod;
  final Map<String, String> uploadHeaders;
  final DateTime? expiresAt;

  LivqenoAttachmentUploadTicket withStatus(String value) =>
      LivqenoAttachmentUploadTicket(
        id: id,
        roomId: roomId,
        filename: filename,
        mimeType: mimeType,
        size: size,
        storageKey: storageKey,
        status: value,
        uploadUrl: uploadUrl,
        uploadMethod: uploadMethod,
        uploadHeaders: uploadHeaders,
        expiresAt: expiresAt,
      );
}

/// Reads a list out of a response that may be a bare array or wrapped
/// under one of [keys].
List<Map<String, dynamic>> listOf(Object? response, List<String> keys) {
  if (response is List) {
    return response.whereType<Map<String, dynamic>>().toList();
  }
  if (response is Map<String, dynamic>) {
    for (final key in keys) {
      final value = response[key];
      if (value is List) {
        return value.whereType<Map<String, dynamic>>().toList();
      }
    }
  }
  return const [];
}
