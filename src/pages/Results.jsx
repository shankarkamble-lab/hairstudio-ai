import { useState } from 'react';
import { useStudio } from '../lib/store.jsx';
import { describeLook } from '../lib/summary.js';
import { downloadDataUrl } from '../lib/image.js';
import { swatchBg } from '../components/ColourStudio.jsx';
import BeforeAfter from '../components/BeforeAfter.jsx';
import Icon from '../components/Icon.jsx';
import AIStylist from '../components/AIStylist.jsx';

const titleOf = (r) => r.summary?.hairstyle || r.summary?.hairColour || 'New look';

export default function Results() {
  const { results, activeResultId, setActiveResultId, setStep, go, startAgain, deleteMyImages, generate, genError, setLook, setGender, photo } = useStudio();
  const [compareIds, setCompareIds] = useState([]);
  const [showPrompt, setShowPrompt] = useState(false);
  const [confirming, setConfirming] = useState(null); // 'delete' | 'restart'
  const active = results.find((r) => r.id === activeResultId) || results[0];

  if (!active) {
    return (
      <section className="section container">
        <div className="empty big">
          <Icon name="sparkles" size={30} />
          <h1 className="page-title">No results yet</h1>
          <p className="muted">Upload a photo, choose your look and click <strong>Generate My Look</strong>.</p>
          <a href="#/studio" className="btn btn-primary">Open the studio <Icon name="right" /></a>
        </div>
      </section>
    );
  }

  const demo = active.mode === 'demo';
  const external = active.mode === 'external';
  const editFrom = (step) => { setLook(active.look); setGender(active.gender); setStep(photo ? step : 1); go('studio'); };
  const toggleCompare = (id) => setCompareIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].slice(-2)));
  const [ca, cb] = compareIds.map((id) => results.find((r) => r.id === id));

  return (
    <section className="section container results">
      <div className="section-head row">
        <div><span className="eyebrow">Step 9 of 9 · Results</span><h1 className="page-title">Your new look</h1></div>
        <div className="btn-row">
          {confirming === 'delete' ? (
            <span className="confirm-row">Delete your photo and all results?
              <button className="btn btn-sm btn-primary" onClick={() => { deleteMyImages(); go('studio'); }}>Yes, delete</button>
              <button className="btn btn-sm btn-ghost" onClick={() => setConfirming(null)}>Cancel</button></span>
          ) : <button className="btn btn-ghost btn-sm btn-danger" onClick={() => setConfirming('delete')}><Icon name="trash" /> Delete my images</button>}
        </div>
      </div>

      {demo && (
        <div className="notice notice-demo big">
          <Icon name="info" size={22} />
          <div>
            <strong>Demo mode — this is NOT an AI transformation.</strong>
            <p>The image on the right is your original photo with a demo stamp. <strong>Free option:</strong> use "Generate free with the Gemini app" on the Preview step for a real AI result. Your selections were validated by the server and turned into the AI instructions below, but no AI service is connected. Add a free Cloudflare Workers AI token (or an OpenAI / Gemini key) to generate real results. <a href="#/setup">How to connect an AI API</a></p>
          </div>
        </div>
      )}

      <div className="results-layout">
        <div className="results-main">
          <BeforeAfter before={active.original} after={active.image} beforeLabel="Original" afterLabel={demo ? 'Demo (not AI)' : external ? 'Gemini result' : 'AI result'} />
          <div className="pair">
            <figure><img src={active.original} alt="Original photograph" /><figcaption>Original photograph</figcaption></figure>
            <figure><img src={active.image} alt={demo ? 'Demo placeholder — not AI generated' : 'AI-generated photograph'} /><figcaption>{demo ? 'Demo placeholder' : external ? 'Generated in the Gemini app' : 'AI-generated photograph'}</figcaption></figure>
          </div>
        </div>

        <aside className="results-side card">
          <h3>{titleOf(active)}</h3>
          <p className="muted small">{demo ? 'Demo mode' : `Generated with ${active.provider}`} · {new Date(active.createdAt).toLocaleTimeString()}</p>
          {genError && <p className="error" role="alert"><Icon name="info" /> {genError}</p>}
          <div className="action-grid">
            <button className="btn btn-primary" onClick={() => downloadDataUrl(active.image, `hairstudio-ai-${titleOf(active).toLowerCase().replace(/[^a-z0-9]+/g, '-')}${demo ? '-demo' : ''}.jpg`).catch(() => {})}><Icon name="download" /> Download Image</button>
            {external
              ? <button className="btn btn-ghost" onClick={() => { setLook(active.look); setGender(active.gender); setStep(6); go('studio'); }}><Icon name="refresh" /> Regenerate in Gemini</button>
              : <button className="btn btn-ghost" onClick={() => generate({ lookOverride: active.look, genderOverride: active.gender, originalOverride: active.original })}><Icon name="refresh" /> Regenerate</button>}
            <button className="btn btn-ghost" onClick={() => editFrom(2)}><Icon name="scissors" /> Try Another Hairstyle</button>
            <button className="btn btn-ghost" onClick={() => editFrom(3)}><Icon name="palette" /> Change Hair Colour</button>
            {confirming === 'restart' ? (
              <span className="confirm-row">This clears your photo and results.
                <button className="btn btn-sm btn-primary" onClick={startAgain}>Start again</button>
                <button className="btn btn-sm btn-ghost" onClick={() => setConfirming(null)}>Cancel</button></span>
            ) : <button className="btn btn-ghost" onClick={() => setConfirming('restart')}><Icon name="left" /> Start Again</button>}
          </div>
          <ul className="preview-list compact">
            {describeLook(active.look, active.gender).filter((r) => r.changed).map((r) => (
              <li key={r.label} className="changed"><span>{r.label}</span><strong>{r.swatch && <i className="sw" style={{ background: swatchBg(r.swatch) }} />}{r.value}</strong></li>
            ))}
          </ul>
          {active.prompt && (
            <div className="prompt-box">
              <button className="link-btn" onClick={() => setShowPrompt((s) => !s)}>{showPrompt ? 'Hide' : 'Show'} the AI instructions</button>
              {showPrompt && <pre>{active.prompt}</pre>}
            </div>
          )}
        </aside>
      </div>

      <AIStylist />

      <div className="section-head row results-history-head">
        <div><h2>All your looks</h2><p className="muted small">Select a look to view it, or tick two to compare side by side.</p></div>
      </div>
      <div className="history">
        {results.map((r) => (
          <div key={r.id} className={`history-item ${r.id === active.id ? 'active' : ''}`}>
            <button className="history-thumb" onClick={() => setActiveResultId(r.id)}><img src={r.image} alt={titleOf(r)} /></button>
            <div className="history-meta">
              <strong>{titleOf(r)}</strong>{r.mode === 'demo' && <span className="badge">Demo</span>}
              <label className="check"><input type="checkbox" checked={compareIds.includes(r.id)} onChange={() => toggleCompare(r.id)} /> Compare</label>
            </div>
          </div>
        ))}
      </div>
      {ca && cb && (
        <div className="compare card">
          <div className="label-row"><h3>Comparing: {titleOf(ca)} vs {titleOf(cb)}</h3><button className="link-btn" onClick={() => setCompareIds([])}>Clear</button></div>
          <BeforeAfter before={ca.image} after={cb.image} beforeLabel={titleOf(ca)} afterLabel={titleOf(cb)} />
        </div>
      )}
      {compareIds.length === 1 && <p className="muted small center">Tick one more look to compare.</p>}
    </section>
  );
}
