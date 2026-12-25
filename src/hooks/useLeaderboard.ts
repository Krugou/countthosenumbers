import { create } from 'zustand';
import { Difficulty, LeaderboardEntry } from '../types/game';

const SCORES_KEY = 'leaderboard';
const NAME_KEY = 'playerName';
const MAX_ENTRIES = 10;
export const MAX_NAME_LENGTH = 14;

type Scores = Record<Difficulty, LeaderboardEntry[]>;

interface LeaderboardStore {
  scores: Scores;
  playerName: string;
  /** Adds a finished run; adding the same id again changes nothing. */
  addScore: (difficulty: Difficulty, run: Pick<LeaderboardEntry, 'id' | 'score' | 'level'>) => void;
  /** Renames the player and the given run. */
  setPlayerName: (name: string, difficulty: Difficulty, id: string) => void;
  /** Clears every difficulty; the player name is kept. */
  resetScores: () => void;
}

const isEntry = (value: unknown): value is LeaderboardEntry => {
  const entry = value as LeaderboardEntry | null;
  return (
    typeof entry?.id === 'string' &&
    typeof entry.name === 'string' &&
    typeof entry.score === 'number' &&
    typeof entry.level === 'number'
  );
};

const loadScores = (): Scores => {
  let saved: Partial<Record<Difficulty, unknown>> | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(SCORES_KEY) ?? 'null');
  } catch {
    // Unreadable data: start fresh
  }
  const read = (difficulty: Difficulty) => {
    const entries = saved?.[difficulty];
    return Array.isArray(entries) ? entries.filter(isEntry) : [];
  };
  return { easy: read('easy'), medium: read('medium'), hard: read('hard') };
};

// Scores live on this device only; there is no backend.
export const useLeaderboard = create<LeaderboardStore>((set) => ({
  scores: loadScores(),
  playerName: localStorage.getItem(NAME_KEY) ?? '',
  resetScores: () => set({ scores: { easy: [], medium: [], hard: [] } }),
  addScore: (difficulty, run) =>
    set(({ scores, playerName }) => {
      const entries = scores[difficulty];
      if (entries.some(({ id }) => id === run.id)) return {};
      const updated = [...entries, { ...run, name: playerName, timestamp: Date.now() }]
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ENTRIES);
      return { scores: { ...scores, [difficulty]: updated } };
    }),
  setPlayerName: (name, difficulty, id) =>
    set(({ scores }) => ({
      playerName: name,
      scores: {
        ...scores,
        [difficulty]: scores[difficulty].map((entry) =>
          entry.id === id ? { ...entry, name } : entry
        ),
      },
    })),
}));

useLeaderboard.subscribe(({ scores, playerName }) => {
  localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
  localStorage.setItem(NAME_KEY, playerName);
});
