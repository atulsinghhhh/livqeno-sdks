// Deprecated Raven* names, kept so code written against the pre-rename
// package keeps compiling: change the import path, nothing else. Each is
// the very same value as its Livqeno* replacement.
import { LivqenoRoom, type LivqenoRoomProps } from './livqeno-room';
import { useLivqeno, useLivqenoClient, useLivqenoError, type UseLivqenoResult } from './hooks';
import { LivqenoAudio, LivqenoVideo, type LivqenoAudioProps, type LivqenoVideoProps } from './components';
import type { LivqenoConnectionState, LivqenoSnapshot } from './store';
import { LivqenoLiveStream, type LivqenoLiveStreamProps } from './live/livqeno-live-stream';
import type { LivqenoLiveStreamContextValue, LivqenoLiveStreamStatus } from './live/live-context';

/** @deprecated Renamed to {@link LivqenoRoom}. */
export const RavenRoom = LivqenoRoom;
/** @deprecated Renamed to {@link LivqenoRoomProps}. */
export type RavenRoomProps = LivqenoRoomProps;

/** @deprecated Renamed to {@link useLivqeno}. */
export const useRaven = useLivqeno;
/** @deprecated Renamed to {@link useLivqenoClient}. */
export const useRavenClient = useLivqenoClient;
/** @deprecated Renamed to {@link useLivqenoError}. */
export const useRavenError = useLivqenoError;
/** @deprecated Renamed to {@link UseLivqenoResult}. */
export type UseRavenResult = UseLivqenoResult;

/** @deprecated Renamed to {@link LivqenoVideo}. */
export const RavenVideo = LivqenoVideo;
/** @deprecated Renamed to {@link LivqenoVideoProps}. */
export type RavenVideoProps = LivqenoVideoProps;
/** @deprecated Renamed to {@link LivqenoAudio}. */
export const RavenAudio = LivqenoAudio;
/** @deprecated Renamed to {@link LivqenoAudioProps}. */
export type RavenAudioProps = LivqenoAudioProps;

/** @deprecated Renamed to {@link LivqenoConnectionState}. */
export type RavenConnectionState = LivqenoConnectionState;
/** @deprecated Renamed to {@link LivqenoSnapshot}. */
export type RavenSnapshot = LivqenoSnapshot;

/** @deprecated Renamed to {@link LivqenoLiveStream}. */
export const RavenLiveStream = LivqenoLiveStream;
/** @deprecated Renamed to {@link LivqenoLiveStreamProps}. */
export type RavenLiveStreamProps = LivqenoLiveStreamProps;
/** @deprecated Renamed to {@link LivqenoLiveStreamContextValue}. */
export type RavenLiveStreamContextValue = LivqenoLiveStreamContextValue;
/** @deprecated Renamed to {@link LivqenoLiveStreamStatus}. */
export type RavenLiveStreamStatus = LivqenoLiveStreamStatus;

export * from './chat/legacy-aliases';
