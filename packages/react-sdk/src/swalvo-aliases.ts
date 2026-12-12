// Deprecated Swalvo* names, kept so code written against the pre-rename API keeps
// compiling and running. Each is the very same value (or type) as its Livqeno*
// replacement, so `instanceof` and identity checks still hold.
/** @deprecated Renamed to {@link isLivqenoChatError}. */
export { isLivqenoChatError as isSwalvoChatError } from '@livqeno/chat';
/** @deprecated Renamed to {@link LivqenoAudio}. */
export { LivqenoAudio as SwalvoAudio } from './components';
/** @deprecated Renamed to {@link LivqenoAudioProps}. */
export type { LivqenoAudioProps as SwalvoAudioProps } from './components';
/** @deprecated Renamed to {@link LivqenoChat}. */
export { LivqenoChat as SwalvoChat } from './chat/livqeno-chat';
/** @deprecated Renamed to {@link LivqenoChatError}. */
export { LivqenoChatError as SwalvoChatError } from '@livqeno/chat';
/** @deprecated Renamed to {@link LivqenoChatProps}. */
export type { LivqenoChatProps as SwalvoChatProps } from './chat/livqeno-chat';
/** @deprecated Renamed to {@link LivqenoChatSnapshot}. */
export type { LivqenoChatSnapshot as SwalvoChatSnapshot } from './chat/chat-store';
/** @deprecated Renamed to {@link LivqenoConnectionState}. */
export type { LivqenoConnectionState as SwalvoConnectionState } from './store';
/** @deprecated Renamed to {@link LivqenoLiveStream}. */
export { LivqenoLiveStream as SwalvoLiveStream } from './live/livqeno-live-stream';
/** @deprecated Renamed to {@link LivqenoLiveStreamContextValue}. */
export type { LivqenoLiveStreamContextValue as SwalvoLiveStreamContextValue } from './live/live-context';
/** @deprecated Renamed to {@link LivqenoLiveStreamProps}. */
export type { LivqenoLiveStreamProps as SwalvoLiveStreamProps } from './live/livqeno-live-stream';
/** @deprecated Renamed to {@link LivqenoLiveStreamStatus}. */
export type { LivqenoLiveStreamStatus as SwalvoLiveStreamStatus } from './live/live-context';
/** @deprecated Renamed to {@link LivqenoRoom}. */
export { LivqenoRoom as SwalvoRoom } from './livqeno-room';
/** @deprecated Renamed to {@link LivqenoRoomProps}. */
export type { LivqenoRoomProps as SwalvoRoomProps } from './livqeno-room';
/** @deprecated Renamed to {@link LivqenoSnapshot}. */
export type { LivqenoSnapshot as SwalvoSnapshot } from './store';
/** @deprecated Renamed to {@link LivqenoVideo}. */
export { LivqenoVideo as SwalvoVideo } from './components';
/** @deprecated Renamed to {@link LivqenoVideoProps}. */
export type { LivqenoVideoProps as SwalvoVideoProps } from './components';
/** @deprecated Renamed to {@link useLivqeno}. */
export { useLivqeno as useSwalvo } from './hooks';
/** @deprecated Renamed to {@link useLivqenoClient}. */
export { useLivqenoClient as useSwalvoClient } from './hooks';
/** @deprecated Renamed to {@link useLivqenoError}. */
export { useLivqenoError as useSwalvoError } from './hooks';
/** @deprecated Renamed to {@link UseLivqenoResult}. */
export type { UseLivqenoResult as UseSwalvoResult } from './hooks';
