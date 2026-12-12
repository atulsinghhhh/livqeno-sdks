'use client';

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import type { ChatClientConfig, LivqenoChatError } from '@livqeno/chat';
import { LivqenoChatStoreContext } from './chat-context';
import { LivqenoChatStore } from './chat-store';

export interface LivqenoChatProps extends ChatClientConfig {
  /** Conversation to join: a `conv_...` id, its name, or an attached RTC room id. */
  room: string;
  /** How many messages of history to load on connect. Defaults to 50. */
  historyLimit?: number;
  /**
   * Defaults to `true`: connects on mount, disconnects on unmount. Set
   * `false` to drive `connect()` and `disconnect()` yourself through
   * `useChat()`.
   */
  autoConnect?: boolean;
  /** Rendered instead of `children` while connecting, or if the connection failed. */
  fallback?: ReactNode;
  onError?: (error: LivqenoChatError) => void;
  children?: ReactNode;
}

/**
 * The provider every chat hook needs.
 *
 * Mirrors `<LivqenoRoom>` from the RTC side: same lifecycle, same
 * autoConnect, fallback and onError props. Anyone already using
 * `@livqeno/react` for video has nothing new to learn (spec §43).
 *
 * The two nest quite happily:
 *
 * ```tsx
 * <LivqenoRoom token={rtc.token} endpoint={rtc.endpoint} room={rtc.roomName}>
 *   <LivqenoChat token={chat.token} apiUrl={chat.apiUrl} room={chat.roomId}>
 *     <VideoGrid />
 *     <ChatPanel />
 *   </LivqenoChat>
 * </LivqenoRoom>
 * ```
 *
 * Client-only. Never render this from a Server Component.
 */
export function LivqenoChat({
  room,
  historyLimit = 50,
  autoConnect = true,
  fallback,
  onError,
  children,
  ...config
}: LivqenoChatProps) {
  const storeRef = useRef<LivqenoChatStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new LivqenoChatStore();
    storeRef.current.init(config);
  }
  const store = storeRef.current;
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);

  // Token and room are read once at mount. A chat token is minted for one
  // user and one set of conversations, so swapping it mid-flight changes
  // who this component *is*. To switch, remount with
  // <LivqenoChat key={token}>. Same one-shot model <LivqenoRoom> uses.
  useEffect(() => {
    if (!autoConnect) return undefined;

    store.connect(room, historyLimit).catch((error: unknown) => {
      onError?.(error as LivqenoChatError);
    });

    return () => {
      store.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoConnect]);

  const notReady =
    autoConnect &&
    (snapshot.connectionState === 'idle' ||
      snapshot.connectionState === 'connecting' ||
      snapshot.connectionState === 'failed');

  return (
    <LivqenoChatStoreContext.Provider value={store}>
      {notReady && fallback ? fallback : children}
    </LivqenoChatStoreContext.Provider>
  );
}
