import 'package:livqeno_rtc/livqeno_rtc.dart' show LivqenoIceServer;

/// A stream identity's role: the same three values the backend, the
/// server SDKs, and the web/React/React Native SDKs all use. HOST and
/// CO_HOST carry identical RTC/chat grants; the difference is bookkeeping,
/// never something this SDK infers on its own.
enum LivqenoLiveStreamRole { host, coHost, viewer }

/// `true` for [LivqenoLiveStreamRole.host] and [LivqenoLiveStreamRole.coHost].
extension LivqenoLiveStreamRoleX on LivqenoLiveStreamRole {
  bool get isHost =>
      this == LivqenoLiveStreamRole.host ||
      this == LivqenoLiveStreamRole.coHost;
}

/// Parses the wire value (`"HOST"`, `"CO_HOST"`, `"VIEWER"`) your backend
/// sends. Throws on anything else: silently defaulting an unrecognised
/// role would be the one place getting this wrong actually matters.
LivqenoLiveStreamRole livqenoLiveStreamRoleFromJson(String value) {
  switch (value) {
    case 'HOST':
      return LivqenoLiveStreamRole.host;
    case 'CO_HOST':
      return LivqenoLiveStreamRole.coHost;
    case 'VIEWER':
      return LivqenoLiveStreamRole.viewer;
    default:
      throw ArgumentError.value(value, 'value', 'Unknown live stream role.');
  }
}

/// The RTC half of a stream credential: identical fields to what
/// `Livqeno(token:, endpoint:)` already takes.
class LivqenoLiveStreamRtcCredentials {
  const LivqenoLiveStreamRtcCredentials({
    required this.token,
    required this.endpoint,
    this.iceServers,
  });

  factory LivqenoLiveStreamRtcCredentials.fromJson(Map<String, dynamic> json) =>
      LivqenoLiveStreamRtcCredentials(
        token: json['token'] as String,
        endpoint: json['endpoint'] as String,
        iceServers: (json['iceServers'] as List<dynamic>?)
            ?.map((server) =>
                LivqenoIceServer.fromJson(server as Map<String, dynamic>))
            .toList(growable: false),
      );

  final String token;
  final String endpoint;
  final List<LivqenoIceServer>? iceServers;
}

/// The chat half of a stream credential. Absent entirely when the stream
/// has no chat conversation attached.
class LivqenoLiveStreamChatCredentials {
  const LivqenoLiveStreamChatCredentials({
    required this.token,
    required this.conversations,
    this.apiUrl,
    this.chatUrl,
  });

  factory LivqenoLiveStreamChatCredentials.fromJson(
          Map<String, dynamic> json) =>
      LivqenoLiveStreamChatCredentials(
        token: json['token'] as String,
        apiUrl: json['apiUrl'] as String?,
        chatUrl: json['chatUrl'] as String?,
        conversations: (json['conversations'] as List<dynamic>? ?? const [])
            .map((value) => value as String)
            .toList(growable: false),
      );

  final String token;
  final String? apiUrl;
  final String? chatUrl;

  /// The conversation(s) this token may touch. [LivqenoLiveStream] connects
  /// to the first one: a stream has exactly one chat conversation today.
  final List<String> conversations;
}

/// Everything [LivqenoLiveStream.join] needs, minted server-side by
/// `@livqeno/server`'s `addHost()`/`createViewerToken()` (or the
/// equivalent `livqeno` (Python) call): never construct one of these by hand.
///
/// Mirrors `@livqeno/live`'s `LiveStreamCredentials` field-for-field,
/// which is the reason [LivqenoLiveStreamCredentials.fromJson] accepts
/// exactly the JSON your backend forwards without any translation.
class LivqenoLiveStreamCredentials {
  const LivqenoLiveStreamCredentials({
    required this.streamId,
    required this.role,
    this.rtc,
    this.chat,
    this.chatRootMessageId,
    this.rtcRoom,
    this.identity,
    this.playback,
  });

