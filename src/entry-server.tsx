import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { setRutaServidor } from './router';

export { absoluta, paginas } from './seo';

/** HTML del contenido de una página. Lo usa scripts/prerender.mjs al compilar. */
export function render(ruta: string): string {
  setRutaServidor(ruta);
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
