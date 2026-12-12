// Deprecated Raven* names, kept so code written against the pre-rename
// package keeps compiling: change the import path, nothing else. Each is
// the very same value as its Livqeno* replacement (`instanceof` included).
import { Livqeno } from './livqeno';
import type { LivqenoAppState, LivqenoChatHandle, LivqenoConfig } from './types';
import { LivqenoLiveStream, type LivqenoLiveStreamOptions } from './live-stream';
import { LivqenoVideoView, type LivqenoVideoViewProps } from './video-view';
import type { LivqenoAudioOutput } from './audio';
import { useLivqenoError } from './hooks';
import {
  LivqenoPermissionError,
  isLivqenoPermissionError,
  type LivqenoPermissionKind,
  type LivqenoPermissionStatus,
} from './errors';
import { bootstrapLivqenoNative } from './internal/bootstrap';

/** @deprecated Renamed to {@link Livqeno}. */
export const Raven = Livqeno;
/** @deprecated Renamed to {@link Livqeno}. */
export type Raven = Livqeno;
/** @deprecated Renamed to {@link LivqenoConfig}. */
export type RavenConfig = LivqenoConfig;
/** @deprecated Renamed to {@link LivqenoChatHandle}. */
export type RavenChatHandle = LivqenoChatHandle;
/** @deprecated Renamed to {@link LivqenoAppState}. */
export type RavenAppState = LivqenoAppState;

/** @deprecated Renamed to {@link LivqenoLiveStream}. */
export const RavenLiveStream = LivqenoLiveStream;
/** @deprecated Renamed to {@link LivqenoLiveStream}. */
export type RavenLiveStream = LivqenoLiveStream;
/** @deprecated Renamed to {@link LivqenoLiveStreamOptions}. */
export type RavenLiveStreamOptions = LivqenoLiveStreamOptions;

/** @deprecated Renamed to {@link LivqenoVideoView}. */
export const RavenVideoView = LivqenoVideoView;
/** @deprecated Renamed to {@link LivqenoVideoViewProps}. */
export type RavenVideoViewProps = LivqenoVideoViewProps;

/** @deprecated Renamed to {@link LivqenoAudioOutput}. */
export type RavenAudioOutput = LivqenoAudioOutput;

/** @deprecated Renamed to {@link useLivqenoError}. */
export const useRavenError = useLivqenoError;

/** @deprecated Renamed to {@link LivqenoPermissionError}. */
export const RavenPermissionError = LivqenoPermissionError;
/** @deprecated Renamed to {@link LivqenoPermissionError}. */
export type RavenPermissionError = LivqenoPermissionError;
/** @deprecated Renamed to {@link isLivqenoPermissionError}. */
export const isRavenPermissionError = isLivqenoPermissionError;
/** @deprecated Renamed to {@link LivqenoPermissionKind}. */
export type RavenPermissionKind = LivqenoPermissionKind;
/** @deprecated Renamed to {@link LivqenoPermissionStatus}. */
export type RavenPermissionStatus = LivqenoPermissionStatus;

/** @deprecated Renamed to {@link bootstrapLivqenoNative}. */
export const bootstrapRavenNative = bootstrapLivqenoNative;
