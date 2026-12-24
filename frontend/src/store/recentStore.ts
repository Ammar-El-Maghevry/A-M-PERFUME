'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { savedIds } from './saved';

interface RecentState {
  ids: number[];
  see: (id: number) => void;
}

export const useRecent = create<RecentState>()(
  persist(
    (set) => ({
      ids: [],
      see: (id) => set((s) => ({ ids: [id, ...s.ids.filter((x) => x !== id)].slice(0, 5) })),
    }),
    { name: 'am-recent', merge: (saved, now) => ({ ...now, ids: savedIds(saved, 5) }) },
  ),
);
