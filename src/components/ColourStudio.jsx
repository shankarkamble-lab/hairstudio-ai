import { useState } from 'react';
import { HAIR_COLOURS, COLOUR_FAMILIES, HAIR_COLOUR_BY_ID, TECHNIQUES, TECHNIQUE_BY_ID, PLACEMENTS, KEEP } from '../data/colours.js';
import { useStudio } from '../lib/store.jsx';
import Icon from './Icon.jsx';

const HEX = /^#[0-9a-f]{6}$/i;
const RAINBOW = 'linear-gradient(135deg,#ef4444,#f59e0b,#eab308,#22c55e,#3b82f6,#8b5cf6)';
export const swatchBg = (hex) => (hex === 'rainbow' ? RAINBOW : hex);

// Resolve the colour currently chosen for a slot ('custom' → its hex).
export function resolveHex(id, customHex, list = HAIR_COLOURS) {
  if (id === 'custom') return HEX.test(customHex) ? customHex : '#888888';
  return list.find((c) => c.id === id)?.hex;
}

// ---- tiny colour maths for live previews
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0; const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
const hsl = (h, s, l) => `hsl(${h.toFixed(0)} ${(Math.max(0, Math.min(1, s)) * 100).toFixed(0)}% ${(Math.max(0.02, Math.min(0.97, l)) * 100).toFixed(0)}%)`;
export function adjust(hex, { brightness = 0, saturation = 0 } = {}) {
  if (!HEX.test(hex)) return hex;
  const [h, s, l] = hexToHsl(hex);
  return hsl(h, s * (1 + saturation / 60), l + brightness / 220);
}

