// Free mode: no API key needed. The app writes the exact edit instructions for the chosen look;
// the person runs them in the free Gemini app with their photo, then uploads the result back here
// to compare (before/after) and download. Nothing is faked: the result is whatever Gemini returned.
import { useMemo, useRef, useState } from 'react';
import { buildPrompt } from '../../server/prompt.js';
import { useStudio } from '../lib/store.jsx';
import { ACCEPT_ATTR, prepareImage, validateFile } from '../lib/image.js';
import Icon from './Icon.jsx';

export default function FreeGeminiPanel() {
  const { photo, gender, look, addResult, go } = useStudio();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const promptRef = useRef(null);

  const built = useMemo(() => {
    try { return buildPrompt(look, gender); } catch { return null; }
  }, [look, gender]);
  if (!built || !photo) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(built.prompt);
      setCopied(true); setTimeout(() => setCopied(false), 2500);
    } catch {
      promptRef.current?.select();
      setError('Copy was blocked here — the instructions are selected, press Ctrl+C (or ⌘C) to copy.');
    }
  };

  const importResult = async (file) => {
    setError('');
    const problem = validateFile(file);
    if (problem) { setError(problem); return; }
    setBusy(true);
    try {
      const img = await prepareImage(file);
      addResult({
        id: `${Date.now()}-gemini`, image: img.dataUrl, original: photo.dataUrl, mode: 'external', provider: 'the Gemini app',
        prompt: built.prompt, summary: built.summary, look, gender, createdAt: new Date().toISOString(),
      });
      go('results');
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <section className="free-panel">
      <div className="free-head">
        <span className="free-badge">Free</span>
        <div>
          <h3>Generate your look free with the Gemini app</h3>
          <p className="muted small">No API key needed. Google's free Gemini app does the real AI edit; this page writes the exact instructions for the look you built.</p>
        </div>
      </div>
      <ol className="free-steps">
        <li>
          <strong>Copy the AI instructions</strong>
          <textarea ref={promptRef} readOnly value={built.prompt} rows={4} aria-label="AI instructions for your look" />
          <button className="btn btn-primary btn-sm" onClick={copy}><Icon name={copied ? 'check' : 'download'} /> {copied ? 'Copied' : 'Copy instructions'}</button>
        </li>
        <li>
          <strong>Open the free Gemini app</strong>, upload the same photo, paste the instructions and send.
          <div><a className="btn btn-ghost btn-sm" href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">Open Gemini <Icon name="right" /></a></div>
        </li>
        <li>
          <strong>Save Gemini's picture, then upload it here</strong> to compare before/after and download.
          <input ref={fileRef} type="file" accept={ACCEPT_ATTR} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) importResult(f); }} />
          <div><button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => fileRef.current.click()}><Icon name="upload" /> {busy ? 'Loading…' : 'Upload Gemini result'}</button></div>
        </li>
      </ol>
      {error && <p className="error" role="alert"><Icon name="info" /> {error}</p>}
      <p className="muted small">The Gemini app has a daily free limit and is run by Google under its own privacy terms — check your Gemini activity settings if you don't want your photo kept.</p>
    </section>
  );
}
