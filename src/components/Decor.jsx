import { useMemo } from 'react';

const random = (min, max) => min + Math.random() * (max - min);

/** Hearts and sparkles that slowly drift up the whole screen. */
export function FloatingDecor({ hearts = 16, sparkles = 18 }) {
  const drifters = useMemo(
    () =>
      Array.from({ length: hearts }, (_, i) => ({
        id: i,
        left: `${random(0, 98)}%`,
        size: random(12, 30),
        duration: random(16, 32),
        delay: random(-30, 0),
        emoji: ['💗', '🩷', '💕', '🎀', '✦'][i % 5],
        opacity: random(0.25, 0.6),
      })),
    [hearts]
  );

  const twinkles = useMemo(
    () =>
      Array.from({ length: sparkles }, (_, i) => ({
        id: i,
        left: `${random(2, 97)}%`,
        top: `${random(2, 90)}%`,
        size: random(8, 20),
        delay: random(0, 4),
        duration: random(2.4, 5),
      })),
    [sparkles]
  );

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-white/60 blur-3xl" />
      <div className="absolute -right-16 top-1/3 h-80 w-80 rounded-full bg-blush/40 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-white/40 blur-3xl" />

      {twinkles.map((star) => (
        <span
          key={`s-${star.id}`}
          className="absolute animate-twinkle text-white"
          style={{
            left: star.left,
            top: star.top,
            fontSize: star.size,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
            textShadow: '0 0 14px rgba(255,255,255,.9)',
          }}
        >
          ✦
        </span>
      ))}

      {drifters.map((heart) => (
        <span
          key={`h-${heart.id}`}
          className="absolute animate-drift"
          style={{
            left: heart.left,
            bottom: '-8vh',
            fontSize: heart.size,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
            opacity: heart.opacity,
          }}
        >
          {heart.emoji}
        </span>
      ))}
    </div>
  );
}

export function Sticker({ children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-white bg-white/80 px-4 py-2 text-xs font-semibold text-dark shadow-soft ${className}`}
    >
      {children}
    </span>
  );
}
