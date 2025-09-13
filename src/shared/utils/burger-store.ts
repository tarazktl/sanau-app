import { create } from 'zustand';

interface BurgerStore {
  opened: boolean;
  toggle: () => void;
}

export const useBurgerStore = create<BurgerStore>((set) => ({
  opened: false,
  toggle: () => set((state) => ({ opened: !state.opened })),
}));
