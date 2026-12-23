import { useGame } from '../../hooks/useGame';
import { useSound } from '../../utils/sound';

const Stat = ({ label, value }: { label: string; value: number }) => (
  <div className="text-center leading-none">
    <div className="text-[0.65rem] font-bold uppercase tracking-widest opacity-80">{label}</div>
    {/* Keyed so a changed value bounces */}
    <div key={value} className="font-display text-lg sm:text-2xl animate-bump">{value}</div>
  </div>
);

export const Hud = () => {
  const { state, endGame } = useGame();
  const { muted, toggleMute } = useSound();

  return (
    <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
      <div className="flex gap-5 sm:gap-8" role="region" aria-label="Game stats">
        {state.isPlaying && (
          <>
            <Stat label="Score" value={state.score} />
            <Stat label="Level" value={state.level} />
            <Stat label="Streak" value={state.streak} />
          </>
        )}
      </div>
      <div className="flex gap-2">
        {state.isPlaying && (
          <button className="btn btn-small bg-paper" onClick={endGame}>
            End game
          </button>
        )}
        <button
          className="btn btn-small bg-paper"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
        >
          <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
        </button>
      </div>
    </header>
  );
};
