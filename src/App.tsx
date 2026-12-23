import { CSSProperties } from 'react';
import { GameProvider } from './contexts/GameContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Backdrop } from './components/game/Backdrop';
import { AnswerScreen } from './components/game/AnswerScreen';
import { GameOverScreen } from './components/game/GameOverScreen';
import { Hud } from './components/game/Hud';
import { LevelCompleteScreen } from './components/game/LevelCompleteScreen';
import { MenuScreen } from './components/game/MenuScreen';
import { SequenceScreen } from './components/game/SequenceScreen';
import { useGame } from './hooks/useGame';
import { GameState } from './types/game';

const NUMBER_COLORS = ['lime', 'pink', 'cyan', 'sun', 'orange', 'violet'];

/** The whole screen changes colour with the game. */
const getStageColor = (state: GameState): string | null => {
  if (state.showingSequence) {
    return NUMBER_COLORS[(state.currentIndex + state.level) % NUMBER_COLORS.length];
  }
  if (state.levelComplete) return 'lime';
  if (state.gameOver && state.gameOverReason !== 'ended') return 'red';
  return null;
};

const Screen = ({ state }: { state: GameState }) => {
  if (state.gameOver) return <GameOverScreen />;
  if (state.levelComplete) return <LevelCompleteScreen />;
  if (state.waitingForGuess) return <AnswerScreen />;
  if (state.isPlaying) return <SequenceScreen />;
  return <MenuScreen />;
};

const Stage = () => {
  const { state } = useGame();
  const color = getStageColor(state);

  return (
    <div
      className="stage"
      data-lit={color !== null}
      style={{ '--stage': color ? `var(--color-${color})` : 'var(--color-ink)' } as CSSProperties}
    >
      <Backdrop level={state.level} />
      <Hud />
      <main className="relative flex flex-1 flex-col min-h-0">
        <Screen state={state} />
      </main>
    </div>
  );
};

const App = () => (
  <ErrorBoundary>
    <GameProvider>
      <Stage />
    </GameProvider>
  </ErrorBoundary>
);

export default App;
