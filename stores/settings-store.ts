import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_FORMALITY, type Formality } from '@/constants/formality';
import { zustandStorage } from '@/services/storage';

const DEFAULT_DAILY_GOAL_CARDS = 15;

interface SettingsState {
  formality: Formality;
  dailyGoalCards: number;
  hapticsEnabled: boolean;
  dbSeeded: boolean;
  onboardingComplete: boolean;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  ageVerified: boolean;
  ageBlocked: boolean;
  setFormality: (f: Formality) => void;
  setDailyGoalCards: (n: number) => void;
  toggleHaptics: () => void;
  markSeeded: () => void;
  completeOnboarding: () => void;
  setReminderEnabled: (enabled: boolean) => void;
  setReminderTime: (hour: number, minute: number) => void;
  setAgeVerified: () => void;
  setAgeBlocked: () => void;
  resetAll: () => void;
}

const DEFAULT_STATE = {
  formality: DEFAULT_FORMALITY,
  dailyGoalCards: DEFAULT_DAILY_GOAL_CARDS,
  hapticsEnabled: true,
  dbSeeded: false,
  onboardingComplete: false,
  reminderEnabled: false,
  reminderHour: 19,
  reminderMinute: 0,
  ageVerified: false,
  ageBlocked: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_STATE,
      setFormality: (f) => set({ formality: f }),
      setDailyGoalCards: (n) => set({ dailyGoalCards: n }),
      toggleHaptics: () => set((s) => ({ hapticsEnabled: !s.hapticsEnabled })),
      markSeeded: () => set({ dbSeeded: true }),
      completeOnboarding: () => set({ onboardingComplete: true }),
      setReminderEnabled: (enabled) => set({ reminderEnabled: enabled }),
      setReminderTime: (hour, minute) =>
        set({ reminderHour: hour, reminderMinute: minute }),
      setAgeVerified: () => set({ ageVerified: true, ageBlocked: false }),
      setAgeBlocked: () => set({ ageBlocked: true, ageVerified: false }),
      resetAll: () => set(DEFAULT_STATE),
    }),
    {
      name: 'settings',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
