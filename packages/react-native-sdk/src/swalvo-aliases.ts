// Deprecated Swalvo* names, kept so code written against the pre-rename API keeps
// compiling and running. Each is the very same value (or type) as its Livqeno*
// replacement, so `instanceof` and identity checks still hold.
/** @deprecated Renamed to {@link bootstrapLivqenoNative}. */
export { bootstrapLivqenoNative as bootstrapSwalvoNative } from './internal/bootstrap';
/** @deprecated Renamed to {@link isLivqenoPermissionError}. */
export { isLivqenoPermissionError as isSwalvoPermissionError } from './errors';
/** @deprecated Renamed to {@link Livqeno}. */
export { Livqeno as Swalvo } from './livqeno';
/** @deprecated Renamed to {@link LivqenoAppState}. */
export type { LivqenoAppState as SwalvoAppState } from './internal/lifecycle';
/** @deprecated Renamed to {@link LivqenoAudioOutput}. */
export type { LivqenoAudioOutput as SwalvoAudioOutput } from './audio';
/** @deprecated Renamed to {@link LivqenoChatHandle}. */
export type { LivqenoChatHandle as SwalvoChatHandle } from './types';
/** @deprecated Renamed to {@link LivqenoConfig}. */
export type { LivqenoConfig as SwalvoConfig } from './types';
/** @deprecated Renamed to {@link LivqenoLiveStream}. */
export { LivqenoLiveStream as SwalvoLiveStream } from './live-stream';
/** @deprecated Renamed to {@link LivqenoLiveStreamOptions}. */
export type { LivqenoLiveStreamOptions as SwalvoLiveStreamOptions } from './live-stream';
/** @deprecated Renamed to {@link LivqenoPermissionError}. */
export { LivqenoPermissionError as SwalvoPermissionError } from './errors';
/** @deprecated Renamed to {@link LivqenoPermissionKind}. */
export type { LivqenoPermissionKind as SwalvoPermissionKind } from './errors';
/** @deprecated Renamed to {@link LivqenoPermissionStatus}. */
export type { LivqenoPermissionStatus as SwalvoPermissionStatus } from './errors';
/** @deprecated Renamed to {@link LivqenoVideoView}. */
export { LivqenoVideoView as SwalvoVideoView } from './video-view';
/** @deprecated Renamed to {@link LivqenoVideoViewProps}. */
export type { LivqenoVideoViewProps as SwalvoVideoViewProps } from './video-view';
/** @deprecated Renamed to {@link useLivqenoError}. */
export { useLivqenoError as useSwalvoError } from './hooks';
