import React from 'react';
import { useGame } from '../../hooks/useGame';
import { useGameSettings } from '../../hooks/useGameSettings';
import { useSound } from '../../utils/sound';
import { GameState, ScoreSaveStatus } from '../../types/game';

interface GameCoreProps {
  renderNumber: (number: number, isVisible: boolean, state: GameState) => React.ReactNode;
  renderInput: (onSubmit: (value: number) => void, timeLeft: number) => React.ReactNode;
  renderControls: (onStart: () => void, onEnd: () => void) => React.ReactNode;
  renderReady: (state: GameState) => React.ReactNode;
  renderLevelComplete: (state: GameState, onNext: () => void) => React.ReactNode;
  renderGameOver: (
    score: number,
    sum: number,
    onRestart: () => void,
    state: GameState,
    saveStatus: ScoreSaveStatus
  ) => React.ReactNode;
}

export const GameCore: React.FC<GameCoreProps> = ({
  renderNumber,
  renderInput,
  renderControls,
  renderReady,
  renderLevelComplete,
  renderGameOver,
}) => {
  const { state, saveStatus, startGame, submitAnswer, nextLevel, endGame } = useGame();
  const { settings } = useGameSettings();
  const { playSound } = useSound();

  const handleStartGame = () => {
    playSound('click');
    startGame(settings);
  };

  const handleNextLevel = () => {
    playSound('levelUp');
    nextLevel();
  };

  const handleEndGame = () => {
    playSound('click');
    endGame();
  };

  if (state.gameOver) {
    return renderGameOver(state.score, state.sequenceSum, handleStartGame, state, saveStatus);
  }

  if (state.levelComplete) {
    return renderLevelComplete(state, handleNextLevel);
  }

  if (state.waitingForGuess) {
    return renderInput(submitAnswer, state.timeLeft);
  }

  if (state.gettingReady) {
    return renderReady(state);
  }

  if (state.showingSequence && state.currentIndex >= 0) {
    return renderNumber(state.sequence[state.currentIndex], true, state);
  }

  return renderControls(handleStartGame, handleEndGame);
};
