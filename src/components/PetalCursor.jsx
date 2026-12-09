import { useEffect, useRef } from 'react';

// Rose-petal palette (RGB)
const COLORS = [
  [250, 214, 224],
  [248, 187, 208],
  [240, 128, 160],
  [222, 92, 130],
  [194, 54, 95],
];

const rand = (min, max) => min + Math.random() * (max - min);
const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

/**
 * Full-screen canvas of gently falling rose petals.
 * - Ambient petals fall forever, drifting side to side and fading near the bottom.
 * - Listens for the window event "petal-burst" to fire a burst of petals
 *   (the login page triggers it on success).
 */
export default function PetalCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    const petals = [];
    let bursts = [];

    const makePetal = (scatter) => ({
      baseX: rand(0, w),
      y: scatter ? rand(-h * 0.2, h * 0.95) : rand(-60, -10),
      size: rand(7, 15),
      speed: rand(28, 68), // px per second
      drift: rand(-8, 8), // slow wind
      swayAmp: rand(18, 50),
      swayFreq: rand(0.5, 1.2),
      phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-1.2, 1.2),
      flip: rand(0, Math.PI * 2),
      flipSpeed: rand(1, 2.6),
      color: pick(),
      alpha: rand(0.55, 0.9),
      x: 0,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Fewer petals on small screens keeps phones smooth.
      const target = Math.round(Math.min(34, Math.max(14, w / 38)) * (reduced ? 0.4 : 1));
      while (petals.length < target) petals.push(makePetal(true));
      petals.length = Math.min(petals.length, target);
    };

    const drawPetal = (p, alpha) => {
      const [r, g, b] = p.color;
      const s = p.size;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      // Gentle sideways "turn" so the hearts feel like they float, not spin.
      ctx.scale(0.55 + 0.45 * Math.abs(Math.cos(p.flip)), 1);
      ctx.rotate(-p.rot * 0.7); // cancel most of the spin so hearts stay mostly upright
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      // Heart shape (replaces the old petal outline)
      ctx.beginPath();
      ctx.moveTo(0, s * 0.85);
      ctx.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.8, -s * 1.1, 0, -s * 0.4);
      ctx.bezierCurveTo(s * 0.8, -s * 1.1, s * 1.5, -s * 0.2, 0, s * 0.85);
      ctx.fill();
      ctx.restore();
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);

      // Ambient petals
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.speed * dt;
        p.baseX += p.drift * dt;
        p.phase += p.swayFreq * dt;
        p.rot += p.rotSpeed * dt;
        p.flip += p.flipSpeed * dt;
        p.x = p.baseX + Math.sin(p.phase) * p.swayAmp;

        // Fade in at the top, fade out gradually over the lower 30% of the screen.
        const fadeIn = Math.min(1, Math.max(0, (p.y + 20) / (h * 0.1)));
        const fadeOutStart = h * 0.7;
        const fadeOut = p.y > fadeOutStart ? Math.max(0, 1 - (p.y - fadeOutStart) / (h * 0.3)) : 1;

        if (p.y > h + 20) {
          petals[i] = makePetal(false);
          continue;
        }
        drawPetal(p, p.alpha * fadeIn * fadeOut);
      }

      // Burst petals (physics-based, short-lived)
      bursts = bursts.filter((p) => p.life > 0);
      for (const p of bursts) {
        p.vy += 260 * dt; // gravity
        p.vx *= 0.992;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
        p.flip += p.flipSpeed * dt;
        p.life -= p.decay * dt;
        drawPetal(p, p.life);
      }

      raf = requestAnimationFrame(frame);
    };

    const onBurst = () => {
      const count = w < 600 ? 32 : 50;
      for (let i = 0; i < count; i++) {
        bursts.push({
          x: w / 2 + rand(-40, 40),
          y: h * 0.5 + rand(-20, 20),
          vx: rand(-380, 380),
          vy: rand(-620, -150),
          size: rand(8, 16),
          rot: rand(0, Math.PI * 2),
          rotSpeed: rand(-4, 4),
          flip: rand(0, Math.PI * 2),
          flipSpeed: rand(2, 5),
          color: pick(),
          life: 1,
          decay: rand(0.35, 0.65),
        });
      }
    };

    // Pause when the tab is hidden to save battery.
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    window.addEventListener('petal-burst', onBurst);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('petal-burst', onBurst);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="petal-canvas" aria-hidden="true" />;
}
