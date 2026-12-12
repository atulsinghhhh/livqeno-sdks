// Deprecated Raven* names for the chat integration, kept so code written
// against the pre-rename package keeps compiling. Each is the very same
// value as its Livqeno* replacement.
import { LivqenoChat, type LivqenoChatProps } from './livqeno-chat';
import type { LivqenoChatSnapshot } from './chat-store';

/** @deprecated Renamed to {@link LivqenoChat}. */
export const RavenChat = LivqenoChat;
/** @deprecated Renamed to {@link LivqenoChatProps}. */
export type RavenChatProps = LivqenoChatProps;
/** @deprecated Renamed to {@link LivqenoChatSnapshot}. */
export type RavenChatSnapshot = LivqenoChatSnapshot;

/** @deprecated Renamed to `isLivqenoChatError` / `LivqenoChatError`. */
export { isRavenChatError, RavenChatError } from '@livqeno/chat';
