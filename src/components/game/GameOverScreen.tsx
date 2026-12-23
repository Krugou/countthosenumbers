import { useGame } from '../../hooks/useGame';
import { useGameSettings } from '../../hooks/useGameSettings';
import { MAX_NAME_LENGTH, useLeaderboard } from '../../hooks/useLeaderboard';
import { useSound } from '../../utils/sound';
import { Confetti } from './Confetti';
import { Leaderboard } from './Leaderboard';

const TITLES = { wrong: 'Wrong!', timeout: "Time's up!", ended: 'Game over' };

export const GameOverScreen = () => {
  const { state, startGame, goToMenu } = useGame();
  const { settings } = useGameSettings();
  const { playSound } = useSound();
  const { scores, playerName, setPlayerName } = useLeaderboard();
  const { runId, score, level, sequence, sequenceSum } = state;
  const { difficulty } = state.config;
  const reason = state.gameOverReason ?? 'ended';
  const rank = scores[difficulty].findIndex(({ id }) => id === runId);

  return (
    <div
      className={`m-auto grid w-full max-w-5xl gap-8 px-4 pb-8 sm:px-6 lg:grid-cols-2 lg:items-center ${
        reason === 'ended' ? '' : 'animate-shake'
      }`}
    >
      {rank === 0 && <Confetti />}
      <div className="relative text-center lg:text-left">
        <div className="title mb-4" role="status">{TITLES[reason]}</div>
        <p className="font-display text-3xl">{score} points</p>
        <p className="mb-4 text-lg">
          {rank === 0 ? 'New best score! ' : ''}You reached level {level}.
        </p>
        <p className="mb-6 text-lg">
          {sequence.join(' + ')} = <strong className="font-display">{sequenceSum}</strong>
        </p>
        <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
          <button
            className="btn bg-lime text-2xl"
            onClick={() => {
              playSound('levelUp');
              startGame(settings);
            }}
          >
            Play again
          </button>
          <button className="btn bg-paper text-2xl" onClick={goToMenu}>
            Menu
          </button>
        </div>
      </div>

      <div className="relative grid gap-4">
        {rank >= 0 && (
          <label className="font-bold">
            Your name
            <input
              className="name-input"
              value={playerName}
              onChange={(event) => setPlayerName(event.target.value, difficulty, runId)}
              maxLength={MAX_NAME_LENGTH}
              placeholder="Mystery player"
              autoComplete="nickname"
            />
          </label>
        )}
        <Leaderboard difficulty={difficulty} currentId={runId} />
      </div>
    </div>
  );
};
