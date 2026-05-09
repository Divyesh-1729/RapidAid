import { create } from 'zustand';

export const useUiStore = create((set) => ({
  isConnected: true,
  setConnected: (value) => set({ isConnected: value }),
}));

