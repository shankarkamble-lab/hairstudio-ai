// Validates a "look" sent by the browser and turns it into a precise
// image-editing instruction. Only catalogue ids and validated HEX values are
// accepted — free text from the browser never reaches the AI model.

import { HAIRSTYLE_BY_ID } from '../src/data/hairstyles.js';
import {
  HAIR_COLOUR_BY_ID, TECHNIQUE_BY_ID, PLACEMENTS, BEARD_STYLES, MOUSTACHE_STYLES, BEARD_DESCRIPTIONS,
  MOUSTACHE_DESCRIPTIONS, FACIAL_HAIR_COLOURS, EYEBROW_COLOURS, KEEP, NONE, LENGTH_OPTIONS, TEXTURE_OPTIONS,
  VOLUME_OPTIONS,
} from '../src/data/colours.js';

export class ValidationError extends Error {}

const HEX = /^#[0-9a-f]{6}$/i;
const CUSTOM = 'custom';
const oneOf = (value, allowed, field) => {
  if (!allowed.includes(value)) throw new ValidationError(`Invalid value for ${field}.`);
  return value;
};
const num = (value, min, max, field) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max) throw new ValidationError(`Invalid value for ${field}.`);
  return Math.round(n);
};
const hex = (value, field) => {
  if (typeof value !== 'string' || !HEX.test(value)) throw new ValidationError(`Invalid HEX colour for ${field}.`);
  return value.toLowerCase();
};

// Plain-language name for a HEX colour so the model has two cues (name + hex).
function describeHex(h) {
  const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let hue = 0;
  if (d) hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hue = (hue * 60 + 360) % 360;
  const light = l < 0.18 ? 'very dark ' : l < 0.35 ? 'dark ' : l > 0.8 ? 'very light ' : l > 0.62 ? 'light ' : '';
  if (s < 0.12) return `${light}neutral grey`.trim();
  const names = [[15, 'red'], [40, 'orange-copper'], [65, 'golden yellow'], [160, 'green'], [200, 'teal'], [250, 'blue'], [290, 'purple'], [335, 'magenta-pink'], [360, 'red']];
  return `${light}${names.find(([max]) => hue < max)[1]}`;
}

function resolveColour(id, customHex, list, field) {
  if (id === KEEP) return null;
  if (id === CUSTOM) { const h = hex(customHex, field); return { name: describeHex(h), hex: h }; }
  const found = list.find((c) => c.id === id);
  if (!found) throw new ValidationError(`Unknown colour for ${field}.`);
  return found;
}
const colourText = (c) => (c.hex === 'rainbow' ? 'rainbow multicolour' : `${c.name.toLowerCase()} (approximately ${c.hex})`);

