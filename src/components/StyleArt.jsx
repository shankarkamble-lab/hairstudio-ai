// Illustrated reference art for each hairstyle, generated from the style's
// attributes (length, texture, fade, fringe, bun, braids…). Used whenever no
// reference photograph has been added in src/data/referenceImages.js.
import { memo } from 'react';

const has = (re, s) => re.test(s);

function features(style) {
  const n = style.name;
  return {
    length: style.length,
    texture: style.texture,
    fade: has(/fade|taper|undercut|two block|military|high top|mohawk|edgar|broccoli/i, n),
    high: has(/high|skin|bald|military|mohawk|edgar|broccoli/i, n),
    buzz: has(/buzz|butch|military|crew|regulation|caesar/i, n),
    fringe: has(/fringe|bang|french crop|caesar|edgar|messy fringe|bixie|french bob|korean/i, n),
    curtain: has(/curtain|middle part|wavy middle|korean two/i, n),
    blunt: has(/blunt|edgar|french crop|caesar|micro|birkin|long straight fringe/i, n),
    side: has(/side|comb over|ivy|gentleman|asymmetrical|hollywood|regulation/i, n),
    quiff: has(/quiff|pompadour|blowout|flat top|ducktail/i, n),
    slick: has(/slick|ducktail|sleek/i, n),
    spiky: has(/spiky|spike/i, n),
    mohawk: has(/mohawk/i, n),
    afro: has(/afro/i, n),
    highTop: has(/high top|flat top/i, n),
    bun: has(/bun|knot|french twist|claw clip/i, n) && !has(/space/i, n),
    topBun: has(/man bun|top knot|high bun|messy bun|braided bun/i, n),
    spaceBuns: has(/space buns/i, n),
    ponytail: has(/ponytail/i, n),
    braid: has(/braid|cornrow/i, n),
    boxBraids: has(/box braids/i, n),
    cornrows: has(/cornrows/i, n),
    mullet: has(/mullet/i, n),
    bob: has(/bob|lob/i, n),
    pixie: has(/pixie/i, n),
    halfUp: has(/half-up/i, n),
    vcut: has(/v-cut/i, n), ucut: has(/u-cut/i, n),
  };
}

