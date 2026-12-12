/// Livqeno Chat for Flutter: real-time messaging.
///
/// ```dart
/// final chat = LivqenoChat(token: token, apiUrl: apiUrl);
/// await chat.connect('room_123');
///
/// chat.messages.listen((message) => print('${message.senderId}: ${message.text}'));
/// await chat.send('Hello everyone!');
/// ```
///
/// Talks to the same Livqeno Chat service as the web and React Native
/// SDKs, over the same protocol: there is no mobile-specific backend.
/// Durable history, presence, typing, reactions, read receipts and
/// threads all behave identically across platforms.
///
/// Independent of `livqeno_rtc`: a messaging app never pulls in a WebRTC
/// stack, and a video app never pulls in a message store. Use both
/// together for a call with a chat panel.
library;

export 'src/chat_client.dart' show LivqenoChat;
export 'src/errors.dart' show LivqenoChatErrorCode, LivqenoChatException;
export 'src/inbox.dart' show LivqenoInbox;
export 'src/outbox.dart'
    show
        LivqenoMemoryOutboxStorage,
        LivqenoOutbox,
        LivqenoOutboxEntry,
        LivqenoOutboxStatus,
        LivqenoOutboxStorage;
export 'src/phase3_models.dart'
    show
        LivqenoAttachmentUploadTicket,
        LivqenoBlock,
        LivqenoCursorPage,
        LivqenoDevice,
        LivqenoDevicePlatform,
        LivqenoFlagReason,
        LivqenoInboxConversation,
        LivqenoInboxLastMessage,
        LivqenoInboxPage,
        LivqenoMemberModerationEvent,
        LivqenoMessageUpdate,
        LivqenoModerationKind,
        LivqenoModerationState,
        LivqenoNotificationLevel,
        LivqenoNotificationPreferences,
        LivqenoPinEvent,
        LivqenoPresenceCount,
        LivqenoPresencePage,
        LivqenoPushProvider,
        LivqenoRecoverySummary,
        LivqenoResyncEvent,
        LivqenoRoomRecoveryResult,
        LivqenoRoomRemovedEvent;
export 'src/seq.dart' show compareSeq;
export 'src/models.dart'
    show
        LivqenoAttachment,
        LivqenoChatConnectionState,
        LivqenoLinkPreview,
        LivqenoMessage,
        LivqenoMessagePage,
        LivqenoMessageType,
        LivqenoPresence,
        LivqenoPresenceStatus,
        LivqenoReaction,
        LivqenoReactionEvent,
        LivqenoReadState,
        LivqenoTypingEvent;

// Deliberately not exported: the WebSocket channel, the REST client, the
// frame vocabulary, and the backoff policy. A developer using Livqeno Chat
// should never need to know a WebSocket is involved.
