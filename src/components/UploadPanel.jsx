import { useRef, useState } from 'react';
import { useStudio } from '../lib/store.jsx';
import { ACCEPT_ATTR, prepareImage, validateFile } from '../lib/image.js';
import Icon from './Icon.jsx';

const TIPS = [
  ['camera', 'Use a clear, front-facing photograph'],
  ['eye', 'Make sure your whole face and hairline are visible'],
  ['sparkles', 'Use good, even lighting'],
  ['x', 'Avoid sunglasses, hats and heavy face coverings'],
];

export default function UploadPanel() {
  const { photo, setPhoto } = useStudio();
  const fileRef = useRef(null);
  const camRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handle(file) {
    setError('');
    const problem = validateFile(file);
    if (problem) { setError(problem); return; }
    setBusy(true);
    try { setPhoto(await prepareImage(file)); } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  const onInput = (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) handle(f); };

  return (
    <div className="upload">
      <input ref={fileRef} type="file" accept={ACCEPT_ATTR} hidden onChange={onInput} data-testid="file-input" />
      <input ref={camRef} type="file" accept="image/*" capture="user" hidden onChange={onInput} />
      {photo ? (
        <div className="upload-preview">
          <img src={photo.dataUrl} alt="Your uploaded photograph" />
          <div className="upload-preview-bar">
            <span className="file-name" title={photo.name}><Icon name="check" /> {photo.name}</span>
            <div className="btn-row">
              <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current.click()}><Icon name="refresh" /> Replace</button>
              <button className="btn btn-ghost btn-sm btn-danger" onClick={() => setPhoto(null)}><Icon name="trash" /> Remove</button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`dropzone ${drag ? 'is-drag' : ''} ${busy ? 'is-busy' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) handle(f); }}
          onClick={() => !busy && fileRef.current.click()}
          role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileRef.current.click()}
          aria-label="Upload a photo: click to browse or drag and drop"
        >
          <div className="dropzone-icon">{busy ? <span className="spinner" /> : <Icon name="upload" size={28} />}</div>
          <h3>{busy ? 'Preparing your photo…' : 'Drag & drop your photo here'}</h3>
          <p>or <span className="link-like">browse from your device</span> · JPG, JPEG, PNG or WEBP</p>
          <button type="button" className="btn btn-ghost btn-sm only-mobile" onClick={(e) => { e.stopPropagation(); camRef.current.click(); }}><Icon name="camera" /> Take a selfie</button>
        </div>
      )}
      {error && <p className="error" role="alert"><Icon name="info" /> {error}</p>}
      <ul className="tips">
        {TIPS.map(([icon, t]) => <li key={t}><Icon name={icon} /> {t}</li>)}
      </ul>
      <p className="privacy-note"><Icon name="lock" /> Your photo stays in this browser tab until you click Generate. It is then sent securely to our server, processed in memory by the AI service, and never stored. <a href="#/privacy">How we handle photos</a></p>
    </div>
  );
}
