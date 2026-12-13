import { useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

import { ACCESS_KEY, content } from '../data/content.js';
import FloatingHearts from '../components/FloatingHearts.jsx';
import Rose from '../components/Rose.jsx';

// Trim, collapse spaces, lowercase -> makes the name check forgiving.
const normalise = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();

export default function Login() {
  const navigate = useNavigate();
  const shake = useAnimationControls();
  const timerRef = useRef(null);

  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [error, setError] = useState('');
  const [opening, setOpening] = useState(false);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (opening) return;

    const nameOk = normalise(name) === normalise(content.herName);
    const dobOk = dob === content.dateOfBirth; // <input type="date"> always gives YYYY-MM-DD

    if (!nameOk || !dobOk) {
      const messages = content.wrongDetailsMessages;
      setError(messages[Math.floor(Math.random() * messages.length)]);
      // Small shake animation
      shake.start({
        x: [0, -12, 12, -9, 9, -5, 5, 0],
        transition: { duration: 0.5, ease: 'easeInOut' },
      });
      return;
    }

    setError('');
    setOpening(true);

    // Hearts burst. (This click is also the user gesture that lets the browser
    // play the gallery song a moment later — MusicPlayer handles the music.)
    window.dispatchEvent(new CustomEvent('petal-burst'));

    try {
      sessionStorage.setItem(ACCESS_KEY, 'granted');
    } catch {
      /* ignore */
    }

    // Give the petal burst a moment to be enjoyed before moving on.
    timerRef.current = setTimeout(() => navigate('/gallery'), 1100);
  };

  return (
    <div className="content login-wrap">
      <FloatingHearts count={10} />
      <Rose className="rose-deco rose-tl" size={130} />
      <Rose className="rose-deco rose-br" size={150} />

      <motion.div
        className="login-card glass"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.form onSubmit={handleSubmit} animate={shake} noValidate>
          <motion.div
            className="login-badge"
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Heart size={26} fill="currentColor" />
          </motion.div>

          <h1 className="login-title">A Surprise Awaits 💌</h1>
          <p className="login-sub">Someone has prepared something special for you...</p>

          <div className="field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              autoComplete="off"
              placeholder="Your beautiful name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="dob">Date of Birth</label>
            <input
              id="dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              required
            />
          </div>

          <div className="error-slot" role="alert" aria-live="polite">
            {error && (
              <motion.p
                key={error}
                className="error-msg"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {error}
              </motion.p>
            )}
          </div>

          <motion.button
            type="submit"
            className="btn btn-primary btn-block"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            disabled={opening}
          >
            {opening ? 'Opening… 🌹' : 'Open Your Surprise ❤️'}
          </motion.button>
        </motion.form>
      </motion.div>
    </div>
  );
}