export function Swatches({ colours, value, onChange, customHex, onCustomHex, allowKeep, keepLabel = 'Keep natural', label }) {
  const [hexDraft, setHexDraft] = useState(customHex || '');
  const pickCustom = (h) => { setHexDraft(h); if (HEX.test(h)) { onCustomHex(h.toLowerCase()); onChange('custom'); } };
  return (
    <div className="swatches" role="radiogroup" aria-label={label}>
      {allowKeep && (
        <button type="button" role="radio" aria-checked={value === KEEP} className={`swatch swatch-keep ${value === KEEP ? 'active' : ''}`} onClick={() => onChange(KEEP)}>
          <span className="swatch-dot keep-dot" /><span className="swatch-name">{keepLabel}</span>
        </button>
      )}
      {colours.map((c) => (
        <button key={c.id} type="button" role="radio" aria-checked={value === c.id} title={c.name} className={`swatch ${value === c.id ? 'active' : ''}`} onClick={() => onChange(c.id)}>
          <span className="swatch-dot" style={{ background: swatchBg(c.hex) }} /><span className="swatch-name">{c.name}</span>
        </button>
      ))}
      {onCustomHex && (
        <div className={`swatch swatch-custom ${value === 'custom' ? 'active' : ''}`}>
          <label className="swatch-dot custom-dot" style={{ background: HEX.test(hexDraft) ? hexDraft : undefined }} title="Pick a custom colour">
            <input type="color" value={HEX.test(hexDraft) ? hexDraft : '#7b2fbe'} onChange={(e) => pickCustom(e.target.value)} aria-label={`${label}: custom colour picker`} />
          </label>
          <input className="hex-input" value={hexDraft} placeholder="#HEX" maxLength={7} aria-label={`${label}: custom HEX code`}
            onChange={(e) => { let v = e.target.value.trim(); if (v && !v.startsWith('#')) v = `#${v}`; pickCustom(v); }} />
          {hexDraft && !HEX.test(hexDraft) && <span className="hex-error">Use 6 digits, e.g. #7B2FBE</span>}
        </div>
      )}
    </div>
  );
}

// Visual strip of hair strands showing the technique, main + accent colours and sliders.
export function StrandPreview({ colour }) {
  const main = adjust(swatchBg(resolveHex(colour.colourId, colour.customHex)), colour);
  const accentRaw = resolveHex(colour.accentId, colour.accentHex);
  const accent = adjust(swatchBg(accentRaw), colour);
  const t = TECHNIQUE_BY_ID[colour.technique] || TECHNIQUES[0];
  const root = `rgba(10,8,14,${colour.rootDarkness / 130})`;
  const hi = 0.35 + colour.highlightIntensity / 155;
  const rainbowMain = resolveHex(colour.colourId, colour.customHex) === 'rainbow' || t.id === 'rainbow';
  const strands = Array.from({ length: 22 }, (_, i) => i);
  const strandFill = (i) => {
    if (rainbowMain) return `url(#sp-rainbow)`;
    switch (t.id) {
      case 'highlights': case 'babylights': return i % (t.id === 'babylights' ? 2 : 3) === 0 ? 'url(#sp-accent)' : 'url(#sp-main)';
      case 'lowlights': return i % 3 === 1 ? 'url(#sp-accent)' : 'url(#sp-main)';
      case 'chunky': return Math.floor(i / 3) % 2 ? 'url(#sp-accent)' : 'url(#sp-main)';
      case 'money-piece': return i < 3 || i > 18 ? 'url(#sp-accent)' : 'url(#sp-main)';
      case 'face-framing': return i < 5 || i > 16 ? 'url(#sp-accent)' : 'url(#sp-main)';
      case 'peekaboo': return i > 7 && i < 14 ? 'url(#sp-accent)' : 'url(#sp-main)';
      case 'split-dye': return i < 11 ? 'url(#sp-main)' : 'url(#sp-accent)';
      case 'two-tone': return i % 2 ? 'url(#sp-accent)' : 'url(#sp-main)';
      case 'balayage': return i % 2 ? 'url(#sp-fade)' : 'url(#sp-main-soft)';
      case 'ombre': case 'reverse-ombre': case 'shadow-roots': case 'dip-dye': case 'coloured-tips': return 'url(#sp-fade)';
      default: return 'url(#sp-main)';
    }
  };
  const stops = {
    ombre: [[0, main], [0.35, main], [1, accent]],
    'reverse-ombre': [[0, accent], [0.35, accent], [1, main]],
    'shadow-roots': [[0, accent], [0.2, accent], [0.38, main], [1, main]],
    'dip-dye': [[0, main], [0.66, main], [0.67, accent], [1, accent]],
    'coloured-tips': [[0, main], [0.82, main], [0.84, accent], [1, accent]],
    balayage: [[0, main], [0.4, main], [1, accent]],
  }[t.id] || [[0, main], [1, main]];
  return (
    <svg className="strand-preview" viewBox="0 0 330 150" preserveAspectRatio="none" role="img" aria-label={`Preview of ${t.name}`}>
      <defs>
        <linearGradient id="sp-main" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={main} /><stop offset="1" stopColor={main} /></linearGradient>
        <linearGradient id="sp-main-soft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={main} /><stop offset="1" stopColor={main} /></linearGradient>
        <linearGradient id="sp-accent" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={accent} stopOpacity={hi} /><stop offset="1" stopColor={accent} /></linearGradient>
        <linearGradient id="sp-fade" x1="0" y1="0" x2="0" y2="1">{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient>
        <linearGradient id="sp-rainbow" x1="0" y1="0" x2="1" y2="0">{['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'].map((c, i) => <stop key={c} offset={i / 5} stopColor={c} />)}</linearGradient>
        <linearGradient id="sp-root" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={root} /><stop offset=".35" stopColor="rgba(0,0,0,0)" /></linearGradient>
        <linearGradient id="sp-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".22" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      {strands.map((i) => (
        <path key={i} d={`M ${12 + i * 14.3} 4 C ${6 + i * 14.3} 50 ${22 + i * 14.3} 96 ${12 + i * 14.3 + (i % 3) * 2} 146`} stroke={strandFill(i)} strokeWidth="14" fill="none" strokeLinecap="round" />
      ))}
      <rect x="0" y="0" width="330" height="150" fill="url(#sp-root)" />
      <rect x="0" y="40" width="330" height="22" fill="url(#sp-shine)" />
    </svg>
  );
}

