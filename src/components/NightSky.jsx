import { useMemo } from 'react';

/**
 * Animated night sky behind the page: slowly drifting twinkling stars, a glowing
 * moon that gently floats, shooting stars and soft passing clouds.
 * Pure CSS animation, so it stays light on phones.
 */
export default function NightSky() {
  // Deterministic "random" stars so they don't jump around when React re-renders.
  const stars = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => {
        const a = Math.sin(i * 12.9898) * 43758.5453;
        const b = Math.sin(i * 78.233) * 12345.6789;
        const r1 = a - Math.floor(a);
        const r2 = b - Math.floor(b);
        return {
          id: i,
          left: `${(r1 * 100).toFixed(2)}%`,
          top: `${(r2 * 100).toFixed(2)}%`,
          size: 1 + ((i * 7) % 4) * 0.7,
          delay: `${((i * 37) % 40) / 10}s`,
          dur: `${2 + ((i * 13) % 30) / 10}s`,
        };
      }),
    []
  );

  return (
    <div className="night-sky" aria-hidden="true">
      <div className="night-sky__stars">
        {stars.map((s) => (
          <span
            key={s.id}
            className="night-star"
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay,
              animationDuration: s.dur,
            }}
          />
        ))}
      </div>

      <span className="night-cloud night-cloud--1" />
      <span className="night-cloud night-cloud--2" />

      <span className="shooting-star shooting-star--1" />
      <span className="shooting-star shooting-star--2" />
      <span className="shooting-star shooting-star--3" />

      <div className="night-moon">
        <span className="night-moon__crater night-moon__crater--1" />
        <span className="night-moon__crater night-moon__crater--2" />
        <span className="night-moon__crater night-moon__crater--3" />
      </div>
    </div>
  );
}
