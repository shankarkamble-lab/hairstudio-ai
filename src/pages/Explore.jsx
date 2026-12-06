import { useEffect, useState } from 'react';
import HairstyleBrowser, { StyleImage } from '../components/HairstyleBrowser.jsx';
import { useStudio } from '../lib/store.jsx';
import Icon from '../components/Icon.jsx';

export function StyleModal({ style, onClose }) {
  const { tryStyle, favourites, toggleFavourite } = useStudio();
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const fav = favourites.includes(style.id);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={style.name} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        <div className="modal-media"><StyleImage style={style} /></div>
        <div className="modal-body">
          <span className="eyebrow">{style.gender === 'men' ? 'Men' : 'Women'} · {style.categories.join(' · ')}</span>
          <h2>{style.name}</h2>
          <p className="muted">{style.description[0].toUpperCase() + style.description.slice(1)}.</p>
          <div className="mini-tags">{style.tags.filter((t) => t !== style.gender).map((t) => <span key={t}>{t}</span>)}</div>
          <div className="btn-row">
            <button className="btn btn-primary" onClick={() => tryStyle(style.id)}>Try this style on my photo <Icon name="right" /></button>
            <button className="btn btn-ghost" onClick={() => toggleFavourite(style.id)}><Icon name="heart" filled={fav} /> {fav ? 'Saved' : 'Save'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Explore() {
  const { addRecent } = useStudio();
  const [open, setOpen] = useState(null);
  return (
    <section className="section container">
      <div className="section-head">
        <span className="eyebrow">Hairstyle library</span>
        <h1 className="page-title">Explore Hairstyles</h1>
        <p className="muted">Search, filter and save favourites. Tap any style for details, then try it on your own photo.</p>
      </div>
      <HairstyleBrowser onOpen={(h) => { addRecent(h.id); setOpen(h); }} />
      {open && <StyleModal style={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
