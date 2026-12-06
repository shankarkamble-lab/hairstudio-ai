// HairStudio AI — hairstyle catalogue.
//
// This file is shared by the React frontend AND the Node backend (the backend
// uses it to validate selections and build the AI prompt), so keep it plain JS.
//
// TO ADD A HAIRSTYLE: add its name to a group's `styles` array below and add a
// one-line visual description to DESCRIPTIONS. Everything else (id, tags,
// filters, prompt text, card art) is derived automatically. To add a real
// reference photo, see src/data/referenceImages.js.

export const HAIRSTYLE_GROUPS = [
  // ---------------------------------------------------------------- MEN
  {
    gender: 'men', category: 'Fade Haircuts', length: 'short', texture: 'straight',
    styles: ['Low Fade', 'Mid Fade', 'High Fade', 'Skin Fade', 'Bald Fade', 'Drop Fade', 'Burst Fade', 'Temple Fade',
      'Shadow Fade', 'Taper Fade', 'Low Taper Fade', 'Mid Taper Fade', 'High Taper Fade', 'Scissor Fade', 'High Skin Fade'],
  },
  {
    gender: 'men', category: 'Short Hairstyles', length: 'short', texture: 'straight',
    styles: ['Buzz Cut', 'Crew Cut', 'French Crop', 'Textured Crop', 'Caesar Cut', 'Ivy League', 'Butch Cut',
      'Regulation Cut', 'Short Quiff', 'Short Spiky Hair', 'Short Fringe', 'Short Side Part', 'Short Comb Over'],
  },
  {
    gender: 'men', category: 'Medium Hairstyles', length: 'medium', texture: 'straight',
    styles: ['Messy Top', 'Messy Fringe', 'Textured Quiff', 'Classic Quiff', 'Modern Pompadour', 'Side Swept Hair',
      'Middle Part', 'Curtains Hairstyle', 'Bro Flow', 'Slick Back', 'Modern Mullet', 'Wolf Cut', 'Shag Haircut',
      'Layered Medium Hair', 'Two Block Haircut', 'Korean Two Block', 'Textured Middle Part'],
  },
  {
    gender: 'men', category: 'Long Hairstyles', length: 'long', texture: 'straight',
    styles: ['Long Layers', 'Man Bun', 'Top Knot', 'Ponytail', 'Shoulder-Length Hair', 'Long Curly Hair',
      'Long Wavy Hair', 'Long Straight Hair', 'Surfer Hair', 'Long Shag'],
  },
  {
    gender: 'men', category: 'Curly Hairstyles', length: 'medium', texture: 'curly',
    styles: ['Short Curly Top', 'Curly Fade', 'Curly Taper', 'Curly Fringe', 'Curly Undercut', 'Medium Curly Hair',
      'Long Curly Hair', 'Curly Mohawk', 'Curly Mullet', 'Natural Afro', 'Tapered Afro', 'High Top Afro', 'Twist Out',
      'Sponge Curls', 'Coiled Curls'],
  },
  {
    gender: 'men', category: 'Wavy Hairstyles', length: 'medium', texture: 'wavy',
    styles: ['Short Wavy Hair', 'Medium Wavy Hair', 'Long Wavy Hair', 'Wavy Fringe', 'Wavy Middle Part', 'Wavy Curtains',
      'Wavy Quiff', 'Wavy Bro Flow', 'Beach Waves', 'Textured Waves'],
  },
  {
    gender: 'men', category: 'Classic Hairstyles', length: 'short', texture: 'straight',
    styles: ['Classic Side Part', 'Slick Back', 'Classic Pompadour', 'Comb Over', 'Flat Top', 'Military Cut', 'Side Swept',
      'Classic Taper', 'Gentleman Haircut', 'Ducktail'],
  },
  {
    gender: 'men', category: 'Modern and Trending', length: 'short', texture: 'straight',
    styles: ['Edgar Cut', 'Wolf Cut', 'Modern Mullet', 'Burst Fade Mullet', 'Textured Fringe', 'Messy Top Fade',
      'Korean Two Block', 'Low Taper with Curls', 'Middle Part Flow', 'Modern Shag', 'Broccoli Haircut', 'Blowout Taper',
      'Textured French Crop', 'Modern Undercut', 'Spiky Textured Crop'],
  },
  // -------------------------------------------------------------- WOMEN
  {
    gender: 'women', category: 'Short Hairstyles', length: 'short', texture: 'straight',
    styles: ['Pixie Cut', 'Bob Cut', 'Blunt Bob', 'French Bob', 'Italian Bob', 'Short Layered Bob', 'Asymmetrical Bob',
      'Inverted Bob', 'A-Line Bob', 'Bixie Cut', 'Short Shag', 'Short Wolf Cut', 'Curly Bob', 'Wavy Bob', 'Textured Pixie'],
  },
  {
    gender: 'women', category: 'Medium Hairstyles', length: 'medium', texture: 'straight',
    styles: ['Shoulder-Length Layers', 'Butterfly Cut', 'Medium Wolf Cut', 'Medium Shag', 'Layered Lob', 'Blunt Lob',
      'Curtain Bangs', 'Side-Swept Layers', 'Feather Cut', 'U-Cut', 'V-Cut', 'Face-Framing Layers', 'Medium Curly Layers',
      'Medium Wavy Layers', 'Korean Layered Haircut'],
  },
  {
    gender: 'women', category: 'Long Hairstyles', length: 'long', texture: 'straight',
    styles: ['Long Straight Hair', 'Long Layered Hair', 'Butterfly Layers', 'V-Cut Long Hair', 'U-Cut Long Hair',
      'Long Feather Cut', 'Long Wolf Cut', 'Long Shag', 'Long Curtain Bangs', 'Long Face-Framing Layers',
      'Long Curly Layers', 'Long Wavy Hair', 'Mermaid Hair', 'Long Step Cut', 'Long Straight Fringe'],
  },
  {
    gender: 'women', category: 'Curly Hairstyles', length: 'medium', texture: 'curly',
    styles: ['Short Curly Bob', 'Medium Curly Layers', 'Long Curly Hair', 'Curly Shag', 'Curly Wolf Cut', 'Curly Pixie',
      'Curly Bangs', 'Layered Curly Hair', 'Natural Afro', 'Rounded Afro', 'Curly Fringe', 'Voluminous Curls'],
  },
  {
    gender: 'women', category: 'Wavy Hairstyles', length: 'medium', texture: 'wavy',
    styles: ['Beach Waves', 'Loose Waves', 'Soft Waves', 'Hollywood Waves', 'Wavy Bob', 'Wavy Lob', 'Wavy Layers',
      'Wavy Shag', 'Wavy Wolf Cut', 'Long Beach Waves'],
  },
  {
    gender: 'women', category: 'Bangs and Fringe', length: 'medium', texture: 'straight',
    styles: ['Curtain Bangs', 'Wispy Bangs', 'Blunt Bangs', 'Side Bangs', 'Bottleneck Bangs', 'Micro Bangs', 'Korean Bangs',
      'Birkin Bangs', 'Feathered Fringe', 'Curly Bangs'],
  },
  {
    gender: 'women', category: 'Braided Hairstyles', length: 'long', texture: 'straight',
    styles: ['French Braid', 'Dutch Braid', 'Fishtail Braid', 'Box Braids', 'Cornrows', 'Waterfall Braid', 'Crown Braid',
      'Side Braid', 'French Braided Ponytail', 'Braided Bun'],
  },
  {
    gender: 'women', category: 'Updos and Tied', length: 'long', texture: 'straight',
    styles: ['High Ponytail', 'Low Ponytail', 'Messy Bun', 'Sleek Bun', 'French Twist', 'High Bun', 'Low Bun',
      'Half-Up Half-Down', 'Space Buns', 'Claw Clip Updo'],
  },
];

