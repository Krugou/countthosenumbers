import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useGameSettings } from '../../hooks/useGameSettings';
import { useGame } from '../../hooks/useGame';
import { GameCore } from '../game/GameCore';
import { ErrorBoundary } from '../ErrorBoundary';
import { GameState, ScoreSaveStatus } from '../../types/game';
import { ANSWER_TIME } from '../../utils/gameUtils';
import { validateNumberInput } from '../../utils/validation';

const loadNumberCanvas = () => import('./NumberCanvas');
const NumberCanvas = lazy(loadNumberCanvas);

const SAVE_MESSAGES: Record<ScoreSaveStatus, string> = {
  idle: '',
  saved: 'New best score saved to the leaderboard!',
  'not-improved': 'Your leaderboard best is still higher.',
  'signed-out': 'Log in or play as a guest to save your scores.',
  failed: 'Your score could not be saved to the leaderboard.',
};

const GAME_OVER_TITLES = {
  wrong: 'Wrong answer!',
  timeout: "Time's up!",
  ended: 'Game ended',
};

const Panel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
    <div className="w-full">{children}</div>
  </div>
);

export const WebGameDisplay: React.FC = () => {
  const { settings } = useGameSettings();
  const { state } = useGame();
  const [inputValue, setInputValue] = useState('');
  const is3D = settings.visualStyle === '3d';
  const isPlayback = state.gettingReady || state.showingSequence;

  // Fetch the 3D code as soon as the style is picked, not mid-sequence
  useEffect(() => {
    if (is3D) loadNumberCanvas().catch(() => undefined);
  }, [is3D]);

  const renderFlatNumber = (number: number, index: number) => (
    <Panel>
      {/* Keyed by index so a repeated number visibly pops in again */}
      <div
        key={index}
        data-testid="sequence-number"
        className={`animate-number-pop font-bold leading-none ${
          settings.visualStyle === 'enhanced'
            ? 'text-[10rem] text-green-400 [text-shadow:0_0_40px_#22c55e]'
            : 'text-9xl text-white'
        }`}
      >
        {number}
      </div>
    </Panel>
  );

  const renderNumber = (number: number, _isVisible: boolean, { currentIndex, sequence }: GameState) => (
    <>
      {!is3D && renderFlatNumber(number, currentIndex)}
      <div className="absolute bottom-4 inset-x-0 text-center text-gray-400">
        {currentIndex + 1} / {sequence.length}
      </div>
    </>
  );

  const renderReady = ({ level, sequence }: GameState) => (
    <Panel>
      <div className="text-3xl font-bold mb-2">Level {level}</div>
      <div className="text-gray-400">Get ready for {sequence.length} numbers…</div>
    </Panel>
  );

  const renderInput = (onSubmit: (value: number) => void, timeLeft: number) => (
    <Panel>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const { isValid, number } = validateNumberInput(inputValue);
          if (isValid && number !== undefined) {
            onSubmit(number);
            setInputValue('');
          }
        }}
      >
        <label htmlFor="answer-input" className="block text-2xl mb-4">
          What is the sum of all numbers?
        </label>
        <div className="flex gap-2">
          <input
            id="answer-input"
            type="number"
            inputMode="numeric"
            className="input-primary flex-1 min-w-0"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Enter the sum..."
            autoComplete="off"
            required
            autoFocus
          />
          <button type="submit" className="button-primary">
            Submit
          </button>
        </div>
        <div className="mt-4 h-2 bg-gray-700 rounded overflow-hidden" aria-hidden="true">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${
              timeLeft <= 5 ? 'bg-red-500' : 'bg-blue-500'
            }`}
            style={{ width: `${(timeLeft / ANSWER_TIME) * 100}%` }}
          />
        </div>
        <div className="mt-2 text-gray-400" role="timer">{timeLeft}s left</div>
      </form>
    </Panel>
  );

  const renderControls = (onStart: () => void) => (
    <Panel>
      <p className="text-gray-300 mb-6">
        Watch the numbers, add them up in your head, then enter the sum.
      </p>
      <button
        onClick={onStart}
        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded"
      >
        Start Game
      </button>
    </Panel>
  );

  const renderLevelComplete = (
    { lastPoints, score, level }: GameState,
    onNext: () => void
  ) => (
    <Panel>
      <div className="text-3xl font-bold text-green-400 mb-4" role="status">Correct!</div>
      <div className="text-xl mb-2">+{lastPoints} points</div>
      <div className="text-gray-400 mb-6">Total score: {score}</div>
      <button onClick={onNext} className="button-primary" autoFocus>
        Start Level {level + 1}
      </button>
    </Panel>
  );

  const renderGameOver = (
    score: number,
    sum: number,
    onRestart: () => void,
    { gameOverReason, sequence, level }: GameState,
    saveStatus: ScoreSaveStatus
  ) => (
    <Panel>
      <div className="text-3xl font-bold text-red-500 mb-4" role="status">
        {GAME_OVER_TITLES[gameOverReason ?? 'ended']}
      </div>
      <div className="text-xl mb-2">Score: {score}</div>
      <div className="text-gray-400 mb-4">You reached level {level}</div>
      <div className="mb-4">
        The sum was: {sequence.join(' + ')} = <strong>{sum}</strong>
      </div>
      <div className="text-sm text-gray-400 mb-4" aria-live="polite">
        {SAVE_MESSAGES[saveStatus]}
      </div>
      <button onClick={onRestart} className="button-primary">
        Play Again
      </button>
    </Panel>
  );

  return (
    <div className="relative w-full aspect-square bg-gray-800 rounded-lg shadow-lg overflow-hidden">
      {/* One canvas for the whole sequence; falls back to flat numbers without WebGL */}
      {is3D && isPlayback && (
        <ErrorBoundary
          fallback={
            state.showingSequence
              ? renderFlatNumber(state.sequence[state.currentIndex], state.currentIndex)
              : <></>
          }
        >
          <Suspense
            fallback={
              state.showingSequence
                ? renderFlatNumber(state.sequence[state.currentIndex], state.currentIndex)
                : null
            }
          >
            <NumberCanvas
              number={state.showingSequence ? state.sequence[state.currentIndex] : undefined}
              index={state.currentIndex}
            />
          </Suspense>
        </ErrorBoundary>
      )}
      <GameCore
        renderNumber={renderNumber}
        renderInput={renderInput}
        renderControls={renderControls}
        renderReady={renderReady}
        renderLevelComplete={renderLevelComplete}
        renderGameOver={renderGameOver}
      />
    </div>
  );
};
