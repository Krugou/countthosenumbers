import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { Difficulty, LeaderboardEntry, ScoreSaveStatus } from '../types/game';

const GUEST_SCORE_TTL_MS = 24 * 60 * 60 * 1000;

/** Saves the signed-in player's score if it beats their previous best. */
export const submitScore = async (
  score: number,
  difficulty: Difficulty
): Promise<ScoreSaveStatus> => {
  const user = auth.currentUser;
  if (!user) return 'signed-out';

  const scoreRef = doc(db, 'leaderboards', difficulty, 'scores', user.uid);
  const previous = await getDoc(scoreRef);
  if (previous.exists() && previous.data().score >= score) return 'not-improved';

  // The leaderboard is public, so never fall back to the email address.
  let username = user.displayName;
  if (!username) {
    const profile = await getDoc(doc(db, 'users', user.uid)).catch(() => null);
    username = profile?.data()?.username ?? (user.isAnonymous ? 'Guest' : 'Player');
  }

  const entry: LeaderboardEntry = {
    userId: user.uid,
    username: username as string,
    score,
    timestamp: Date.now(),
  };
  await setDoc(
    scoreRef,
    user.isAnonymous
      ? { ...entry, expiresAt: Timestamp.fromMillis(Date.now() + GUEST_SCORE_TTL_MS) }
      : entry
  );
  return 'saved';
};
