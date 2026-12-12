'use client';

import { createContext, useContext } from 'react';
import { LivqenoChatStore } from './chat-store';

export const LivqenoChatStoreContext = createContext<LivqenoChatStore | null>(null);

export function useLivqenoChatStore(): LivqenoChatStore {
  const store = useContext(LivqenoChatStoreContext);
  if (!store) {
    throw new Error('@livqeno/react chat hooks must be used inside a <LivqenoChat>; see docs/sdk/chat.md#react.');
  }
  return store;
}

/**
 * Kept apart from the RTC store's context on purpose.
 *
 * A page can render `<LivqenoRoom>` and `<LivqenoChat>` side by side, a video
 * call with a chat panel, and neither provider should be able to satisfy
 * the other's hooks by accident (spec §45, independent SDKs that work
 * together).
 */
