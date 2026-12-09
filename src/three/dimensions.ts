/**
 * Medidas del reloj en milímetros. Eje Z = hacia el frente de la esfera, eje Y = hacia las 12,
 * eje X = hacia las 3 (lado de la corona). La caja mide 43 mm de diámetro.
 */
export const CASE = {
  outerR: 21.6,
  innerR: 16.2,
  zBottom: -5.6,
  zTop: 2.8,
  lug: { x: 11.4, yStart: 18.6, yEnd: 27.6, width: 3.8, height: 4.6, z: -1.9 },
  back: { outerR: 19.4, innerR: 13.2, zTop: -5.6, thickness: 1.3 },
} as const;

export const BEZEL = { innerR: 15.3, outerR: 21.4, zBase: 2.8, zTop: 4.25 } as const;

export const CRYSTAL = { radius: 15.5, zBase: 3.7, dome: 1.1 } as const;

export const FLANGE = { innerR: 14.6, outerR: 15.9, zInner: 1.15, zOuter: 2.7 } as const;

export const DIAL = {
  radius: 14.6,
  zFace: 0.9,
  thickness: 0.4,
  subRadius: 3.6,
  subdials: [
    { name: 'minutos', x: 0, y: 6.8, ticks: 30, majorEvery: 5, labels: ['10', '20', '30'] },
    { name: 'segundos', x: -6.8, y: 0, ticks: 60, majorEvery: 10, labels: ['20', '40', '60'] },
    { name: 'horas', x: 0, y: -6.8, ticks: 12, majorEvery: 3, labels: ['3', '6', '9', '12'] },
  ],
  window: { x: 9.6, y: 0, width: 5.0, height: 2.2 },
  indices: { rInner: 12.0, rOuter: 13.6 },
  brandArcR: 11.2,
} as const;

export interface Subdial {
  name: 'minutos' | 'segundos' | 'horas' | 'dia';
  x: number;
  y: number;
  ticks: number;
  majorEvery: number;
  labels: readonly string[];
}

/** Ventana de fecha sola (esfera blanca deportiva). */
export const DATE_WINDOW = { x: 10.6, y: 0, width: 2.8, height: 2.2 } as const;

/** Esfera vintage de dos contadores: segundero continuo a las 9 y 30 minutos a las 3. */
export const VINTAGE_SUBDIALS: readonly Subdial[] = [
  { name: 'segundos', x: -6.8, y: 0, ticks: 60, majorEvery: 10, labels: ['20', '40', '60'] },
  { name: 'minutos', x: 6.8, y: 0, ticks: 30, majorEvery: 5, labels: ['10', '20', '30'] },
];

/** Correa de malla tejida: un poco más angosta que el brazalete y se afina hacia la hebilla. */
export const STRAP = { width: 18.4, endWidth: 15.6, thickness: 2.4, cell: 4.2 } as const;

export const MOVEMENT = {
  plateR: 14.2,
  plateFront: -1.6,
  plateBack: -3.4,
  bridgeDepth: 0.8,
  rotorR: 13.4,
  rotorZ: -4.6,
  dateDisc: { innerR: 10.6, outerR: 13.6, z: 0.05 },
} as const;

export const CROWN = {
  z: -1.4,
  tube: { from: 21.2, to: 22.9, r: 1.3 },
  crown: { from: 22.9, to: 26.4, r: 3.0 },
  pushers: { angles: [Math.PI / 6, -Math.PI / 6], from: 21.2, to: 25.2, r: 1.35, capR: 1.95 },
} as const;

export const BRACELET = {
  width: 19.2,
  pitch: 6.3,
  thickness: 3.0,
  /** Recorrido de un lado (y, z) desde el extremo de las asas hasta el cierre. */
  path: [
    [27.2, -2.4],
    [32.6, -6.6],
    [35.9, -15],
    [36.1, -26],
    [32.2, -37],
    [23.8, -45.2],
    [12.4, -50.2],
    [1.6, -51.6],
  ] as [number, number][],
} as const;

/**
 * Esfera naranja deportiva: segundero a las 10, 30 minutos del cronógrafo a las 2 y día de la
 * semana a las 6. La fecha va en diagonal, a las 4:30.
 */
export const ORANGE_SUBDIALS: readonly Subdial[] = [
  { name: 'segundos', x: -5.9, y: 3.4, ticks: 60, majorEvery: 10, labels: ['20', '40', '60'] },
  { name: 'minutos', x: 5.9, y: 3.4, ticks: 30, majorEvery: 5, labels: ['10', '20', '30'] },
  { name: 'dia', x: 0, y: -6.8, ticks: 7, majorEvery: 1, labels: [] },
];
export const ORANGE_DATE_WINDOW = { x: 7.35, y: -7.35, width: 2.6, height: 2.2 } as const;
