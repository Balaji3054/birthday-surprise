import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

/**
 * Which song plays on which page (files live in /public).
 * Pages that are not listed here are silent.
 */
const TRACKS = {
  '/gallery': '/song.mp3', // 2nd page: Pakkadha Pakkadha BGM
  '/poem': '/poem-song.mp3', // 3rd page: Vaaranam Aayiram BGM
  '/finale': '/finale-song.mp3', // 4th page: Engeyum Kadhal sad BGM
  '/forever': '/last-song.mp3', // heart collage + birthday wish
  '/magic': '/last-song.mp3', // last page (stars): same song keeps playing, no restart
};

const MUTE_KEY = 'birthday-music-muted'; // '1' | '0'

const read = (key) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
};

/**
 * One <audio> element mounted once in <App/>. When the route changes it
 * switches to that page's song (or stops, on pages with no song).
 * The login click counts as the user gesture that lets browsers play audio.
 */
export default function MusicPlayer() {
  const { pathname } = useLocation();
  const track = TRACKS[pathname] || null;

  const audioRef = useRef(null);
  const userPausedRef = useRef(false); // she pressed pause herself
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(() => read(MUTE_KEY) === '1');
  const [available, setAvailable] = useState(true); // false if the file is missing
  const [needsTap, setNeedsTap] = useState(false); // autoplay was blocked

  const tryPlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await audio.play();
      setNeedsTap(false);
    } catch (err) {
      // NotAllowedError = autoplay policy. Let the user tap the button instead.
      if (err && err.name === 'NotAllowedError') setNeedsTap(true);
    }
  }, []);

  // Switch song (or go silent) whenever the page changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!track) {
      audio.pause();
      audio.currentTime = 0;
      setNeedsTap(false);
      return;
    }

    setAvailable(true);
    userPausedRef.current = false; // every new song starts fresh
    audio.src = track; // restarts from the beginning
    audio.load();
    tryPlay();
  }, [track, tryPlay]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !available || !track) return;
    if (audio.paused) {
      userPausedRef.current = false;
      tryPlay();
    } else {
      userPausedRef.current = true;
      audio.pause();
    }
  };

  const toggleMute = () => {
    setMuted((m) => {
      write(MUTE_KEY, m ? '0' : '1');
      return !m;
    });
  };

  // No song on this page -> hide the controls completely.
  const showControls = Boolean(track);

  return (
    <>
      <audio
        ref={audioRef}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => track && setAvailable(false)}
      />

      {showControls && (
        <div className="music-controls">
          {needsTap && available && <span className="music-hint">Tap to play music 🎵</span>}

          <button
            type="button"
            className={`music-btn glass${needsTap ? ' pulse' : ''}`}
            onClick={togglePlay}
            disabled={!available}
            aria-label={playing ? 'Pause music' : 'Play music'}
            title={available ? (playing ? 'Pause music' : 'Play music') : 'Song file is missing'}
          >
            {playing ? <Pause size={20} /> : <Play size={20} />}
          </button>

          <button
            type="button"
            className="music-btn glass"
            onClick={toggleMute}
            disabled={!available}
            aria-label={muted ? 'Unmute music' : 'Mute music'}
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>
      )}
    </>
  );
}
