'use client';

import { createContext, useContext } from 'react';
import type { LiveStream, LiveStreamRole } from '@livqeno/live';

export type LivqenoLiveStreamStatus = 'connecting' | 'ready' | 'failed';

export interface LivqenoLiveStreamContextValue {
  status: LivqenoLiveStreamStatus;
  streamId: string;
  role: LiveStreamRole;
  /** `true` for HOST and CO_HOST. The SDK never infers this; it's only ever what the credentials said. */
  isHost: boolean;
  /** The underlying `LiveStream`, once joined, for whatever the hooks below don't cover. */
  stream?: LiveStream;
  error?: unknown;
  leave(): Promise<void>;
  react(emoji: string): Promise<void>;
}

export const LivqenoLiveStreamContext = createContext<LivqenoLiveStreamContextValue | null>(null);

export function useLivqenoLiveStreamContext(): LivqenoLiveStreamContextValue {
  const value = useContext(LivqenoLiveStreamContext);
  if (!value) {
    throw new Error(
      '@livqeno/react Live Streaming hooks must be used inside a <LivqenoLiveStream>; see docs/sdk/react.md#live-streaming.',
    );
  }
  return value;
}
