import { HAIRSTYLES, HAIRSTYLE_BY_ID } from '../data/hairstyles.js';
import { HAIR_COLOURS, TECHNIQUES, BEARD_STYLES, MOUSTACHE_STYLES } from '../data/colours.js';
import { useStudio } from '../lib/store.jsx';
import StyleArt from '../components/StyleArt.jsx';
import { HairstyleCard } from '../components/HairstyleBrowser.jsx';
import { swatchBg } from '../components/ColourStudio.jsx';
import Icon from '../components/Icon.jsx';

const HERO = [
  ['w-butterfly-cut', '#c99a55'], ['m-textured-crop', '#2f1f17'], ['w-curly-shag', '#8a3b1f'],
  ['m-modern-mullet', '#bfc3c7'], ['w-french-bob', '#b9a3e3'], ['m-natural-afro', '#1c1a19'],
];

export default function Home() {
  const { tryStyle, go } = useStudio();
  const popular = HAIRSTYLES.filter((h) => h.popular).slice(0, 8);
  const featureColours = HAIR_COLOURS.filter((c) => c.hex !== 'rainbow').filter((_, i) => i % 3 === 0);

  return (
    <>
      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow"><Icon name="sparkles" /> AI hairstyle & colour simulator · Men & Women</span>
            <h1>Discover Your Perfect Look <em>With AI.</em></h1>
            <p className="lead">Try hundreds of hairstyles, experiment with hair colours and discover your next look before visiting the salon.</p>
            <div className="btn-row">
              <a href="#/studio" className="btn btn-primary btn-lg">Try Your Hairstyle <Icon name="right" /></a>
              <a href="#/explore" className="btn btn-ghost btn-lg">Explore Hairstyles</a>
              <a href="#/colours" className="btn btn-ghost btn-lg">Explore Hair Colours</a>
            </div>
            <ul className="hero-stats">
              <li><strong>{HAIRSTYLES.length}</strong><span>hairstyles</span></li>
              <li><strong>{HAIR_COLOURS.length}</strong><span>colours</span></li>
              <li><strong>{TECHNIQUES.length}</strong><span>colour techniques</span></li>
              <li><strong>{BEARD_STYLES.length + MOUSTACHE_STYLES.length}</strong><span>beard & moustache styles</span></li>
            </ul>
          </div>
          <div className="hero-visual" aria-hidden="true">
            {HERO.map(([id, colour], i) => (
              <div key={id} className={`hero-tile hero-tile-${i}`}>
                <StyleArt style={HAIRSTYLE_BY_ID[id]} colour={colour} />
                <span>{HAIRSTYLE_BY_ID[id].name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head"><span className="eyebrow">How it works</span><h2>Your new look in four steps</h2></div>
        <ol className="how">
          {[
            ['upload', 'Upload a photo', 'A clear, front-facing photo from your phone or computer.'],
            ['scissors', 'Pick a hairstyle', `Browse ${HAIRSTYLES.length} cuts for men and women with search and filters.`],
            ['palette', 'Choose colour & details', 'Colours, highlights, balayage, beard, moustache and eyebrows.'],
            ['sparkles', 'Generate & compare', 'See a realistic AI photo of you, compare and download it.'],
          ].map(([icon, t, d], i) => (
            <li key={t}><span className="how-num">{i + 1}</span><Icon name={icon} size={22} /><h3>{t}</h3><p>{d}</p></li>
          ))}
        </ol>
      </section>

      <section className="section container">
        <div className="section-head row">
          <div><span className="eyebrow">Popular right now</span><h2>Trending hairstyles</h2></div>
          <a href="#/explore" className="btn btn-ghost">See all {HAIRSTYLES.length} <Icon name="right" /></a>
        </div>
        <div className="style-grid">
          {popular.map((h) => <HairstyleCard key={h.id} style={h} onClick={() => tryStyle(h.id)} />)}
        </div>
      </section>

      <section className="section container">
        <div className="feature-split">
          <div>
            <span className="eyebrow">Complete hair colour studio</span>
            <h2>From natural brunette to rainbow balayage</h2>
            <p className="muted">Pick from {HAIR_COLOURS.length} shades or any custom HEX colour, then layer on highlights, lowlights, balayage, ombre, money pieces and more — with control over brightness, intensity, saturation, roots and placement.</p>
            <a href="#/colours" className="btn btn-primary">Explore Hair Colours</a>
          </div>
          <div className="colour-wall" aria-hidden="true">
            {featureColours.map((c) => <span key={c.id} style={{ background: swatchBg(c.hex) }} title={c.name} />)}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="features">
          <article><Icon name="beard" size={24} /><h3>Beard & moustache studio</h3><p>{BEARD_STYLES.length} beard and {MOUSTACHE_STYLES.length} moustache styles, with separate colours for beard, moustache, sideburns and eyebrows.</p></article>
          <article><Icon name="sparkles" size={24} /><h3>Complete Look Generator</h3><p>Combine haircut, length, texture, colour, highlights, volume, facial hair and brows into one realistic photo.</p></article>
          <article><Icon name="compare" size={24} /><h3>Before & after</h3><p>Drag the slider to compare, line up several looks side by side, and download your favourite.</p></article>
          <article><Icon name="shield" size={24} /><h3>Private by design</h3><p>Photos are processed in memory and never stored or used for training. API keys stay on the server.</p></article>
        </div>
      </section>

      <section className="section container">
        <div className="cta">
          <h2>Ready to see your next look?</h2>
          <p>It takes less than a minute to set up.</p>
          <button className="btn btn-primary btn-lg" onClick={() => go('studio')}>Try Your Hairstyle <Icon name="right" /></button>
        </div>
      </section>
    </>
  );
}
