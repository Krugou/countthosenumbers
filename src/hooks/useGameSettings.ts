import { create } from 'zustand';
import { GameConfig, Difficulty, Operation, VisualStyle } from '../types/game';
import { validateGameConfig } from '../utils/validation';

const STORAGE_KEY = 'gameSettings';

export const DEFAULT_CONFIG: GameConfig = {
  difficulty: 'medium',
  numbersCount: 5,
  operations: 'addition',
  visualStyle: 'minimal',
};

interface UseGameSettings {
  settings: GameConfig;
  updateSettings: (newSettings: Partial<GameConfig>) => void;
  resetSettings: () => void;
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
  resetSettings: () => set({ settings: DEFAULT_CONFIG }),
}));

useGameSettings.subscribe(({ settings }) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
});

// Utility functions for settings validation
export const validateDifficulty = (difficulty: string): difficulty is Difficulty => {
  return ['easy', 'medium', 'hard'].includes(difficulty);
};

export const validateOperation = (operation: string): operation is Operation => {
  return ['addition', 'subtraction', 'both'].includes(operation);
};

export const validateVisualStyle = (style: string): style is VisualStyle => {
  return ['3d', 'minimal', 'enhanced'].includes(style);
};

export const validateNumbersCount = (count: number): boolean => {
  return count >= 3 && count <= 10;
};

export const getDifficultySettings = (difficulty: Difficulty) => {
  switch (difficulty) {
    case 'easy':
      return {
        numbersCount: 3,
        timeLimit: 5000, // 5 seconds per number
        maxNumber: 10,
      };
    case 'medium':
      return {
        numbersCount: 5,
        timeLimit: 4000, // 4 seconds per number
        maxNumber: 50,
      };
    case 'hard':
      return {
        numbersCount: 7,
        timeLimit: 3000, // 3 seconds per number
        maxNumber: 100,
      };
  }
};
