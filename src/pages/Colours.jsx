import { useState } from 'react';
import { HAIR_COLOURS, COLOUR_FAMILIES, TECHNIQUES, DEFAULT_COLOUR_SETTINGS } from '../data/colours.js';
import { useStudio } from '../lib/store.jsx';
import { StrandPreview, swatchBg } from '../components/ColourStudio.jsx';
import Icon from '../components/Icon.jsx';

export default function Colours() {
  const { updateColour, setStep, gender, photo, go } = useStudio();
  const [colourId, setColourId] = useState('chestnut-brown');
  const [technique, setTechnique] = useState('balayage');
  const [accentId, setAccentId] = useState('honey-blonde');
  const preview = { ...DEFAULT_COLOUR_SETTINGS, keepNatural: false, colourId, technique, accentId };
  const t = TECHNIQUES.find((x) => x.id === technique);

  const tryIt = () => {
    updateColour({ keepNatural: false, colourId, technique, accentId });
    setStep(!gender ? 0 : !photo ? 1 : 3);
    go('studio');
  };

  return (
    <section className="section container">
      <div className="section-head">
        <span className="eyebrow">Colour catalogue</span>
        <h1 className="page-title">Explore Hair Colours</h1>
        <p className="muted">Choose a base colour and a technique to preview it, then try it on your own photo. Works for men and women.</p>
      </div>

      <div className="colour-explore">
        <div className="colour-explore-preview card">
          <StrandPreview colour={preview} />
          <div className="colour-explore-info">
            <div>
              <h3>{HAIR_COLOURS.find((c) => c.id === colourId)?.name}{t.secondary ? ` + ${HAIR_COLOURS.find((c) => c.id === accentId)?.name}` : ''}</h3>
              <p className="muted">{t.name} — {t.prompt}</p>
            </div>
            <button className="btn btn-primary" onClick={tryIt}>Try this colour <Icon name="right" /></button>
          </div>
          <h4 className="label">Technique</h4>
          <div className="technique-grid">
            {TECHNIQUES.map((x) => <button key={x.id} className={`technique ${technique === x.id ? 'active' : ''}`} onClick={() => setTechnique(x.id)}>{x.name}</button>)}
          </div>
        </div>

        <div className="colour-families">
          {COLOUR_FAMILIES.map((family) => (
            <div key={family} className="family">
              <h3>{family}</h3>
              <div className="big-swatches">
                {HAIR_COLOURS.filter((c) => c.family === family).map((c) => (
                  <button key={c.id} className={`big-swatch ${colourId === c.id ? 'active' : ''}`} onClick={() => setColourId(c.id)}>
                    <span style={{ background: swatchBg(c.hex) }} />
                    <small>{c.name}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
          {t.secondary && (
            <div className="family">
              <h3>Highlight / accent colour</h3>
              <div className="big-swatches">
                {HAIR_COLOURS.filter((c) => c.hex !== 'rainbow').map((c) => (
                  <button key={c.id} className={`big-swatch small ${accentId === c.id ? 'active' : ''}`} onClick={() => setAccentId(c.id)} title={c.name}>
                    <span style={{ background: c.hex }} /><small>{c.name}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
