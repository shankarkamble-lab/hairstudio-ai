import ErrorBoundary from './components/ErrorBoundary.jsx';
import { StudioProvider, useStudio } from './lib/store.jsx';
import { Header, Footer, GeneratingOverlay } from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Explore from './pages/Explore.jsx';
import Colours from './pages/Colours.jsx';
import Studio from './pages/Studio.jsx';
import Results from './pages/Results.jsx';
import { Privacy, Setup } from './pages/InfoPages.jsx';

const PAGES = { home: Home, explore: Explore, colours: Colours, studio: Studio, results: Results, privacy: Privacy, setup: Setup };

function Router() {
  const { route } = useStudio();
  const Page = PAGES[route] || Home;
  return <main id="main" key={route} className="page-enter"><ErrorBoundary key={route}><Page /></ErrorBoundary></main>;
}

export default function App() {
  return (
    <ErrorBoundary>
    <StudioProvider>
      <Header />
      <Router />
      <Footer />
      <GeneratingOverlay />
    </StudioProvider>
    </ErrorBoundary>
  );
}
