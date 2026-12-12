// Deprecated Swalvo* names, kept so code written against the pre-rename API keeps
// compiling and running. Each is the very same value (or type) as its Livqeno*
// replacement, so `instanceof` and identity checks still hold.
/** @deprecated Renamed to {@link createLivqeno}. */
export { createLivqeno as createSwalvo } from './index';
/** @deprecated Renamed to {@link isLivqenoChatError}. */
export { isLivqenoChatError as isSwalvoChatError } from '@livqeno/chat';
/** @deprecated Renamed to {@link Livqeno}. */
export { Livqeno as Swalvo } from './index';
/** @deprecated Renamed to {@link LivqenoClient}. */
export type { LivqenoClient as SwalvoClient } from './index';
/** @deprecated Renamed to {@link LivqenoConfig}. */
export type { LivqenoConfig as SwalvoConfig } from './index';
