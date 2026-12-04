import { carreraCalibre16 } from './carrera-calibre-16';
import type { WatchData } from './types';

/** Relojes de la vitrina, en el orden en que se muestran. El primero es el destacado. */
export const WATCHES: WatchData[] = [carreraCalibre16];

export function findWatch(slug: string | null): WatchData | undefined {
  return slug ? WATCHES.find((w) => w.slug === slug) : undefined;
}

export const watchName = (w: WatchData) => `${w.marca} ${w.modelo}`;
