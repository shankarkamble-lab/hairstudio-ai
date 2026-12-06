// Colour catalogue, colour techniques, facial-hair and eyebrow options.
// Shared by frontend and backend. Add entries freely — ids are derived from names.

import { slugify } from './hairstyles.js';

const group = (family, list) => list.map(([name, hex]) => ({ id: slugify(name), name, hex, family }));

export const HAIR_COLOURS = [
  ...group('Natural', [
    ['Natural Black', '#1c1a19'], ['Jet Black', '#0b0b0d'], ['Soft Black', '#2b2624'], ['Dark Brown', '#3b2a20'],
    ['Chocolate Brown', '#4a2f22'], ['Espresso Brown', '#2f1f17'], ['Chestnut Brown', '#6b3e26'], ['Medium Brown', '#5a3d2b'],
    ['Light Brown', '#8a6446'], ['Ash Brown', '#6e6056'], ['Golden Brown', '#8c5f2d'],
  ]),
  ...group('Blonde', [
    ['Dark Blonde', '#a07c4f'], ['Honey Blonde', '#c99a55'], ['Golden Blonde', '#d8ae62'], ['Ash Blonde', '#c2b49a'],
    ['Platinum Blonde', '#e9e3d4'], ['Champagne Blonde', '#e0cba0'], ['Strawberry Blonde', '#d59a6e'],
    ['Beige Blonde', '#d6c09c'], ['Pearl Blonde', '#ece4d6'], ['Icy Blonde', '#eef0ee'],
  ]),
  ...group('Red and Copper', [
    ['Burgundy', '#5e1a2b'], ['Wine Red', '#6d1f2e'], ['Cherry Red', '#9b1b2a'], ['Auburn', '#8a3b1f'], ['Copper', '#b5562a'],
    ['Ginger', '#c8662e'], ['Mahogany', '#5a2a22'], ['Rosewood', '#7a3e3e'], ['Dark Cherry', '#4c1420'],
  ]),
  ...group('Grey and Silver', [
    ['Natural Grey', '#9a9a98'], ['Silver Grey', '#bfc3c7'], ['Ash Grey', '#8f9294'], ['Platinum Silver', '#dcdfe2'],
    ['Charcoal Grey', '#4a4c4f'], ['White', '#f4f4f2'], ['Salt and Pepper', '#7b7b7b'],
  ]),
  ...group('Fashion', [
    ['Pastel Pink', '#f4b6c8'], ['Hot Pink', '#ff2e8b'], ['Lavender', '#b9a3e3'], ['Purple', '#7b2fbe'], ['Violet', '#8f3fd6'],
    ['Blue', '#2b6fdb'], ['Navy Blue', '#1d2d5c'], ['Teal', '#14807d'], ['Green', '#2f9a43'], ['Emerald Green', '#0d7a4f'],
    ['Turquoise', '#2bc2c2'], ['Pastel Peach', '#f7c3a3'], ['Rainbow', 'rainbow'],
  ]),
];
export const COLOUR_FAMILIES = ['Natural', 'Blonde', 'Red and Copper', 'Grey and Silver', 'Fashion'];
export const HAIR_COLOUR_BY_ID = Object.fromEntries(HAIR_COLOURS.map((c) => [c.id, c]));

