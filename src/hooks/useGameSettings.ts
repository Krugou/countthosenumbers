import { create } from 'zustand';
import { GameConfig } from '../types/game';
import { validateGameConfig } from '../utils/validation';

const STORAGE_KEY = 'gameSettings.v2';

export const DEFAULT_CONFIG: GameConfig = {
  difficulty: 'medium',
  numbersCount: 5,
  operations: 'addition',
  visualStyle: 'enhanced',
};

interface UseGameSettings {
  settings: GameConfig;
  updateSettings: (newSettings: Partial<GameConfig>) => void;
}

const loadSettings = (): GameConfig => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return validateGameConfig(saved) ? saved : DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
};

// One store for the whole app, so the controls, game and leaderboard always agree.
export const useGameSettings = create<UseGameSettings>((set) => ({
  settings: loadSettings(),
  updateSettings: (newSettings) =>
    set((prev) => ({ settings: { ...prev.settings, ...newSettings } })),
}));

useGameSettings.subscribe(({ settings }) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
});
