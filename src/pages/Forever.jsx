import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

import { content } from '../data/content.js';
import NightSky from '../components/NightSky.jsx';

/* ------------------------------------------------------------------
   Where each of the 6 photos lands (centre point, % of the collage box).
   Three rows x two columns, shaped to sit inside a heart.
   Each frame is a fixed box and the photo inside uses object-fit: contain,
   so a face / head / body is NEVER cropped.
------------------------------------------------------------------- */
const SLOTS = [
  { x: 28, y: 23, rot: -5 },
  { x: 72, y: 23, rot: 4 },
  { x: 20, y: 51, rot: 3 },
  { x: 80, y: 51, rot: -4 },
  { x: 38, y: 79, rot: -3 },
  { x: 62, y: 79, rot: 5 },
];

// Directions the photos fly in from (in % of the box, far outside it).
const FLY_FROM = [
  { x: -140, y: -90 },
  { x: 140, y: -90 },
  { x: -160, y: 20 },
  { x: 160, y: 20 },
  { x: -120, y: 130 },
  { x: 120, y: 130 },
];

/** Points along the classic heart curve, as % of the collage box. */
function heartOutline(count) {
  return Array.from({ length: count }, (_, i) => {
    const t = (i / count) * Math.PI * 2;
    const hx = 16 * Math.sin(t) ** 3;
    const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return { x: 50 + hx * 2.8, y: 46 - hy * 2.5 };
  });
}

function PhotoFrame({ index, caption }) {
  const [failed, setFailed] = useState(false);
  const slot = SLOTS[index];
  const from = FLY_FROM[index];

  return (
    <motion.div
      className="forever-photo"
      style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
      initial={{ x: `${from.x}%`, y: `${from.y}%`, opacity: 0, scale: 0.4, rotate: slot.rot * 6 }}
      animate={{ x: '-50%', y: '-50%', opacity: 1, scale: 1, rotate: slot.rot }}
      transition={{ type: 'spring', stiffness: 60, damping: 13, delay: 0.3 + index * 0.35 }}
    >
      {failed ? (
        <div className="forever-photo__placeholder">
          <Heart size={26} fill="currentColor" />
        </div>
      ) : (
        <img
          src={`/photos/${index + 1}.jpg`}
          alt={caption}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </motion.div>
  );
}

export default function Forever() {
  const navigate = useNavigate();
  const [runKey, setRunKey] = useState(0); // bump to replay the whole animation
  const outline = useMemo(() => heartOutline(44), []);

  return (
    <div className="content forever-wrap forever-wrap--night">
      <NightSky />

      <motion.h1
        className="page-title"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        Every Memory, One Heart 💗
      </motion.h1>

      {/* Changing the key restarts every animation inside the box */}
      <div className="forever-box" key={runKey}>
        {/* Small hearts draw the big heart outline, one after another */}
        {outline.map((p, i) => (
          <motion.span
            key={i}
            className="forever-dot"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0.75], scale: [0, 1.4, 1] }}
            transition={{ duration: 0.7, delay: 2.4 + i * 0.05 }}
          >
            ♥
          </motion.span>
        ))}

        {content.captions.slice(0, 6).map((caption, i) => (
          <PhotoFrame key={i} index={i} caption={caption} />
        ))}

        {/* Her name in the middle of the heart */}
        <motion.div
          className="forever-name"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 4.8, ease: 'easeOut' }}
        >
          <span className="forever-name__text">{content.herName}</span>
          <span className="forever-name__sub">Happy Birthday 🎂</span>
        </motion.div>
      </div>

      {/* Birthday wish, once again */}
      <motion.div
        className="forever-wish"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 5.2 }}
      >
        <h2 className="forever-wish__title">Happy Birthday once again, {content.herName} 🎂💗</h2>
        <p className="forever-wish__text">{content.birthdayMessage}</p>
      </motion.div>

      <motion.div
        className="forever-actions"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 5.9 }}
      >
        <button
          type="button"
          className="btn btn-primary btn-glow"
          onClick={() => navigate('/magic')}
        >
          One More Magic ✨
        </button>
        <button type="button" className="btn btn-link" onClick={() => setRunKey((k) => k + 1)}>
          Replay the hearts
        </button>
        <button type="button" className="btn btn-link" onClick={() => navigate('/')}>
          Back to the beginning
        </button>
      </motion.div>
    </div>
  );
}
