import { useEffect } from 'react';
import { useStudio } from '../lib/store.jsx';
import { HAIRSTYLE_BY_ID } from '../data/hairstyles.js';
import { KEEP, LENGTH_OPTIONS, TEXTURE_OPTIONS, VOLUME_OPTIONS } from '../data/colours.js';
import { describeLook, hasChanges } from '../lib/summary.js';
import UploadPanel from '../components/UploadPanel.jsx';
import HairstyleBrowser from '../components/HairstyleBrowser.jsx';
import { HairColourPicker, TechniquePanel, resolveHex, swatchBg } from '../components/ColourStudio.jsx';
import FacialHairStudio, { EyebrowPicker } from '../components/FacialHairStudio.jsx';
import StyleArt from '../components/StyleArt.jsx';
import Icon from '../components/Icon.jsx';
import AIStylist from '../components/AIStylist.jsx';
import FreeGeminiPanel from '../components/FreeGeminiPanel.jsx';

const STEP_LABELS = ['Men or Women', 'Upload Photo', 'Hairstyle', 'Hair Colour', 'Highlights & Details', 'Beard & Moustache', 'Preview & Generate'];
const STEP_INTRO = [
  'Choose whose hairstyles you want to explore. You can switch any time.',
  'Upload a clear, front-facing photograph. It never leaves this tab until you generate.',
  'Pick a hairstyle, or keep your current cut and only change colour or facial hair.',
  'Choose a new hair colour from the catalogue or enter any custom HEX colour.',
  'Fine-tune colour technique, highlights, hair length, texture, volume and eyebrow colour.',
  'Choose beard and moustache styles, and give each facial-hair area its own colour.',
  'Check every selection. The AI combines all of them into one realistic photograph.',
];

function Segmented({ label, options, value, onChange }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="segmented" role="radiogroup" aria-label={label}>
        {options.map(([v, l]) => <button key={v} role="radio" aria-checked={value === v} className={value === v ? 'active' : ''} onClick={() => onChange(v)}>{l}</button>)}
      </div>
    </div>
  );
}

function SummaryPanel() {
  const { photo, look, gender, setStep } = useStudio();
  const rows = describeLook(look, gender).filter((r) => r.changed);
  return (
    <aside className="summary card">
      <h3>Your look</h3>
      {photo ? <img className="summary-photo" src={photo.dataUrl} alt="Your photo" /> : <div className="summary-photo empty-photo"><Icon name="camera" size={26} /><span>No photo yet</span></div>}
      {rows.length ? (
        <ul className="summary-list">
          {rows.map((r) => (
            <li key={r.label}><button className="summary-row" onClick={() => setStep(r.step)} title="Edit">
              <span>{r.label}</span><strong>{r.swatch && <i className="sw" style={{ background: swatchBg(r.swatch) }} />}{r.value}</strong>
            </button></li>
          ))}
        </ul>
      ) : <p className="muted small">Your selections will appear here.</p>}
    </aside>
  );
}

