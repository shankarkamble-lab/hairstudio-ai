import { HAIRSTYLE_BY_ID } from '../data/hairstyles.js';
import {
  HAIR_COLOUR_BY_ID, TECHNIQUE_BY_ID, BEARD_STYLES, MOUSTACHE_STYLES, FACIAL_HAIR_COLOURS, EYEBROW_COLOURS,
  LENGTH_OPTIONS, TEXTURE_OPTIONS, VOLUME_OPTIONS, PLACEMENTS, KEEP, NONE,
} from '../data/colours.js';

const opt = (list, v) => list.find((o) => o[0] === v)?.[1] || v;
const colourName = (id, hex, list) => (id === KEEP ? 'Keep natural' : id === 'custom' ? `Custom ${hex}` : list.find((c) => c.id === id)?.name || id);

// Human-readable list of every selection — used by Preview and Results.
// `step` is the studio step where that choice can be edited.
export function describeLook(look, gender) {
  const rows = [];
  const style = HAIRSTYLE_BY_ID[look.hairstyleId];
  rows.push({ label: 'Hairstyle', value: style ? style.name : 'Keep current hairstyle', step: 2, changed: !!style });
  rows.push({ label: 'Hair length', value: opt(LENGTH_OPTIONS, look.length), step: 4, changed: look.length !== 'as-styled' });
  rows.push({ label: 'Hair texture', value: opt(TEXTURE_OPTIONS, look.texture), step: 4, changed: look.texture !== 'as-styled' });
  rows.push({ label: 'Hair volume', value: opt(VOLUME_OPTIONS, look.volume), step: 4, changed: look.volume !== 'natural' });
  const c = look.colour;
  if (c.keepNatural) rows.push({ label: 'Hair colour', value: 'Keep current colour', step: 3, changed: false });
  else {
    const t = TECHNIQUE_BY_ID[c.technique];
    rows.push({ label: 'Hair colour', value: c.colourId === 'custom' ? `Custom ${c.customHex}` : HAIR_COLOUR_BY_ID[c.colourId]?.name, step: 3, changed: true,
      swatch: c.colourId === 'custom' ? c.customHex : HAIR_COLOUR_BY_ID[c.colourId]?.hex });
    rows.push({ label: 'Technique', value: t?.name, step: 4, changed: c.technique !== 'full' });
    if (t?.secondary) {
      rows.push({ label: 'Highlights / accent', value: c.accentId === 'custom' ? `Custom ${c.accentHex}` : HAIR_COLOUR_BY_ID[c.accentId]?.name, step: 4, changed: true,
        swatch: c.accentId === 'custom' ? c.accentHex : HAIR_COLOUR_BY_ID[c.accentId]?.hex });
      rows.push({ label: 'Placement', value: PLACEMENTS.find((p) => p.id === c.placement)?.name, step: 4, changed: c.placement !== 'all-over' });
    }
    rows.push({ label: 'Colour fine-tuning', value: `Brightness ${c.brightness > 0 ? '+' : ''}${c.brightness} · Intensity ${c.intensity} · Saturation ${c.saturation > 0 ? '+' : ''}${c.saturation} · Roots ${c.rootDarkness}`, step: 4, changed: true });
  }
  if (gender === 'men') {
    const b = look.beard === KEEP ? 'Keep as is' : look.beard === NONE ? 'Clean shaven' : BEARD_STYLES.find((x) => x.id === look.beard)?.name;
    const m = look.moustache === KEEP ? 'Keep as is' : look.moustache === NONE ? 'No moustache' : MOUSTACHE_STYLES.find((x) => x.id === look.moustache)?.name;
    rows.push({ label: 'Beard', value: b, step: 5, changed: look.beard !== KEEP });
    rows.push({ label: 'Moustache', value: m, step: 5, changed: look.moustache !== KEEP });
    for (const [k, label] of [['beard', 'Beard colour'], ['moustache', 'Moustache colour'], ['sideburns', 'Sideburns colour']]) {
      rows.push({ label, value: colourName(look[`${k}Colour`], look[`${k}CustomHex`], FACIAL_HAIR_COLOURS), step: 5, changed: look[`${k}Colour`] !== KEEP,
        swatch: look[`${k}Colour`] === 'custom' ? look[`${k}CustomHex`] : FACIAL_HAIR_COLOURS.find((x) => x.id === look[`${k}Colour`])?.hex });
    }
  }
  rows.push({ label: 'Eyebrow colour', value: colourName(look.eyebrowColour, look.eyebrowCustomHex, EYEBROW_COLOURS), step: 4, changed: look.eyebrowColour !== KEEP,
    swatch: look.eyebrowColour === 'custom' ? look.eyebrowCustomHex : EYEBROW_COLOURS.find((x) => x.id === look.eyebrowColour)?.hex });
  return rows;
}

export const hasChanges = (look, gender) => describeLook(look, gender).some((r) => r.changed);
