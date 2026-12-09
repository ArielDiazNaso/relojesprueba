/**
 * Medidas del reloj deportivo de caja cojín (tonneau), en mm. Mismos ejes que el cronógrafo redondo:
 * Z hacia el frente, Y hacia las 12, X hacia las 3 (corona). La esfera, el cristal y el calibre de
 * cuarzo tienen la misma medida que en el redondo, así se reusan tal cual.
 */
export const CUSHION = {
  /** Silueta: superelipse (n = exponente) con entrantes a las 12 y a las 6 donde encastra la correa. */
  body: { hw: 21.2, hh: 20.6, n: 3.4, holeR: 16.2, zBack: -5.4, zFront: 2.4, bevel: 0.85 },
  notch: { hw: 11.2, y: 18.4 },
  /** Aro interior que cierra el hueco entre la esfera y la caja. */
  casingRing: { innerR: 14.5, outerR: 16.25, zBack: -5.0, zFront: 0.6 },
  bezel: { innerR: 15.2, outerR: 18.5, zBase: 2.4, zTop: 4.05 },
  /** Bisel interno inclinado (rehaut) con la escala 05–60 y el arco amarillo de 0 a 15. */
  innerRing: { innerR: 13.9, outerR: 15.3, zInner: 1.2, zOuter: 2.5 },
  dial: { r: 14.6, z: 0.9, window: { x: 10.4, w: 3.0, h: 2.4 } },
  back: { r: 17.8, notchR: 16.9, notches: 6, zBack: -6.5, zFront: -5.4, centerR: 12.4 },
  crown: { z: -1.2, tubeFrom: 20.4, tubeTo: 21.8, from: 21.8, to: 25.1, r: 2.9 },
  /** Correa integrada: sale del entrante con un bloque de encastre y baja hacia la muñeca. */
  strap: { width: 22.0, endWidth: 19.6, thickness: 3.4, startY: 18.0, zStart: -1.4 },
} as const;