// Visual descriptions. These are sent to the AI model, so they describe what the
// hair should LOOK like, precisely. Keyed by style name (shared across genders).
export const DESCRIPTIONS = {
  // Fades
  'Low Fade': 'sides and back fade gradually from short to skin starting just above the ears, with a textured top about 5–7 cm long',
  'Mid Fade': 'fade begins at the temple line midway up the head, blending from skin to a few centimetres, top left 5–7 cm and styled forward',
  'High Fade': 'sharp fade starting high near the top of the head, sides nearly bald, with a short contrasting top',
  'Skin Fade': 'sides and back shaved down to bare skin at the bottom, blending seamlessly upward into a short top',
  'Bald Fade': 'sides taken completely to bare skin low and blended up quickly into a short neat top',
  'Drop Fade': 'fade line curves down behind the ear toward the nape, creating an arc, with a textured top',
  'Burst Fade': 'semicircular fade radiating around the ear only, longer hair kept at the back and on top',
  'Temple Fade': 'subtle fade only at the temples and sideburns, rest of the hair kept at an even short length',
  'Shadow Fade': 'soft fade that never reaches skin, a dark shadowy blend from very short to short on the sides',
  'Taper Fade': 'hair gradually shortens down the sides and neckline only at the edges, natural outline, short top',
  'Low Taper Fade': 'very low taper only at the sideburns and nape, sides otherwise kept fuller, textured top',
  'Mid Taper Fade': 'taper beginning mid-height at the sides and nape with a clean natural outline and medium-short top',
  'High Taper Fade': 'taper starting high on the sides while keeping the hairline shape, short neat top',
  'Scissor Fade': 'soft scissor-cut graduation on the sides with no clippered skin, natural and slightly longer',
  'High Skin Fade': 'skin fade taken high up the head so the sides are bare, short cropped top',
  // Men short
  'Buzz Cut': 'very short uniform clipper cut all over the head, about 3–6 mm',
  'Crew Cut': 'short tapered sides with slightly longer top (2–4 cm) brushed up and back at the front',
  'French Crop': 'short sides with a cropped top pushed forward into a short straight blunt fringe',
  'Textured Crop': 'short sides with a choppy, piecey cropped top pushed forward, matte texture',
  'Caesar Cut': 'short even length all over with a short straight horizontal fringe combed forward',
  'Ivy League': 'short tapered sides, top long enough to side part and sweep across neatly',
  'Butch Cut': 'short even clipper cut slightly longer than a buzz cut, rounded shape',
  'Regulation Cut': 'tapered short sides with a short top neatly side-parted, military-neat',
  'Short Quiff': 'short sides with the front hair lifted up and back into a small quiff',
  'Short Spiky Hair': 'short hair styled up into defined textured spikes all over the top',
  'Short Fringe': 'short sides with the top brushed forward into a short soft fringe',
  'Short Side Part': 'short neat cut with a defined side part and top combed to the side',
  'Short Comb Over': 'short sides with a defined part and the top combed across to one side',
  // Men medium
  'Messy Top': 'short sides with a longer tousled, messy textured top',
  'Messy Fringe': 'medium-length top tousled forward into a loose messy fringe over the forehead',
  'Textured Quiff': 'shorter sides with a voluminous textured quiff swept up and back at the front',
  'Classic Quiff': 'neat high quiff with smooth volume brushed up and back, tidy shorter sides',
  'Modern Pompadour': 'tall smooth pompadour swept up and back with faded or short sides',
  'Side Swept Hair': 'medium-length hair swept to one side across the forehead',
  'Middle Part': 'medium-length hair parted down the centre and falling to each side',
  'Curtains Hairstyle': 'centre-parted medium hair framing the face like curtains, ends around the cheekbones',
  'Bro Flow': 'medium-long hair swept back from the face and flowing behind the ears to the collar',
  'Slick Back': 'hair combed straight back from the forehead with a smooth glossy finish',
  'Modern Mullet': 'short textured front and sides with noticeably longer hair at the back neckline',
  'Wolf Cut': 'shaggy choppy layers with volume on the crown, curtain fringe and longer wispy back',
  'Shag Haircut': 'heavily layered choppy cut with feathered ends and messy fringe',
  'Layered Medium Hair': 'medium-length hair cut in soft layers with natural movement',
  'Two Block Haircut': 'disconnected cut: short undercut sides with longer top falling over them',
  'Korean Two Block': 'Korean-style two block: short undercut sides, longer soft top with a forward or curtain fringe',
  'Textured Middle Part': 'textured, piecey medium hair with a centre part and loose movement',
  // Men long
  'Long Layers': 'long hair past the shoulders with soft layers throughout',
  'Man Bun': 'long hair gathered back and tied into a bun at the crown or back of the head',
  'Top Knot': 'hair tied into a small knot on top of the head, sides often shorter',
  'Ponytail': 'long hair pulled back and tied into a low ponytail',
  'Shoulder-Length Hair': 'hair grown evenly to shoulder length, loose and natural',
  'Long Curly Hair': 'long defined curls falling past the shoulders with volume',
  'Long Wavy Hair': 'long hair with natural loose waves past the shoulders',
  'Long Straight Hair': 'long sleek straight hair falling past the shoulders',
  'Surfer Hair': 'medium-long tousled beachy hair with sun-kissed texture, pushed back loosely',
  'Long Shag': 'long hair with choppy shaggy layers and a feathered fringe',
  // Men curly
  'Short Curly Top': 'short sides with tight defined curls on top',
  'Curly Fade': 'faded sides with a full curly top',
  'Curly Taper': 'tapered sides and neckline with curls left longer on top',
  'Curly Fringe': 'curls falling forward onto the forehead as a fringe',
  'Curly Undercut': 'short undercut sides with long curly top',
  'Medium Curly Hair': 'medium-length defined curls all over with volume',
  'Curly Mohawk': 'shaved or faded sides with a strip of curls along the centre of the head',
  'Curly Mullet': 'short curly front and sides with longer curls at the back',
  'Natural Afro': 'full rounded natural afro with even volume all around',
  'Tapered Afro': 'afro on top with sides and back tapered shorter',
  'High Top Afro': 'tall flat-topped afro standing high on top with short sides',
  'Twist Out': 'defined twisted curl pattern created from two-strand twists',
  'Sponge Curls': 'short twisty coils created with a sponge, even across the top',
  'Coiled Curls': 'tight springy coils with defined pattern',
  // Men wavy
  'Short Wavy Hair': 'short hair with natural soft waves on top',
  'Medium Wavy Hair': 'medium-length hair with natural loose waves',
  'Wavy Fringe': 'wavy hair falling forward into a fringe',
  'Wavy Middle Part': 'wavy medium hair parted in the centre',
  'Wavy Curtains': 'centre-parted wavy curtain hairstyle framing the face',
  'Wavy Quiff': 'wavy hair lifted at the front into a textured quiff',
  'Wavy Bro Flow': 'wavy medium-long hair swept back to the collar',
  'Beach Waves': 'loose tousled beachy waves with a relaxed undone texture',
  'Textured Waves': 'piecey defined waves with matte texture',
  // Men classic
  'Classic Side Part': 'neat side-parted cut with tapered sides and top combed smoothly across',
  'Classic Pompadour': 'tall smooth pompadour with glossy finish and short tapered sides',
  'Comb Over': 'hair parted on one side and combed neatly over the top',
  'Flat Top': 'top hair cut flat and level, standing up, short sides',
  'Military Cut': 'very short high-and-tight military cut',
  'Side Swept': 'hair swept neatly to one side',
  'Classic Taper': 'traditional taper with gradually shorter sides and a neat combed top',
  'Gentleman Haircut': 'polished short side part with natural taper, tidy and professional',
  'Ducktail': 'sides combed back to meet at the back of the head, retro 1950s shape',
  // Men trending
  'Edgar Cut': 'straight blunt horizontal fringe line with high fade or taper sides',
  'Burst Fade Mullet': 'burst fade around the ears with a longer mullet at the back',
  'Textured Fringe': 'choppy textured fringe pushed forward with short sides',
  'Messy Top Fade': 'faded sides with a messy, tousled textured top',
  'Low Taper with Curls': 'low taper at the edges with a full curly top',
  'Middle Part Flow': 'centre-parted medium-long flowing hair pushed back behind the ears',
  'Modern Shag': 'modern layered shag with choppy texture and face-framing fringe',
  'Broccoli Haircut': 'tight faded sides with a dense permed curly top resembling broccoli florets',
  'Blowout Taper': 'blown-out voluminous top with tapered sides',
  'Textured French Crop': 'French crop with choppy, piecey texture and short fringe',
  'Modern Undercut': 'shaved or very short sides disconnected from a longer styled top',
  'Spiky Textured Crop': 'textured crop styled into short messy spikes',
  // Women short
  'Pixie Cut': 'very short cropped cut, short at the back and sides, slightly longer on top',
  'Bob Cut': 'classic chin-length bob with even ends',
  'Blunt Bob': 'one-length bob with a sharp blunt hemline at chin length',
  'French Bob': 'short jaw-length bob with a soft blunt fringe and slightly tousled finish',
  'Italian Bob': 'chunky jaw-to-chin-length bob with full voluminous ends',
  'Short Layered Bob': 'chin-length bob with soft layers adding movement',
  'Asymmetrical Bob': 'bob noticeably longer on one side than the other',
  'Inverted Bob': 'bob stacked shorter at the back and angled longer toward the front',
  'A-Line Bob': 'bob angled so the front is longer than the back, sleek A-line shape',
  'Bixie Cut': 'cross between a bob and a pixie, short with soft longer layers',
  'Short Shag': 'short choppy layered shag with fringe',
  'Short Wolf Cut': 'short wolf cut with volume at the crown and shaggy layered ends',
  'Curly Bob': 'chin-length bob with defined curls',
  'Wavy Bob': 'chin-length bob with soft natural waves',
  'Textured Pixie': 'pixie with choppy piecey texture on top',
  // Women medium
  'Shoulder-Length Layers': 'hair at shoulder length with soft layers throughout',
  'Butterfly Cut': 'voluminous layered cut with short face-framing layers and longer lengths, blown-out',
  'Medium Wolf Cut': 'shoulder-length wolf cut with crown volume and choppy layers',
  'Medium Shag': 'shoulder-length shag with choppy layers and curtain fringe',
  'Layered Lob': 'long bob just above the shoulders with layers',
  'Blunt Lob': 'one-length long bob with a blunt hemline above the shoulders',
  'Curtain Bangs': 'centre-parted bangs sweeping to both sides, framing the eyes and cheekbones',
  'Side-Swept Layers': 'layered hair swept to one side',
  'Feather Cut': 'soft feathered layers flicking away from the face',
  'U-Cut': 'layers cut so the back hemline forms a gentle U shape',
  'V-Cut': 'layers cut so the back hemline forms a V point',
  'Face-Framing Layers': 'shorter layers around the face blending into longer lengths',
  'Medium Curly Layers': 'shoulder-length layered curls with defined pattern',
  'Medium Wavy Layers': 'shoulder-length layered waves',
  'Korean Layered Haircut': 'soft Korean-style layers with gentle C-curl ends and see-through fringe',
  // Women long
  'Long Layered Hair': 'long hair with layers creating movement and bounce',
  'Butterfly Layers': 'long hair with short face-framing butterfly layers and volume',
  'V-Cut Long Hair': 'long hair with a V-shaped back hemline',
  'U-Cut Long Hair': 'long hair with a U-shaped back hemline',
  'Long Feather Cut': 'long hair with feathered layers flicking outward',
  'Long Wolf Cut': 'long wolf cut with shaggy layers and curtain fringe',
  'Long Curtain Bangs': 'long hair with centre-parted curtain bangs',
  'Long Face-Framing Layers': 'long hair with face-framing layers starting at the cheekbones',
  'Long Curly Layers': 'long layered curls',
  'Mermaid Hair': 'very long flowing hair with soft mermaid waves',
  'Long Step Cut': 'long hair cut in distinct visible steps of layers',
  'Long Straight Fringe': 'long straight hair with a full straight fringe',
  // Women curly
  'Short Curly Bob': 'short curly bob above the chin',
  'Curly Shag': 'shag cut on curly hair with curly fringe',
  'Curly Wolf Cut': 'curly wolf cut with crown volume and curly layers',
  'Curly Pixie': 'short curly pixie',
  'Curly Bangs': 'curls cut into a fringe across the forehead',
  'Layered Curly Hair': 'curly hair with layers for shape and volume',
  'Rounded Afro': 'perfectly rounded full afro',
  'Voluminous Curls': 'big voluminous bouncy curls',
  // Women wavy
  'Loose Waves': 'loose relaxed waves',
  'Soft Waves': 'soft gentle waves',
  'Hollywood Waves': 'glamorous glossy vintage Hollywood S-waves with a deep side part',
  'Wavy Lob': 'long bob with natural waves',
  'Wavy Layers': 'layered hair with waves',
  'Wavy Shag': 'shag haircut with waves',
  'Wavy Wolf Cut': 'wolf cut with waves',
  'Long Beach Waves': 'long beachy tousled waves',
  // Bangs
  'Wispy Bangs': 'light, thin see-through bangs',
  'Blunt Bangs': 'heavy straight-across blunt bangs at the brow',
  'Side Bangs': 'bangs swept to one side across the forehead',
  'Bottleneck Bangs': 'bangs shorter in the centre widening at the sides like a bottle neck',
  'Micro Bangs': 'very short bangs well above the eyebrows',
  'Korean Bangs': 'soft wispy see-through Korean-style bangs',
  'Birkin Bangs': 'full eyelash-grazing 1970s-style bangs with soft edges',
  'Feathered Fringe': 'soft feathered fringe flicking outward',
  // Braids
  'French Braid': 'single French braid starting at the crown down the back',
  'Dutch Braid': 'raised inside-out Dutch braid from the hairline',
  'Fishtail Braid': 'fishtail braid with fine interwoven sections',
  'Box Braids': 'individual square-parted box braids, long',
  'Cornrows': 'neat cornrows braided close to the scalp front to back',
  'Waterfall Braid': 'horizontal waterfall braid around the head with loose hair falling through',
  'Crown Braid': 'braid wrapped around the head like a crown',
  'Side Braid': 'loose braid draped over one shoulder',
  'French Braided Ponytail': 'French braid from the hairline leading into a ponytail',
  'Braided Bun': 'braid wrapped into a bun',
  // Updos
  'High Ponytail': 'sleek ponytail tied high on the crown',
  'Low Ponytail': 'neat ponytail tied low at the nape',
  'Messy Bun': 'loose messy bun with face-framing strands',
  'Sleek Bun': 'tight smooth polished bun',
  'French Twist': 'elegant vertical French twist updo',
  'High Bun': 'bun tied high on top of the head',
  'Low Bun': 'neat bun at the nape',
  'Half-Up Half-Down': 'top section tied back while the rest falls loose',
  'Space Buns': 'two small buns on each side of the top of the head',
  'Claw Clip Updo': 'hair twisted up and secured with a claw clip, loose ends',
};

