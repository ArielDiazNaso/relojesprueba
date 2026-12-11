/**
 * Medidas del Poljot International Baikal (cronógrafo con fase lunar), en mm. Mismos ejes que el resto:
 * Z hacia el frente, Y hacia las 12, X hacia las 3 (corona). Caja de unos 40 mm.
 */
export const BK = {
  case: { outerR: 19.6, innerR: 17.2, zBack: -4.6, zFront: 1.3 },
  bezel: { innerR: 17.0, outerR: 19.4, zBase: 1.25, zTop: 2.3 },
  /** Cristal apenas convexo. */
  crystal: { r: 17.0, zEdge: 2.05, zWall: 2.3, dome: 0.75 },
  dial: { r: 16.8, z: 0.9, subR: 3.9, subOff: 7.0, moonY: -6.6, subDepth: 0.22 },
  /** Asas curvas estilizadas: un par a cada lado del eje Y. */
  lug: {
    x: 9.4,
    path: [
      [14.6, 0.1],
      [18.2, -0.15],
      [21.3, -0.85],
      [23.6, -2.1],
      [24.7, -3.5],
    ] as [number, number][],
    width: [2.5, 2.0],
    height: [2.3, 1.8],
  },
  springBar: { y: 22.8, z: -1.9, r: 0.42 },
  /** Tapa roscada con ventana: aro grabado de glassR a r. */
  back: { r: 18.9, glassR: 13.4, zFront: -4.6, zBack: -5.5 },
  crown: { z: -1.45, tubeFrom: 19.3, stemTo: 20.4, to: 24.4, r: 3.0, flutes: 22 },
  pusher: { angle: (38 * Math.PI) / 180, from: 19.0, to: 22.7, r: 1.0 },
  /** El calibre llena la ventana trasera. */
  movement: { r: 16.0, front: 0.3, back: -0.9 },
  strap: { width: 20.0, endWidth: 18.0, thickness: 2.6, tile: 26 },
} as const;

/** Segundero continuo a las 9, 30 minutos del cronógrafo a las 3 y fase lunar con calendario a las 6. */
export const BK_SUBDIALS = [
  { name: 'segundos', x: -BK.dial.subOff, y: 0, ticks: 60, majorEvery: 10, labels: ['20', '40', '60'] },
  { name: 'minutos', x: BK.dial.subOff, y: 0, ticks: 30, majorEvery: 5, labels: ['10', '20', '30'] },
  { name: 'luna', x: 0, y: BK.dial.moonY, ticks: 31, majorEvery: 5, labels: [] as string[] },
] as const;

/** Ventanilla de fecha enmarcada a las 6, debajo de la fase lunar. */
export const BK_DATE = { x: 0, y: -12.0, w: 1.7, h: 1.3 } as const;

/** Abertura de la fase lunar dentro del contador de las 6 (radio del disco de lunas). */
export const BK_MOON = { r: 2.5, dy: 0.1 } as const;
