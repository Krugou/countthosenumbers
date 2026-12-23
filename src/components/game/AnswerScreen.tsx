import { FormEvent, useState } from 'react';
import { useGame } from '../../hooks/useGame';
import { useSound } from '../../utils/sound';
import { ANSWER_TIME } from '../../utils/gameUtils';
import { validateNumberInput } from '../../utils/validation';

const MAX_DIGITS = 4;

export const AnswerScreen = () => {
  const { state, submitAnswer } = useGame();
  const { playSound } = useSound();
  const [value, setValue] = useState('');
  const { timeLeft } = state;
  const hurry = timeLeft <= 5;

  const update = (next: string) => setValue(next.replace(/\D/g, '').slice(0, MAX_DIGITS));

  const press = (next: string) => {
    playSound('click');
    navigator.vibrate?.(10);
    update(next);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const { isValid, number } = validateNumberInput(value);
    if (isValid && number !== undefined) submitAnswer(number);
  };

  const digitKey = (digit: number) => (
    <button key={digit} type="button" className="key bg-paper" onClick={() => press(value + digit)}>
      {digit}
    </button>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="m-auto grid w-full max-w-md gap-4 px-4 pb-4 short:max-w-3xl short:grid-cols-2 short:items-center"
    >
      <div className="text-center">
        <label htmlFor="answer-input" className="font-display block text-2xl sm:text-3xl">
          What's the total?
        </label>
        {/* inputMode none: the keypad below replaces the phone's own keyboard */}
        <input
          id="answer-input"
          className="answer-input"
          inputMode="none"
          autoComplete="off"
          placeholder="?"
          value={value}
          onChange={(event) => update(event.target.value)}
          autoFocus
        />
        <div className="mt-3 h-5 overflow-hidden rounded-full border-3 border-ink bg-paper">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${hurry ? 'bg-red' : 'bg-lime'}`}
            style={{ width: `${(timeLeft / ANSWER_TIME) * 100}%` }}
          />
        </div>
        <div className={`mt-1 font-bold ${hurry ? 'animate-hurry text-sun' : ''}`} role="timer">
          {timeLeft} seconds left
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Keypad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digitKey)}
        <button
          type="button"
          className="key bg-orange"
          onClick={() => press(value.slice(0, -1))}
          aria-label="Delete last digit"
        >
          ⌫
        </button>
        {digitKey(0)}
        <button type="submit" className="key bg-lime" disabled={!value} aria-label="Submit answer">
          Go
        </button>
      </div>
    </form>
  );
};
