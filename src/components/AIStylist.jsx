// AI Stylist — Claude looks at the uploaded photo and recommends styles from the catalogue.
// Available when the page runs as a Claude artifact (window.claude "sample" capability).
// Elsewhere (local server, static host) the panel simply doesn't render.
import { useEffect, useState } from 'react';
import { HAIRSTYLES, HAIRSTYLE_BY_ID } from '../data/hairstyles.js';
import { HAIR_COLOURS, HAIR_COLOUR_BY_ID, BEARD_STYLES } from '../data/colours.js';
import { useStudio } from '../lib/store.jsx';
import { swatchBg } from './ColourStudio.jsx';
import StyleArt from './StyleArt.jsx';
import Icon from './Icon.jsx';

function useSample() {
  const [sample, setSample] = useState(undefined);
  useEffect(() => {
    let alive = true;
    const use = window.claude?.use;
    if (!use) { setSample(null); return undefined; }
    use('sample').then(async (s) => {
      if (!alive) return;
      if (!s) { setSample(null); return; }
      try { const lim = await s.limits(); setSample(() => (lim?.images ? s : null)); } catch { setSample(null); }
    }).catch(() => alive && setSample(null));
    return () => { alive = false; };
  }, []);
  return sample;
}

// Downscale the photo and turn it into a Blob for Claude.
async function photoBlob(dataUrl, max = 1024) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = dataUrl; });
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.88));
}

function buildRequest(gender) {
  const styles = HAIRSTYLES.filter((h) => h.gender === gender).map((h) => `${h.id} | ${h.name} (${h.length}, ${h.texture})`).join('\n');
  const colours = HAIR_COLOURS.map((c) => `${c.id} | ${c.name}`).join('\n');
  const beards = BEARD_STYLES.map((b) => `${b.id} | ${b.name}`).join('\n');
  return `You are a friendly, expert hair stylist. Look at the attached photo of a ${gender === 'men' ? 'man' : 'woman'} and recommend looks from the catalogue below.
Judge face shape, forehead, jawline, current hair texture and density, hairline, skin undertone and current colour from the photo. Be kind and specific; never comment on attractiveness, weight or age. If no face is clearly visible, set faceShape to "unclear" and say so in summary.

Return ONLY JSON:
{"faceShape": "oval|round|square|heart|diamond|oblong|unclear",
 "summary": "2 sentences on what you see and the overall direction",
 "hairstyles": [{"id": "<catalogue id>", "why": "one sentence"}],   // exactly 4, best first
 "colours": [{"id": "<colour id>", "why": "one sentence"}],         // exactly 3, suited to skin undertone
 ${gender === 'men' ? '"beards": [{"id": "<beard id>", "why": "one sentence"}],          // exactly 2\n ' : ''}"tips": ["short styling tip", "short tip"]}

Use ONLY ids from these lists.
HAIRSTYLES:
${styles}

COLOURS:
${colours}
${gender === 'men' ? `\nBEARDS:\n${beards}` : ''}`;
}

