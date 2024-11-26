import { create } from "zustand";

interface DrawerState {
  opened: boolean;
  type: "img" | "document";
  open: () => void;
  close: () => void;
  setType: (type: "img" | "document") => void;
}

export const useDrawerStore = create<DrawerState>((set) => ({
  opened: false,
  type: "img",
  open: () => set({ opened: true }),
  close: () => set({ opened: false }),

  setType: (type) => set({ type }),
}));
