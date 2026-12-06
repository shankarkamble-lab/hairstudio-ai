import { Component } from 'react';

// Shows a friendly recovery screen instead of a blank page if anything crashes.
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('HairStudio AI crashed:', error, info); }
  reset = () => {
    try { Object.keys(localStorage).filter((k) => k.startsWith('hs:')).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    window.location.hash = '/';
    window.location.reload();
  };
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="crash">
        <h1>Something went wrong</h1>
        <p>HairStudio AI hit an unexpected error. Your photos were not stored anywhere.</p>
        <pre>{String(this.state.error?.message || this.state.error)}</pre>
        <div className="btn-row">
          <button className="btn btn-primary" onClick={() => this.setState({ error: null })}>Try again</button>
          <button className="btn btn-ghost" onClick={this.reset}>Reset app &amp; reload</button>
        </div>
      </div>
    );
  }
}
