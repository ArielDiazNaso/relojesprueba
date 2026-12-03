import {
  BufferGeometry,
  DoubleSide,
  ExtrudeGeometry,
  LatheGeometry,
  Mesh,
  RingGeometry,
  Shape,
  Vector2,
  type Material,
  type Object3D,
} from 'three';
import type { PartId } from '../../config/watch';

/**
 * Sólido de revolución alrededor del eje Z a partir de un perfil [radio, z].
 * Cada tramo del perfil puede ser un lathe distinto para conseguir aristas vivas
 * entre superficies cepilladas y pulidas.
 */
export function lathe(profile: [number, number][], material: Material, segments = 160): Mesh {
  const geo = new LatheGeometry(
    profile.map(([r, z]) => new Vector2(r, z)),
    segments,
  );
  geo.rotateX(Math.PI / 2);
  if ('side' in material) (material as Material).side = DoubleSide;
  return new Mesh(geo, material);
}

/**
 * Anillo plano (UV planas, ideal para escalas dibujadas en canvas) opcionalmente inclinado
 * como un cono: el borde interior a zInner y el exterior a zOuter.
 */
export function flatRing(
  innerR: number,
  outerR: number,
  zInner: number,
  zOuter: number,
  material: Material,
  segments = 192,
): Mesh {
  const geo = new RingGeometry(innerR, outerR, segments, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getY(i));
    const t = (r - innerR) / (outerR - innerR);
    pos.setZ(i, zInner + (zOuter - zInner) * t);
  }
  geo.computeVertexNormals();
  return new Mesh(geo, material);
}

/** Engranaje con dientes trapezoidales y agujeros de aligeramiento. */
export function gearGeometry(teeth: number, radius: number, depth: number, holes = 4): BufferGeometry {
  const shape = new Shape();
  const toothH = Math.min(0.5, radius * 0.12);
  const rRoot = radius - toothH;
  const steps = teeth * 4;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const phase = i % 4;
    const r = phase === 1 || phase === 2 ? radius : rRoot;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  if (holes > 0 && radius > 1.8) {
    const hr = rRoot * 0.24;
    const hd = rRoot * 0.52;
    for (let h = 0; h < holes; h++) {
      const a = (h / holes) * Math.PI * 2 + Math.PI / holes;
      const hole = new Shape();
      hole.absarc(Math.cos(a) * hd, Math.sin(a) * hd, hr, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
  }
  const hub = new Shape();
  hub.absarc(0, 0, Math.max(0.18, radius * 0.07), 0, Math.PI * 2, true);
  shape.holes.push(hub);
  return new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1,
    curveSegments: 16,
  });
}

/** Marca todos los meshes de un objeto con la pieza a la que pertenecen (para el clic y el resaltado). */
export function tagPart(object: Object3D, part: PartId) {
  object.userData.part = part;
  object.traverse((child) => {
    child.userData.part = part;
  });
}

export function disposeObject(object: Object3D) {
  object.traverse((child) => {
    const mesh = child as Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of materials) {
      for (const value of Object.values(m)) {
        if (value && typeof value === 'object' && 'isTexture' in value) (value as { dispose: () => void }).dispose();
      }
      m.dispose();
    }
  });
}
