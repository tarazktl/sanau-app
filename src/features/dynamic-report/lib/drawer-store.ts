import { create } from "zustand";

interface DrawerState {
  opened: boolean;
  open: () => void;
  close: () => void;

}

export const useHelpDrawerStore = create<DrawerState>((set) => ({
  opened: false,
  open: () => set({ opened: true }),
  close: () => set({ opened: false }),

}));
