import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

import { content } from '../data/content.js';
import FloatingHearts from '../components/FloatingHearts.jsx';
import Rose from '../components/Rose.jsx';

const CHAR_DELAY = 42; // ms per character
const LINE_PAUSE = 520; // ms pause after each line
const GAP_PAUSE = 280; // ms pause for an empty (stanza break) line

export default function Poem() {
  const navigate = useNavigate();
  const lines = content.poem;
  const endRef = useRef(null);

  const [lineIdx, setLineIdx] = useState(0); // line currently being typed
  const [charIdx, setCharIdx] = useState(0); // characters typed on that line
  const done = lineIdx >= lines.length;

  // Typewriter: type one character at a time, then move to the next line.
  useEffect(() => {
    if (done) return undefined;
    const line = lines[lineIdx];
    const timer = setTimeout(
      () => {
        if (charIdx < line.length) {
          setCharIdx((c) => c + 1);
        } else {
          setLineIdx((i) => i + 1);
          setCharIdx(0);
        }
      },
      charIdx < line.length ? CHAR_DELAY : line === '' ? GAP_PAUSE : LINE_PAUSE
    );
    return () => clearTimeout(timer);
  }, [lineIdx, charIdx, done, lines]);

  // Keep the line being typed comfortably in view on small screens.
  useEffect(() => {
    if (lineIdx > 2 && !done) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [lineIdx, done]);

  const visible = lines.slice(0, Math.min(lineIdx + 1, lines.length));

  return (
    <div className="content poem-wrap">
      <FloatingHearts count={14} />
      <Rose className="rose-deco rose-tl" size={120} />
      <Rose className="rose-deco rose-tr" size={90} />
      <Rose className="rose-deco rose-bl" size={100} />
      <Rose className="rose-deco rose-br" size={140} />

      <h1 className="page-title">A Few Words From My Heart 💗</h1>

      <motion.div
        className="poem-card glass"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {visible.map((line, i) => {
          if (line === '') return <div key={i} className="poem-gap" />;
          const isCurrent = i === lineIdx && !done;
          return (
            <p key={i} className={`poem-line${isCurrent ? ' caret' : ''}`}>
              {isCurrent ? line.slice(0, charIdx) : line}
            </p>
          );
        })}
        <span ref={endRef} />
      </motion.div>

      <div className="poem-actions">
        {!done ? (
          <button
            type="button"
            className="btn btn-link"
            onClick={() => {
              setLineIdx(lines.length);
              setCharIdx(0);
            }}
          >
            Show all
          </button>
        ) : (
          <motion.button
            type="button"
            className="btn btn-primary btn-glow"
            onClick={() => navigate('/finale')}
            initial={{ opacity: 0, y: 18, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
          >
            One Last Surprise ✨
          </motion.button>
        )}
      </div>
    </div>
  );
}
