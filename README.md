# 💌 Romantic Birthday Surprise

A frontend-only romantic birthday website built with **React + Vite**, React Router, Framer Motion, Canvas, and Lucide icons.
No backend, no database — everything (including the "login" gate) runs in the browser.

## 1. Run it locally

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
cd birthday-surprise
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173).
To test on your phone, use the `Network:` address it prints (same Wi-Fi).

### Creating the project from scratch instead (same result)

If you'd rather start from the official Vite template, run:

```bash
npm create vite@latest birthday-surprise -- --template react
cd birthday-surprise
npm install
npm install react-router-dom framer-motion lucide-react
```

Then copy this project's `src/`, `public/`, `index.html` and `vite.config.js` over the generated ones
(delete the template's `src/App.css` and `src/assets/`), and run `npm run dev`.

## 2. Add your photos 📷

Put six photos in `public/photos/` named exactly:

```
public/photos/1.jpg
public/photos/2.jpg
public/photos/3.jpg
public/photos/4.jpg
public/photos/5.jpg
public/photos/6.jpg
```

Square-ish photos look best (they're cropped to a square). Resize large photos to ~1200px wide so the page loads fast on mobile.
If a photo is missing, a pretty placeholder is shown instead of a broken image.

## 3. Songs 🎵

- `public/song.mp3` plays **only on the gallery (2nd) page**.
- `public/poem-song.mp3` plays only on the **poem (3rd) page**.
- `public/finale-song.mp3` plays on the **finale (last) page**.
- The login page is silent.

Both are already included. To swap one, replace the file with your own MP3 of the same name.

## 4. Personalise everything ✏️

Open **`src/data/content.js`** — it is the only file you need to edit:

| What | Field |
| --- | --- |
| Her name (login + finale title) | `herName` |
| Her date of birth | `dateOfBirth` — format **`YYYY-MM-DD`** |
| Six photo captions | `captions` |
| The poem | `poem` (one string per line, `''` = pause between stanzas) |
| Finale message | `birthdayMessage` |
| Playful "wrong details" messages | `wrongDetailsMessages` |

⭐ **Tip:** the included poem is a heartfelt starter — replace a few lines with your own memories, nicknames and inside jokes. That's what will make it unforgettable.

## 5. How it works

- **Login** → checks name (case-insensitive) + date of birth, shakes on error, bursts petals + starts music on success, stores a flag in `sessionStorage`.
- **Gallery / Poem / Finale** are wrapped in `ProtectedRoute`; visitors without the flag are sent back to the login page.
- **Music** lives in `App.jsx`, so navigating between pages never restarts it.
- The 🏠 button (top-left, after login) returns to the beginning. The Finale also has "Start again from the beginning".
- This is a fun surprise gate, **not** real security — anyone can read the date of birth in the site's source.

## 6. Share it with her (deploy)

```bash
npm run build
```

Upload the `dist/` folder to Netlify, Vercel or Cloudflare Pages (all free).
`public/_redirects` (Netlify/Cloudflare) and `vercel.json` (Vercel) are already included so direct links to `/gallery` etc. work.

## Project structure

```
birthday-surprise/
├── public/            photos/1–6.jpg, song.mp3
├── src/
│   ├── components/    PetalCursor, MusicPlayer, ProtectedRoute, Confetti, FloatingHearts, Rose
│   ├── pages/         Login, Gallery, Poem, Finale
│   ├── data/content.js
│   ├── App.jsx  main.jsx  index.css
└── index.html  package.json  vite.config.js
```
