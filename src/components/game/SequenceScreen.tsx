import { lazy, Suspense } from 'react';
import { useGame } from '../../hooks/useGame';
import { ErrorBoundary } from '../ErrorBoundary';

const NumberCanvas = lazy(() => import('./NumberCanvas'));

const ENTRANCES = ['slam', 'spin', 'drop', 'swing', 'zoom'];

/** Get-ready message followed by the numbers, one at a time. */
export const SequenceScreen = () => {
  const { state } = useGame();
  const { gettingReady, currentIndex, sequence, level } = state;
  const { visualStyle } = state.config;
  const number = gettingReady ? undefined : sequence[currentIndex];

  const entrance =
    visualStyle === 'enhanced' ? ENTRANCES[(currentIndex + level) % ENTRANCES.length] : 'pop';

  const flatNumber = number !== undefined && (
    // Keyed by index so a repeated number visibly arrives again
    <div key={currentIndex} data-testid="sequence-number" className={`big-number enter-${entrance}`}>
      {number}
    </div>
  );

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden text-center">
      {/* Mounted while getting ready so WebGL is warm; flat numbers if it cannot run */}
      {visualStyle === '3d' ? (
        <div className="absolute inset-0 grid place-items-center">
          <ErrorBoundary fallback={<>{flatNumber}</>}>
            <Suspense fallback={flatNumber}>
              <NumberCanvas number={number} index={currentIndex} />
            </Suspense>
          </ErrorBoundary>
        </div>
      ) : (
        flatNumber
      )}

      {gettingReady ? (
        <div className="relative px-4">
          <div className="title enter-slam text-sun">Level {level}</div>
          <p className="mt-6 text-xl">{sequence.length} numbers coming up</p>
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-6 flex justify-center gap-2">
          <span className="sr-only">
            Number {currentIndex + 1} of {sequence.length}
          </span>
          {sequence.map((_, i) => (
            <span
              key={i}
              className={`h-3 w-3 rounded-full border-2 border-ink ${i <= currentIndex ? 'bg-ink' : ''}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
