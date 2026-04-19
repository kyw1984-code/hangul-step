import { create } from 'zustand';

interface SubscriptionState {
  isPremium: boolean;
  expiresAt: string | null;
  setPremium: (premium: boolean, expiresAt: string | null) => void;
  clear: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  isPremium: false,
  expiresAt: null,
  setPremium: (premium, expiresAt) => set({ isPremium: premium, expiresAt }),
  clear: () => set({ isPremium: false, expiresAt: null }),
}));
