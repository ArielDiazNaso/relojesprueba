import { Color, MeshPhysicalMaterial } from 'three';

/**
 * Materiales PBR. Cada pieza crea sus propias instancias (no se comparten entre piezas)
 * para poder atenuar una pieza sin afectar a las demás cuando se selecciona otra.
 */

export const COLORS = {
  steel: new Color('#ced2d8'),
  steelBright: new Color('#e7eaef'),
  enamel: new Color('#08090c'),
  red: new Color('#c9342d'),
  orange: new Color('#ff6414'),
  ruby: new Color('#9e1222'),
  gilt: new Color('#cfa968'),
  lume: new Color('#eceae0'),
};

/**
 * Metal activo para `brushedSteel` y `polishedSteel`. El armado del reloj lo cambia con `withMetal`
 * mientras construye las piezas que van en oro; el resto sigue en acero.
 */
const METALS = {
  acero: { brushed: COLORS.steel, polished: COLORS.steelBright, rough: 0 },
  // Oro con pátina cálida: conserva reflejos vivos en aristas y cepillados
  oro: { brushed: new Color('#d9ab5b'), polished: new Color('#f2cb7a'), rough: 0.03 },
};
let metal = METALS.acero;

export function withMetal<T>(kind: keyof typeof METALS, build: () => T): T {
  const prev = metal;
  metal = METALS[kind];
  try {
    return build();
  } finally {
    metal = prev;
  }
}

/** Acero cepillado: reflejo estirado en una dirección gracias a la anisotropía. */
export const brushedSteel = (rotation = 0, anisotropy = 0.65) =>
  new MeshPhysicalMaterial({
    color: metal.brushed,
    metalness: 1,
    roughness: 0.27 + metal.rough,
    anisotropy,
    anisotropyRotation: rotation,
    envMapIntensity: 1.38,
    clearcoat: 0.08,
    clearcoatRoughness: 0.25,
  });

/** Acero pulido espejo. */
export const polishedSteel = () =>
  new MeshPhysicalMaterial({
    color: metal.polished,
    metalness: 1,
    roughness: 0.045 + metal.rough,
    envMapIntensity: 1.6,
    clearcoat: 0.25,
    clearcoatRoughness: 0.04,
  });

/** Esmalte negro con capa de laca (bisel, esfera). */
export const blackEnamel = () =>
  new MeshPhysicalMaterial({
    color: COLORS.enamel,
    metalness: 0.18,
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.035,
    envMapIntensity: 1.35,
  });

/**
 * Cristal de zafiro. Se resuelve con reflejos (clearcoat + entorno) y baja opacidad en lugar de
 * transmisión física: sobre un lienzo transparente la transmisión se ve gris y cuesta más en celulares.
 */
export const sapphire = () =>
  new MeshPhysicalMaterial({
    color: new Color('#e6f0ff'),
    metalness: 0,
    roughness: 0.02,
    ior: 1.77,
    reflectivity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.015,
    specularIntensity: 1,
    envMapIntensity: 1.9,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });

export const ruby = () =>
  new MeshPhysicalMaterial({
    color: COLORS.ruby,
    metalness: 0,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    emissive: new Color('#4d050e'),
    emissiveIntensity: 0.75,
  });

export const gilt = () =>
  new MeshPhysicalMaterial({ color: COLORS.gilt, metalness: 1, roughness: 0.2, envMapIntensity: 1.35 });

export const lume = () =>
  new MeshPhysicalMaterial({
    color: COLORS.lume,
    metalness: 0,
    roughness: 0.38,
    emissive: new Color('#a6cca0'),
    emissiveIntensity: 0.14,
  });

export const redLacquer = () =>
  new MeshPhysicalMaterial({
    color: COLORS.red,
    metalness: 0.22,
    roughness: 0.2,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.2,
  });

export const orangeLacquer = () =>
  new MeshPhysicalMaterial({
    color: COLORS.orange,
    metalness: 0.15,
    roughness: 0.2,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    emissive: new Color('#c93d00'),
    emissiveIntensity: 0.22,
    envMapIntensity: 1.25,
  });

