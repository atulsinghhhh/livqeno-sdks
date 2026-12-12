'use client';

import { createContext, useContext } from 'react';
import { LivqenoStore } from './store';

export const LivqenoStoreContext = createContext<LivqenoStore | null>(null);

export function useLivqenoStore(): LivqenoStore {
  const store = useContext(LivqenoStoreContext);
  if (!store) {
    throw new Error('@livqeno/react hooks must be used inside a <LivqenoRoom>; see docs/sdk/react.md.');
  }
  return store;
}
