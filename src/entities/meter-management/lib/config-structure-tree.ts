import { create } from "zustand";
import { Key } from "rc-tree/lib/interface";

interface TreeState {
  expandedKeys: Key[];
  setExpandedKeys: (keys: Key[]) => void;
  toggleExpandedKey: (key: string) => void;
  openedConcentratorInfoDrawer: boolean;
  openConcentratorInfoDrawer: () => void;
  closeConcentratorInfoDrawer: () => void;
  openedConcentratorInfoDrawerId: string | null;
  setOpenedConcentratorInfoDrawerId: (id: string | null) => void;
}

export const useFolderStructureTreeStore = create<TreeState>((set) => ({
  expandedKeys: [],
  setExpandedKeys: (keys) => set({ expandedKeys: keys }),
  toggleExpandedKey: (key) =>
    set((state) => ({
      expandedKeys: state.expandedKeys.includes(key)
        ? state.expandedKeys.filter((k) => k !== key)
        : [...state.expandedKeys, key],
    })),
  openedConcentratorInfoDrawer: false,
  openConcentratorInfoDrawer: () =>
    set({ openedConcentratorInfoDrawer: true }),
  closeConcentratorInfoDrawer: () =>
    set({ openedConcentratorInfoDrawer: false }),
  openedConcentratorInfoDrawerId: null,
  setOpenedConcentratorInfoDrawerId: (id) =>
    set({ openedConcentratorInfoDrawerId: id }),
}));
