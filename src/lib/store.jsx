import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LOOK, KEEP } from '../data/colours.js';
import { HAIRSTYLE_BY_ID } from '../data/hairstyles.js';
import { usePersistentState } from './storage.js';
import { getStatus, generateLook } from './api.js';
import { demoStamp } from './image.js';
import { buildPrompt } from '../../server/prompt.js';

const StudioContext = createContext(null);
export const useStudio = () => useContext(StudioContext);

export const STEPS = ['Men or Women', 'Upload Photo', 'Hairstyle', 'Hair Colour', 'Highlights & Details', 'Beard & Moustache', 'Preview', 'Generate'];

function useHashRoute() {
  const get = () => (window.location.hash.replace(/^#\/?/, '').split('?')[0] || 'home');
  const [route, setRoute] = useState(get);
  useEffect(() => {
    const on = () => { setRoute(get()); window.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((r) => { window.location.hash = `/${r === 'home' ? '' : r}`; }, []);
  return [route, go];
}

export function StudioProvider({ children }) {
  const [route, go] = useHashRoute();
  const [theme, setTheme] = usePersistentState('theme', 'dark');
  const [favourites, setFavourites] = usePersistentState('favourites', []);
  const [recent, setRecent] = usePersistentState('recent', []);
  const [gender, setGenderState] = useState(null);
  const [photo, setPhoto] = useState(null); // { dataUrl, width, height, name } — memory only
  const [look, setLook] = useState(DEFAULT_LOOK);
  const [step, setStep] = useState(0);
  const [results, setResults] = useState([]); // memory only
  const [activeResultId, setActiveResultId] = useState(null);
  const [status, setStatus] = useState({ mode: 'checking' });

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const refreshStatus = useCallback(() => getStatus().then(setStatus).catch((e) => setStatus({ mode: 'offline', message: e.message })), []);
  useEffect(() => { refreshStatus(); }, [refreshStatus]);

  const setGender = useCallback((g) => {
    setGenderState(g);
    setLook((l) => {
      const style = HAIRSTYLE_BY_ID[l.hairstyleId];
      const next = { ...l };
      if (style && style.gender !== g) next.hairstyleId = KEEP;
      if (g === 'women') Object.assign(next, { beard: KEEP, moustache: KEEP, beardColour: KEEP, moustacheColour: KEEP, sideburnsColour: KEEP });
      return next;
    });
  }, []);

  const updateLook = useCallback((patch) => setLook((l) => ({ ...l, ...patch })), []);
  const updateColour = useCallback((patch) => setLook((l) => ({ ...l, colour: { ...l.colour, ...patch } })), []);

  const toggleFavourite = useCallback((id) => setFavourites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [id, ...f])), [setFavourites]);
  const addRecent = useCallback((id) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 24)), [setRecent]);

  const selectHairstyle = useCallback((id) => {
    updateLook({ hairstyleId: id });
    if (id !== KEEP) addRecent(id);
  }, [updateLook, addRecent]);

  // "Try this style" from the catalogue: jump into the studio with it preselected.
  const tryStyle = useCallback((id) => {
    const style = HAIRSTYLE_BY_ID[id];
    if (!style) return;
    setGender(style.gender);
    selectHairstyle(id);
    setStep(photo ? 2 : 1);
    go('studio');
  }, [photo, setGender, selectHairstyle, go]);

  const addResult = useCallback((r) => {
    setResults((list) => [r, ...list]);
    setActiveResultId(r.id);
  }, []);

  // ---- AI generation (real call to our backend; demo mode is labelled, never faked)
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const smallFor = (src) => results.find((r) => r.original === src)?.small;
  const generate = useCallback(async ({ lookOverride, genderOverride, originalOverride } = {}) => {
    const src = originalOverride || photo?.dataUrl;
    const g = genderOverride || gender;
    const l = lookOverride || look;
    if (!src || !g) { setGenError('Please choose Men or Women and upload a photo first.'); return false; }
    setGenerating(true); setGenError('');
    try {
      // No server reachable (opened as a file or static host): run the same validation locally, in clearly labelled demo mode.
      const res = status.mode === 'offline' ? { mode: 'demo', ...buildPrompt(l, g) } : await generateLook({ image: src, imageSmall: originalOverride ? smallFor(src) : photo?.smallDataUrl, gender: g, look: l });
      const image = res.mode === 'live' ? res.image : await demoStamp(src);
      addResult({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, image, original: src, small: originalOverride ? smallFor(src) : photo?.smallDataUrl, mode: res.mode,
        provider: res.provider, prompt: res.prompt, summary: res.summary, look: l, gender: g, createdAt: new Date().toISOString(),
      });
      go('results');
      return true;
    } catch (e) {
      setGenError(e.message);
      return false;
    } finally {
      setGenerating(false);
    }
  }, [photo, gender, look, addResult, go, status.mode, results]);

  // Privacy: wipe the photo and every generated image from memory.
  const deleteMyImages = useCallback(() => {
    setPhoto(null); setResults([]); setActiveResultId(null);
  }, []);

  const startAgain = useCallback(() => {
    deleteMyImages(); setLook(DEFAULT_LOOK); setGenderState(null); setStep(0); go('studio');
  }, [deleteMyImages, go]);

  const value = useMemo(() => ({
    route, go, theme, setTheme, favourites, toggleFavourite, recent, addRecent, gender, setGender, photo, setPhoto,
    look, setLook, updateLook, updateColour, selectHairstyle, tryStyle, step, setStep, results, addResult,
    activeResultId, setActiveResultId, deleteMyImages, startAgain, status, refreshStatus, generate, generating, genError, setGenError,
  }), [generate, generating, genError, route, go, theme, setTheme, favourites, toggleFavourite, recent, addRecent, gender, setGender, photo, look,
    updateLook, updateColour, selectHairstyle, tryStyle, step, results, addResult, activeResultId, deleteMyImages,
    startAgain, status, refreshStatus]);

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}
