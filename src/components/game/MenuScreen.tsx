import { useEffect, useRef } from 'react';
import { useGame } from '../../hooks/useGame';
import { useGameSettings } from '../../hooks/useGameSettings';
import { useSound } from '../../utils/sound';
import { Difficulty, VisualStyle } from '../../types/game';
import { ANSWER_TIME } from '../../utils/gameUtils';
import { MAX_NUMBERS, MIN_NUMBERS } from '../../utils/validation';
import { Leaderboard } from './Leaderboard';

const DIFFICULTIES: { value: Difficulty; label: string; hint: string; color: string }[] = [
  { value: 'easy', label: 'Easy', hint: '1 to 10', color: 'peer-checked:bg-lime' },
  { value: 'medium', label: 'Medium', hint: '1 to 20', color: 'peer-checked:bg-sun' },
  { value: 'hard', label: 'Hard', hint: '1 to 50', color: 'peer-checked:bg-pink' },
];

const STYLES: { value: VisualStyle; label: string; hint: string; color: string }[] = [
  { value: 'enhanced', label: 'Wild', hint: 'Slam & spin', color: 'peer-checked:bg-orange' },
  { value: '3d', label: '3D', hint: 'Swing in', color: 'peer-checked:bg-cyan' },
  { value: 'minimal', label: 'Calm', hint: 'Just numbers', color: 'peer-checked:bg-violet' },
];

interface ChoiceProps<T extends string> {
  legend: string;
  name: string;
  options: { value: T; label: string; hint: string; color: string }[];
  value: T;
  onChange: (value: T) => void;
}

const Choice = <T extends string>({ legend, name, options, value, onChange }: ChoiceProps<T>) => (
  <fieldset>
    <legend className="font-bold mb-2">{legend}</legend>
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {options.map((option) => (
        <label key={option.value} className="cursor-pointer">
          <input
            type="radio"
            className="peer sr-only"
            name={name}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span className={`choice ${option.color}`}>
            <span className="font-display block text-sm sm:text-lg">{option.label}</span>
            <span className="block text-xs sm:text-sm">{option.hint}</span>
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export const MenuScreen = () => {
  const { startGame } = useGame();
  const { settings, updateSettings } = useGameSettings();
  const { playSound } = useSound();

  const startRef = useRef<HTMLButtonElement>(null);

  // Enter starts the game; autoFocus would scroll the title off small screens
  useEffect(() => startRef.current?.focus({ preventScroll: true }), []);

  const change: typeof updateSettings = (update) => {
    playSound('click');
    updateSettings(update);
  };

  return (
    <div className="m-auto grid w-full max-w-6xl gap-8 px-4 pb-8 sm:px-6 short:grid-cols-2 lg:grid-cols-[1.4fr_1fr] lg:items-center">
      <div className="flex flex-col items-start">
        <h1 className="title mb-6 short:mb-3 short:text-[13dvh]">
          <span className="block text-[0.5em] text-sun -rotate-2">Krugou&apos;s</span>
          <span className="block text-lime -rotate-2">Count</span>
          <span className="block text-pink rotate-1">Those</span>
          <span className="block text-cyan -rotate-1">Numbers</span>
        </h1>
        <p className="mb-6 max-w-lg text-lg short:order-last short:mt-6 short:mb-0">
          Numbers flash past. Add them up in your head, then punch in the total within{' '}
          {ANSWER_TIME} seconds. Every level gets faster.
        </p>
        <button
          ref={startRef}
          className="btn bg-lime w-full text-2xl sm:w-auto sm:px-14 sm:text-3xl short:px-8 short:text-2xl short:whitespace-nowrap"
          onClick={() => {
            playSound('levelUp');
            startGame(settings);
          }}
        >
          Start game
        </button>
      </div>

      <div className="grid gap-5">
        <Choice
          legend="Difficulty"
          name="difficulty"
          options={DIFFICULTIES}
          value={settings.difficulty}
          onChange={(difficulty) => change({ difficulty })}
        />
        <Choice
          legend="Style"
          name="style"
          options={STYLES}
          value={settings.visualStyle}
          onChange={(visualStyle) => change({ visualStyle })}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="font-bold">Starting numbers</span>
          <div className="flex items-center gap-3">
            <button
              className="btn btn-small bg-paper"
              onClick={() => change({ numbersCount: settings.numbersCount - 1 })}
              disabled={settings.numbersCount <= MIN_NUMBERS}
              aria-label="Fewer numbers"
            >
              −
            </button>
            <output className="font-display w-10 text-center text-2xl" aria-label="Starting numbers">
              {settings.numbersCount}
            </output>
            <button
              className="btn btn-small bg-paper"
              onClick={() => change({ numbersCount: settings.numbersCount + 1 })}
              disabled={settings.numbersCount >= MAX_NUMBERS}
              aria-label="More numbers"
            >
              +
            </button>
          </div>
        </div>
        <Leaderboard difficulty={settings.difficulty} />
      </div>
    </div>
  );
};
