"use client";

import { create } from "zustand";

interface LastMeterByTypeState {
  map: Record<string, string | undefined>;
  setLast: (deviceType: string, meterId: string) => void;
  getLast: (deviceType: string) => string | undefined;
  clear: () => void;
}

export const useLastMeterByTypeStore = create<LastMeterByTypeState>()((set, get) => ({
  map: {},
  setLast: (deviceType, meterId) =>
    set((s) => ({ map: { ...s.map, [deviceType]: meterId } })),
  getLast: (deviceType) => get().map[deviceType],
  clear: () => set({ map: {} }),
}));