function shade(hex, amt) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + amt * 255)));
  return `#${[f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

// Points around an ellipse for curly outlines.
function ring(cx, cy, rx, ry, from, to, count) {
  const pts = [];
  for (let i = 0; i <= count; i++) {
    const a = ((from + (to - from) * (i / count)) * Math.PI) / 180;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}

function StyleArt({ style, colour, accent, className, title }) {
  const f = features(style);
  const id = style.id.replace(/[^a-z0-9]/gi, '');
  const rainbow = colour === 'rainbow';
  const custom = !!colour;
  const base = rainbow ? '#8f3fd6' : colour || 'var(--art-hair)';
  const fill = rainbow ? `url(#rb-${id})` : base;
  const dark = custom ? shade(base, -0.12) : 'var(--art-hair-dark)';
  const light = custom ? shade(base, 0.18) : 'var(--art-hair-light)';
  const curly = f.texture === 'curly';
  const wavy = f.texture === 'wavy';
  const long = f.length === 'long', medium = f.length === 'medium';
  const tied = f.bun || f.ponytail || f.spaceBuns || (f.braid && !f.boxBraids);

  // ---------- back hair (behind the face)
  const back = [];
  if (f.afro) {
    back.push(<ellipse key="afro" cx="100" cy={f.highTop ? 70 : 82} rx={f.highTop ? 52 : 66} ry={f.highTop ? 62 : 62} fill={fill} />);
    ring(100, 82, 64, 60, 0, 360, 28).forEach(([x, y], i) => back.push(<circle key={`ac${i}`} cx={x} cy={y} r="9" fill={fill} />));
  } else if (!tied && !f.buzz && (long || medium || f.bob || f.mullet)) {
    const bottom = f.bob ? 138 : f.mullet ? 150 : long ? 205 : 140;
    const w = long ? 62 : 52;
    let d;
    if (wavy) {
      d =`M ${100 - w} 70 Q 100 10 ${100 + w} 70 L ${100 + w + 4} ${bottom * 0.55} Q ${100 + w - 6} ${bottom * 0.7} ${100 + w + 6} ${bottom * 0.85} Q ${100 + w} ${bottom} ${100 + w - 10} ${bottom} L ${100 - w + 10} ${bottom} Q ${100 - w} ${bottom} ${100 - w - 6} ${bottom * 0.85} Q ${100 - w + 6} ${bottom * 0.7} ${100 - w - 4} ${bottom * 0.55} Z`;
    } else {
      const vy = f.vcut ? 18 : f.ucut ? 8 : 0;
      d = `M ${100 - w} 72 Q 100 8 ${100 + w} 72 L ${100 + w + (long ? 4 : 0)} ${bottom} Q 100 ${bottom + vy * 2} ${100 - w - (long ? 4 : 0)} ${bottom} Z`;
      if (f.bob && /inverted|a-line|asymmetrical/i.test(style.name)) d = `M ${100 - w} 72 Q 100 8 ${100 + w} 72 L ${100 + w} ${bottom + 6} L ${100 - w} ${bottom - 10} Z`;
    }
    back.push(<path key="back" d={d} fill={fill} />);
    if (curly) ring(100, 70 + (bottom - 70) / 2, w + 2, (bottom - 40) / 2, 0, 360, 30).forEach(([x, y], i) => y > 60 && back.push(<circle key={`bc${i}`} cx={x} cy={y} r="8" fill={fill} />));
    if (f.boxBraids || (long && !curly && !wavy)) {
      for (let x = 100 - w + 8; x < 100 + w; x += f.boxBraids ? 7 : 14) back.push(<line key={`s${x}`} x1={x} y1="90" x2={x} y2={bottom - 4} stroke={dark} strokeWidth={f.boxBraids ? 3 : 1} opacity=".55" />);
    }
  }
  if (f.ponytail) {
    const high = /high/i.test(style.name);
    back.push(<path key="pony" d={`M 132 ${high ? 50 : 112} C 170 ${high ? 60 : 120} 160 170 140 205 C 150 165 148 ${high ? 90 : 135} 126 ${high ? 62 : 118} Z`} fill={fill} />);
    if (/braid/i.test(style.name)) for (let y = 120; y < 200; y += 12) back.push(<path key={`pb${y}`} d={`M ${146 - (y - 120) / 10} ${y} l 6 6 l -6 6`} stroke={dark} fill="none" strokeWidth="2" />);
  }
  if (f.bun && !f.topBun) back.push(<circle key="lbun" cx="136" cy="122" r="17" fill={fill} />);
  if (f.braid && !f.boxBraids && !f.cornrows && !f.ponytail && !/bun|crown/i.test(style.name)) {
    const side = /side/i.test(style.name);
    const x0 = side ? 140 : 100;
    for (let i = 0; i < 9; i++) back.push(<ellipse key={`br${i}`} cx={x0 + (i % 2 ? 5 : -5)} cy={110 + i * 11} rx="10" ry="8" fill={i % 2 ? fill : dark} />);
  }

  // ---------- front hair (cap with hairline, over the face)
  const front = [];
  const sideY = f.buzz || f.high ? 78 : f.fade ? 88 : 100;
  const top = f.buzz ? 44 : f.quiff ? 22 : f.highTop ? -2 : f.mohawk ? 30 : curly ? 32 : f.slick ? 40 : 36;
  const capW = f.buzz ? 40 : 43;
  if (f.mohawk) {
    front.push(<path key="cap" d="M 64 82 C 62 60 78 46 100 44 C 122 46 138 60 136 82 L 132 72 C 125 62 112 58 100 58 C 88 58 75 62 68 72 Z" fill={custom ? shade(base, 0.35) : 'var(--art-hair-light)'} opacity=".45" />);
    ring(100, 40, 12, 22, 180, 360, 9).forEach(([x, y], i) => front.push(<circle key={`m${i}`} cx={x} cy={y} r="9" fill={fill} />));
  } else if (!f.afro || f.highTop) {
    const cap = `M ${100 - capW} ${sideY} C ${100 - capW - 3} ${top + 18} ${100 - 25} ${top} 100 ${top} C ${125} ${top} ${100 + capW + 3} ${top + 18} ${100 + capW} ${sideY} L ${100 + capW - 5} ${sideY} C ${132} 72 ${118} 62 100 62 C 82 62 68 72 ${100 - capW + 5} ${sideY} Z`;
    front.push(<path key="cap" d={cap} fill={fill} />);
    if (f.highTop) front.push(<rect key="ht" x="62" y="-4" width="76" height="46" rx="8" fill={fill} />);
    if (f.fade) {
      front.push(<path key="fadeL" d={`M ${100 - capW} ${sideY - 4} L ${100 - capW - 1} ${f.high ? 112 : 105} L ${100 - capW + 6} ${f.high ? 112 : 105} Z`} fill={dark} opacity=".25" />);
      front.push(<path key="fadeR" d={`M ${100 + capW} ${sideY - 4} L ${100 + capW + 1} ${f.high ? 112 : 105} L ${100 + capW - 6} ${f.high ? 112 : 105} Z`} fill={dark} opacity=".25" />);
    }
    if (curly && !f.buzz) ring(100, top + 34, capW + 2, 34, 190, 350, 13).forEach(([x, y], i) => front.push(<circle key={`cc${i}`} cx={x} cy={y} r={f.length === 'short' ? 7 : 9} fill={fill} />));
    if (f.spiky) for (let i = 0; i < 7; i++) front.push(<path key={`sp${i}`} d={`M ${68 + i * 10} ${top + 14} l 5 -16 l 5 16 Z`} fill={fill} />);
    if (f.quiff) front.push(<path key="q" d={`M 70 ${top + 20} C 72 ${top - 6} 120 ${top - 10} 134 ${top + 16} C 118 ${top + 6} 92 ${top + 8} 70 ${top + 20} Z`} fill={light} opacity=".7" />);
    if (f.slick) for (let i = 0; i < 5; i++) front.push(<path key={`sl${i}`} d={`M ${76 + i * 12} 62 Q ${80 + i * 10} ${top + 10} ${96 + i * 4} ${top + 2}`} stroke={light} strokeWidth="1.4" fill="none" opacity=".6" />);
    if (f.side && !f.slick) front.push(<path key="part" d={`M 78 ${top + 8} L 76 62`} stroke={dark} strokeWidth="2" opacity=".6" />);
    if (f.cornrows) for (let x = 70; x <= 130; x += 10) front.push(<path key={`cr${x}`} d={`M ${x} 64 Q ${100 + (x - 100) * 0.6} ${top + 4} 100 ${top + 2}`} stroke={dark} strokeWidth="2.2" fill="none" />);
    if (f.braid && /crown|waterfall|dutch|french braid$/i.test(style.name)) front.push(<path key="crown" d={`M 62 ${sideY - 8} Q 100 ${top - 6} 138 ${sideY - 8}`} stroke={dark} strokeWidth="7" fill="none" strokeDasharray="6 4" />);
  }
  // fringe / bangs
  if (f.fringe && !f.curtain) {
    const fy = f.blunt ? (/micro/i.test(style.name) ? 68 : 80) : 78;
    front.push(f.blunt
      ? <path key="fr" d={`M 62 66 C 70 56 130 56 138 66 L 138 ${fy} L 62 ${fy} Z`} fill={fill} />
      : <path key="fr" d={`M 60 70 C 72 50 130 50 140 68 C 132 72 128 ${fy} 118 ${fy - 2} C 112 72 104 ${fy + 2} 96 ${fy - 2} C 88 72 80 ${fy + 2} 72 ${fy - 4} C 68 74 64 74 60 70 Z`} fill={fill} />);
  }
  if (f.curtain) {
    front.push(<path key="cl" d="M 100 56 C 84 58 70 70 64 96 C 70 82 80 74 98 66 Z" fill={fill} />);
    front.push(<path key="cr" d="M 100 56 C 116 58 130 70 136 96 C 130 82 120 74 102 66 Z" fill={fill} />);
  }
  if (f.topBun) front.push(<circle key="tb" cx="100" cy={/top knot/i.test(style.name) ? 30 : 26} r={/top knot/i.test(style.name) ? 11 : 16} fill={fill} />);
  if (f.spaceBuns) { front.push(<circle key="sb1" cx="68" cy="40" r="15" fill={fill} />); front.push(<circle key="sb2" cx="132" cy="40" r="15" fill={fill} />); }
  if (f.halfUp) front.push(<circle key="hu" cx="100" cy="40" r="9" fill={dark} />);
  if (accent && accent !== colour) {
    const a = accent === 'rainbow' ? '#f472b6' : accent;
    front.push(<path key="acc1" d={`M 84 ${top + 6} Q 76 70 72 ${medium || long ? 130 : 86}`} stroke={a} strokeWidth="5" fill="none" opacity=".8" strokeLinecap="round" />);
    front.push(<path key="acc2" d={`M 116 ${top + 6} Q 124 70 128 ${medium || long ? 130 : 86}`} stroke={a} strokeWidth="5" fill="none" opacity=".8" strokeLinecap="round" />);
  }

  return (
    <svg viewBox="0 0 200 220" className={className} role="img" aria-label={title || `${style.name} illustration`}>
      <defs>
        <linearGradient id={`rb-${id}`} x1="0" y1="0" x2="1" y2="1">
          {['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'].map((c, i) => <stop key={c} offset={i / 5} stopColor={c} />)}
        </linearGradient>
      </defs>
      <path d="M 30 220 C 34 182 62 166 100 166 C 138 166 166 182 170 220 Z" className="art-body" />
      {back}
      <rect x="86" y="126" width="28" height="44" rx="12" className="art-skin" />
      <ellipse cx="62" cy="100" rx="7" ry="11" className="art-skin" />
      <ellipse cx="138" cy="100" rx="7" ry="11" className="art-skin" />
      <ellipse cx="100" cy="96" rx="38" ry="47" className="art-skin" />
      {front}
    </svg>
  );
}

export default memo(StyleArt);
