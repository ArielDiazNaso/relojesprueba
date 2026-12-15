import {
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Object3D,
  Path,
  PlaneGeometry,
  Shape,
  Vector3,
  type Material,
  type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { finish } from '../textures';
import type { ExplodeNode, PartAnchor } from '../types';
import { lathe, tagPart } from './helpers';

/**
 * Caja de herramientas para armar relojes nuevos sin repetir código: formas, materiales satinados,
 * cajas por contornos, numerales en relieve, tapas grabadas y brazaletes de eslabones.
 * La usan el Diesel DZ-4412, el Jaguar J628 y el Longines Conquest.
 */

export const TAU = Math.PI * 2;
export type XY = [number, number];
export type Ctx = CanvasRenderingContext2D;

/* ---------- Registro de piezas ---------- */

/** Raíz del reloj con las funciones para registrar capas del despiece y etiquetas. */
export function assembler() {
  const root = new Group();
  root.name = 'reloj';
  const nodes: ExplodeNode[] = [];
  const anchors: PartAnchor[] = [];
  const add = (object: Object3D, part: PartId, dir: [number, number, number], distance: number, range: [number, number]) => {
    tagPart(object, part);
    root.add(object);
    nodes.push({ object, part, base: object.position.clone(), offset: new Vector3(...dir).normalize().multiplyScalar(distance), range });
  };
  const anchor = (parent: Object3D, part: PartId, x: number, y: number, z: number) => {
    const o = new Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    anchors.push({ part, object: o });
  };
  return { root, nodes, anchors, add, anchor };
}

/* ---------- Materiales ---------- */

/** Acero satinado claro: conserva el brillo sin reflejar el estudio oscuro como negro. */
export const satin = (rough = 0.34, color = '#c9ced5') =>
  new MeshPhysicalMaterial({ color, metalness: 0.92, roughness: rough, envMapIntensity: 1.6, clearcoat: 0.2, clearcoatRoughness: 0.2 });

/** Acero pulido que toma las luces del estudio, sin llegar a espejo negro. */
export const shiny = (color = '#e2e6ec') =>
  new MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.13, envMapIntensity: 1.7, clearcoat: 0.3, clearcoatRoughness: 0.06 });

/* ---------- Formas ---------- */

export const ext = (shape: Shape | Shape[], depth: number, bevel = 0.05, curveSegments = 24) =>
  new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments });

export function roundRect<T extends Path>(s: T, w: number, h: number, r: number, x = 0, y = 0): T {
  const [l, b, R, t] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  s.moveTo(l + r, b);
  s.lineTo(R - r, b);
  s.quadraticCurveTo(R, b, R, b + r);
  s.lineTo(R, t - r);
  s.quadraticCurveTo(R, t, R - r, t);
  s.lineTo(l + r, t);
  s.quadraticCurveTo(l, t, l, t - r);
  s.lineTo(l, b + r);
  s.quadraticCurveTo(l, b, l + r, b);
  return s;
}

export function poly<T extends Path>(s: T, pts: readonly XY[]): T {
  pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
}

/** Sector de corona circular (ángulos en radianes, antihorario desde las 3). */
export function sector<T extends Path>(s: T, r0: number, r1: number, a0: number, a1: number): T {
  s.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1);
  s.absarc(0, 0, r1, a0, a1, false);
  s.absarc(0, 0, r0, a1, a0, true);
  s.closePath();
  return s;
}

export const zCyl = (r: number, h: number, mat: Material, x = 0, y = 0, z = 0, seg = 40) => {
  const m = new Mesh(new CylinderGeometry(r, r, h, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  return m;
};

/** Cilindro sobre el eje X, entre `from` y `to`. Con `flutes`, flanco acanalado. */
export function xCyl(from: number, to: number, r: number, mat: Material, flutes = 0, depth = 0.05) {
  const geo = new CylinderGeometry(r, r, to - from, flutes ? flutes * 12 : 48);
  if (flutes) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      if (Math.hypot(x, z) < r * 0.98) continue;
      // Canal de fondo redondeado y cresta plana
      const k = 1 - depth * Math.max(0, Math.cos(Math.atan2(z, x) * flutes)) ** 0.6;
      pos.setX(i, x * k);
      pos.setZ(i, z * k);
    }
    geo.computeVertexNormals();
  }
  geo.rotateZ(-Math.PI / 2);
  geo.translate((from + to) / 2, 0, 0);
  return new Mesh(geo, mat);
}

