/// Livqeno for Flutter: real-time audio and video.
///
/// ```dart
/// final livqeno = Livqeno(token: token, endpoint: endpoint);
/// final room = await livqeno.join('room_123');
///
/// await room.enableCamera();
/// await room.enableMicrophone();
/// ```
///
/// The same concepts as Livqeno Web and Livqeno React Native: a room, a
/// participant, a camera, a microphone. Only the syntax follows Dart.
///
/// For messaging, add `livqeno_chat`: the two are independent packages, so
/// a video app never carries a message store and a chat app never carries
/// WebRTC.
library;

export 'src/errors.dart'
    show
        LivqenoErrorCode,
        LivqenoException,
        LivqenoPermission,
        LivqenoPermissionException;
export 'src/e2ee.dart'
    show
        LivqenoE2EEOptions,
        LivqenoE2EEState,
        LivqenoE2EEStateUpdate,
        LivqenoKeyProvider;
export 'src/permissions.dart' show LivqenoPermissions;
export 'src/livqeno.dart' show Livqeno, LivqenoIceServer;
export 'src/room.dart' show LivqenoRoom;
export 'src/types.dart'
    show
        LivqenoAgentState,
        LivqenoAgentStateChanged,
        LivqenoConnectionQuality,
        LivqenoConnectionQualityUpdate,
        LivqenoConnectionState,
        LivqenoDataChannelKind,
        LivqenoDataMessage,
        LivqenoDataThrottled,
        LivqenoDisconnectReason,
        LivqenoGrants,
        LivqenoMediaState,
        LivqenoParticipant,
        LivqenoParticipantMetadataChanged,
        LivqenoRenderableTrack,
        LivqenoSimulcastStatus,
        LivqenoSubscriptionState,
        LivqenoSubscriptionStateUpdate,
        LivqenoTrackKind,
        LivqenoTranscriptionSegment,
        LivqenoTranscriptionState,
        LivqenoTranscriptionStatus,
        LivqenoVideoCodec,
        LivqenoWarning,
        LivqenoWarningCode;
export 'src/video_view.dart' show LivqenoVideoFit, LivqenoVideoView;

// Deliberately not exported: flutter_webrtc, the signaling client, the
// peer-connection engine, and every other implementation detail. A
// developer using Livqeno should never need to name a WebRTC type (spec §2).
//
// `LivqenoRenderableTrack` is the one borderline case: it carries a
// flutter_webrtc MediaStream, and it is exported only so the type
// `LivqenoParticipant.videoTrackFor` returns is nameable instead of leaked
// and unmentionable. It exists for LivqenoVideoView; an application should
// not need it.
