import { CSSProperties } from 'react';

const COLORS = ['lime', 'pink', 'cyan', 'sun', 'orange', 'violet'];

// Fixed pseudo-random scatter, so the digits do not jump between renders
const DIGITS = Array.from({ length: 20 }, (_, i) => ({
  digit: (i * 7) % 10,
  color: COLORS[i % COLORS.length],
  left: (i * 37 + 4) % 100,
  size: 3 + ((i * 5) % 9),
  duration: 14 + ((i * 11) % 17),
  delay: -((i * 13) % 30),
}));

/** Digits drifting up the screen, faster as the level rises. */
export const Backdrop = ({ level }: { level: number }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
    {DIGITS.map(({ digit, color, left, size, duration, delay }, i) => (
      <span
        key={i}
        className="floating-digit"
        style={
          {
            left: `${left}%`,
            fontSize: `${size}rem`,
            color: `var(--color-${color})`,
            animationDuration: `${duration / (1 + Math.min(level - 1, 8) * 0.2)}s`,
            animationDelay: `${delay}s`,
          } as CSSProperties
        }
      >
        {digit}
      </span>
    ))}
  </div>
);
