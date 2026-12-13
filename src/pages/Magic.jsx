import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

import { content } from '../data/content.js';
import NightSky from '../components/NightSky.jsx';

/* ------------------------------------------------------------------
   MADE OF STARS
   Thousands of glowing dots start scattered, then gather into the six
   photos (side by side), each painted with that photo's own colours.
   Tap: the six photos turn into six letters (one letter per photo,
   "APARNA"). Tap again: the letters turn back into the photos.
------------------------------------------------------------------- */

const PHOTOS = [1, 2, 3, 4, 5, 6].map((n) => `/photos/${n}.jpg`);

// One letter per photo — exactly six. Taken from her name in content.js.
const NAME_CHARS = content.herName.toUpperCase().replace(/[^A-Z]/g, '') || 'LOVE';
const LETTERS = Array.from({ length: 6 }, (_, i) => NAME_CHARS[i % NAME_CHARS.length]);

// Letter "mask" size; every letter box on screen keeps this shape.
const MASK_W = 220;
const MASK_H = 360;
const LETTER_ASPECT = MASK_W / MASK_H;

const rand = (min, max) => min + Math.random() * (max - min);

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null); // missing photo -> pink dots instead
    img.src = src;
  });

/** Pixels of a big letter, as 0–1 coordinates inside the letter box (row by row). */
function makeLetterPoints(ch) {
  const c = document.createElement('canvas');
  c.width = MASK_W;
  c.height = MASK_H;
  const g = c.getContext('2d', { willReadFrequently: true });
  const family = "'Playfair Display', Georgia, serif";

  // measure at a test size, then scale so the letter fills the mask
  g.font = `700 100px ${family}`;
  const m = g.measureText(ch);
  const bw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const bh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const k = Math.min((MASK_W - 14) / bw, (MASK_H - 14) / bh);
  g.font = `700 ${100 * k}px ${family}`;
  const m2 = g.measureText(ch);
  const x = (MASK_W - (m2.actualBoundingBoxLeft + m2.actualBoundingBoxRight)) / 2 + m2.actualBoundingBoxLeft;
  const y = (MASK_H - (m2.actualBoundingBoxAscent + m2.actualBoundingBoxDescent)) / 2 + m2.actualBoundingBoxAscent;
  g.fillStyle = '#000';
  g.fillText(ch, x, y);

  const data = g.getImageData(0, 0, MASK_W, MASK_H).data;
  const pts = [];
  for (let yy = 0; yy < MASK_H; yy++) {
    for (let xx = 0; xx < MASK_W; xx++) {
      if (data[(yy * MASK_W + xx) * 4 + 3] > 128) pts.push([(xx + 0.5) / MASK_W, (yy + 0.5) / MASK_H]);
    }
  }
  return pts;
}

/**
 * Where everything sits on a canvas of width W.
 * - Wide screens: the 6 photos in ONE line.
 * - Phones: 3 x 2, so every face stays big enough to recognise.
 * - Letters are always in one line.
 */
function computeLayout(W) {
  const wide = W >= 640;
  const cells = [];
  let H;
  if (wide) {
    const cw = W / 6;
    H = Math.round(cw * 1.8);
    for (let i = 0; i < 6; i++) cells.push({ x: i * cw, y: 0, w: cw, h: H });
  } else {
    const cw = W / 3;
    const ch = cw * 1.7;
    H = Math.round(ch * 2);
    for (let i = 0; i < 6; i++) cells.push({ x: (i % 3) * cw, y: Math.floor(i / 3) * ch, w: cw, h: ch });
  }
  const slot = W / 6;
  const lh = Math.min(H * 0.8, (slot * 0.94) / LETTER_ASPECT);
  const lw = lh * LETTER_ASPECT;
  const letters = Array.from({ length: 6 }, (_, i) => ({
    x: i * slot + (slot - lw) / 2,
    y: (H - lh) / 2,
    w: lw,
    h: lh,
  }));
  return { H, cells, letters };
}

