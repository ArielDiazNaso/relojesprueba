/**
 * Medidas del reloj rectangular tipo Tank, en mm. Mismos ejes que el cronógrafo redondo:
 * Z hacia el frente, Y hacia las 12, X hacia las 3 (corona).
 * Las barras laterales (brancards) recorren todo el largo y forman las asas.
 */
export const TANK = {
  /** Barras laterales: de xIn a xOut, de −yEnd a +yEnd. */
  rail: { xIn: 9.2, xOut: 11.4, yEnd: 19.4, zBack: -3.4, zFront: 2.1, round: 0.9 },
  /** Cuerpo entre las barras. */
  body: { hw: 9.6, hh: 15.0, holeHw: 8.9, holeHh: 13.3, zBack: -3.0, zFront: 1.3 },
  /** Marco frontal (bisel) con la abertura del cristal. */
  bezel: { hw: 9.3, hh: 15.2, openHw: 8.5, openHh: 12.1, zBase: 1.3, zTop: 2.15 },
  crystal: { hw: 8.6, hh: 12.2, z: 1.85, dome: 0.75 },
  dial: { w: 17.6, h: 24.6, z: 0.55, seconds: { y: -7.0, half: 2.7 } },
  back: { w: 22.6, h: 30.2, zBack: -4.15, zFront: -3.4, hingeY: 15.3 },
  crown: { x: 11.4, z: -0.55, stemTo: 12.4, to: 14.6, r: 1.75 },
  springBarY: 18.1,
  strap: { width: 16.6, endWidth: 13.8, thickness: 1.7 },
  movement: { r: 8.2, front: -1.0, back: -2.3 },
} as const;
