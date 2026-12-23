import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { LeaderboardEntry, Difficulty } from '../types/game';
import { leaderboardLogger } from '../utils/logger';

interface UseLeaderboard {
  topScores: LeaderboardEntry[];
  loading: boolean;
  error: string | null;
}

export const useLeaderboard = (difficulty: Difficulty): UseLeaderboard => {
  const [topScores, setTopScores] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const topTen = query(
      collection(db, 'leaderboards', difficulty, 'scores'),
      orderBy('score', 'desc'),
      limit(10)
    );

    return onSnapshot(
      topTen,
      (snapshot) => {
        setTopScores(snapshot.docs.map((entry) => entry.data() as LeaderboardEntry));
        setError(null);
        setLoading(false);
      },
      (err) => {
        leaderboardLogger.error('subscribe', err);
        setError(err.message);
        setLoading(false);
      }
    );
  }, [difficulty]);

  return { topScores, loading, error };
};
