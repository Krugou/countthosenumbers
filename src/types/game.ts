export type Difficulty = 'easy' | 'medium' | 'hard';
export type Operation = 'addition' | 'subtraction' | 'both';
export type VisualStyle = '3d' | 'minimal' | 'enhanced';

export interface GameConfig {
  difficulty: Difficulty;
  numbersCount: number;
  operations: Operation;
  visualStyle: VisualStyle;
}

export interface UserProfile {
  uid: string;
  username: string;
  highScores: {
    [difficulty in Difficulty]?: number;
  };
  lastPlayed: number; // timestamp
  totalGamesPlayed: number;
}

export interface GameSession {
  sessionId: string;
  userId: string;
  config: GameConfig;
  score: number;
  timestamp: number;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  score: number;
  timestamp: number;
}

export type GameOverReason = 'wrong' | 'timeout' | 'ended';
export type ScoreSaveStatus = 'idle' | 'saved' | 'not-improved' | 'signed-out' | 'failed';

export interface GameState {
  /** Settings the current run was started with. */
  config: GameConfig;
  sequence: number[];
  sequenceSum: number;
  currentIndex: number;
  score: number;
  /** Points earned by the most recent correct answer. */
  lastPoints: number;
  streak: number;
  level: number;
  /** True from the start of a run until game over, including between levels. */
  isPlaying: boolean;
  gettingReady: boolean;
  showingSequence: boolean;
  waitingForGuess: boolean;
  levelComplete: boolean;
  gameOver: boolean;
  gameOverReason: GameOverReason | null;
  /** Seconds left to answer. */
  timeLeft: number;
}
