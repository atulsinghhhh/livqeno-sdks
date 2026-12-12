export { Livqeno } from './livqeno';
export type { LivqenoConfig, LivqenoChatHandle, LivqenoAppState } from './types';

// ---------------------------------------------------------------------------
// Live Streaming (Phase 14). A thin wrapper round `Livqeno`, not a parallel
// RTC/chat implementation. See src/live-stream.ts.
// ---------------------------------------------------------------------------
export { LivqenoLiveStream, joinLiveStream } from './live-stream';
export type { LivqenoLiveStreamOptions, LiveStageEvent } from './live-stream';
export { LiveStreamPlayer } from './live-stream-player';
export type { LiveStreamPlayerProps } from './live-stream-player';
export type { LiveStreamCredentials, LiveStreamRole } from './types';

export { LivqenoVideoView } from './video-view';
export type { LivqenoVideoViewProps } from './video-view';

export { runConnectionTest } from './preflight';
export type { ConnectionTestOptions, ConnectionTestReport, ConnectionTestIssue } from '@livqeno/rtc';

export { permissions } from './permissions';
export type { PermissionResult } from './permissions';

export { audio } from './audio';
export type { LivqenoAudioOutput } from './audio';

export {
  useActiveSpeakers,
  useCamera,
  useConnectionQuality,
  useConnectionState,
  useDataReceived,
  useIsSpeaking,
  useLiveStream,
  useMicrophone,
  useParticipantMetadata,
  useParticipants,
  useLivqenoError,
  useRemoteParticipants,
  useRoom,
  useTrackSubscriptionState,
  useTranscription,
  useAgentState,
} from './hooks';
export type { MediaToggle } from './hooks';

export { LivqenoPermissionError, RTCError, isLivqenoPermissionError, isRTCError } from './errors';
export type { LivqenoPermissionKind, LivqenoPermissionStatus, RTCErrorCode } from './errors';

/**
 * Only call this by hand if you need the WebRTC globals in place before a
 * `Livqeno` instance exists, say to render a camera preview on a pre-join
 * screen. Otherwise `new Livqeno(...)` handles it.
 */
export { bootstrapLivqenoNative } from './internal/bootstrap';

export { RN_SDK_VERSION } from './version';

/**
 * Re-exported from `@livqeno/rtc` so a mobile app needs one import for the
 * common types. These are the *same* types the web SDK uses: a `Room` here
 * is a `Room` there. That's what makes the two platforms one mental model
 * instead of two APIs that merely resemble each other (spec §10).
 *
 * A WebRTC type is never re-exported, on either platform.
 */
export type {
  ConnectionQuality,
  ConnectionState,
  DataChannelKind,
  DataSendOptions,
  ParticipantMetadataSnapshot,
  ScreenShareOptions,
  DeviceInfo,
  ForwardedLayer,
  TrackSubscriptionState,
  DeviceKind,
  LocalParticipant,
  LocalTrack,
  Participant,
  RemoteParticipant,
  RemoteTrack,
  Room,
  Track,
  TrackKind,
  LogLevel,
  AgentState,
  CaptionSnapshot,
  TranscriptionSegment,
  TranscriptionState,
  TranscriptionStatus,
} from '@livqeno/rtc';
/** The caption reducer behind `useTranscription`, for a custom UI or a store outside React. */
export { CaptionStore, isAgentIdentity, isTranscriberIdentity } from '@livqeno/rtc';

// Pointedly not exported: the signaling client, the peer-connection
// adapter, `registerGlobals` internals, RTCView, the chat WebSocket
// protocol, and every other implementation detail. Nobody using this
// package should ever need to know a WebRTC or a WebSocket is involved
// (spec §2, §21).

// Deprecated Raven* aliases (renamed to Livqeno*).
export * from './legacy-aliases';

export * from './swalvo-aliases';
