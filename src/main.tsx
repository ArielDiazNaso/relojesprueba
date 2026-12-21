import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { direccionVieja } from './router';
import '@fontsource-variable/eb-garamond';
import './styles/tokens.css';
import './styles/base.css';
import './styles/hero.css';
import './styles/sections.css';
import './styles/catalog.css';
import './styles/home.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

const nueva = direccionVieja(window.location);
if (nueva) window.location.replace(nueva);
// Publicada, la página ya viene con el contenido escrito; con `npm run dev` arranca vacía
else if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