/** Disco mirando hacia +X (tapa de la corona); la textura se lee derecha con las 12 arriba. */
export function xCap(x: number, r: number, mat: Material) {
  const m = new Mesh(new CircleGeometry(r, 64), mat);
  m.rotation.y = Math.PI / 2;
  m.position.x = x;
  return m;
}

/** Radio de una superelipse de semiejes a y b en el ángulo t. */
export const superR = (a: number, b: number, n: number) => (t: number) =>
  (Math.abs(Math.cos(t) / a) ** n + Math.abs(Math.sin(t) / b) ** n) ** (-1 / n);

/**
 * Superficie que une contornos polares a distintas alturas. Cada tramo tiene sus propios vértices,
 * así las aristas entre superficies quedan vivas. UV planas sobre un cuadrado de lado 2·`uvR`.
 */
export function loft(contours: { r: number | ((t: number) => number); z: number }[], mat: Material, uvR = 26, seg = 240) {
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let k = 0; k < contours.length - 1; k++) {
    const start = pos.length / 3;
    for (let i = 0; i <= seg; i++) {
      const t = (i / seg) * TAU;
      for (const c of [contours[k], contours[k + 1]]) {
        const r = typeof c.r === 'number' ? c.r : c.r(t);
        const x = Math.cos(t) * r;
        const y = Math.sin(t) * r;
        pos.push(x, y, c.z);
        uv.push(x / (2 * uvR) + 0.5, y / (2 * uvR) + 0.5);
      }
      if (i < seg) {
        const a = start + i * 2;
        index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  mat.side = DoubleSide;
  return new Mesh(geo, mat);
}

/* ---------- Numerales en bloque ---------- */

/** Contorno de un trazo de ancho `w` que sigue la poligonal, con esquinas a inglete. */
function stroke(pts: XY[], w: number, closed = false): Shape {
  const n = pts.length;
  const dir = (a: XY, b: XY): XY => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const side = (s: 1 | -1): XY[] =>
    pts.map((p, i) => {
      const d1 = i > 0 || closed ? dir(pts[(i - 1 + n) % n], p) : dir(p, pts[i + 1]);
      const d2 = i < n - 1 || closed ? dir(p, pts[(i + 1) % n]) : d1;
      const k = ((w / 2) * s) / Math.max(0.5, 1 + d1[0] * d2[0] + d1[1] * d2[1]);
      return [p[0] - (d1[1] + d2[1]) * k, p[1] + (d1[0] + d2[0]) * k];
    });
  if (!closed) return poly(new Shape(), [...side(1), ...side(-1).reverse()]);
  const area = pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * p[1], 0);
  const out = poly(new Shape(), side(area > 0 ? -1 : 1));
  out.holes.push(poly(new Path(), side(area > 0 ? 1 : -1)));
  return out;
}

/** Numeral cuadrado (1, 2, 6 o 9) centrado en (cx, cy). `grow` engorda o afina el trazo sin mover el eje. */
export function digit(d: 1 | 2 | 6 | 9, w: number, h: number, t: number, cx = 0, cy = 0, grow = 0): Shape[] {
  const a = (w - t) / 2;
  const b = (h - t) / 2;
  const at = (pts: XY[], flip = false): XY[] => pts.map(([x, y]) => [cx + (flip ? -x : x), cy + (flip ? -y : y)]);
  const T = t + grow;
  // Los extremos libres se acortan igual que el trazo, para que el relleno luminoso quede enmarcado
  const e = grow / 2;
  if (d === 1) return [stroke(at([[-a * 0.75 - e, b * 0.6 - e * 0.6], [a * 0.15, b], [a * 0.15, -b - t / 2 - e]]), T)];
  if (d === 2) return [stroke(at([[-a, b * 0.42 - e], [-a, b], [a, b], [a, b * 0.12], [-a, -b * 0.5], [-a, -b], [a + t / 2 + e, -b]]), T)];
  const flip = d === 9;
  return [
    stroke(at([[-a, b * 0.1], [-a, -b], [a, -b], [a, b * 0.1]], flip), T, true),
    stroke(at([[-a, 0], [-a, b], [a, b], [a, b * 0.56 - e]], flip), T),
  ];
}

/* ---------- Dibujo ---------- */

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Lienzo rectangular listo para dibujar. */
export function board(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  return [c, ctx];
}

export function spaced(ctx: Ctx, px: number) {
  if ('letterSpacing' in ctx) (ctx as Ctx & { letterSpacing: string }).letterSpacing = `${px}px`;
}

/**
 * Aplique metálico fino (logos y leyendas): el mismo dibujo en dos capas, una oscura de canto y otra
 * brillante arriba. `draw` recibe el contexto centrado, con 1 unidad = 1 mm y el eje Y hacia abajo.
 */
export function applique(w: number, h: number, an: number, draw: (ctx: Ctx, color: string) => void, colors: [string, string], lift = 0.1) {
  const g = new Group();
  const px = Math.min(150, 1400 / Math.max(w, h));
  colors.forEach((color, i) => {
    const [c, ctx] = board(w * px, h * px);
    ctx.translate(c.width / 2, c.height / 2);
    ctx.scale(px, px);
    draw(ctx, color);
    const top = i === 1;
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshPhysicalMaterial({ map: finish(c, an), transparent: true, alphaTest: 0.25, metalness: top ? 0.75 : 0.3, roughness: top ? 0.28 : 0.5, envMapIntensity: 1.6, side: DoubleSide }),
    );
    m.position.z = i * lift;
    g.add(m);
  });
  return g;
}

