import { Navigate } from 'react-router-dom';
import { ACCESS_KEY } from '../data/content.js';

/**
 * Frontend-only "surprise gate": visitors without the sessionStorage flag are
 * sent back to the login page. This is NOT real security — just a fun gate.
 */
export default function ProtectedRoute({ children }) {
  let granted = false;
  try {
    granted = sessionStorage.getItem(ACCESS_KEY) === 'granted';
  } catch {
    // sessionStorage can be blocked (e.g. some private modes) — treat as locked.
  }
  return granted ? children : <Navigate to="/" replace />;
}
