/**
 * Medidas del GMT de caja cojín (tipo Navigator de 1970), en mm. Mismos ejes que el cronógrafo:
 * Z hacia el frente, Y hacia las 12, X hacia las 3. La caja mide unos 40 mm de ancho.
 */
export const NAV = {
  /** Contorno cojín: semiancho, semialto, radio de esquina y entrante recto para el brazalete. */
  case: { hw: 19.3, hh: 21.0, r: 13.0, notchHw: 11.6, notchD: 3.0, zBack: -5.0, zMid: -2.0, zFront: 2.6, hole: 16.8, holeBack: 15.6 },
  /** Bisel fijo liso y pulido. */
  bezel: { innerR: 16.0, outerR: 18.6, zBase: 2.5, zTop: 3.75 },
  /** Bisel interno giratorio de 24 horas: anillo inclinado entre la esfera y el cristal. */
  ring: { innerR: 12.1, outerR: 15.6, zInner: 1.55, zOuter: 3.1 },
  dial: { radius: 12.3, z: 1.3, indices: { rInner: 8.9, rOuter: 11.1 } },
  /** Tapa roscada. */
  back: { r: 16.3, zFront: -4.9, zBack: -6.3 },
  /** Corona a las 4: ángulo desde +X (antihorario) y tramo radial. */
  crown: { angle: -Math.PI / 6, z: -1.0, from: 22.2, stemTo: 23.7, to: 26.6, r: 2.35 },
  bracelet: {
    width: 19.0,
    pitch: 5.4,
    thickness: 2.8,
    path: [
      [21.0, -1.4],
      [24.4, -3.6],
      [28.6, -9.4],
      [30.4, -17.6],
      [29.4, -26.6],
      [25.2, -34.6],
      [18.2, -40.6],
      [9.4, -44.2],
      [1.6, -45.2],
    ] as [number, number][],
  },
} as const;
