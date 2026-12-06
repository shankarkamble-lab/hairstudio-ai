import { useMemo, useState } from 'react';
import { HAIRSTYLES, HAIRSTYLE_BY_ID, CATEGORIES, FILTERS } from '../data/hairstyles.js';
import { REFERENCE_IMAGES } from '../data/referenceImages.js';
import { useStudio } from '../lib/store.jsx';
import StyleArt from './StyleArt.jsx';
import Icon from './Icon.jsx';

const TABS = [['all', 'All styles'], ['popular', 'Popular'], ['new', 'New'], ['favourites', 'Favourites'], ['recent', 'Recently viewed']];
const PAGE = 36;
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export function StyleImage({ style, colour, accent }) {
  const src = REFERENCE_IMAGES[style.id];
  if (src) return <img src={src} alt={`${style.name} reference`} loading="lazy" className="card-photo" />;
  return <StyleArt style={style} colour={colour} accent={accent} className="card-art" />;
}

export function HairstyleCard({ style, selected, onClick, colour, accent, action }) {
  const { favourites, toggleFavourite } = useStudio();
  const fav = favourites.includes(style.id);
  return (
    <article className={`style-card ${selected ? 'is-selected' : ''}`}>
      <button type="button" className="style-card-main" onClick={onClick} aria-pressed={selected} aria-label={`${style.name}${selected ? ' (selected)' : ''}`}>
        <div className="style-card-media">
          <StyleImage style={style} colour={colour} accent={accent} />
          <div className="style-badges">
            {style.popular && <span className="badge">Popular</span>}
            {style.isNew && <span className="badge badge-new">New</span>}
          </div>
          {selected && <span className="selected-check"><Icon name="check" /></span>}
        </div>
        <div className="style-card-body">
          <h3>{style.name}</h3>
          <p>{style.categories[0]}</p>
          <div className="mini-tags">{[style.length, style.texture].map((t) => <span key={t}>{t}</span>)}</div>
        </div>
      </button>
      <button type="button" className={`fav-btn ${fav ? 'is-fav' : ''}`} onClick={() => toggleFavourite(style.id)} aria-label={fav ? `Remove ${style.name} from favourites` : `Add ${style.name} to favourites`}>
        <Icon name="heart" filled={fav} />
      </button>
      {action}
    </article>
  );
}

export default function HairstyleBrowser({ gender: fixedGender, selectedId, onSelect, colour, accent, onOpen }) {
  const { favourites, recent } = useStudio();
  const [genderPick, setGenderPick] = useState('men');
  const gender = fixedGender || genderPick;
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState([]);
  const [category, setCategory] = useState('all');
  const [tab, setTab] = useState('all');
  const [limit, setLimit] = useState(PAGE);

  const list = useMemo(() => {
    let items = tab === 'recent' ? recent.map((id) => HAIRSTYLE_BY_ID[id]).filter(Boolean)
      : tab === 'favourites' ? favourites.map((id) => HAIRSTYLE_BY_ID[id]).filter(Boolean) : HAIRSTYLES;
    items = items.filter((h) => h.gender === gender);
    if (tab === 'popular') items = items.filter((h) => h.popular);
    if (tab === 'new') items = items.filter((h) => h.isNew);
    if (category !== 'all') items = items.filter((h) => h.categories.includes(category));
    if (filters.length) items = items.filter((h) => filters.every((f) => h.tags.includes(f)));
    const q = query.trim().toLowerCase();
    if (q) items = items.filter((h) => `${h.name} ${h.categories.join(' ')} ${h.tags.join(' ')} ${h.description}`.toLowerCase().includes(q));
    return items;
  }, [tab, recent, favourites, gender, category, filters, query]);

  const toggleFilter = (f) => { setFilters((fs) => (fs.includes(f) ? fs.filter((x) => x !== f) : [...fs, f])); setLimit(PAGE); };
  const reset = () => { setQuery(''); setFilters([]); setCategory('all'); setTab('all'); setLimit(PAGE); };

  return (
    <div className="browser">
      <div className="browser-toolbar">
        {!fixedGender && (
          <div className="segmented" role="tablist" aria-label="Men or women">
            {['men', 'women'].map((g) => (
              <button key={g} role="tab" aria-selected={gender === g} className={gender === g ? 'active' : ''} onClick={() => { setGenderPick(g); setCategory('all'); setLimit(PAGE); }}>{cap(g)}</button>
            ))}
          </div>
        )}
        <label className="search">
          <Icon name="search" />
          <input type="search" placeholder="Search hairstyles — e.g. fade, bob, curtain bangs" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }} aria-label="Search hairstyles" />
        </label>
      </div>

      <div className="tabs" role="tablist" aria-label="Collections">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => { setTab(id); setLimit(PAGE); }}>
            {label}{id === 'favourites' && favourites.length ? <span className="count">{favourites.length}</span> : null}
          </button>
        ))}
      </div>

      <div className="chip-row" aria-label="Categories">
        <button className={`chip ${category === 'all' ? 'active' : ''}`} onClick={() => setCategory('all')}>All categories</button>
        {CATEGORIES[gender].map((c) => <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => { setCategory(c); setLimit(PAGE); }}>{c}</button>)}
      </div>
      <div className="chip-row chip-row-filters" aria-label="Filters">
        <span className="chip-label"><Icon name="filter" /> Filters</span>
        {FILTERS.map((f) => <button key={f} className={`chip chip-sm ${filters.includes(f) ? 'active' : ''}`} aria-pressed={filters.includes(f)} onClick={() => toggleFilter(f)}>{cap(f)}</button>)}
      </div>

      <div className="browser-meta">
        <span>{list.length} {list.length === 1 ? 'hairstyle' : 'hairstyles'}</span>
        {(query || filters.length || category !== 'all' || tab !== 'all') && <button className="link-btn" onClick={reset}>Clear all</button>}
      </div>

      {list.length === 0 ? (
        <div className="empty">
          <Icon name={tab === 'favourites' ? 'heart' : 'search'} />
          <p>{tab === 'favourites' ? 'No favourites yet — tap the heart on any hairstyle to save it.' : tab === 'recent' ? 'Hairstyles you view or select will appear here.' : 'No hairstyles match. Try fewer filters.'}</p>
        </div>
      ) : (
        <div className="style-grid">
          {list.slice(0, limit).map((h) => (
            <HairstyleCard key={h.id} style={h} selected={selectedId === h.id} colour={colour} accent={accent}
              onClick={() => (onSelect ? onSelect(h.id) : onOpen?.(h))} />
          ))}
        </div>
      )}
      {list.length > limit && <div className="center"><button className="btn btn-ghost" onClick={() => setLimit((l) => l + PAGE)}>Show more ({list.length - limit} more)</button></div>}
    </div>
  );
}