/** Tornillo de cabeza ranurada mirando a +Z (o a −Z con `back`). Con `dome`, cabeza abombada. */
export function screw(r: number, x: number, y: number, z: number, turn: number, mat: Material, slotMat: Material, opts: { back?: boolean; h?: number } = {}) {
  const { back = false, h = r * 0.7 } = opts;
  const g = new Group();
  g.add(lathe([[r, -h], [r, -h * 0.2], [r * 0.84, 0], [0.001, h * 0.12]], mat, 36));
  const slot = new Mesh(new RoundedBoxGeometry(r * 1.8, r * 0.3, h * 0.3, 1, 0.02), slotMat);
  slot.position.z = h * 0.02;
  slot.rotation.z = turn;
  g.add(slot);
  if (back) g.rotation.y = Math.PI;
  g.position.set(x, y, z);
  return g;
}

/* ---------- Tapa trasera grabada ---------- */

/** Tapa roscada: aro satinado, faldón pulido con muescas rectangulares para la llave y plato grabado. */
export function engravedBack(o: { r: number; plateR: number; z: number; map: Texture; roughnessMap?: Texture; bumpMap?: Texture; notches: number; roughness?: number }) {
  const g = new Group();
  g.name = 'fondo';
  const polished = shiny();
  g.add(
    lathe([[o.r - 0.3, o.z + 0.3], [o.r, o.z], [o.r, o.z - 0.7], [o.r - 0.35, o.z - 1.0]], satin(0.3)),
    lathe([[o.r - 0.35, o.z - 1.0], [o.plateR, o.z - 1.75]], polished),
  );
  const plate = new Mesh(
    new CircleGeometry(o.plateR, 128),
    new MeshPhysicalMaterial({
      color: '#dfe3e9', map: o.map, roughnessMap: o.roughnessMap ?? null, bumpMap: o.bumpMap ?? null, bumpScale: 2,
      metalness: 0.92, roughness: o.roughness ?? 0.32, envMapIntensity: 1.7, clearcoat: 0.25, clearcoatRoughness: 0.15,
    }),
  );
  plate.rotation.y = Math.PI; // mira hacia atrás: el grabado se lee derecho al dar vuelta el reloj
  plate.position.z = o.z - 1.75;
  // Cara interior: cierra la tapa cuando se la ve desde adentro en el despiece
  const inner = new Mesh(new CircleGeometry(o.r - 0.3, 96), satin(0.3));
  inner.position.z = o.z - 0.9;
  g.add(plate, inner);
  const hollow = new MeshPhysicalMaterial({ color: '#5d6269', metalness: 0.85, roughness: 0.5 });
  const rm = (o.r + o.plateR) / 2 - 0.1;
  const w = Math.min(1.9, (o.r - o.plateR) * 0.62);
  for (let i = 0; i < o.notches; i++) {
    const a = (i / o.notches) * TAU + Math.PI / o.notches;
    const n = new Mesh(new RoundedBoxGeometry(w, 1.7, 0.5, 1, 0.06), hollow);
    n.position.set(Math.cos(a) * rm, Math.sin(a) * rm, o.z - 1.28);
    n.rotation.z = a;
    g.add(n);
  }
  return g;
}