  factory LivqenoLiveStreamCredentials.fromJson(Map<String, dynamic> json) =>
      LivqenoLiveStreamCredentials(
        streamId: json['streamId'] as String,
        role: livqenoLiveStreamRoleFromJson(json['role'] as String),
        rtc: json['rtc'] == null
            ? null
            : LivqenoLiveStreamRtcCredentials.fromJson(
                json['rtc'] as Map<String, dynamic>),
        chat: json['chat'] == null
            ? null
            : LivqenoLiveStreamChatCredentials.fromJson(
                json['chat'] as Map<String, dynamic>),
        chatRootMessageId: json['chatRootMessageId'] as String?,
        rtcRoom: json['rtcRoom'] as String?,
        identity: json['identity'] as String?,
        playback: json['playback'] == null
            ? null
            : LivqenoLiveStreamPlayback.fromJson(
                json['playback'] as Map<String, dynamic>),
      );

  final String streamId;
  final LivqenoLiveStreamRole role;

  /// Absent on a BROADCAST viewer's playback credential, which carries
  /// [playback] instead.
  final LivqenoLiveStreamRtcCredentials? rtc;
  final LivqenoLiveStreamChatCredentials? chat;

  /// The stream's public id. `LivqenoLiveStream.join()` doesn't use this to
  /// pick a room — it joins whatever room the [rtc] token itself names,
  /// which for a cascaded viewer of an `edgeScaling` stream may be an edge
  /// room on another media node. That placement is never surfaced here;
  /// this field stays [streamId] either way, and exists only for
  /// display/logging.
  final String? rtcRoom;

  /// This identity, from the mint response.
  final String? identity;

  /// HLS playback for a BROADCAST viewer (mint with `acceptPlayback`).
  final LivqenoLiveStreamPlayback? playback;

  /// The chat message every viewer's reaction attaches to. `null` for a
  /// stream with no chat conversation attached.
  final String? chatRootMessageId;
}

/// A BROADCAST viewer's HLS playback. [url] may name a manifest that isn't
/// published yet while [status] is `STARTING`; [LivqenoLivePlayer] retries.
class LivqenoLiveStreamPlayback {
  const LivqenoLiveStreamPlayback({
    required this.url,
    required this.status,
    this.llhlsUrl,
    this.beacon,
  });

  factory LivqenoLiveStreamPlayback.fromJson(Map<String, dynamic> json) =>
      LivqenoLiveStreamPlayback(
        url: json['url'] as String?,
        llhlsUrl: json['llhlsUrl'] as String?,
        beacon: json['beacon'] == null
            ? null
            : LivqenoPlaybackBeacon.fromJson(
                json['beacon'] as Map<String, dynamic>),
        status: json['status'] as String? ?? 'NOT_STARTED',
      );

  final String? url;

  /// Low-latency HLS (about 2 s behind live) when the deployment serves
  /// it. Pass it as [LivqenoLivePlayer.lowLatencyUrl].
  final String? llhlsUrl;

  /// Watch-time heartbeat for viewer-minute billing. Pass it as
  /// [LivqenoLivePlayer.beacon].
  final LivqenoPlaybackBeacon? beacon;
  final String status;
}

/// A stage signal, from the stream's chat (live-streaming-v2.md §3.4).
/// `invited`, `promoted` and `demoted` are only ever accepted from the
/// server; `raise_hand` / `lower_hand` come from the viewer named.
class LivqenoLiveStageEvent {
  const LivqenoLiveStageEvent({
    required this.action,
    required this.identity,
    required this.forMe,
    this.role,
  });

  final String action;
  final String identity;
  final bool forMe;
  final String? role;
}

/// Where a player reports watch time while playing (viewer-minute billing).
class LivqenoPlaybackBeacon {
  const LivqenoPlaybackBeacon(
      {required this.url, required this.token, required this.intervalSec});

  factory LivqenoPlaybackBeacon.fromJson(Map<String, dynamic> json) =>
      LivqenoPlaybackBeacon(
        url: json['url'] as String,
        token: json['token'] as String,
        intervalSec: (json['intervalSec'] as num?)?.toInt() ?? 30,
      );

  final String url;
  final String token;
  final int intervalSec;
}
