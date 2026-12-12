// ignore_for_file: deprecated_member_use
/// Livqeno Live Streaming for Flutter.
///
/// ```dart
/// final stream = await LivqenoLiveStream.join(credentials);
///
/// if (stream.isHost) {
///   await stream.room.enableCamera();
///   await stream.room.enableMicrophone();
/// }
///
/// stream.room.participantChanges.listen((participants) { ... });
/// stream.chat?.messages.listen((message) { ... });
///
/// await stream.react('❤️');
/// await stream.leave();
/// ```
///
/// The same concepts as Livqeno Web, React, and React Native: a stream, a
/// host, co-hosts, viewers, live chat, reactions. Only the syntax follows
/// Dart.
///
/// Composes `livqeno_rtc` and `livqeno_chat` rather than reimplementing
/// either: `LivqenoLiveStream.room` is an ordinary [LivqenoRoom] and
/// `LivqenoLiveStream.chat` is an ordinary [LivqenoChat], so every existing
/// API on both packages already works on a stream.
library;

// The deprecated `RavenChat`/`RavenRoom` aliases are re-exported from their
// own packages (never redeclared here), so importing both this package and
// livqeno_rtc/livqeno_chat never sees two conflicting `RavenRoom`s.
// LivqenoMessage, LivqenoReactionEvent, LivqenoParticipant and LivqenoVideoView are
// re-exported too: they are what `stream.chat` and `stream.room` hand back, so a
// live-only app can name them without depending on livqeno_chat/livqeno_rtc itself.
export 'package:livqeno_chat/livqeno_chat.dart'
    show LivqenoChat, LivqenoMessage, LivqenoReactionEvent;
export 'package:livqeno_rtc/livqeno_rtc.dart'
    show LivqenoRoom, LivqenoParticipant, LivqenoVideoView;

export 'src/live_player.dart' show LivqenoLivePlayer;
export 'src/live_stream.dart' show LivqenoLiveStream;
export 'src/types.dart'
    show
        LivqenoLiveStageEvent,
        LivqenoLiveStreamChatCredentials,
        LivqenoLiveStreamCredentials,
        LivqenoLiveStreamPlayback,
        LivqenoLiveStreamRole,
        LivqenoLiveStreamRoleX,
        LivqenoLiveStreamRtcCredentials;

// Deliberately not re-exported here: everything livqeno_rtc/livqeno_chat
// themselves keep private (flutter_webrtc, the signaling client, the
// peer-connection engine, the frame vocabulary). Import livqeno_rtc or
// livqeno_chat directly for anything beyond LivqenoRoom/LivqenoChat: this
// package only adds the stream-level composition on top.
