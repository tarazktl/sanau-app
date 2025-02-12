import { create } from "zustand";

interface MeterStore {
  openedMeterInfoDrawer: boolean;
  openedMeterInfoDrawerId: string;
  setOpenedMeterInfoDrawer: (openedMeterInfoDrawer: boolean) => void;
  setOpenedMeterInfoDrawerId: (openedMeterInfoDrawerId: string) => void;
}

export const useMeterStore = create<MeterStore>((set) => ({
  openedMeterInfoDrawer: false,
  openedMeterInfoDrawerId: "",
  setOpenedMeterInfoDrawer: (openedMeterInfoDrawer: boolean) =>
    set({ openedMeterInfoDrawer }),
  setOpenedMeterInfoDrawerId: (openedMeterInfoDrawerId: string) =>
    set({ openedMeterInfoDrawerId }),
}));

