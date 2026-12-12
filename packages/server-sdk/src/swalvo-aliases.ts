// Deprecated Swalvo* names, kept so code written against the pre-rename API keeps
// compiling and running. Each is the very same value (or type) as its Livqeno*
// replacement, so `instanceof` and identity checks still hold.
/** @deprecated Renamed to {@link isLivqenoError}. */
export { isLivqenoError as isSwalvoError } from './errors';
/** @deprecated Renamed to {@link Livqeno}. */
export { Livqeno as Swalvo } from './client';
/** @deprecated Renamed to {@link LIVQENO_SIGNATURE_HEADER}. */
export { LIVQENO_SIGNATURE_HEADER as SWALVO_SIGNATURE_HEADER } from './webhooks';
/** @deprecated Renamed to {@link LivqenoClientOptions}. */
export type { LivqenoClientOptions as SwalvoClientOptions } from './http-client';
/** @deprecated Renamed to {@link LivqenoError}. */
export { LivqenoError as SwalvoError } from './errors';
/** @deprecated Renamed to {@link LivqenoErrorOptions}. */
export type { LivqenoErrorOptions as SwalvoErrorOptions } from './errors';
