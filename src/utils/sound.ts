import { create } from 'zustand';

type SoundName = 'correct' | 'incorrect' | 'gameOver' | 'levelUp' | 'click';

/** [frequency in Hz, start offset in s, duration in s] */
type Note = [number, number, number];

// Synthesised with Web Audio, so there are no audio files to download.
const SOUNDS: Record<SoundName, Note[]> = {
  click: [[600, 0, 0.05]],
  levelUp: [[523, 0, 0.1], [784, 0.1, 0.15]],
  correct: [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.2]],
  incorrect: [[220, 0, 0.2], [165, 0.2, 0.35]],
  gameOver: [[392, 0, 0.15], [330, 0.15, 0.15], [262, 0.3, 0.3]],
};

const STORAGE_KEY = 'soundMuted';

const useMuted = create<{ muted: boolean }>(() => ({
  muted: localStorage.getItem(STORAGE_KEY) === 'true',
}));

class SoundManager {
  private context: AudioContext | null = null;

  play(name: SoundName) {
    if (this.getMuted()) return;
    try {
      // Created on first use: browsers only allow audio after a user gesture.
      this.context ??= new AudioContext();
      const ctx = this.context;
      void ctx.resume();
      for (const [frequency, offset, duration] of SOUNDS[name]) {
        const start = ctx.currentTime + offset;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.15, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        oscillator.connect(gain).connect(ctx.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
      }
    } catch (error) {
      console.warn(`Failed to play sound ${name}:`, error);
    }
  }

  setMuted(muted: boolean) {
    useMuted.setState({ muted });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(muted));
  }

  getMuted(): boolean {
    return useMuted.getState().muted;
  }

  toggleMute() {
    this.setMuted(!this.getMuted());
    return this.getMuted();
  }
}

export const soundManager = new SoundManager();

const toggleMute = () => {
  soundManager.toggleMute();
};
const playSound = (name: SoundName) => soundManager.play(name);

export const useSound = () => {
  const muted = useMuted((state) => state.muted);
  return { muted, toggleMute, playSound };
};
