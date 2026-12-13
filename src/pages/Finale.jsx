import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

import { content } from '../data/content.js';
import Confetti from '../components/Confetti.jsx';
import FloatingHearts from '../components/FloatingHearts.jsx';

/* ------------------------------------------------------------------
   Scene constants (SVG units; viewBox is 800 x 420)

   Story timeline (stage):
     0  he walks in from the left, carrying a birthday cake
     1  he stops and offers her the cake, she is surprised
     2  the cake "blooms" on a little table between them, candles lit
     3  she blows out the candles
     4  they cut the cake — a slice slides out
     5  celebration: confetti, hearts, birthday message
------------------------------------------------------------------- */
const FEMALE_X = 610; // where she waits
const MALE_STOP_X = 370; // where he stops
const TABLE_X = 490; // centre of the little table
const TABLE_TOP = 300; // y of the table top

// Set to true to use the real photo faces from public/avatars/ as the heads.
// false = normal cartoon faces.
const USE_PHOTOS = false;

// Photo avatars (only used when USE_PHOTOS is true).
const HER_PHOTO = '/avatars/her.jpg';
const HIM_PHOTO = '/avatars/him.jpg';

const SKIN_F = '#d9a77f';
const SKIN_M = '#9a6a48';
const HAIR_F = '#2a1a16';

const HEART_PATH = 'M0 8 C-12 -4 -16 -16 -7 -21 C-3 -23 0 -19 0 -16 C0 -19 3 -23 7 -21 C16 -16 12 -4 0 8Z';

// Deterministic values so the scene is stable between renders
const RISERS = Array.from({ length: 12 }, (_, i) => ({
  x: 420 + ((i * 53) % 230),
  delay: (i % 6) * 0.45 + i * 0.08,
  size: 0.7 + ((i * 37) % 10) / 16,
  dur: 3.2 + (i % 4) * 0.5,
  fill: ['#c2365f', '#f06292', '#d9b77e'][i % 3],
}));

const STARS = [
  [60, 40], [150, 95], [240, 30], [330, 70], [470, 28], [560, 80],
  [660, 36], [740, 90], [110, 150], [700, 150], [400, 110], [30, 110],
];

const FLOWERS = [
  [40, 385, '#f06292'], [95, 395, '#f8bbd0'], [160, 382, '#d9b77e'], [230, 396, '#f06292'],
  [310, 388, '#f8bbd0'], [700, 386, '#f06292'], [756, 397, '#d9b77e'], [660, 395, '#f8bbd0'],
  [560, 392, '#f06292'], [420, 398, '#d9b77e'],
];

const BUNTING = Array.from({ length: 11 }, (_, i) => {
  const t = (i + 0.5) / 11;
  const x = 800 * t;
  const y = 20 * (1 - t) ** 2 + 2 * 92 * t * (1 - t) + 20 * t ** 2;
  return { x, y, fill: ['#f06292', '#d9b77e', '#c2365f', '#f8bbd0'][i % 4] };
});