/* ---------- Brazalete ---------- */

export interface LinkPart {
  geo: BufferGeometry;
  mat: Material;
  /** Posición dentro del eslabón: x a lo ancho, y a lo largo, z hacia afuera. */
  at: [number, number, number];
}

/** Recorrido de medio brazalete (y, z), desde la caja hasta el cierre. */
export const BRACELET_PATH: XY[] = [
  [22.4, -1.5], [27.2, -2.9], [32.6, -7.2], [35.6, -15], [35.8, -26], [32.0, -37], [23.6, -45.2], [12.4, -50.2], [1.6, -51.6],
];

/**
 * Medio brazalete: repite las piezas de un eslabón a lo largo de la curva (un draw call por pieza)
 * y lo afina de 1 a `taper`. `endCap`, si está, se apoya al final del recorrido (cierre desplegable).
 */
export function linkBracelet(o: { sign: 1 | -1; pitch: number; parts: LinkPart[]; taper: number; endCap?: Group; path?: XY[] }) {
  const group = new Group();
  group.name = o.sign > 0 ? 'brazalete-12' : 'brazalete-6';
  const curve = new CatmullRomCurve3((o.path ?? BRACELET_PATH).map(([y, z]) => new Vector3(0, o.sign * y, z)), false, 'centripetal');
  const len = curve.getLength();
  const count = Math.floor((len - (o.endCap ? 5 : 0.5)) / o.pitch);
  const X = new Vector3(o.sign, 0, 0);
  const frame = (u: number) => {
    const T = curve.getTangentAt(u);
    const N = new Vector3().crossVectors(X, T).normalize();
    return { N, m: new Matrix4().makeBasis(X, T, N).setPosition(curve.getPointAt(u)) };
  };
  const labelPoint = new Vector3();
  for (const p of o.parts) {
    const mesh = new InstancedMesh(p.geo, p.mat, count);
    for (let i = 0; i < count; i++) {
      const u = Math.min(1, (o.pitch * (i + 0.5)) / len);
      const f = frame(u);
      const k = 1 + (o.taper - 1) * u;
      mesh.setMatrixAt(i, f.m.multiply(new Matrix4().makeScale(k, 1, 1).setPosition(p.at[0] * k, p.at[1], p.at[2])));
      if (i === 2) labelPoint.copy(curve.getPointAt(u)).addScaledVector(f.N, 2);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  if (o.endCap) {
    o.endCap.applyMatrix4(frame(1).m);
    group.add(o.endCap);
  }
  return { group, labelPoint };
}
