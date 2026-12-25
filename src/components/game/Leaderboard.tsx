import { useLeaderboard } from '../../hooks/useLeaderboard';
import { Difficulty } from '../../types/game';

interface LeaderboardProps {
  difficulty: Difficulty;
  /** Run to highlight. */
  currentId?: string;
}

export const Leaderboard = ({ difficulty, currentId }: LeaderboardProps) => {
  const entries = useLeaderboard(({ scores }) => scores[difficulty]);
  const resetScores = useLeaderboard((leaderboard) => leaderboard.resetScores);

  return (
    <section className="card bg-paper text-ink" aria-label="Leaderboard">
      <h2 className="font-display text-xl mb-3">Top scores: {difficulty}</h2>
      {entries.length === 0 ? (
        <p>Nobody has scored here yet. Go take first place.</p>
      ) : (
        <ol>
          {entries.map(({ id, name, score, level }, index) => (
            <li
              key={id}
              className={`flex items-center gap-3 px-2 py-1.5 rounded-lg ${
                id === currentId ? 'bg-sun' : ''
              }`}
            >
              <span className="font-display w-7">{index + 1}</span>
              <span className="flex-1 truncate font-semibold">{name || 'Mystery player'}</span>
              <span className="text-sm">Lv {level}</span>
              <span className="font-display">{score}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-3 text-sm opacity-80">Scores are kept on this device.</p>
      {/* Only in the menu: right after a run the new score is still being named. */}
      {!currentId && (
        <button
          type="button"
          className="mt-3 min-h-9 rounded-lg border-2 border-current px-3 text-sm font-semibold"
          onClick={() => {
            if (window.confirm('Reset the top scores on every difficulty?')) resetScores();
          }}
        >
          Reset scores
        </button>
      )}
    </section>
  );
};
