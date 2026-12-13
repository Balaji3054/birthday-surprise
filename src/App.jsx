import { AnimatePresence, motion } from 'framer-motion';
import { Home } from 'lucide-react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

import PetalCursor from './components/PetalCursor.jsx';
import MusicPlayer from './components/MusicPlayer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Login from './pages/Login.jsx';
import Gallery from './pages/Gallery.jsx';
import Poem from './pages/Poem.jsx';
import Finale from './pages/Finale.jsx';
import Forever from './pages/Forever.jsx';
import Magic from './pages/Magic.jsx';

// Shared fade + slight slide transition used by every page.
const pageVariants = {
  initial: { opacity: 0, x: 36 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, x: -36, transition: { duration: 0.32, ease: 'easeIn' } },
};

function Page({ children, center = false }) {
  return (
    <motion.main
      className={`page${center ? ' page--center' : ''}`}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.main>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const onLogin = location.pathname === '/';

  return (
    <>
      {/* Global, persistent layers — they live outside the routes so they
          never restart when the page changes. */}
      <PetalCursor />
      <MusicPlayer />

      {/* "Return to the beginning" button (hidden on the login page) */}
      {!onLogin && (
        <button
          type="button"
          className="home-btn glass"
          onClick={() => navigate('/')}
          aria-label="Back to the beginning"
          title="Back to the beginning"
        >
          <Home size={20} />
        </button>
      )}

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <Page center>
                <Login />
              </Page>
            }
          />
          <Route
            path="/gallery"
            element={
              <ProtectedRoute>
                <Page>
                  <Gallery />
                </Page>
              </ProtectedRoute>
            }
          />
          <Route
            path="/poem"
            element={
              <ProtectedRoute>
                <Page center>
                  <Poem />
                </Page>
              </ProtectedRoute>
            }
          />
          <Route
            path="/finale"
            element={
              <ProtectedRoute>
                <Page>
                  <Finale />
                </Page>
              </ProtectedRoute>
            }
          />
          <Route
            path="/forever"
            element={
              <ProtectedRoute>
                <Page center>
                  <Forever />
                </Page>
              </ProtectedRoute>
            }
          />
          <Route
            path="/magic"
            element={
              <ProtectedRoute>
                <Page center>
                  <Magic />
                </Page>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}
