import { useEffect, useState } from 'react';
import { useStudio } from '../lib/store.jsx';
import Icon from './Icon.jsx';

const NAV = [['home', 'Home'], ['explore', 'Hairstyles'], ['colours', 'Hair Colours'], ['studio', 'Studio'], ['privacy', 'Privacy']];

export function Logo() {
  return (
    <a href="#/" className="logo" aria-label="HairStudio AI home">
      <span className="logo-mark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 21c0-8 4-13 9-13 4.5 0 7 3.6 7 8.4 0 1.6-.4 3-1 4.2-.6-3.8-2.8-6.4-6-7.4-2.2 3.4-5.4 5.6-9 7.8z" fill="currentColor" /><circle cx="17" cy="20" r="4.4" fill="var(--bg)" /></svg></span>
      <span>HairStudio <em>AI</em></span>
    </a>
  );
}

export function ModeBadge() {
  const { status } = useStudio();
  const map = {
    live: ['live', `AI connected`, status.provider],
    demo: ['demo', 'Demo mode', 'No AI key configured'],
    offline: ['demo', 'Demo mode', 'Server not running — demo only'],
    checking: ['checking', 'Checking…', ''],
  }[status.mode] || ['offline', 'Unknown', ''];
  return (
    <a href="#/setup" className={`mode-badge mode-${map[0]}`} title={map[2]}>
      <span className="dot" />{map[1]}
    </a>
  );
}

export function Header() {
  const { route, theme, setTheme } = useStudio();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  return (
    <header className="header">
      <div className="container header-inner">
        <Logo />
        <nav className={`nav ${open ? 'is-open' : ''}`} aria-label="Main">
          {NAV.map(([r, label]) => <a key={r} href={`#/${r === 'home' ? '' : r}`} className={route === r ? 'active' : ''} aria-current={route === r ? 'page' : undefined}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <ModeBadge />
          <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <a href="#/studio" className="btn btn-primary btn-sm hide-mobile">Try Your Hairstyle</a>
          <button className="icon-btn only-mobile" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}><Icon name={open ? 'x' : 'menu'} /></button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div><Logo /><p>See your next look before you visit the salon.</p></div>
        <div className="footer-links">
          <a href="#/explore">Hairstyles</a><a href="#/colours">Hair Colours</a><a href="#/studio">Studio</a><a href="#/privacy">Privacy</a><a href="#/setup">AI setup</a>
        </div>
        <p className="fine">AI results are previews and may not exactly match a real salon outcome. Photos are processed in memory and never stored.</p>
      </div>
    </footer>
  );
}

const MESSAGES = ['Mapping your hairline…', 'Preserving your features…', 'Styling the cut…', 'Mixing your colour…', 'Matching the lighting…', 'Adding the finishing touches…'];
export function GeneratingOverlay() {
  const { generating, status } = useStudio();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!generating) return undefined;
    setI(0);
    const t = setInterval(() => setI((x) => (x + 1) % MESSAGES.length), 2600);
    return () => clearInterval(t);
  }, [generating]);
  if (!generating) return null;
  return (
    <div className="overlay" role="alertdialog" aria-live="assertive" aria-label="Generating your look">
      <div className="overlay-card">
        <div className="orb"><span /><span /><span /></div>
        <h3>{status.mode !== 'live' ? 'Preparing demo preview…' : 'Generating your new look'}</h3>
        <p key={i} className="fade-in">{status.mode !== 'live' ? 'Validating your selections (no AI call in demo mode)' : MESSAGES[i]}</p>
        {status.mode === 'live' && <small>This usually takes 10–60 seconds.</small>}
      </div>
    </div>
  );
}