export default function Studio() {
  const studio = useStudio();
  const { step, setStep, gender, setGender, photo, look, updateLook, selectHairstyle, generate, genError, setGenError, status } = studio;
  const isMen = gender === 'men';
  const hairHex = look.colour.keepNatural ? undefined : resolveHex(look.colour.colourId, look.colour.customHex);

  useEffect(() => { setGenError(''); }, [step, setGenError]);

  const canNext = [!!gender, !!photo, true, true, true, true, false][step];
  const next = () => setStep(step === 4 && !isMen ? 6 : Math.min(6, step + 1));
  const back = () => setStep(step === 6 && !isMen ? 4 : Math.max(0, step - 1));
  const blockReason = step === 0 && !gender ? 'Choose Men or Women to continue.' : step === 1 && !photo ? 'Upload a photo to continue.' : '';
  const changed = gender && hasChanges(look, gender);

  return (
    <section className="studio container">
      <ol className="stepper" aria-label="Steps">
        {[...STEP_LABELS, 'Results'].map((label, i) => {
          const skipped = i === 5 && gender === 'women';
          const reachable = i <= 1 || (gender && photo);
          const isResults = i === 7;
          return (
            <li key={label} className={`${i === step ? 'current' : ''} ${i < step ? 'done' : ''} ${skipped ? 'skipped' : ''}`}>
              <button disabled={isResults ? !studio.results.length : !reachable || skipped || (i === 1 && !gender)}
                onClick={() => (isResults ? studio.go('results') : setStep(i))} aria-current={i === step ? 'step' : undefined}>
                <span className="step-num">{i < step && !skipped ? <Icon name="check" size={14} /> : i === 6 ? '7·8' : i === 7 ? 9 : i + 1}</span>
                <span className="step-label">{skipped ? 'Beard (men only)' : label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {status.mode === 'demo' && (
        <div className="notice notice-demo"><Icon name="info" /><span><strong>Demo mode:</strong> no AI service is connected, so the full workflow works but your photo will not be transformed. <a href="#/setup">Connect an AI API</a></span></div>
      )}
      {status.mode === 'offline' && <div className="notice notice-demo"><Icon name="info" /><span><strong>Demo mode (no server):</strong> every step works, but photos are not transformed. For real AI results run <code>npm start</code> with an API key. <a href="#/setup">How</a></span></div>}

      <div className="studio-layout">
        <div className="studio-main card">
          <header className="step-head">
            <span className="eyebrow">{step === 6 ? 'Steps 7 & 8 of 9' : `Step ${step + 1} of 9`}</span>
            <h1>{step === 5 ? 'Beard & Moustache' : STEP_LABELS[step]}</h1>
            <p className="muted">{STEP_INTRO[step]}</p>
          </header>

          {step === 0 && (
            <div className="gender-pick">
              {['men', 'women'].map((g) => (
                <button key={g} className={`gender-card ${gender === g ? 'active' : ''}`} onClick={() => { setGender(g); setStep(1); }}>
                  <StyleArt style={HAIRSTYLE_BY_ID[g === 'men' ? 'm-textured-quiff' : 'w-butterfly-cut']} colour={g === 'men' ? '#3b2a20' : '#8a6446'} />
                  <strong>{g === 'men' ? 'Men' : 'Women'}</strong>
                  <span>{g === 'men' ? 'Haircuts, fades, beards & moustaches' : 'Cuts, bangs, braids, updos & colour'}</span>
                </button>
              ))}
            </div>
          )}

          {step === 1 && <UploadPanel />}

          {step === 2 && (
            <>
              <AIStylist />
              <button className={`keep-card ${look.hairstyleId === KEEP ? 'active' : ''}`} onClick={() => selectHairstyle(KEEP)}>
                <Icon name="check" /> Keep my current hairstyle <span className="muted">(change only colour or facial hair)</span>
              </button>
              <HairstyleBrowser gender={gender} selectedId={look.hairstyleId} onSelect={selectHairstyle} colour={hairHex} />
            </>
          )}

          {step === 3 && <HairColourPicker />}

          {step === 4 && (
            <div className="stack">
              <section className="panel-section"><h4 className="label">Colour technique & highlights</h4><TechniquePanel /></section>
              <section className="panel-section">
                <h4 className="label">Hair details</h4>
                <div className="field-grid">
                  <Segmented label="Hair length" options={LENGTH_OPTIONS} value={look.length} onChange={(v) => updateLook({ length: v })} />
                  <Segmented label="Hair texture" options={TEXTURE_OPTIONS} value={look.texture} onChange={(v) => updateLook({ texture: v })} />
                  <Segmented label="Hair volume" options={VOLUME_OPTIONS} value={look.volume} onChange={(v) => updateLook({ volume: v })} />
                </div>
              </section>
              <EyebrowPicker />
            </div>
          )}

          {step === 5 && (isMen ? <FacialHairStudio /> : <p className="muted">Facial-hair options are available for men. <button className="link-btn" onClick={() => setStep(6)}>Continue to preview</button></p>)}

          {step === 6 && (
            <div className="preview-step">
              <div className="complete-look">
                <div className="complete-look-head"><Icon name="sparkles" /><div><h3>Complete Look Generator</h3><p className="muted small">Every selection below is combined into one photograph.</p></div></div>
                <ul className="preview-list">
                  {describeLook(look, gender).map((r) => (
                    <li key={r.label} className={r.changed ? 'changed' : ''}>
                      <span>{r.label}</span>
                      <strong>{r.swatch && <i className="sw" style={{ background: swatchBg(r.swatch) }} />}{r.value}</strong>
                      <button className="link-btn" onClick={() => setStep(r.step)}>Edit</button>
                    </li>
                  ))}
                </ul>
              </div>
              {!photo && <p className="error"><Icon name="info" /> Upload a photo first. <button className="link-btn" onClick={() => setStep(1)}>Upload</button></p>}
              {!changed && <p className="error"><Icon name="info" /> You haven't changed anything yet — pick a hairstyle, colour or facial-hair option.</p>}
              {genError && <p className="error" role="alert"><Icon name="info" /> {genError}</p>}
              <button className="btn btn-primary btn-xl btn-generate" disabled={!photo || !changed} onClick={() => generate()}>
                <Icon name="sparkles" size={22} /> {status.mode === 'live' ? 'GENERATE MY LOOK' : 'GENERATE MY LOOK (DEMO)'}
              </button>
              {status.mode !== 'live' && changed && <FreeGeminiPanel />}
              <p className="muted small center">{status.mode === 'live' ? `Uses ${status.provider} image editing. Your photo is processed in memory and not stored.` : status.mode !== 'live' ? 'Demo mode: your selections are validated and the AI instructions are shown, but no photo is transformed.' : ''}</p>
            </div>
          )}

          <footer className="step-nav">
            <button className="btn btn-ghost" onClick={back} disabled={step === 0}><Icon name="left" /> Back</button>
            {blockReason && <span className="muted small">{blockReason}</span>}
            {step < 6 && <button className="btn btn-primary" onClick={next} disabled={!canNext}>{step === 5 || (step === 4 && !isMen) ? 'Preview' : 'Next'} <Icon name="right" /></button>}
          </footer>
        </div>
        <SummaryPanel />
      </div>
    </section>
  );
}
