import { useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

import { content } from '../data/content.js';
import FloatingHearts from '../components/FloatingHearts.jsx';
import Rose from '../components/Rose.jsx';

// A different slight tilt for each polaroid.
const ROTATIONS = [-4, 3, -2.5, 4, -3, 2.5];

// Parent staggers its children; each card reads its own tilt via `custom`.
const gridVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18, delayChildren: 0.3 } },
};
const cardVariants = {
  hidden: (rot) => ({ opacity: 0, y: 50, scale: 0.9, rotate: rot - 8 }),
  show: (rot) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: rot,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
  }),
};

const HEART_PATH =
  'M50 86 C12 56 0 38 0 22 C0 8 12 0 26 0 C37 0 46 6 50 15 C54 6 63 0 74 0 C88 0 100 8 100 22 C100 38 88 56 50 86Z';

/** Small hearts that fly out when a big heart bursts. */
function BurstParticles() {
  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2 + (i % 2) * 0.2;
        const dist = 70 + (i % 4) * 22;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          size: 14 + (i % 3) * 7,
          color: ['#e0587f', '#f06292', '#d9b77e', '#c2365f'][i % 4],
        };
      }),
    []
  );

  return (
    <>
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="burst-heart"
          style={{ fontSize: p.size, color: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 1.15, rotate: p.x > 0 ? 25 : -25 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        >
          ♥
        </motion.span>
      ))}
    </>
  );
}

function Polaroid({ index, caption }) {
  const [failed, setFailed] = useState(false);
  const [revealed, setRevealed] = useState(false);
  // The frame takes the photo's own shape, so nothing is ever cropped.
  const [ratio, setRatio] = useState(3 / 4);
  const gradId = useId();
  const rot = ROTATIONS[index % ROTATIONS.length];
  const src = `/photos/${index + 1}.jpg`;

  return (
    <motion.figure
      className="polaroid"
      custom={rot}
      variants={cardVariants}
      whileHover={{ scale: 1.05, rotate: 0, y: -8, zIndex: 10 }}
    >
      <div className="polaroid-frame" style={{ aspectRatio: ratio }}>
        {failed ? (
          // Graceful placeholder when a photo is missing
          <div className="polaroid-placeholder">
            <Heart size={34} fill="currentColor" />
            <span>Photo {index + 1}</span>
          </div>
        ) : (
          <img
            src={src}
            alt={caption}
            decoding="async"
            className={revealed ? 'is-revealed' : ''}
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
              if (w && h) setRatio(Math.min(1.6, Math.max(0.5, w / h)));
            }}
            onError={() => setFailed(true)}
          />
        )}

        {/* Heart that hides the photo until it is touched */}
        <AnimatePresence>
          {!revealed && (
            <motion.button
              key="cover"
              type="button"
              className="heart-cover"
              aria-label={`Tap the heart to reveal photo ${index + 1}`}
              onClick={() => setRevealed(true)}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.6, transition: { duration: 0.35 } }}
              whileTap={{ scale: 0.92 }}
            >
              <motion.svg
                viewBox="0 0 100 86"
                className="heart-cover__svg"
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: index * 0.15 }}
              >
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f58aa9" />
                    <stop offset="100%" stopColor="#c2365f" />
                  </linearGradient>
                </defs>
                <path d={HEART_PATH} fill={`url(#${gradId})`} />
                <path d="M16 22 C16 14 22 10 29 10" fill="none" stroke="rgba(255,255,255,.65)" strokeWidth="5" strokeLinecap="round" />
              </motion.svg>
              <span className="heart-cover__hint">Tap me 💗</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Burst of tiny hearts when the big one pops */}
        {revealed && (
          <div className="burst-origin" aria-hidden="true">
            <BurstParticles />
          </div>
        )}
      </div>
      <figcaption className="polaroid-caption">{caption}</figcaption>
    </motion.figure>
  );
}

export default function Gallery() {
  const navigate = useNavigate();

  return (
    <div className="content gallery-wrap">
      {/* Extra floating hearts all around the gallery */}
      <FloatingHearts count={26} />
      <Rose className="rose-deco rose-tl" size={120} />
      <Rose className="rose-deco rose-br" size={140} />

      <h1 className="page-title">A Little Collection of Beautiful Memories 🌷</h1>
      <p className="gallery-hint">Tap each heart to reveal a memory 💗</p>

      <motion.div
        className="polaroid-grid"
        variants={gridVariants}
        initial="hidden"
        animate="show"
      >
        {content.captions.slice(0, 6).map((caption, i) => (
          <Polaroid key={i} index={i} caption={caption} />
        ))}
      </motion.div>

      <motion.button
        type="button"
        className="btn btn-primary"
        onClick={() => navigate('/poem')}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.9, duration: 0.6 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
      >
        Next ❤️
      </motion.button>
    </div>
  );
}
