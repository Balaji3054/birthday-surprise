// =====================================================================
//  ✏️  EDIT THIS FILE TO PERSONALISE THE WEBSITE
//  Everything customisable lives here — no need to touch any component.
// =====================================================================

export const content = {
  // ---- Her details (used for the login "gate") ----------------------
  // Name check is case-insensitive ("priya" works for "Priya").
  herName: 'Aparna',

  // IMPORTANT: use the format YYYY-MM-DD (year-month-day).
  // 14 December 2005  ->  '2005-12-14'
  dateOfBirth: '2005-12-14',

  // ---- Six photo captions (photos are /public/photos/1.jpg … 6.jpg) --
  captions: [
    'Golden hour looks so good on you',
    'Your eyes say everything',
    'Summer vibes, always',
    'Soft light, softer smile',
    'Jasmine, gold silk and you',
    'And so many more to come',
  ],

  // ---- Birthday poem -------------------------------------------------
  // One string per line. Use an empty string '' for a pause between stanzas.
  // Tip: add your own inside jokes, pet names and little memories here —
  // that is what will make her smile the most.
  poem: [
    'Happy birthday, Aparna! 🌙',
    '',
    'The moon never tries too hard,',
    'yet somehow everyone looks up.',
    'It lights the darkest evenings',
    'without making a sound.',
    '',
    'Funny thing — you remind me of it.',
    'Calm, bright, and quietly lovely,',
    'the kind of glow that makes',
    'an ordinary night feel special.',
    '',
    "Don't ask why I keep looking up. 😉",
    'Just keep shining, moon girl —',
    'some of us notice. 💗',
  ],

  // ---- Finale message ------------------------------------------------
  birthdayMessage:
    'May your life always be filled with happiness, love, laughter and beautiful memories.',

  // ---- Playful messages shown when the login details are wrong -------
  wrongDetailsMessages: [
    "Hmm… that doesn't look right. Are you sure you're the birthday girl? 🤔",
    'Oops! Try again, my love — this surprise is only for someone very special 💕',
    'Not quite! Think carefully… I know you know this one 😉',
    'The roses say that is not correct. One more try? 🌹',
  ],
};

// ---- Technical constant (no need to change) ---------------------------
// sessionStorage key used as the simple "access granted" flag.
export const ACCESS_KEY = 'birthday-surprise-access';
