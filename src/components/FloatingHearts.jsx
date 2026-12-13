import { useMemo } from 'react';

/**
 * Soft hearts drifting upwards (pure CSS animation, very light on mobile).
 * Positions are generated once per mount.
 */
export default function FloatingHearts({ count = 12 }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${Math.round(4 + Math.random() * 92)}%`,
        size: `${(14 + Math.random() * 22).toFixed(0)}px`,
        duration: `${(9 + Math.random() * 9).toFixed(1)}s`,
        delay: `${(-Math.random() * 14).toFixed(1)}s`,
        opacity: (0.25 + Math.random() * 0.4).toFixed(2),
      })),
    [count]
  );

  return (
    <div className="floating-hearts" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="float-heart"
          style={{
            '--x': h.left,
            '--s': h.size,
            '--d': h.duration,
            '--delay': h.delay,
            '--o': h.opacity,
          }}
        >
          ♥
        </span>
      ))}
    </div>
  );
}
