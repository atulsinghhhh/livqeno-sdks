// Deprecated Swalvo* names, kept so code written against the pre-rename API keeps
// compiling and running. Each is the very same value (or type) as its Livqeno*
// replacement, so `instanceof` and identity checks still hold.
/** @deprecated Renamed to {@link isLivqenoChatError}. */
export { isLivqenoChatError as isSwalvoChatError } from './errors';
/** @deprecated Renamed to {@link LivqenoAttachmentError}. */
export { LivqenoAttachmentError as SwalvoAttachmentError } from './errors';
/** @deprecated Renamed to {@link LivqenoChatAuthenticationError}. */
export { LivqenoChatAuthenticationError as SwalvoChatAuthenticationError } from './errors';
/** @deprecated Renamed to {@link LivqenoChatConnectionError}. */
export { LivqenoChatConnectionError as SwalvoChatConnectionError } from './errors';
/** @deprecated Renamed to {@link LivqenoChatError}. */
export { LivqenoChatError as SwalvoChatError } from './errors';
/** @deprecated Renamed to {@link LivqenoChatPermissionError}. */
export { LivqenoChatPermissionError as SwalvoChatPermissionError } from './errors';
/** @deprecated Renamed to {@link LivqenoMessageBlockedError}. */
export { LivqenoMessageBlockedError as SwalvoMessageBlockedError } from './errors';
/** @deprecated Renamed to {@link LivqenoMessageError}. */
export { LivqenoMessageError as SwalvoMessageError } from './errors';
/** @deprecated Renamed to {@link LivqenoModerationError}. */
export { LivqenoModerationError as SwalvoModerationError } from './errors';
/** @deprecated Renamed to {@link LivqenoRateLimitError}. */
export { LivqenoRateLimitError as SwalvoRateLimitError } from './errors';
/** @deprecated Renamed to {@link LivqenoRoomError}. */
export { LivqenoRoomError as SwalvoRoomError } from './errors';
/** @deprecated Renamed to {@link LivqenoSlowModeError}. */
export { LivqenoSlowModeError as SwalvoSlowModeError } from './errors';
