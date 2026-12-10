import { useSyncExternalStore, type MouseEvent } from 'react';

/**
 * Navegación mínima sin dependencias: la vitrina vive en "/" y cada reloj en "/?reloj=<slug>".
 * Usar el parámetro (y no "#") deja libres los anclajes de cada sección y funciona en cualquier
 * hosting estático sin configurar redirecciones.
 */
const PARAM = 'reloj';

const subscribe = (cb: () => void) => {
  window.addEventListener('popstate', cb);
  return () => window.removeEventListener('popstate', cb);
};

/** Slug del reloj abierto, o null en la vitrina. */
export function useWatchSlug(): string | null {
  return useSyncExternalStore(subscribe, () => new URLSearchParams(window.location.search).get(PARAM));
}

export const watchHref = (slug: string) => `?${PARAM}=${encodeURIComponent(slug)}`;
export const catalogHref = () => window.location.pathname;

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

/** Colección de Militaria y Antigüedades: "/?coleccion=militaria-antiguedades", aparte de la relojería. */
export const MILITARIA = 'militaria-antiguedades';
export function useCollection(): string | null {
  return useSyncExternalStore(subscribe, () => new URLSearchParams(window.location.search).get('coleccion'));
}
export const militariaHref = () => `?coleccion=${MILITARIA}`;
