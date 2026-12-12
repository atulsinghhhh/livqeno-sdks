import 'dart:async';

import 'package:flutter/widgets.dart' show AppLifecycleState;
import 'package:flutter_test/flutter_test.dart';
// ignore: implementation_imports
import 'package:flutter_webrtc/src/native/media_stream_impl.dart';
// ignore: implementation_imports
import 'package:flutter_webrtc/src/native/media_stream_track_impl.dart';
import 'package:livqeno_rtc/src/errors.dart';
import 'package:livqeno_rtc/src/internal/engine.dart';
import 'package:livqeno_rtc/src/internal/protocol.dart';
import 'package:livqeno_rtc/src/internal/signaling_client.dart';
import 'package:livqeno_rtc/src/room.dart';

import 'helpers/fake_socket.dart';
import 'helpers/fake_webrtc_platform.dart';

/// A stream a re-capture hands back, with the one video track it carries.
class _CapturedStream extends MediaStreamNative {
  _CapturedStream(String id, this.video) : super(id, 'local');

  final MediaStreamTrackNative video;

  @override
  List<MediaStreamTrackNative> getVideoTracks() => [video];
}

/// What the app going to the background and coming back does to a call:
/// Android takes the camera away and the OS may suspend the sockets, and the
/// room used to notice neither.
void main() {
  late FakeSocket socket;
  late FakeWebRtcPlatform platform;

  setUp(() => platform = FakeWebRtcPlatform());
  tearDown(() => platform.dispose());

  SignalingClient clientFor() {
    socket = FakeSocket();
    return SignalingClient(
      endpoint: 'ws://localhost:4000/v1/rtc',
      token: fakeToken({'rid': 'room-1', 'sub': 'alice'}),
      roomId: 'room-1',
      autoReconnect: false,
      socketFactory: (_) async => socket,
    );
  }

  /// A joined room with a connected peer connection and a published camera.
  Future<
      ({
        LivqenoRoom room,
        LivqenoEngine engine,
        SignalingClient signaling,
        String pcId,
      })> publishingRoom({bool muted = false, bool camera = true}) async {
    final signaling = clientFor();
    final engine = LivqenoEngine(
        signaling: signaling, iceServers: const [], adaptiveStream: false);
    final room = LivqenoRoom.attach(
      signaling: signaling,
      engine: engine,
      roomId: 'room-1',
      localIdentity: 'alice',
    );

    final joining = signaling.connect();
    await Future<void>.delayed(Duration.zero);
    socket.receive({
      'type': ServerMessageType.roomJoined,
      'roomId': 'room-1',
      'participants': const [],
    });
    await joining;

    socket.receive({'type': ServerMessageType.sdpOffer, 'sdp': 'v=0 offer'});
    await Future<void>.delayed(Duration.zero);
    await Future<void>.delayed(Duration.zero);
    final pcId = platform.lastPeerConnectionId!;
    await platform.signalingState(pcId, 'stable');

    if (camera) {
      final media = fakeLocalMedia(pcId, trackId: 'camera-1');
      await engine.publish(
          source: 'camera', stream: media.stream, track: media.track);
      await Future<void>.delayed(Duration.zero);
      // The publish's own offer is answered: the connection is stable again, which
      // is the state in which an ICE restart is allowed to go out.
      await platform.signalingState(pcId, 'stable');
      if (muted) await engine.setMuted('camera', true);
    }
    return (room: room, engine: engine, signaling: signaling, pcId: pcId);
  }

  Future<void> close(
      ({
        LivqenoRoom room,
        LivqenoEngine engine,
        SignalingClient signaling,
        String pcId,
      }) r) async {
    r.room.dispose();
    await Future<void>.delayed(Duration.zero);
  }

  /// Wires the re-capture so a test can see it happen and name what it returns.
  _CapturedStream captureOnResume(LivqenoRoom room, String pcId,
      {List<int>? calls}) {
    final track =
        MediaStreamTrackNative('camera-2', 'fake', 'video', true, pcId);
    final stream = _CapturedStream('stream-camera-2', track);
    room.captureCameraOverride = () async {
      calls?.add(1);
      return stream;
    };
    return stream;
  }

  final t0 = DateTime(2026, 12, 8, 12);

  group('returning from the background', () {
    test(
        're-captures a published camera and swaps it in behind the same sender',
        () async {
      final r = await publishingRoom();
      final captures = <int>[];
      final fresh = captureOnResume(r.room, r.pcId, calls: captures);
      final before = platform.replacedTracks.length;

      await r.room.handleAppLifecycleState(AppLifecycleState.paused, now: t0);
      await r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(seconds: 1)));

      expect(captures, hasLength(1));
      expect(platform.replacedTracks.length, before + 1);
      expect(platform.replacedTracks.last, 'camera-2');
      final published = r.engine.publishedTrack('camera')!;
      expect(published.track.id, 'camera-2');
      expect(identical(published.stream, fresh), isTrue,
          reason:
              'the published stream is swapped too, so unpublish() releases the capture that is really running');
      await close(r);
    });

    test('disposes the stream it replaced instead of leaking it', () async {
      final r = await publishingRoom();
      captureOnResume(r.room, r.pcId);
      final disposesBefore =
          platform.calls.where((c) => c == 'streamDispose').length;

      await r.room.handleAppLifecycleState(AppLifecycleState.paused, now: t0);
      await r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(seconds: 1)));

      expect(platform.calls.where((c) => c == 'streamDispose').length,
          disposesBefore + 1);
      await close(r);
    });

    test('does nothing when the app was never in the background', () async {
      final r = await publishingRoom();
      final captures = <int>[];
      captureOnResume(r.room, r.pcId, calls: captures);

      // `inactive` is also a permission dialog or the notification shade.
      await r.room.handleAppLifecycleState(AppLifecycleState.inactive, now: t0);
      await r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(seconds: 30)));

      expect(captures, isEmpty);
      await close(r);
    });

    test('leaves a muted camera alone', () async {
      final r = await publishingRoom(muted: true);
      final captures = <int>[];
      captureOnResume(r.room, r.pcId, calls: captures);

      await r.room.handleAppLifecycleState(AppLifecycleState.paused, now: t0);
      await r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(seconds: 1)));

      expect(captures, isEmpty);
      await close(r);
    });

    test('does not touch the camera when none is published', () async {
      final r = await publishingRoom(camera: false);
      final captures = <int>[];
      captureOnResume(r.room, r.pcId, calls: captures);

      await r.room.handleAppLifecycleState(AppLifecycleState.paused, now: t0);
      await r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(seconds: 1)));

      expect(captures, isEmpty);
      await close(r);
    });

    test(
        'a trip of a few seconds recaptures the camera but does not restart ICE',
        () async {
      final r = await publishingRoom();
      captureOnResume(r.room, r.pcId);
      final offersBefore = socket.sent
          .where((m) => m['type'] == ClientMessageType.sdpOffer)
          .length;

      await r.room.handleAppLifecycleState(AppLifecycleState.hidden, now: t0);
      await r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(seconds: 2)));
      await Future<void>.delayed(Duration.zero);

      expect(
          socket.sent
              .where((m) => m['type'] == ClientMessageType.sdpOffer)
              .length,
          offersBefore);
      await close(r);
    });

    test(
        'a longer absence restarts ICE onto whatever network the device is on now',
        () async {
      final r = await publishingRoom();
      captureOnResume(r.room, r.pcId);
      final offersBefore = socket.sent
          .where((m) => m['type'] == ClientMessageType.sdpOffer)
          .length;

      await r.room.handleAppLifecycleState(AppLifecycleState.paused, now: t0);
      await r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(minutes: 2)));
      await Future<void>.delayed(Duration.zero);

      final offers = socket.sent
          .where((m) => m['type'] == ClientMessageType.sdpOffer)
          .toList();
      expect(offers.length, greaterThan(offersBefore),
          reason: 'an ICE-restart offer must go out');
      await close(r);
    });

    test('reports a failed camera re-capture on errors instead of throwing',
        () async {
      final r = await publishingRoom();
      r.room.captureCameraOverride =
          () async => throw StateError('camera is in use by another app');
      final errors = <LivqenoException>[];
      final sub = r.room.errors.listen(errors.add);

      await r.room.handleAppLifecycleState(AppLifecycleState.paused, now: t0);
      await r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(seconds: 1)));
      await Future<void>.delayed(Duration.zero);

      expect(errors, hasLength(1));
      expect(errors.single.code, LivqenoErrorCode.mediaError);
      expect(r.engine.publishedTrack('camera')!.track.id, 'camera-1',
          reason: 'the old track stays in place when the new capture fails');
      await sub.cancel();
      await close(r);
    });

    test('releases a capture that finished after the camera was disabled',
        () async {
      final r = await publishingRoom();
      final fresh = captureOnResume(r.room, r.pcId);
      final replacedBefore = platform.replacedTracks.length;
      final gate = Completer<void>();
      r.room.captureCameraOverride = () async {
        await gate.future;
        return fresh;
      };

      await r.room.handleAppLifecycleState(AppLifecycleState.paused, now: t0);
      final resuming = r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(seconds: 1)));
      await r.engine
          .unpublish('camera'); // the app disables the camera meanwhile
      gate.complete();
      await resuming;

      expect(platform.replacedTracks.length, replacedBefore,
          reason:
              'nothing must be swapped into a camera that is no longer published');
      expect(r.engine.publishedTrack('camera'), isNull);
      await close(r);
    });
  });

  group('wired to the framework', () {
    test('the real lifecycle callbacks reach the room, and stop after dispose',
        () async {
      final r = await publishingRoom();
      final captures = <int>[];
      captureOnResume(r.room, r.pcId, calls: captures);
      final binding = TestWidgetsFlutterBinding.instance;

      binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
      binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
      await Future<void>.delayed(Duration.zero);
      await Future<void>.delayed(Duration.zero);
      expect(captures, hasLength(1),
          reason: 'the room must be registered with the framework on attach');

      r.room.dispose();
      binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
      binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
      await Future<void>.delayed(Duration.zero);
      expect(captures, hasLength(1),
          reason:
              'a disposed room must be unregistered, not kept alive by the binding');
    });
  });

  group('after the room is disposed', () {
    test('lifecycle changes are ignored', () async {
      final r = await publishingRoom();
      final captures = <int>[];
      captureOnResume(r.room, r.pcId, calls: captures);
      r.room.dispose();

      await r.room.handleAppLifecycleState(AppLifecycleState.paused, now: t0);
      await r.room.handleAppLifecycleState(AppLifecycleState.resumed,
          now: t0.add(const Duration(minutes: 5)));

      expect(captures, isEmpty);
    });
  });
}
