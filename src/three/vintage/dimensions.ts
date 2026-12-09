/**
 * Medidas del cronógrafo bicompax de los años cuarenta, en mm. Mismos ejes que el resto:
 * Z hacia el frente, Y hacia las 12, X hacia las 3 (corona). Caja de unos 36,5 mm.
 */
export const VC = {
  case: { outerR: 18.3, innerR: 16.0, zBack: -4.2, zFront: 1.55 },
  bezel: { innerR: 15.9, outerR: 18.0, zBase: 1.5, zTop: 2.75 },
  /** Plexiglás abombado: borde recto corto y cúpula alta. */
  crystal: { r: 15.9, zEdge: 2.35, zWall: 2.75, dome: 1.75 },
  dial: { r: 15.6, z: 0.9, subR: 3.6, subX: 6.4, subDepth: 0.24 },
  /** Asas facetadas: un par a cada lado del eje Y, del borde de la caja hacia la correa. */
  lug: {
    x: 10.4,
    path: [
      [13.2, 0.35],
      [16.8, 0.15],
      [20.2, -0.55],
      [22.8, -1.9],
      [24.1, -3.5],
    ] as [number, number][],
    width: [3.0, 2.3],
    height: [2.5, 1.9],
  },
  springBar: { y: 22.1, z: -1.75, r: 0.42 },
  back: { r: 17.5, zFront: -4.2, zBack: -5.05, dome: 0.55 },
  crown: { z: -1.25, tubeFrom: 17.9, stemTo: 19.3, to: 22.0, r: 2.35, flutes: 24 },
  pusher: { angle: (32 * Math.PI) / 180, from: 17.6, to: 21.3, w: 2.3, h: 1.7 },
  movement: { r: 14.6, front: 0.3, back: -0.9 },
  strap: { width: 18.0, endWidth: 15.4, thickness: 2.2, tile: 24 },
} as const;

/** Contadores: segundero continuo a las 9 y 30 minutos del cronógrafo a las 3. */
export const VC_SUBDIALS = [
  { name: 'segundos', x: -VC.dial.subX, ticks: 60, majorEvery: 10, labels: ['20', '40', '60'] },
  { name: 'minutos', x: VC.dial.subX, ticks: 30, majorEvery: 5, labels: ['10', '20', '30'] },
] as const;
