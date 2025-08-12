"use client";

import { create } from "zustand";

interface SelectedMetersState {
  selectedMeterIds: string[];
  setSelectedMeterIds: (ids: string[]) => void;
  replace: (ids: string[]) => void;
  selectMany: (ids: string[]) => void;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useSelectedMetersStore = create<SelectedMetersState>()((set, get) => ({
  selectedMeterIds: [],
  setSelectedMeterIds: (ids) =>
    set({ selectedMeterIds: Array.from(new Set(ids)) }),
  replace: (ids) => set({ selectedMeterIds: Array.from(new Set(ids)) }),
  selectMany: (ids) => {
    const next = new Set(get().selectedMeterIds);
    ids.forEach((id) => next.add(id));
    set({ selectedMeterIds: Array.from(next) });
  },
  toggle: (id) => {
    const next = new Set(get().selectedMeterIds);
    next.has(id) ? next.delete(id) : next.add(id);
    set({ selectedMeterIds: Array.from(next) });
  },
  remove: (id) => {
    const next = new Set(get().selectedMeterIds);
    if (next.delete(id)) set({ selectedMeterIds: Array.from(next) });
  },
  clear: () => set({ selectedMeterIds: [] }),
}));
