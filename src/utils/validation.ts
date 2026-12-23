import { GameConfig } from '../types/game';

export const MIN_NUMBERS = 3;
export const MAX_NUMBERS = 10;

export const validateNumberInput = (value: string): { isValid: boolean; number?: number } => {
  const trimmed = value.trim();
  if (trimmed === '') {
    return { isValid: false };
  }
  
  const number = parseInt(trimmed, 10);
  if (isNaN(number)) {
    return { isValid: false };
  }
  
  // Reasonable bounds for game answers
  if (number < -10000 || number > 10000) {
    return { isValid: false };
  }
  
  return { isValid: true, number };
};

export const validateGameConfig = (config: unknown): config is GameConfig => {
  return (
    config !== null &&
    config !== undefined &&
    typeof config === 'object' &&
    'difficulty' in config &&
    'numbersCount' in config &&
    'operations' in config &&
    'visualStyle' in config &&
    ['easy', 'medium', 'hard'].includes((config as GameConfig).difficulty) &&
    typeof (config as GameConfig).numbersCount === 'number' &&
    (config as GameConfig).numbersCount >= MIN_NUMBERS &&
    (config as GameConfig).numbersCount <= MAX_NUMBERS &&
    ['addition', 'subtraction', 'both'].includes((config as GameConfig).operations) &&
    ['3d', 'minimal', 'enhanced'].includes((config as GameConfig).visualStyle)
  );
};