// `secondary: true` means the technique uses a second colour (highlight/accent colour).
export const TECHNIQUES = [
  { id: 'full', name: 'Full Hair Colour', secondary: false, prompt: 'Colour all of the hair evenly from root to tip in the main colour.' },
  { id: 'highlights', name: 'Highlights', secondary: true, prompt: 'Keep the main colour as the base and add fine-to-medium lighter strands of the accent colour woven throughout.' },
  { id: 'lowlights', name: 'Lowlights', secondary: true, prompt: 'Keep the main colour as the base and weave in darker strands of the accent colour for depth.' },
  { id: 'balayage', name: 'Balayage', secondary: true, prompt: 'Hand-painted balayage: the main colour at the roots melting softly into the accent colour toward mid-lengths and ends, brighter around the face.' },
  { id: 'ombre', name: 'Ombre', secondary: true, prompt: 'Ombre: main colour at the roots gradually and evenly transitioning to the accent colour at the ends.' },
  { id: 'reverse-ombre', name: 'Reverse Ombre', secondary: true, prompt: 'Reverse ombre: lighter accent colour at the roots gradually darkening to the main colour at the ends.' },
  { id: 'money-piece', name: 'Money Piece Highlights', secondary: true, prompt: 'Two bold bright face-framing sections at the front hairline in the accent colour; rest of the hair in the main colour.' },
  { id: 'face-framing', name: 'Face-Framing Highlights', secondary: true, prompt: 'Accent-colour highlights concentrated on the strands framing the face.' },
  { id: 'babylights', name: 'Babylights', secondary: true, prompt: 'Very fine, subtle micro-highlights of the accent colour for a soft sun-kissed effect.' },
  { id: 'chunky', name: 'Chunky Highlights', secondary: true, prompt: 'Thick, bold, clearly visible chunky stripes of the accent colour.' },
  { id: 'peekaboo', name: 'Peekaboo Highlights', secondary: true, prompt: 'Accent colour placed only in the underneath layer so it peeks through when hair moves.' },
  { id: 'root-touch-up', name: 'Root Touch-Up', secondary: false, prompt: 'Make the roots match the main colour seamlessly with no visible regrowth.' },
  { id: 'shadow-roots', name: 'Shadow Roots', secondary: true, prompt: 'Darker accent colour at the roots (2–5 cm) softly blending into the main colour.' },
  { id: 'dip-dye', name: 'Dip Dye', secondary: true, prompt: 'Ends dipped in the accent colour with a fairly sharp line, the rest in the main colour.' },
  { id: 'two-tone', name: 'Two-Tone Hair', secondary: true, prompt: 'Top layer in the main colour and underneath layer in the accent colour.' },
  { id: 'split-dye', name: 'Split Dye', secondary: true, prompt: 'Hair split down the centre parting: one side main colour, other side accent colour.' },
  { id: 'coloured-tips', name: 'Coloured Hair Tips', secondary: true, prompt: 'Only the last few centimetres of the tips in the accent colour.' },
  { id: 'rainbow', name: 'Rainbow Hair', secondary: false, prompt: 'Multicolour rainbow hair with sections of red, orange, yellow, green, blue and purple blended together.' },
];
export const TECHNIQUE_BY_ID = Object.fromEntries(TECHNIQUES.map((t) => [t.id, t]));

export const PLACEMENTS = [
  { id: 'all-over', name: 'All over' }, { id: 'face-framing', name: 'Around the face' },
  { id: 'top-layer', name: 'Top layer' }, { id: 'underneath', name: 'Underneath' },
  { id: 'mid-to-ends', name: 'Mid-lengths to ends' }, { id: 'ends-only', name: 'Ends only' },
];

export const DEFAULT_COLOUR_SETTINGS = {
  keepNatural: true, colourId: 'dark-brown', customHex: '', technique: 'full', accentId: 'honey-blonde', accentHex: '',
  brightness: 0, intensity: 70, saturation: 0, highlightIntensity: 50, rootDarkness: 0, placement: 'all-over',
};

// ------------------------------------------------------------ Facial hair
export const BEARD_STYLES = [
  'Full Beard', 'Short Boxed Beard', 'Stubble', 'Heavy Stubble', 'Light Stubble', 'Goatee', 'Van Dyke', 'Circle Beard',
  'Balbo Beard', 'Anchor Beard', 'Garibaldi Beard', 'Ducktail Beard', 'Extended Goatee', 'Chin Strap', 'Hollywoodian Beard',
  'Corporate Beard',
].map((name) => ({ id: slugify(name), name }));