export default function AIStylist() {
  const sample = useSample();
  const { photo, gender, selectHairstyle, updateColour, updateLook, setStep, go } = useStudio();
  const [state, setState] = useState({ status: 'idle' });
  if (!sample || !photo || !gender) return null;

  const ask = async () => {
    setState({ status: 'loading' });
    try {
      const image = await photoBlob(photo.dataUrl);
      const raw = await sample.json(buildRequest(gender), { images: [image], modelTier: 'default' });
      const valid = (list, map) => (Array.isArray(list) ? list : []).filter((x) => x && map[x.id]).map((x) => ({ id: x.id, why: String(x.why || '') }));
      const beardMap = Object.fromEntries(BEARD_STYLES.map((b) => [b.id, b]));
      const result = {
        faceShape: String(raw?.faceShape || ''), summary: String(raw?.summary || ''),
        hairstyles: valid(raw?.hairstyles, HAIRSTYLE_BY_ID).filter((x) => HAIRSTYLE_BY_ID[x.id].gender === gender),
        colours: valid(raw?.colours, HAIR_COLOUR_BY_ID),
        beards: gender === 'men' ? valid(raw?.beards, beardMap) : [],
        tips: (Array.isArray(raw?.tips) ? raw.tips : []).map(String).slice(0, 4),
      };
      if (!result.hairstyles.length && !result.summary) throw new Error('The stylist could not read the photo. Try a clearer, front-facing photo.');
      setState({ status: 'done', result });
    } catch (e) {
      const msg = e?.code === 'not_granted' ? 'Permission to use Claude was not given.'
        : e?.code === 'rate_limited' ? 'The AI Stylist is busy. Please wait a minute and try again.'
          : e?.message || 'Something went wrong. Please try again.';
      setState({ status: 'error', msg });
    }
  };

  const useStyle = (id) => { selectHairstyle(id); setStep(6); go('studio'); };
  const useColour = (id) => { updateColour({ keepNatural: false, colourId: id, technique: 'full' }); setStep(6); go('studio'); };
  const useBeard = (id) => { updateLook({ beard: id }); setStep(6); go('studio'); };
  const r = state.result;

  return (
    <section className="stylist card">
      <div className="stylist-head">
        <span className="stylist-badge"><Icon name="sparkles" /></span>
        <div>
          <h3>AI Stylist</h3>
          <p className="muted small">Claude looks at your photo and picks the styles, colours{gender === 'men' ? ' and beards' : ''} from our catalogue that suit you best.</p>
        </div>
        {state.status !== 'loading' && (
          <button className="btn btn-primary btn-sm" onClick={ask}>{state.status === 'done' ? <><Icon name="refresh" /> Ask again</> : 'Get my recommendations'}</button>
        )}
      </div>

      {state.status === 'loading' && <div className="stylist-loading"><span className="spinner dark" /> Studying your face shape, hairline and colouring…</div>}
      {state.status === 'error' && <p className="error" role="alert"><Icon name="info" /> {state.msg}</p>}

      {r && state.status === 'done' && (
        <div className="stylist-result fade-in">
          {r.faceShape && r.faceShape !== 'unclear' && <span className="face-shape">Face shape: <strong>{r.faceShape}</strong></span>}
          {r.summary && <p>{r.summary}</p>}
          {r.hairstyles.length > 0 && <>
            <h4 className="label">Hairstyles for you</h4>
            <div className="rec-grid">
              {r.hairstyles.map((x, i) => {
                const h = HAIRSTYLE_BY_ID[x.id];
                return (
                  <article key={x.id} className="rec">
                    <div className="rec-art"><StyleArt style={h} />{i === 0 && <span className="badge badge-new">Top pick</span>}</div>
                    <strong>{h.name}</strong><p>{x.why}</p>
                    <button className="btn btn-ghost btn-sm" onClick={() => useStyle(x.id)}>Use this style</button>
                  </article>
                );
              })}
            </div>
          </>}
          {r.colours.length > 0 && <>
            <h4 className="label">Colours that suit you</h4>
            <div className="rec-list">
              {r.colours.map((x) => (
                <div key={x.id} className="rec-row">
                  <i className="sw big" style={{ background: swatchBg(HAIR_COLOUR_BY_ID[x.id].hex) }} />
                  <div><strong>{HAIR_COLOUR_BY_ID[x.id].name}</strong><p>{x.why}</p></div>
                  <button className="btn btn-ghost btn-sm" onClick={() => useColour(x.id)}>Use</button>
                </div>
              ))}
            </div>
          </>}
          {r.beards.length > 0 && <>
            <h4 className="label">Beard styles</h4>
            <div className="rec-list">
              {r.beards.map((x) => (
                <div key={x.id} className="rec-row">
                  <Icon name="beard" size={22} />
                  <div><strong>{BEARD_STYLES.find((b) => b.id === x.id).name}</strong><p>{x.why}</p></div>
                  <button className="btn btn-ghost btn-sm" onClick={() => useBeard(x.id)}>Use</button>
                </div>
              ))}
            </div>
          </>}
          {r.tips.length > 0 && <><h4 className="label">Styling tips</h4><ul className="tip-list">{r.tips.map((t) => <li key={t}>{t}</li>)}</ul></>}
          <p className="muted small">AI suggestions are a starting point — a stylist can tailor them in person.</p>
        </div>
      )}
    </section>
  );
}