export default function Magic() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [hint, setHint] = useState('The stars are gathering… ✨');

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const timers = [];
    let raf = 0;
    let alive = true;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let layout = null;
    let imageData = null;
    let buf = null;

    let N = 0; // number of dots
    let px, py, vx, vy, tx, ty, stiff, phase, color; // typed arrays, one entry per dot
    let photoIdx, gridC, gridR, gridCols, gridRows, letterU, letterV; // where each dot belongs
    let sizePhoto, sizeLetter, size;
    const photoAspect = [];

    let shape = 'photo'; // 'photo' | 'letters'
    let floating = false;
    let busy = true;
    let last = performance.now();

    const later = (fn, ms) => {
      timers.push(setTimeout(() => alive && fn(), ms));
    };

    // ----- canvas size + dot targets (recomputed on resize) -----
    const applyLayout = () => {
      W = Math.max(280, canvas.parentElement.clientWidth);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      layout = computeLayout(W);
      H = layout.H;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      imageData = ctx.createImageData(canvas.width, canvas.height);
      buf = new Uint32Array(imageData.data.buffer);
      if (N) computeTargets();
    };

    const computeTargets = () => {
      for (let i = 0; i < N; i++) {
        const k = photoIdx[i];

        // --- the dot's place inside its photo (whole photo, never cropped)
        const cell = layout.cells[k];
        const a = photoAspect[k];
        const w = Math.min(cell.w * 0.92, cell.h * 0.94 * a);
        const h = w / a;
        const x0 = cell.x + (cell.w - w) / 2;
        const y0 = cell.y + (cell.h - h) / 2;
        sizePhoto[i] = Math.max(1.5, (w / gridCols[i]) * 1.05);
        const ptx = x0 + ((gridC[i] + 0.5) / gridCols[i]) * w;
        const pty = y0 + ((gridR[i] + 0.5) / gridRows[i]) * h;

        // --- the dot's place inside its letter
        const box = layout.letters[k];
        sizeLetter[i] = Math.max(1.5, Math.sqrt((box.w * box.h * 0.32) / (gridCols[i] * gridRows[i])) * 1.15);
        const ltx = box.x + letterU[i] * box.w;
        const lty = box.y + letterV[i] * box.h;

        // store both; the active one goes to tx/ty
        photoTx[i] = ptx;
        photoTy[i] = pty;
        letterTx[i] = ltx;
        letterTy[i] = lty;
      }
      pickTargets();
    };

    let photoTx, photoTy, letterTx, letterTy;
    const pickTargets = () => {
      const lt = shape === 'letters';
      for (let i = 0; i < N; i++) {
        tx[i] = lt ? letterTx[i] : photoTx[i];
        ty[i] = lt ? letterTy[i] : photoTy[i];
      }
      size = lt ? sizeLetter : sizePhoto;
    };

    // ----- create the dots from the six photos -----
    const build = (images, letterPts) => {
      applyLayout(); // need W first, so we know how many dots to use
      const perPhoto = W < 640 ? 1700 : 3000;

      // 1) grid size of every photo (follows the photo's own shape)
      const dims = images.map((img, k) => {
        const aspect = img ? img.naturalWidth / img.naturalHeight : 0.75;
        photoAspect[k] = aspect;
        const cols = Math.max(12, Math.round(Math.sqrt(perPhoto * aspect)));
        const rows = Math.max(12, Math.round(perPhoto / cols));
        return { cols, rows };
      });
      N = dims.reduce((sum, d) => sum + d.cols * d.rows, 0);

      const alloc = () => new Float32Array(N);
      px = alloc(); py = alloc(); vx = alloc(); vy = alloc();
      tx = alloc(); ty = alloc(); stiff = alloc(); phase = alloc();
      photoTx = alloc(); photoTy = alloc(); letterTx = alloc(); letterTy = alloc();
      sizePhoto = alloc(); sizeLetter = alloc(); size = sizePhoto;
      letterU = alloc(); letterV = alloc();
      color = new Uint32Array(N);
      photoIdx = new Uint8Array(N);
      gridC = new Uint16Array(N); gridR = new Uint16Array(N);
      gridCols = new Uint16Array(N); gridRows = new Uint16Array(N);

      // 2) one dot per grid cell, coloured from the photo
      let i = 0;
      for (let k = 0; k < 6; k++) {
        const { cols, rows } = dims[k];
        const count = cols * rows;

        let data = null;
        if (images[k]) {
          const off = document.createElement('canvas');
          off.width = cols;
          off.height = rows;
          const octx = off.getContext('2d', { willReadFrequently: true });
          octx.drawImage(images[k], 0, 0, cols, rows);
          data = octx.getImageData(0, 0, cols, rows).data;
        }

        const lp = letterPts[k];
        const first = i;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const j = r * cols + c;
            let rr = 255, gg = 160, bb = 190; // pink if the photo is missing
            if (data) {
              rr = data[j * 4];
              gg = data[j * 4 + 1];
              bb = data[j * 4 + 2];
            }
            color[i] = ((255 << 24) | (bb << 16) | (gg << 8) | rr) >>> 0;
            photoIdx[i] = k;
            gridC[i] = c;
            gridR[i] = r;
            gridCols[i] = cols;
            gridRows[i] = rows;
            // top-to-bottom order of the photo -> top-to-bottom order of the letter
            const pt = lp[Math.min(lp.length - 1, Math.floor(((i - first) * lp.length) / count))];
            letterU[i] = pt[0];
            letterV[i] = pt[1];
            px[i] = rand(0, W);
            py[i] = rand(0, H);
            stiff[i] = rand(6, 14);
            phase[i] = rand(0, Math.PI * 2);
            i++;
          }
        }
      }
      computeTargets();
    };

    // ----- moving between the two shapes -----
    const goTo = (next, floatMs, settleMs) => {
      busy = true;
      floating = true;
      for (let i = 0; i < N; i++) {
        tx[i] = Math.min(W, Math.max(0, px[i] + rand(-80, 80)));
        ty[i] = Math.min(H, Math.max(0, py[i] + rand(-80, 80)));
        vx[i] += rand(-180, 180);
        vy[i] += rand(-180, 180);
      }
      later(() => {
        floating = false;
        shape = next;
        pickTargets();
        setHint(
          next === 'letters'
            ? `Six photos, six letters: ${LETTERS.join(' ')} 💗  Tap to bring the photos back`
            : 'Tap to turn the photos into letters ✨'
        );
        later(() => {
          busy = false;
        }, settleMs);
      }, floatMs);
    };

    const onTap = () => {
      if (busy || !N) return;
      goTo(shape === 'photo' ? 'letters' : 'photo', 900, 1600);
    };

    // ----- animation loop -----
    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const t = now / 1000;
      const wob = floating ? 0 : 0.5;
      const cw = canvas.width;
      const ch = canvas.height;
      buf.fill(0);

      for (let i = 0; i < N; i++) {
        const ax = (tx[i] + Math.sin(t * 1.3 + phase[i]) * wob - px[i]) * stiff[i] - vx[i] * 5;
        const ay = (ty[i] + Math.cos(t * 1.1 + phase[i]) * wob - py[i]) * stiff[i] - vy[i] * 5;
        vx[i] += ax * dt;
        vy[i] += ay * dt;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;

        // draw this dot as a small square straight into the pixel buffer
        const s = Math.max(1, Math.round(size[i] * dpr));
        const x0 = Math.round(px[i] * dpr - s / 2);
        const y0 = Math.round(py[i] * dpr - s / 2);
        const xa = x0 < 0 ? 0 : x0;
        const ya = y0 < 0 ? 0 : y0;
        const xb = x0 + s > cw ? cw : x0 + s;
        const yb = y0 + s > ch ? ch : y0 + s;
        const col = color[i];
        for (let yy = ya; yy < yb; yy++) {
          const row = yy * cw;
          for (let xx = xa; xx < xb; xx++) buf[row + xx] = col;
        }
      }
      ctx.putImageData(imageData, 0, 0);
      raf = requestAnimationFrame(frame);
    };

    const onResize = () => {
      if (!layout || canvas.parentElement.clientWidth === W) return;
      applyLayout();
    };

    // ----- start: load photos + letter shapes, then let the stars gather -----
    (async () => {
      try {
        await document.fonts.load("700 100px 'Playfair Display'");
      } catch {
        /* fall back to the system serif font */
      }
      const images = await Promise.all(PHOTOS.map(loadImage));
      if (!alive) return;

      const cache = {};
      const letterPts = LETTERS.map((ch) => (cache[ch] = cache[ch] || makeLetterPoints(ch)));
      build(images, letterPts);
      raf = requestAnimationFrame(frame);

      later(() => {
        busy = false;
        setHint('Tap to turn the photos into letters ✨');
      }, 3200);
    })();

    canvas.addEventListener('pointerdown', onTap);
    window.addEventListener('resize', onResize);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      canvas.removeEventListener('pointerdown', onTap);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="content magic-wrap forever-wrap--night">
      <NightSky />

      <motion.h1
        className="page-title"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        Made of Stars ✨
      </motion.h1>

      <div className="magic-box">
        <canvas
          ref={canvasRef}
          className="magic-canvas"
          aria-label={`Photos of ${content.herName} made of stars`}
        />
      </div>

      <p className="magic-hint">{hint}</p>

      <div className="forever-actions">
        <button type="button" className="btn btn-primary" onClick={() => navigate('/forever')}>
          Back to the hearts 💗
        </button>
        <button type="button" className="btn btn-link" onClick={() => navigate('/')}>
          Back to the beginning
        </button>
      </div>
    </div>
  );
}
