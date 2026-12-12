# livqeno_chat

Livqeno Chat for Flutter — real-time messaging with durable history,
presence, typing indicators, reactions, read receipts and threads.
Connect, send and listen without writing WebSocket code.

Part of [Livqeno](https://livqeno.com), managed real-time communication infrastructure.

## Requirements

- Dart SDK **>= 3.6.0**
- Flutter **>= 3.27.0**

## Install

```yaml
dependencies:
  livqeno_chat: ^0.2.0
```

## Use

The chat token is minted by your backend and is a separate credential from
an RTC token — neither works on the other plane.

```dart
import 'package:livqeno_chat/livqeno_chat.dart';

final chat = LivqenoChat(token: grant.token, apiUrl: grant.apiUrl);

await chat.connect('room_123');

chat.messages.listen((message) => setState(() => _messages.add(message)));

await chat.send('Hello everyone!');
```

`LivqenoChat` extends `ChangeNotifier`, so a widget can rebuild from it
directly, with typed streams (`messages`, `typing`, `presence`,
`reactions`, `readReceipts`, `connectionStateChanges`, `errors`) for logic
outside the widget tree.

Postgres is the source of truth: a message is reported sent only once it is
durably stored, a retried send never duplicates, and a client that was
offline catches up from history rather than the socket.

## Offline, inbox, moderation and push

- **Recovery.** After a reconnect the client replays missed messages and
  then the edits, deletes, reactions and moderation events around them,
  in order and de-duplicated. Listen to `recovered` to know when it is
  done, and to `resyncs` for the rare case the server's event log no
  longer reached back far enough.
- **Outbox.** A send the connection drops stays queued (`chat.outbox`) and
  goes out on reconnect with the same idempotency key — never twice. Pass
  `outboxStorage:` to keep it across restarts.
- **Inbox.** `chat.inbox.load()` lists this user's conversations with
  unread counts that keep themselves current.
- **Moderation.** `block`, `flagMessage`, and for moderators `ban` /
  `mute` with durations; `memberModeration` and `removedFromRoom` streams.
- **Push.** `registerDevice`, `setNotificationLevel`, `muteConversation`.
- **Attachments.** `uploadAttachment(bytes, …)` then
  `send(text, attachmentId: ticket.id)`.

## Independent of livqeno_rtc

WebSocket and HTTP only — no WebRTC. A messaging app never pulls in a
media stack, and a video app never pulls in a message store. Use both
together for a call with a chat panel.

## Documentation

- [Flutter SDK reference](https://docs.livqeno.com/sdk/flutter)
- [Chat overview](https://docs.livqeno.com/chat)
- Runnable example: [`examples/flutter-rtc-chat`](https://github.com/atulsinghhhh/livqeno-sdks/tree/main/examples/flutter-rtc-chat)

## License

MIT
