import { useGame } from '../../hooks/useGame';
import { useSound } from '../../utils/sound';
import { Confetti } from './Confetti';

const CHEERS = ['Correct!', 'Nailed it!', 'Big brain!', 'On fire!', 'Unreal!', 'Unstoppable!'];

export const LevelCompleteScreen = () => {
  const { state, nextLevel } = useGame();
  const { playSound } = useSound();

  return (
    <div className="m-auto px-4 pb-8 text-center">
      <Confetti />
      <div className="relative">
        <div className="title title-lit enter-slam" role="status">
          {CHEERS[Math.min(state.level, CHEERS.length) - 1]}
        </div>
        <p className="font-display my-6 text-3xl short:my-3">+{state.lastPoints} points</p>
        <button
          className="btn bg-pink text-2xl"
          onClick={() => {
            playSound('levelUp');
            nextLevel();
          }}
          autoFocus
        >
          Go to level {state.level + 1}
        </button>
      </div>
    </div>
  );
};