/* ------------------------------------------------------------------
   Birthday cake — drawn with its bottom-centre at (0,0).
   Props:
     lit     – candle flames on/off
     cutting – plays the knife + sliding-slice animation
------------------------------------------------------------------- */
function Cake({ lit = true, cutting = false }) {
  const candles = [-18, -6, 6, 18];
  return (
    <g>
      {/* plate */}
      <ellipse cx="0" cy="3" rx="48" ry="7" fill="#fff4e0" stroke="#e3c28b" strokeWidth="1.2" />

      {/* sponge visible where the slice is cut out (hidden behind the slice until it moves) */}
      <g>
        <rect x="12" y="-44" width="24" height="44" fill="#f6dfae" />
        <rect x="12" y="-30" width="24" height="5" fill="#c2365f" opacity="0.8" />
        <rect x="12" y="-14" width="24" height="5" fill="#c2365f" opacity="0.8" />
      </g>

      {/* main cake body (left part) */}
      <path d="M-36 0 L-36 -44 L12 -44 L12 0 Z" fill="#fde1ea" />
      <rect x="-36" y="-16" width="48" height="5" fill="#f4a9c0" />
      {/* frosting on top with drips */}
      <path
        d="M-38 -44 Q-38 -54 -26 -54 L12 -54 L12 -44 Q8 -36 4 -44 Q0 -34 -6 -44 Q-10 -36 -15 -44 Q-20 -34 -25 -44 Q-30 -36 -34 -44 Z"
        fill="#fff8f0"
      />

      {/* the slice (right part) — slides out when cutting */}
      <motion.g
        initial={false}
        animate={cutting ? { x: [0, 0, 30], y: [0, 0, 4], rotate: [0, 0, 5] } : { x: 0, y: 0, rotate: 0 }}
        transition={cutting ? { duration: 2.2, times: [0, 0.55, 1], ease: 'easeInOut' } : { duration: 0 }}
      >
        <path d="M12 0 L12 -44 L36 -44 L36 0 Z" fill="#fde1ea" />
        <rect x="12" y="-16" width="24" height="5" fill="#f4a9c0" />
        <path
          d="M12 -54 L38 -54 Q38 -44 38 -44 Q34 -36 30 -44 Q26 -34 20 -44 Q16 -36 12 -44 Z"
          fill="#fff8f0"
        />
        {/* strawberry on the slice */}
        <g transform="translate(24 -58)">
          <path d="M0 8 C-9 2 -8 -7 0 -6 C8 -7 9 2 0 8Z" fill="#d6365f" />
          <path d="M-4 -6 L0 -10 L4 -6 Z" fill="#4f9a62" />
        </g>
      </motion.g>

      {/* strawberries on the rest of the top */}
      {[-26, -10].map((x) => (
        <g key={x} transform={`translate(${x} -58)`}>
          <path d="M0 8 C-9 2 -8 -7 0 -6 C8 -7 9 2 0 8Z" fill="#d6365f" />
          <path d="M-4 -6 L0 -10 L4 -6 Z" fill="#4f9a62" />
        </g>
      ))}

      {/* candles + flames */}
      {candles.map((x, i) => (
        <g key={x} transform={`translate(${x} -54)`}>
          <rect x="-2.2" y="-18" width="4.4" height="18" rx="1.5" fill={['#f06292', '#d9b77e', '#8ec9d9', '#f06292'][i]} />
          <rect x="-2.2" y="-14" width="4.4" height="2.5" fill="rgba(255,255,255,.7)" />
          {lit && (
            <g className="flame">
              <ellipse cx="0" cy="-25" rx="3.6" ry="6.5" fill="#ffd36b" />
              <ellipse cx="0" cy="-24" rx="1.9" ry="3.6" fill="#fff6d6" />
              <circle cx="0" cy="-25" r="11" fill="#ffd36b" opacity="0.2" />
            </g>
          )}
        </g>
      ))}

      {/* knife: comes down along the cut line, then lifts away */}
      {cutting && (
        <motion.g
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: [-80, 0, 0, -80], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2.2, times: [0, 0.3, 0.6, 1], ease: 'easeInOut' }}
        >
          <rect x="10.5" y="-80" width="3" height="76" rx="1" fill="#e9edf2" stroke="#aab4c0" strokeWidth="0.8" />
          <rect x="7" y="-96" width="10" height="18" rx="3" fill="#8a5a3c" />
        </motion.g>
      )}
    </g>
  );
}

/* ------------------------------------------------------------------
   Little table the cake is placed on
------------------------------------------------------------------- */
function Table() {
  return (
    <g>
      <ellipse cx="0" cy="358" rx="60" ry="7" fill="rgba(60,40,70,.14)" />
      <rect x="-46" y={TABLE_TOP + 8} width="7" height="50" rx="3" fill="#b98a4a" />
      <rect x="39" y={TABLE_TOP + 8} width="7" height="50" rx="3" fill="#b98a4a" />
      <rect x="-56" y={TABLE_TOP} width="112" height="12" rx="6" fill="#d9b77e" />
      <rect x="-50" y={TABLE_TOP + 10} width="100" height="9" rx="4" fill="#fff4ea" opacity="0.9" />
    </g>
  );
}

