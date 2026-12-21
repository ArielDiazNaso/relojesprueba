import { useSyncExternalStore, type MouseEvent } from 'react';

/**
 * Navegación mínima sin dependencias. Cada página tiene su propia dirección:
 * "/" (portada), "/relojes/<slug>/" (ficha) y "/militaria-antiguedades/" (colección).
 * Al compilar, scripts/prerender.mjs genera un HTML con el texto completo para cada una.
 * Las direcciones viejas ("/?reloj=<slug>" y "/?coleccion=…") se redirigen: ver `direccionVieja`.
 */
export const MILITARIA = 'militaria-antiguedades';

export const catalogHref = () => '/';
export const watchHref = (slug: string) => `/relojes/${encodeURIComponent(slug)}/`;
export const militariaHref = () => `/${MILITARIA}/`;

const subscribe = (cb: () => void) => {
  window.addEventListener('popstate', cb);
  return () => window.removeEventListener('popstate', cb);
};

/** Ruta que se está generando al compilar. En el navegador no se usa. */
let rutaServidor = '/';
export const setRutaServidor = (ruta: string) => {
  rutaServidor = ruta;
};

const rutaActual = () => (typeof window === 'undefined' ? rutaServidor : window.location.pathname);
const useRuta = () => useSyncExternalStore(subscribe, rutaActual, rutaActual);

/** Slug del reloj abierto, o null si no es la página de un reloj. */
export function useWatchSlug(): string | null {
  return /^\/relojes\/([a-z0-9-]+)\/?$/.exec(useRuta())?.[1] ?? null;
}

/** Colección abierta, o null. */
export function useCollection(): string | null {
  return useRuta().replace(/\/$/, '') === `/${MILITARIA}` ? MILITARIA : null;
}

/** Si la dirección es de las viejas (con "?reloj=" o "?coleccion="), devuelve la nueva equivalente. */
export function direccionVieja(loc: Location): string | null {
  if (loc.pathname !== '/') return null;
  const q = new URLSearchParams(loc.search);
  const reloj = q.get('reloj');
  if (reloj && /^[a-z0-9-]+$/.test(reloj)) return watchHref(reloj) + loc.hash;
  if (q.get('coleccion') !== MILITARIA) return null;
  const pieza = q.get('pieza');
  return militariaHref() + (pieza ? `?pieza=${encodeURIComponent(pieza)}` : '') + loc.hash;
}

/** Navega sin recargar la página: va a la sección del anclaje, o arriba si no tiene. */
export function navigate(href: string) {
  window.history.pushState(null, '', href);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'instant' });
  const id = href.split('#')[1];
  // Se espera un cuadro: la página nueva todavía se está dibujando
  if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }));
}

/** onClick para un <a>: navega sin recargar, salvo que el usuario quiera abrir otra pestaña. */
export function onNavClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(e.currentTarget.getAttribute('href') ?? '/');
}
