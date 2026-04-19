import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

export const zustandStorage: StateStorage = {
  getItem: async (name) => {
    const raw = await AsyncStorage.getItem(name);
    if (raw == null) return null;
    try {
      // Validate the value is parseable JSON — zustand persist will parse it next
      JSON.parse(raw);
      return raw;
    } catch {
      // Corrupt entry — drop it so zustand falls back to the store's default state
      await AsyncStorage.removeItem(name);
      return null;
    }
  },
  setItem: async (name, value) => {
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name) => {
    await AsyncStorage.removeItem(name);
  },
};