export const BEARD_DESCRIPTIONS = {
  'full-beard': 'a full thick beard covering cheeks, jaw, chin and neck line, neatly kept',
  'short-boxed-beard': 'a short neatly trimmed boxed beard with sharp cheek and neck lines',
  stubble: 'even medium stubble (about 3–4 days of growth)',
  'heavy-stubble': 'heavy dense stubble (about 1 week of growth)',
  'light-stubble': 'light 1–2 day stubble shadow',
  goatee: 'a goatee on the chin only, connected to a moustache',
  'van-dyke': 'a Van Dyke: pointed chin beard with a separate, unconnected moustache',
  'circle-beard': 'a circle beard: rounded goatee connected to the moustache around the mouth',
  'balbo-beard': 'a Balbo: chin beard extending along the jaw slightly with a separate floating moustache',
  'anchor-beard': 'an anchor beard: pointed chin beard tracing the jaw, with a pencil moustache, shaped like an anchor',
  'garibaldi-beard': 'a Garibaldi: wide, full, rounded beard up to 20 cm long',
  'ducktail-beard': 'a ducktail beard: full beard trimmed to a point at the chin',
  'extended-goatee': 'an extended goatee reaching along the jaw past the mouth corners',
  'chin-strap': 'a thin chin-strap beard following the jawline from ear to ear, no moustache',
  'hollywoodian-beard': 'a Hollywoodian: beard on the jaw and chin with moustache, no sideburn connection',
  'corporate-beard': 'a short, tidy, professional full beard about 1–2 cm long',
};

export const MOUSTACHE_STYLES = [
  'Chevron', 'Handlebar', 'Pencil Moustache', 'English Moustache', 'Walrus Moustache', 'Horseshoe Moustache',
  'Dali Moustache', 'Imperial Moustache', 'Natural Moustache', 'Short Moustache',
].map((name) => ({ id: slugify(name), name }));

export const MOUSTACHE_DESCRIPTIONS = {
  chevron: 'a thick chevron moustache covering the upper lip, shaped like an inverted V',
  handlebar: 'a handlebar moustache with long ends curled upward',
  'pencil-moustache': 'a very thin pencil moustache just above the lip line',
  'english-moustache': 'an English moustache: narrow, long and pulled to the sides, ends slightly pointed',
  'walrus-moustache': 'a big bushy walrus moustache that droops over the mouth',
  'horseshoe-moustache': 'a horseshoe moustache running down both sides of the mouth to the jawline',
  'dali-moustache': 'a Dali moustache: thin with long ends sharply waxed upward',
  'imperial-moustache': 'an imperial moustache: full with ends curling up onto the cheeks',
  'natural-moustache': 'a natural medium moustache, neatly trimmed',
  'short-moustache': 'a short, neatly trimmed moustache',
};

export const FACIAL_HAIR_COLOURS = [
  ['Jet Black', '#0b0b0d'], ['Natural Black', '#1c1a19'], ['Dark Brown', '#3b2a20'], ['Chocolate Brown', '#4a2f22'],
  ['Light Brown', '#8a6446'], ['Blonde', '#c9a46a'], ['Ginger', '#c8662e'], ['Auburn', '#8a3b1f'], ['Red', '#a3301f'],
  ['Grey', '#9a9a98'], ['Silver', '#c4c7ca'], ['White', '#f2f2f0'], ['Salt and Pepper', '#7b7b7b'],
].map(([name, hex]) => ({ id: slugify(name), name, hex }));

export const EYEBROW_COLOURS = [
  ['Black', '#141212'], ['Dark Brown', '#3b2a20'], ['Light Brown', '#8a6446'], ['Blonde', '#c9a46a'], ['Auburn', '#8a3b1f'],
  ['Grey', '#9a9a98'], ['Silver', '#c4c7ca'],
].map(([name, hex]) => ({ id: slugify(name), name, hex }));

export const KEEP = 'keep'; // sentinel: leave this feature exactly as in the photo
export const NONE = 'none'; // sentinel: remove (clean shaven)

export const DEFAULT_LOOK = {
  hairstyleId: KEEP,
  length: 'as-styled', texture: 'as-styled', volume: 'natural',
  colour: DEFAULT_COLOUR_SETTINGS,
  beard: KEEP, moustache: KEEP,
  beardColour: KEEP, moustacheColour: KEEP, sideburnsColour: KEEP, eyebrowColour: KEEP,
  beardCustomHex: '', moustacheCustomHex: '', sideburnsCustomHex: '', eyebrowCustomHex: '',
};
export const LENGTH_OPTIONS = [['as-styled', 'As styled'], ['shorter', 'A bit shorter'], ['longer', 'A bit longer']];
export const TEXTURE_OPTIONS = [['as-styled', 'As styled'], ['straight', 'Straight'], ['wavy', 'Wavy'], ['curly', 'Curly'], ['coily', 'Coily']];
export const VOLUME_OPTIONS = [['low', 'Low / sleek'], ['natural', 'Natural'], ['high', 'High volume']];