export function buildPrompt(look, gender) {
  if (!look || typeof look !== 'object') throw new ValidationError('Missing look.');
  oneOf(gender, ['men', 'women'], 'gender');
  const person = gender === 'men' ? 'man' : 'woman';
  const changes = [];
  const summary = {};

  // ---- Hairstyle
  if (look.hairstyleId !== KEEP) {
    const style = HAIRSTYLE_BY_ID[look.hairstyleId];
    if (!style) throw new ValidationError('Unknown hairstyle.');
    changes.push(`HAIRSTYLE: Restyle the hair into a "${style.name}" — ${style.description}.`);
    summary.hairstyle = style.name;
  }
  const length = oneOf(look.length ?? 'as-styled', LENGTH_OPTIONS.map((o) => o[0]), 'length');
  const texture = oneOf(look.texture ?? 'as-styled', TEXTURE_OPTIONS.map((o) => o[0]), 'texture');
  const volume = oneOf(look.volume ?? 'natural', VOLUME_OPTIONS.map((o) => o[0]), 'volume');
  if (length !== 'as-styled') changes.push(`LENGTH: Make the hair ${length === 'shorter' ? 'slightly shorter' : 'slightly longer'} than the standard version of this style.`);
  if (texture !== 'as-styled') changes.push(`TEXTURE: The hair texture must be ${texture}${texture === 'coily' ? ' (tight springy coils)' : ''}.`);
  if (volume !== 'natural') changes.push(`VOLUME: ${volume === 'high' ? 'Give the hair noticeably more volume and lift.' : 'Keep the hair sleek and flat with low volume.'}`);

  // ---- Hair colour
  const c = look.colour || {};
  if (c.keepNatural === false) {
    const technique = TECHNIQUE_BY_ID[c.technique];
    if (!technique) throw new ValidationError('Unknown colour technique.');
    const main = c.colourId === CUSTOM ? { name: describeHex(hex(c.customHex, 'hair colour')), hex: hex(c.customHex, 'hair colour') }
      : HAIR_COLOUR_BY_ID[c.colourId];
    if (!main) throw new ValidationError('Unknown hair colour.');
    let text = `HAIR COLOUR: Main colour ${colourText(main)}. Technique: ${technique.name}. ${technique.prompt}`;
    if (technique.secondary) {
      const accent = c.accentId === CUSTOM ? { name: describeHex(hex(c.accentHex, 'accent colour')), hex: hex(c.accentHex, 'accent colour') }
        : HAIR_COLOUR_BY_ID[c.accentId];
      if (!accent) throw new ValidationError('Unknown accent colour.');
      text += ` Accent colour: ${colourText(accent)}.`;
      const hi = num(c.highlightIntensity ?? 50, 0, 100, 'highlight intensity');
      text += ` Accent visibility: ${hi < 34 ? 'subtle' : hi < 67 ? 'moderate' : 'strong and very visible'}.`;
      const placement = PLACEMENTS.find((p) => p.id === c.placement);
      if (!placement) throw new ValidationError('Unknown placement.');
      if (placement.id !== 'all-over') text += ` Concentrate the accent colour ${placement.name.toLowerCase()}.`;
    }
    const brightness = num(c.brightness ?? 0, -50, 50, 'brightness');
    const intensity = num(c.intensity ?? 70, 0, 100, 'intensity');
    const saturation = num(c.saturation ?? 0, -50, 50, 'saturation');
    const root = num(c.rootDarkness ?? 0, 0, 100, 'root darkness');
    if (brightness) text += ` Make the colour ${Math.abs(brightness) > 25 ? 'noticeably' : 'slightly'} ${brightness > 0 ? 'lighter/brighter' : 'darker'}.`;
    text += ` Colour strength: ${intensity < 34 ? 'soft, semi-transparent tint that lets the natural colour show through' : intensity < 67 ? 'balanced, natural-looking' : 'rich, fully saturated, opaque'}.`;
    if (saturation) text += ` ${saturation > 0 ? 'More vivid' : 'More muted'} saturation.`;
    if (root) text += ` Add ${root < 40 ? 'slightly' : 'clearly'} darker roots blending into the colour.`;
    changes.push(text);
    summary.hairColour = `${main.name}${technique.id !== 'full' ? ` · ${technique.name}` : ''}`;
  }

  // ---- Facial hair (men only)
  if (gender === 'men') {
    if (look.beard === NONE) changes.push('BEARD: Remove the beard completely — clean-shaven jaw, cheeks and chin with natural skin.');
    else if (look.beard !== KEEP) {
      if (!BEARD_STYLES.some((b) => b.id === look.beard)) throw new ValidationError('Unknown beard style.');
      changes.push(`BEARD: Give him ${BEARD_DESCRIPTIONS[look.beard]}.`);
    }
    if (look.moustache === NONE) changes.push('MOUSTACHE: Remove the moustache — clean-shaven upper lip.');
    else if (look.moustache !== KEEP) {
      if (!MOUSTACHE_STYLES.some((m) => m.id === look.moustache)) throw new ValidationError('Unknown moustache style.');
      changes.push(`MOUSTACHE: Give him ${MOUSTACHE_DESCRIPTIONS[look.moustache]}.`);
    }
    for (const [key, label] of [['beard', 'beard'], ['moustache', 'moustache'], ['sideburns', 'sideburns']]) {
      const col = resolveColour(look[`${key}Colour`] ?? KEEP, look[`${key}CustomHex`], FACIAL_HAIR_COLOURS, `${label} colour`);
      if (col) changes.push(`${label.toUpperCase()} COLOUR: Colour only the ${label} ${colourText(col)}.`);
    }
  }
  const brow = resolveColour(look.eyebrowColour ?? KEEP, look.eyebrowCustomHex, EYEBROW_COLOURS, 'eyebrow colour');
  if (brow) changes.push(`EYEBROW COLOUR: Tint the eyebrows ${colourText(brow)}. Keep their exact shape, thickness and position natural.`);

  if (!changes.length) throw new ValidationError('Choose at least one change (hairstyle, colour or facial hair) before generating.');

  const prompt = [
    `Edit this photograph of a ${person}. This is a photo edit, not a new image: the output must look like the same original photograph of the same real person, taken at the same moment, with ONLY the following changes applied:`,
    '',
    ...changes.map((t, i) => `${i + 1}. ${t}`),
    '',
    'STRICT RULES:',
    '- Change only the scalp hair' + (gender === 'men' ? ', beard, moustache, sideburns' : '') + ' and eyebrow regions as listed above. Anything not listed stays exactly as it is.',
    '- Preserve the person\'s identity exactly: same face, facial structure, eyes, nose, lips, ears, skin tone, skin texture, age, expression and head pose.',
    '- Preserve clothing, accessories, background, framing, camera angle, image composition and resolution.',
    '- Do not apply colour to the skin, face, clothing or background — hair colour applies to hair strands only.',
    '- Hair must look physically real: natural hairline, individual strands, realistic texture and shine, consistent with the photo\'s existing lighting direction, shadows and white balance.',
    '- Follow the named hairstyle precisely. No stickers, wigs, cartoon or painterly effects, filters or text.',
    '- Photorealistic result.',
  ].join('\n');
  return { prompt, summary };
}
