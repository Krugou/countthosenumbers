import { Difficulty, GameConfig } from '../types/game';

const MAX_NUMBER: Record<Difficulty, number> = { easy: 10, medium: 20, hard: 50 };
const DIFFICULTY_MULTIPLIER: Record<Difficulty, number> = { easy: 1, medium: 1.5, hard: 2 };

/** Seconds the player has to type the sum. */
export const ANSWER_TIME = 20;
/** Pause before the first number of each level. */
export const READY_MS = 1000;

/** One extra number every second level. */
export const getNumbersCount = (config: GameConfig, level: number): number =>
  config.numbersCount + Math.floor((level - 1) / 2);

/** How long each number stays up: 1s at level 1, down to 0.5s. */
export const getNumberDuration = (level: number): number =>
  Math.max(500, 1000 - (level - 1) * 50);

export const generateSequence = (config: GameConfig, level = 1): number[] =>
  Array.from(
    { length: getNumbersCount(config, level) },
    () => Math.floor(Math.random() * MAX_NUMBER[config.difficulty]) + 1
  );

export const calculateScore = (
  level: number,
  streak: number,
  difficulty: Difficulty,
  timeLeft: number
): number => {
  const base = 100 * Math.pow(1.5, level - 1);
  const streakBonus = Math.floor(streak / 3) * 50;
  const timeBonus = timeLeft * 2;
  return Math.floor((base + streakBonus + timeBonus) * DIFFICULTY_MULTIPLIER[difficulty]);
};
