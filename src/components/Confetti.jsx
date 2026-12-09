import { useEffect, useRef } from 'react';

const COLORS = ['#f8bbd0', '#f06292', '#c2365f', '#d9b77e', '#f0dcb8', '#fff4ea', '#ff8fab', '#ffd6e0'];
const DURATION = 9000; // how long new confetti keeps spawning (ms)

const rand = (min, max) => min + Math.random() * (max - min);

/**
 * Full-screen confetti rain. Starts whenever `active` becomes true,
 * spawns for ~9 seconds, then lets the last pieces fall and stops.
 * To replay it, remount the component (change its `key`).
 */
export default function Confetti({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    if (!active) {
      ctx.clearRect(0, 0, w, h);
      return () => window.removeEventListener('resize', resize);
    }

    const maxPieces = w < 600 ? 130 : 230;
    let pieces = [];
    let raf = 0;
    const start = performance.now();
    let last = start;

    const spawn = () => ({
      x: rand(0, w),
      y: rand(-40, -10),
      vy: rand(90, 220),
      sway: rand(15, 45),
      swayFreq: rand(1, 3),
      phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-6, 6),
      size: rand(6, 12),
      round: Math.random() < 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      baseX: 0,
    });

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);

      // Spawn new pieces while the show is on.
      if (elapsed < DURATION) {
        const perSecond = w < 600 ? 55 : 90;
        const count = Math.round(perSecond * dt + Math.random());
        for (let i = 0; i < count && pieces.length < maxPieces; i++) {
          const p = spawn();
          p.baseX = p.x;
          pieces.push(p);
        }
      }

      pieces = pieces.filter((p) => p.y < h + 20);
      for (const p of pieces) {
        p.y += p.vy * dt;
        p.phase += p.swayFreq * dt;
        p.rot += p.rotSpeed * dt;
        const x = p.baseX + Math.sin(p.phase) * p.sway;

        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }

      if (elapsed < DURATION || pieces.length > 0) {
        raf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
}
