// Favourites, recently viewed and theme are stored in this browser only.
// Photos are NEVER stored here.
import { useEffect, useState } from 'react';

function read(key, fallback) {
  try { const v = localStorage.getItem(`hs:${key}`); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(`hs:${key}`, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => read(key, initial));
  useEffect(() => { write(key, value); }, [key, value]);
  return [value, setValue];
}
