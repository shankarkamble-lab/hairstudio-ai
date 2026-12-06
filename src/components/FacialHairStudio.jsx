import { BEARD_STYLES, MOUSTACHE_STYLES, BEARD_DESCRIPTIONS, MOUSTACHE_DESCRIPTIONS, FACIAL_HAIR_COLOURS, EYEBROW_COLOURS, KEEP, NONE } from '../data/colours.js';
import { useStudio } from '../lib/store.jsx';
import { Swatches } from './ColourStudio.jsx';

function StyleTiles({ items, value, onChange, descriptions, label, noneLabel }) {
  return (
    <div className="tile-grid" role="radiogroup" aria-label={label}>
      <button role="radio" aria-checked={value === KEEP} className={`tile ${value === KEEP ? 'active' : ''}`} onClick={() => onChange(KEEP)}>
        <strong>Keep as is</strong><span>No change to my {label.toLowerCase()}</span>
      </button>
      <button role="radio" aria-checked={value === NONE} className={`tile ${value === NONE ? 'active' : ''}`} onClick={() => onChange(NONE)}>
        <strong>{noneLabel}</strong><span>Remove it completely</span>
      </button>
      {items.map((s) => (
        <button key={s.id} role="radio" aria-checked={value === s.id} className={`tile ${value === s.id ? 'active' : ''}`} onClick={() => onChange(s.id)}>
          <strong>{s.name}</strong><span>{descriptions[s.id].replace(/^an? /, '')}</span>
        </button>
      ))}
    </div>
  );
}

export function EyebrowPicker() {
  const { look, updateLook } = useStudio();
  return (
    <section className="panel-section">
      <h4 className="label">Eyebrow colour</h4>
      <p className="hint">Only the colour changes — shape and thickness stay natural.</p>
      <Swatches label="Eyebrow colour" colours={EYEBROW_COLOURS} value={look.eyebrowColour} allowKeep keepLabel="Keep natural"
        onChange={(id) => updateLook({ eyebrowColour: id })} customHex={look.eyebrowCustomHex} onCustomHex={(h) => updateLook({ eyebrowCustomHex: h })} />
    </section>
  );
}

export default function FacialHairStudio() {
  const { look, updateLook } = useStudio();
  const matchAll = () => updateLook({ moustacheColour: look.beardColour, sideburnsColour: look.beardColour, moustacheCustomHex: look.beardCustomHex, sideburnsCustomHex: look.beardCustomHex });
  return (
    <div className="facial-hair">
      <section className="panel-section">
        <h4 className="label">Beard style</h4>
        <StyleTiles items={BEARD_STYLES} value={look.beard} onChange={(v) => updateLook({ beard: v })} descriptions={BEARD_DESCRIPTIONS} label="Beard" noneLabel="Clean shaven" />
      </section>
      <section className="panel-section">
        <h4 className="label">Moustache style</h4>
        <StyleTiles items={MOUSTACHE_STYLES} value={look.moustache} onChange={(v) => updateLook({ moustache: v })} descriptions={MOUSTACHE_DESCRIPTIONS} label="Moustache" noneLabel="No moustache" />
      </section>
      <section className="panel-section">
        <div className="label-row"><h4 className="label">Facial hair colours</h4>
          {look.beardColour !== KEEP && <button className="link-btn" onClick={matchAll}>Use beard colour for all</button>}</div>
        <p className="hint">Each area can have its own colour — e.g. a black moustache with a grey beard.</p>
        {[['beard', 'Beard colour'], ['moustache', 'Moustache colour'], ['sideburns', 'Sideburns colour']].map(([k, label]) => (
          <div className="sub-section" key={k}>
            <h5>{label}</h5>
            <Swatches label={label} colours={FACIAL_HAIR_COLOURS} value={look[`${k}Colour`]} allowKeep keepLabel="Keep natural"
              onChange={(id) => updateLook({ [`${k}Colour`]: id })} customHex={look[`${k}CustomHex`]} onCustomHex={(h) => updateLook({ [`${k}CustomHex`]: h })} />
          </div>
        ))}
      </section>
    </div>
  );
}
