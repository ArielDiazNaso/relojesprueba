import { Color, MeshPhysicalMaterial } from 'three';

/**
 * Materiales PBR. Cada pieza crea sus propias instancias (no se comparten entre piezas)
 * para poder atenuar una pieza sin afectar a las demás cuando se selecciona otra.
 */

export const COLORS = {
  steel: new Color('#c9ccd1'),
  steelBright: new Color('#dfe2e6'),
  enamel: new Color('#060607'),
  red: new Color('#b8302a'),
  ruby: new Color('#8e0f1c'),
  gilt: new Color('#b99a62'),
  lume: new Color('#e4e2d6'),
};

/** Acero cepillado: reflejo estirado en una dirección gracias a la anisotropía. */
export const brushedSteel = (rotation = 0, anisotropy = 0.45) =>
  new MeshPhysicalMaterial({
    color: COLORS.steel,
    metalness: 1,
    roughness: 0.36,
    anisotropy,
    anisotropyRotation: rotation,
    envMapIntensity: 1.05,
  });

/** Acero pulido espejo. */
export const polishedSteel = () =>
  new MeshPhysicalMaterial({
    color: COLORS.steelBright,
    metalness: 1,
    roughness: 0.07,
    envMapIntensity: 1.25,
  });

/** Esmalte negro con capa de laca (bisel, esfera). */
export const blackEnamel = () =>
  new MeshPhysicalMaterial({
    color: COLORS.enamel,
    metalness: 0.15,
    roughness: 0.38,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 0.9,
  });

/**
 * Cristal de zafiro. Se resuelve con reflejos (clearcoat + entorno) y baja opacidad en lugar de
 * transmisión física: sobre un lienzo transparente la transmisión se ve gris y cuesta más en celulares.
 */
export const sapphire = () =>
  new MeshPhysicalMaterial({
    color: new Color('#dfe8f5'),
    metalness: 0,
    roughness: 0.03,
    ior: 1.77,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    specularIntensity: 1,
    envMapIntensity: 1.6,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });

export const ruby = () =>
  new MeshPhysicalMaterial({
    color: COLORS.ruby,
    metalness: 0,
    roughness: 0.12,
    clearcoat: 1,
    emissive: new Color('#3a0309'),
    emissiveIntensity: 0.6,
  });

export const gilt = () =>
  new MeshPhysicalMaterial({ color: COLORS.gilt, metalness: 1, roughness: 0.28, envMapIntensity: 1 });

export const lume = () =>
  new MeshPhysicalMaterial({
    color: COLORS.lume,
    metalness: 0,
    roughness: 0.5,
    emissive: new Color('#9fbf9a'),
    emissiveIntensity: 0.08,
  });

export const redLacquer = () =>
  new MeshPhysicalMaterial({ color: COLORS.red, metalness: 0.2, roughness: 0.32, clearcoat: 0.6 });