const TRENDING = new Set(['Butterfly Cut', 'Butterfly Layers', 'Wolf Cut', 'Medium Wolf Cut', 'Long Wolf Cut', 'Short Wolf Cut',
  'Bixie Cut', 'Curtain Bangs', 'Italian Bob', 'French Bob', 'Mermaid Hair', 'Claw Clip Updo', 'Birkin Bangs',
  'Korean Bangs', 'Bottleneck Bangs', 'Micro Bangs', 'Korean Layered Haircut', 'Curly Wolf Cut', 'Wavy Wolf Cut',
  'Textured Middle Part', 'Korean Two Block', 'Modern Mullet', 'Curtains Hairstyle']);
const POPULAR = new Set(['Low Fade', 'Mid Fade', 'Skin Fade', 'Taper Fade', 'Textured Crop', 'French Crop', 'Buzz Cut',
  'Messy Top Fade', 'Classic Side Part', 'Slick Back', 'Middle Part', 'Wolf Cut', 'Modern Mullet', 'Man Bun',
  'Pixie Cut', 'Bob Cut', 'Butterfly Cut', 'Curtain Bangs', 'Long Layered Hair', 'Beach Waves', 'Face-Framing Layers',
  'Box Braids', 'Messy Bun', 'Half-Up Half-Down', 'Natural Afro', 'Layered Lob']);
