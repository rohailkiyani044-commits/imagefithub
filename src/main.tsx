import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { preloadRouteForPath } from './routeLoaders';
import './index.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

async function mount() {
  // Always preload the route matching the URL pathname that SSR rendered first
  await preloadRouteForPath(window.location.pathname);

  if (rootEl!.hasChildNodes() && !rootEl!.innerHTML.includes('<!--app-html-->')) {
    hydrateRoot(rootEl!, app);
  } else {
    createRoot(rootEl!).render(app);
  }
}

mount();
