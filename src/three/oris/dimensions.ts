/**
 * Medidas del Oris Cal. 641 de vestir, en mm. Mismos ejes que el resto:
 * Z hacia el frente, Y hacia las 12, X hacia las 3 (corona). Caja de unos 35 mm, perfil delgado.
 */
export const OR = {
  case: { outerR: 17.4, innerR: 15.4, zBack: -3.4, zFront: 1.15 },
  bezel: { innerR: 15.25, outerR: 17.2, zBase: 1.1, zTop: 1.95 },
  /** Plexi de cúpula alta: borde recto corto y domo pronunciado. */
  crystal: { r: 15.25, zEdge: 1.75, zWall: 2.0, dome: 1.95 },
  /** ringR: borde del centro crema (y radio de la pista de puntos). */
  dial: { r: 15.1, z: 0.55, ringR: 10.15, dotsR: 10.6, subY: 6.1, subR: 2.85, crossR: 3.2, hourR: 12.75 },
  /** Asas rectas largas y facetadas: un par a cada lado del eje Y. */
  lug: {
    x: 10.25,
    path: [
      [13.6, 0.25],
      [17.4, 0.05],
      [20.6, -0.55],
      [22.7, -1.5],
      [23.7, -2.7],
    ] as [number, number][],
    width: [2.7, 2.25] as [number, number],
    height: [2.2, 1.75] as [number, number],
  },
  springBar: { y: 21.9, z: -1.35, r: 0.4 },
  back: { r: 16.9, zFront: -3.4, zBack: -4.05, dome: 0.4 },
  crown: { z: -0.95, tubeFrom: 17.1, stemTo: 18.3, to: 20.6, r: 2.0, flutes: 22 },
  /** Calibre y aro separador de latón que lo centra en la caja. */
  movement: { r: 13.3, front: 0.25, back: -0.75, ringR: 15.3 },
  strap: { width: 18.0, endWidth: 15.6, thickness: 2.5, tile: 26 },
} as const;