const NEW = new Set(['Edgar Cut', 'Broccoli Haircut', 'Blowout Taper', 'Burst Fade Mullet', 'Low Taper with Curls',
  'Bixie Cut', 'Bottleneck Bangs', 'Micro Bangs', 'Italian Bob', 'Mermaid Hair', 'Claw Clip Updo', 'Butterfly Layers']);
const FORMAL = /side part|slick|sleek|pompadour|gentleman|ivy|regulation|comb over|classic|french twist|hollywood|low bun|blunt bob|a-line|low ponytail|crown braid|chignon|taper$|crew/i;
const CASUAL_ONLY = /messy|beach|surfer|bro flow|space buns|claw clip|shag|mullet|wolf|spiky|broccoli|top knot|twist out/i;

export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function deriveTexture(name, fallback) {
  if (/curl|afro|twist|coil|sponge|broccoli/i.test(name)) return 'curly';
  if (/wav|beach|surfer|mermaid|hollywood/i.test(name)) return 'wavy';
  return fallback;
}
function deriveLength(name, fallback) {
  if (/^long|long hair|man bun|ponytail|mermaid|box braids/i.test(name)) return 'long';
  if (/^short|pixie|buzz|crop|fade|military|crew|caesar|butch|bob\b|bob$|micro/i.test(name) && !/lob/i.test(name)) return 'short';
  if (/medium|shoulder|lob/i.test(name)) return 'medium';
  return fallback;
}