function Slider({ label, value, min, max, onChange, hint, disabled }) {
  return (
    <label className={`slider ${disabled ? 'is-disabled' : ''}`}>
      <span className="slider-head"><span>{label}</span><output>{value > 0 && min < 0 ? `+${value}` : value}</output></span>
      <input type="range" min={min} max={max} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

// STEP 4 — main hair colour
export function HairColourPicker() {
  const { look, updateColour } = useStudio();
  const c = look.colour;
  const [family, setFamily] = useState('Natural');
  return (
    <div className="colour-picker">
      <div className="segmented segmented-wide" role="radiogroup" aria-label="Hair colour mode">
        <button role="radio" aria-checked={c.keepNatural} className={c.keepNatural ? 'active' : ''} onClick={() => updateColour({ keepNatural: true })}>Keep my current colour</button>
        <button role="radio" aria-checked={!c.keepNatural} className={!c.keepNatural ? 'active' : ''} onClick={() => updateColour({ keepNatural: false })}>Change hair colour</button>
      </div>
      <div className={c.keepNatural ? 'dimmed' : ''} aria-disabled={c.keepNatural} onClickCapture={() => c.keepNatural && updateColour({ keepNatural: false })}>
        <div className="chip-row">
          {COLOUR_FAMILIES.map((f) => <button key={f} className={`chip ${family === f ? 'active' : ''}`} onClick={() => setFamily(f)}>{f}</button>)}
        </div>
        <Swatches label="Hair colour" colours={HAIR_COLOURS.filter((x) => x.family === family)} value={c.colourId}
          onChange={(id) => updateColour({ colourId: id, keepNatural: false })} customHex={c.customHex} onCustomHex={(h) => updateColour({ customHex: h })} />
        <p className="selected-line">Selected: <strong>{c.colourId === 'custom' ? `Custom ${c.customHex || ''}` : HAIR_COLOUR_BY_ID[c.colourId]?.name}</strong></p>
      </div>
    </div>
  );
}

// STEP 5 — technique, accent colour and fine controls
export function TechniquePanel() {
  const { look, updateColour } = useStudio();
  const c = look.colour;
  const t = TECHNIQUE_BY_ID[c.technique];
  const disabled = c.keepNatural;
  const [family, setFamily] = useState('Blonde');
  return (
    <div className="technique-panel">
      {disabled && (
        <div className="notice"><Icon name="info" /> You're keeping your current hair colour. <button className="link-btn" onClick={() => updateColour({ keepNatural: false })}>Change colour to use these options</button></div>
      )}
      <div className={disabled ? 'dimmed' : ''}>
        <StrandPreview colour={c} />
        <h4 className="label">Colour technique</h4>
        <div className="technique-grid" role="radiogroup" aria-label="Colour technique">
          {TECHNIQUES.map((x) => (
            <button key={x.id} role="radio" aria-checked={c.technique === x.id} disabled={disabled} className={`technique ${c.technique === x.id ? 'active' : ''}`} onClick={() => updateColour({ technique: x.id })}>
              {x.name}
            </button>
          ))}
        </div>
        {t && <p className="hint">{t.prompt}</p>}

        {t?.secondary && (
          <>
            <h4 className="label">Highlight / accent colour</h4>
            <div className="chip-row">
              {COLOUR_FAMILIES.map((f) => <button key={f} disabled={disabled} className={`chip ${family === f ? 'active' : ''}`} onClick={() => setFamily(f)}>{f}</button>)}
            </div>
            <Swatches label="Accent colour" colours={HAIR_COLOURS.filter((x) => x.family === family && x.hex !== 'rainbow')} value={c.accentId}
              onChange={(id) => updateColour({ accentId: id })} customHex={c.accentHex} onCustomHex={(h) => updateColour({ accentHex: h })} />
          </>
        )}

        <div className="slider-grid">
          <Slider label="Colour brightness" min={-50} max={50} value={c.brightness} onChange={(v) => updateColour({ brightness: v })} disabled={disabled} />
          <Slider label="Colour intensity" min={0} max={100} value={c.intensity} onChange={(v) => updateColour({ intensity: v })} hint="Soft tint ↔ rich, opaque colour" disabled={disabled} />
          <Slider label="Colour saturation" min={-50} max={50} value={c.saturation} onChange={(v) => updateColour({ saturation: v })} disabled={disabled} />
          <Slider label="Highlight intensity" min={0} max={100} value={c.highlightIntensity} onChange={(v) => updateColour({ highlightIntensity: v })} disabled={disabled || !t?.secondary} />
          <Slider label="Root darkness" min={0} max={100} value={c.rootDarkness} onChange={(v) => updateColour({ rootDarkness: v })} disabled={disabled} />
          <label className={`select-field ${disabled || !t?.secondary ? 'is-disabled' : ''}`}>
            <span>Colour placement</span>
            <select value={c.placement} disabled={disabled || !t?.secondary} onChange={(e) => updateColour({ placement: e.target.value })}>
              {PLACEMENTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}
