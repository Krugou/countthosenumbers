import { CSSProperties, useState } from 'react';

const COLORS = ['pink', 'cyan', 'sun', 'orange', 'violet', 'paper'];

const createPieces = () =>
  Array.from({ length: 60 }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 30 + Math.random() * 60;
    return {
      '--x': `${Math.cos(angle) * distance}vmax`,
      '--y': `${Math.sin(angle) * distance}vmax`,
      '--turn': `${Math.random() * 1440 - 720}deg`,
      background: `var(--color-${COLORS[i % COLORS.length]})`,
      animationDelay: `${Math.random() * 0.15}s`,
    } as CSSProperties;
  });

export const Confetti = () => {
  const [pieces] = useState(createPieces);
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {pieces.map((style, i) => (
        <span key={i} className="confetti" style={style} />
      ))}
    </div>
  );
};