function buildCatalogue() {
  const byKey = new Map();
  for (const group of HAIRSTYLE_GROUPS) {
    for (const name of group.styles) {
      const key = `${group.gender}:${name}`;
      if (byKey.has(key)) { byKey.get(key).categories.push(group.category); continue; }
      const texture = deriveTexture(name, group.texture);
      const length = deriveLength(name, group.length);
      const tags = new Set([group.gender, length, texture]);
      if (/fade/i.test(name)) tags.add('fade');
      if (/taper/i.test(name)) tags.add('taper');
      if (group.category.startsWith('Classic') || /classic|hollywood|french twist|bob cut|blunt bob/i.test(name)) tags.add('classic');
      if (group.category.startsWith('Modern') || TRENDING.has(name)) { tags.add('modern'); tags.add('trending'); }
      if (/undercut|two block|crop|textured|butterfly|bixie|lob/i.test(name)) tags.add('modern');
      if (texture !== 'straight' || /natural|afro|shoulder-length|layers?$/i.test(name)) tags.add('natural');
      if (FORMAL.test(name)) tags.add('formal');
      if (!FORMAL.test(name) || CASUAL_ONLY.test(name)) tags.add('casual');
      const id = `${group.gender === 'men' ? 'm' : 'w'}-${slugify(name)}`;
      byKey.set(key, {
        id, name, gender: group.gender, categories: [group.category], length, texture,
        tags: [...tags],
        popular: POPULAR.has(name), isNew: NEW.has(name),
        description: DESCRIPTIONS[name] || `${length} ${texture} ${name.toLowerCase()} hairstyle`,
      });
    }
  }
  return [...byKey.values()];
}

export const HAIRSTYLES = buildCatalogue();
export const HAIRSTYLE_BY_ID = Object.fromEntries(HAIRSTYLES.map((h) => [h.id, h]));
export const CATEGORIES = {
  men: [...new Set(HAIRSTYLE_GROUPS.filter((g) => g.gender === 'men').map((g) => g.category))],
  women: [...new Set(HAIRSTYLE_GROUPS.filter((g) => g.gender === 'women').map((g) => g.category))],
};
export const FILTERS = ['short', 'medium', 'long', 'curly', 'straight', 'wavy', 'fade', 'taper', 'classic', 'modern',
  'trending', 'natural', 'formal', 'casual'];