/* ------------------------------------------------------------------
   Round photo head, with a gold ring. `cy` is the head centre y.
------------------------------------------------------------------- */
function PhotoHead({ id, href, cy, r, skin }) {
  return (
    <g>
      <clipPath id={id}>
        <circle cx="0" cy={cy} r={r} />
      </clipPath>
      <circle cx="0" cy={cy} r={r} fill={skin} />
      <image
        href={href}
        x={-r}
        y={cy - r}
        width={r * 2}
        height={r * 2}
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${id})`}
      />
      <circle cx="0" cy={cy} r={r} fill="none" stroke="#d9b77e" strokeWidth="3" />
    </g>
  );
}

/* ------------------------------------------------------------------
   The grand finale page
------------------------------------------------------------------- */
export default function Finale() {
  const navigate = useNavigate();

  const [stage, setStage] = useState(0);
  const [runKey, setRunKey] = useState(0); // bump to replay everything

  useEffect(() => {
    const timeline = [[4300, 1], [5500, 2], [7600, 3], [8900, 4], [11400, 5]];
    const timers = timeline.map(([ms, s]) => setTimeout(() => setStage(s), ms));
    return () => timers.forEach(clearTimeout);
  }, [runKey]);

  const replay = () => {
    setStage(0);
    setRunKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const offering = stage === 1;
  const happy = stage >= 2;
  const risers = useMemo(() => RISERS, []);

  return (
    <div className="content finale-wrap">
      {/* Remounting with a new key replays the confetti */}
      <Confetti key={`confetti-${runKey}`} active={stage >= 5} />
      {stage >= 5 && <FloatingHearts count={14} />}

      <div className="scene glass">
        {/* Changing the key restarts every SVG animation from the beginning */}
        <svg
          key={`scene-${runKey}`}
          viewBox="0 0 800 420"
          className="scene-svg"
          role="img"
          aria-label="A boy walks over with a birthday cake, they blow out the candles and cut it together"
        >
          <defs>
            <radialGradient id="fin-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff1d6" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#fff1d6" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="fin-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f6c9d6" />
              <stop offset="100%" stopColor="#efb0c3" />
            </linearGradient>
            <linearGradient id="fin-saree" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1f9aa0" />
              <stop offset="100%" stopColor="#0f6b78" />
            </linearGradient>
            <linearGradient id="fin-sweater" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f3efe8" />
              <stop offset="100%" stopColor="#d8d3ca" />
            </linearGradient>
          </defs>

          {/* ---------- backdrop ---------- */}
          <circle cx="400" cy="210" r="210" fill="url(#fin-glow)" />
          {STARS.map(([x, y], i) => (
            <circle
              key={i}
              className="twinkle"
              cx={x}
              cy={y}
              r={i % 3 === 0 ? 2.6 : 1.8}
              fill="#d9b77e"
              style={{ animationDelay: `${(i % 6) * 0.4}s` }}
            />
          ))}
          <ellipse cx="400" cy="372" rx="400" ry="52" fill="url(#fin-ground)" />
          {FLOWERS.map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="5" fill={c} />
              <circle r="2" fill="#fff4e0" />
            </g>
          ))}

          {/* ---------- bunting (celebration) ---------- */}
          <motion.g
            initial={{ opacity: 0, y: -30 }}
            animate={stage >= 5 ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
            transition={{ duration: 0.8 }}
          >
            <path d="M0 20 Q400 92 800 20" fill="none" stroke="#d9b77e" strokeWidth="2" />
            {BUNTING.map((b, i) => (
              <path
                key={i}
                d={`M${b.x - 17} ${b.y} L${b.x + 17} ${b.y} L${b.x} ${b.y + 36} Z`}
                fill={b.fill}
              />
            ))}
          </motion.g>

          {/* ---------- table + cake that blooms onto it ---------- */}
          {stage >= 2 && (
            <g transform={`translate(${TABLE_X} 0)`}>
              <Table />
              <motion.g
                transform={`translate(0 ${TABLE_TOP}) scale(1.25)`}
              >
                {/* sparkle burst as the cake blooms */}
                {stage === 2 &&
                  [0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                    <motion.line
                      key={a}
                      x1="0" y1="-30" x2="0" y2="-44"
                      stroke="#d9b77e" strokeWidth="2.5" strokeLinecap="round"
                      style={{ transformOrigin: '0px -30px', rotate: a }}
                      initial={{ opacity: 0, scale: 0.2 }}
                      animate={{ opacity: [0, 1, 0], scale: [0.2, 1.3, 1.6] }}
                      transition={{ duration: 1.1 }}
                    />
                  ))}
                <motion.g
                  style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
                  initial={{ scale: 0, rotate: -12, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 11 }}
                >
                  <Cake lit={stage < 3} cutting={stage >= 4} />
                </motion.g>
                {/* smoke wisps after blowing out the candles */}
                {stage === 3 &&
                  [-18, -6, 6, 18].map((x, i) => (
                    <motion.circle
                      key={x}
                      cx={x} cy="-66" r="3" fill="#cfc4c8"
                      initial={{ opacity: 0.7, y: 0 }}
                      animate={{ opacity: 0, y: -28 }}
                      transition={{ duration: 1.3, delay: i * 0.08 }}
                    />
                  ))}
              </motion.g>
            </g>
          )}

          {/* =========================================================
              HER — waits on the right (teal saree, photo head)
          ========================================================== */}
          <g transform={`translate(${FEMALE_X} 0)`}>
            <ellipse cx="0" cy="358" rx="52" ry="7" fill="rgba(120,40,70,.14)" />

            <motion.g
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* little hop when she is surprised, and when the candles are out */}
              <motion.g
                animate={stage === 1 || stage === 3 ? { y: [0, -12, 0] } : { y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {/* long hair behind */}
                <path
                  d="M-44 122 C-54 60 54 60 44 122 L50 236 C28 252 -28 252 -50 236 Z"
                  fill={HAIR_F}
                />

                {/* far arm */}
                <path d="M26 172 L30 240" stroke={SKIN_F} strokeWidth="11" strokeLinecap="round" />
                <circle cx="30" cy="246" r="6.5" fill={SKIN_F} />

                {/* neck + legs */}
                <rect x="-7" y="150" width="14" height="16" fill={SKIN_F} />
                <rect x="-20" y="336" width="12" height="18" rx="5" fill={SKIN_F} />
                <rect x="8" y="336" width="12" height="18" rx="5" fill={SKIN_F} />
                <ellipse cx="-14" cy="356" rx="13" ry="6" fill="#7a4a2a" />
                <ellipse cx="14" cy="356" rx="13" ry="6" fill="#7a4a2a" />

                {/* saree: teal body, gold border, draped pallu */}
                <path
                  d="M-28 164 L28 164 L32 204 L64 340 Q0 364 -64 340 L-32 204 Z"
                  fill="url(#fin-saree)"
                />
                <path d="M-28 164 L26 164 L34 214 L4 340 L-10 342 L16 214 Z" fill="#17828c" opacity="0.65" />
                <path d="M-64 340 Q0 364 64 340" fill="none" stroke="#d9b77e" strokeWidth="4" />
                <path d="M-28 164 L28 164 L10 236 Z" fill="#0f6b78" opacity="0.5" />
                <rect x="-32" y="200" width="64" height="8" rx="4" fill="#d9b77e" />
                {/* blouse neckline */}
                <path d="M-18 164 Q0 182 18 164" fill="none" stroke="#d9b77e" strokeWidth="2.4" />

                {/* near arm: rests, then comes up to clasp near the cheek when happy */}
                <motion.path
                  d="M-26 172 L-32 240"
                  stroke={SKIN_F}
                  strokeWidth="11"
                  strokeLinecap="round"
                  fill="none"
                  animate={{ d: happy ? 'M-26 172 L-44 204' : 'M-26 172 L-32 240' }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                />
                <motion.circle
                  r="6.5"
                  fill={SKIN_F}
                  initial={{ cx: -32, cy: 246 }}
                  animate={happy ? { cx: -44, cy: 204 } : { cx: -32, cy: 246 }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                />

                {/* photo head (she faces left, towards him) */}
                {USE_PHOTOS ? (
                  <PhotoHead id="clip-her" href={HER_PHOTO} cy={122} r={40} skin={SKIN_F} />
                ) : (
                  <>
                    <circle cx="0" cy="122" r="34" fill={SKIN_F} />
                    <path d="M-36 120 C-36 76 36 76 36 120 C20 98 -10 96 -36 120 Z" fill={HAIR_F} />
                    <path d="M-35 118 C-47 150 -45 192 -39 218 C-29 202 -32 152 -28 126 Z" fill={HAIR_F} />
                    <path d="M35 118 C47 150 45 192 39 218 C29 202 32 152 28 126 Z" fill={HAIR_F} />
                    {happy ? (
                      <>
                        <path d="M-17 124 Q-11 116 -5 124" stroke="#2b1d1d" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                        <path d="M5 124 Q11 116 17 124" stroke="#2b1d1d" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                        <path d="M-10 137 Q0 152 10 137 Z" fill="#c2455f" />
                      </>
                    ) : (
                      <>
                        <circle cx="-11" cy="124" r={stage === 1 ? 4.6 : 3.2} fill="#2b1d1d" />
                        <circle cx="11" cy="124" r={stage === 1 ? 4.6 : 3.2} fill="#2b1d1d" />
                        <path d="M-9 138 Q0 145 9 138" stroke="#a8404f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                      </>
                    )}
                    <ellipse cx="-21" cy="134" rx="7.5" ry="4.5" fill="#ff5f8a" opacity={happy ? 0.7 : 0.2} />
                    <ellipse cx="21" cy="134" rx="7.5" ry="4.5" fill="#ff5f8a" opacity={happy ? 0.7 : 0.2} />
                    <circle cx="0" cy="110" r="2" fill="#c2365f" />
                  </>
                )}

                {/* gajra flowers + little heart that pops up when she is happy */}
                <g transform="translate(26 92)">
                  <circle r="5" fill="#fff8f0" />
                  <circle cx="7" cy="5" r="4.5" fill="#fff8f0" />
                  <circle cx="2" cy="12" r="4.5" fill="#fff8f0" />
                </g>
                <motion.g
                  initial={{ opacity: 0, scale: 0 }}
                  animate={happy ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 12 }}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                >
                  <path d={HEART_PATH} transform="translate(-52 84) scale(0.9)" fill="#e0587f" />
                </motion.g>
              </motion.g>
            </motion.g>
          </g>

          {/* =========================================================
              HIM — walks in from the left carrying the cake
              (white textured sweater, dark trousers, photo head)
          ========================================================== */}
          <motion.g
            className={stage === 0 ? 'walking' : ''}
            initial={{ x: -170 }}
            animate={{ x: MALE_STOP_X }}
            transition={{ duration: 4.2, ease: 'easeOut' }}
          >
            <ellipse cx="0" cy="358" rx="40" ry="6" fill="rgba(60,40,70,.16)" />

            <motion.g
              animate={stage === 0 ? { y: [0, -4, 0] } : { y: 0 }}
              transition={stage === 0 ? { duration: 0.55, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
            >
              {/* far arm (swings while walking) */}
              <g className="arm-swing">
                <path d="M-30 168 L-36 232" stroke="#e6e1d8" strokeWidth="16" strokeLinecap="round" />
                <circle cx="-36" cy="240" r="8" fill={SKIN_M} />
              </g>

              {/* legs — dark trousers */}
              <g className="leg leg-a">
                <rect x="-26" y="240" width="22" height="108" rx="10" fill="#1d1d22" />
                <ellipse cx="-17" cy="350" rx="17" ry="8" fill="#f4f1ea" />
              </g>
              <g className="leg leg-b">
                <rect x="4" y="240" width="22" height="108" rx="10" fill="#1d1d22" />
                <ellipse cx="15" cy="350" rx="17" ry="8" fill="#f4f1ea" />
              </g>

              {/* torso: textured sweater with collar + zip */}
              <rect x="-36" y="152" width="72" height="100" rx="18" fill="url(#fin-sweater)" />
              <path d="M-26 168 L-10 190 M20 170 L8 200 M-28 200 L-12 224 M26 210 L12 236 M-6 214 L6 242"
                stroke="#8d8a85" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
              <path d="M-12 152 L12 152 L0 186 Z" fill="#cfcac1" />
              <rect x="-1" y="168" width="2" height="26" fill="#6b6f77" />
              <rect x="-8" y="146" width="16" height="14" fill={SKIN_M} />

              {/* photo head */}
              {USE_PHOTOS ? (
                <PhotoHead id="clip-him" href={HIM_PHOTO} cy={112} r={40} skin={SKIN_M} />
              ) : (
                <>
                  <circle cx="0" cy="112" r="34" fill={SKIN_M} />
                  <path d="M-37 110 C-40 64 40 60 37 110 C28 86 -24 86 -37 110 Z" fill="#1d1512" />
                  <circle cx="-12" cy="116" r="3.2" fill="#1d1512" />
                  <circle cx="12" cy="116" r="3.2" fill="#1d1512" />
                  <path d="M-10 130 Q0 140 10 130" stroke="#4a2218" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                  <ellipse cx="-23" cy="127" rx="6" ry="4" fill="#ff8fa3" opacity="0.3" />
                  <ellipse cx="23" cy="127" rx="6" ry="4" fill="#ff8fa3" opacity="0.3" />
                </>
              )}

              {/* cake carried in front — then set down on the table */}
              {stage < 2 && (
                <motion.g
                  initial={{ x: 40, y: 244 }}
                  animate={offering ? { x: 92, y: 226 } : { x: 40, y: 244 }}
                  transition={{ duration: 0.7, ease: 'easeInOut' }}
                >
                  <g transform="scale(0.8)">
                    <Cake lit />
                  </g>
                </motion.g>
              )}

              {/* near arm + hand */}
              <motion.path
                d="M32 168 L36 234"
                stroke="#e6e1d8"
                strokeWidth="16"
                strokeLinecap="round"
                fill="none"
                animate={{ d: offering ? 'M32 168 L88 226' : 'M32 168 L36 234' }}
                transition={{ duration: 0.7, ease: 'easeInOut' }}
              />
              <motion.circle
                r="8"
                fill={SKIN_M}
                initial={{ cx: 36, cy: 240 }}
                animate={offering ? { cx: 90, cy: 228 } : { cx: 36, cy: 240 }}
                transition={{ duration: 0.7, ease: 'easeInOut' }}
              />
            </motion.g>
          </motion.g>

          {/* ---------- hearts floating up from the couple ---------- */}
          {stage >= 4 &&
            risers.map((r, i) => (
              <g key={i} transform={`translate(${r.x} 170) scale(${r.size})`}>
                <motion.path
                  d={HEART_PATH}
                  fill={r.fill}
                  initial={{ y: 0, opacity: 0 }}
                  animate={{ y: -150, opacity: [0, 1, 1, 0] }}
                  transition={{ duration: r.dur, delay: r.delay, repeat: Infinity, ease: 'easeOut' }}
                />
              </g>
            ))}
        </svg>
      </div>

      {/* ---------- birthday message ---------- */}
      <motion.div
        className="finale-text"
        initial={false}
        animate={stage >= 5 ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.9 }}
      >
        <h1 className="finale-title">Happy Birthday, {content.herName} 🎂🌹</h1>
        <p className="finale-message">{content.birthdayMessage}</p>
      </motion.div>

      <motion.div
        className="finale-actions"
        initial={false}
        animate={stage >= 5 ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.9, delay: 0.3 }}
        style={{ pointerEvents: stage >= 5 ? 'auto' : 'none' }}
      >
        <motion.button
          type="button"
          className="btn btn-primary btn-glow"
          onClick={replay}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
        >
          Replay Our Little Story ❤️
        </motion.button>
        <motion.button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/forever')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
        >
          One More Thing 💗
        </motion.button>
        <button type="button" className="btn btn-link" onClick={() => navigate('/')}>
          Start again from the beginning
        </button>
      </motion.div>
    </div>
  );
}
