import type { PartId } from './watch';

/**
 * Modelo 3D externo (.glb / .gltf).
 *
 * Mientras `url` sea null se usa el reloj construido en código (src/three/parts).
 * Para usar un modelo propio: copialo a public/models/ y poné, por ejemplo,
 *   url: '/models/reloj.glb'
 *
 * Cada nodo del archivo se asigna a una pieza buscando estas palabras en su nombre
 * (sin distinguir mayúsculas). Así se pueden despiezar y etiquetar igual que el modelo en código.
 * Si el archivo no carga, el visor vuelve al modelo en código y avisa en la consola.
 */
export interface ExternalNodeRule {
  part: PartId;
  match: string[];
  /** Dirección del despiece en coordenadas del reloj (Z = hacia el frente de la esfera). */
  direction: [number, number, number];
  /** Distancia máxima, en las mismas unidades del modelo normalizado (la caja mide ~46). */
  distance: number;
}

export const externalModel: {
  url: string | null;
  /** Rotación extra en radianes por si el archivo viene con la esfera mirando a otro eje. */
  rotation: [number, number, number];
  rules: ExternalNodeRule[];
} = {
  url: null,
  rotation: [0, 0, 0],
  rules: [
    { part: 'cristal', match: ['cristal', 'crystal', 'glass', 'sapphire'], direction: [0, 0, 1], distance: 46 },
    { part: 'bisel', match: ['bisel', 'bezel'], direction: [0, 0, 1], distance: 36 },
    { part: 'esfera', match: ['esfera', 'dial', 'hand', 'aguja', 'index'], direction: [0, 0, 1], distance: 18 },
    { part: 'movimiento', match: ['movimiento', 'movement', 'rotor', 'calibre', 'caliber'], direction: [0, 0, -1], distance: 18 },
    { part: 'corona', match: ['corona', 'crown', 'pusher', 'pulsador'], direction: [1, 0, 0], distance: 12 },
    { part: 'brazalete', match: ['brazalete', 'bracelet', 'strap', 'link', 'clasp'], direction: [0, 1, 0], distance: 14 },
    { part: 'caja', match: ['caja', 'case', 'caseback', 'fondo', 'lug'], direction: [0, 0, 0], distance: 0 },
  ],
};
