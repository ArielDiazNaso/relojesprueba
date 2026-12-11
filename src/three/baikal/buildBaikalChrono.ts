import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Object3D,
  Path,
  Shape,
  ShapeGeometry,
  ShapeUtils,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Material,
} from 'three';
import type { PartId } from '../../config/watch';
import { gilt, polishedSteel, ruby, sapphire, withMetal } from '../materials';
import { disposeObject, flatRing, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makeCotesTexture, makePerlageTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { BK, BK_DATE, BK_MOON, BK_SUBDIALS } from './dimensions';
import { makeBackRingTexture, makeBaikalDialTexture, makeLeatherInnerTexture, makeLeatherTexture, makeMoonDiscTexture } from './textures';

/** La caja de 40 mm se agranda apenas para ocupar el mismo encuadre que el cronógrafo de 43 mm. */
const FRAME_SCALE = 1.05;
const TAU = Math.PI * 2;
/** Grabado del reverso de la correa original. */
const STRAP_ENGRAVING = 'Richard Marsell';
type XY = readonly [number, number];

/* ---------- Utilidades de forma ---------- */

export function extrude(shapes: Shape | Shape[], z0: number, z1: number, b: number, material: Material | Material[], segments = 2): Mesh {
  const geo = new ExtrudeGeometry(shapes, {
    depth: Math.max(0.01, z1 - z0 - 2 * b),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: segments,
    curveSegments: 24,
  });
  geo.translate(0, 0, z0 + b);
  return new Mesh(geo, material);
}

export function capsule(a: XY, b: XY, r: number): Shape {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const s = new Shape();
  s.absarc(b[0], b[1], r, ang - Math.PI / 2, ang + Math.PI / 2, false);
  s.absarc(a[0], a[1], r, ang + Math.PI / 2, ang + (3 * Math.PI) / 2, false);
  s.closePath();
  return s;
}

export function roundRect<T extends Path>(p: T, hw: number, hh: number, r: number): T {
  p.moveTo(-hw + r, -hh);
  p.lineTo(hw - r, -hh);
  p.quadraticCurveTo(hw, -hh, hw, -hh + r);
  p.lineTo(hw, hh - r);
  p.quadraticCurveTo(hw, hh, hw - r, hh);
  p.lineTo(-hw + r, hh);
  p.quadraticCurveTo(-hw, hh, -hw, hh - r);
  p.lineTo(-hw, -hh + r);
  p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return p;
}

/** Cilindro a lo largo de X. */
export function barX(x0: number, x1: number, r: number, y: number, z: number, material: Material, segments = 32): Mesh {
  const m = new Mesh(new CylinderGeometry(r, r, x1 - x0, segments), material);
  m.rotation.z = -Math.PI / 2;
  m.position.set((x0 + x1) / 2, y, z);
  return m;
}

/** Disco plano (eje Z) entre z0 y z1. */
export function disc(r: number, x: number, y: number, z0: number, z1: number, material: Material | Material[], segments = 48): Mesh {
  const m = new Mesh(new CylinderGeometry(r, r, Math.abs(z1 - z0), segments), material);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, (z0 + z1) / 2);
  return m;
}

/** UV planas: la textura de la esfera cubre el diámetro completo aunque la malla sea un recorte. */
function planarUV(geo: BufferGeometry, ox: number, oy: number, R: number) {
  const pos = geo.attributes.position;
  const uv: number[] = [];
  for (let i = 0; i < pos.count; i++) uv.push((pos.getX(i) + ox) / (2 * R) + 0.5, (pos.getY(i) + oy) / (2 * R) + 0.5);
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
}

/** Contorno de una palanca: sigue un eje con anchos por punto y termina redondeada. */
export function leverShape(spine: XY[], widths: number[]): Shape {
  const n = spine.length;
  const normals = spine.map((_, i) => {
    const a = spine[Math.max(0, i - 1)];
    const b = spine[Math.min(n - 1, i + 1)];
    const t = new Vector2(b[0] - a[0], b[1] - a[1]).normalize();
    return new Vector2(-t.y, t.x);
  });
  const side = (i: number, s: 1 | -1) => new Vector2(spine[i][0], spine[i][1]).addScaledVector(normals[i], (s * widths[i]) / 2);
  const s = new Shape();
  s.moveTo(side(0, 1).x, side(0, 1).y);
  for (let i = 1; i < n; i++) s.lineTo(side(i, 1).x, side(i, 1).y);
  const nl = normals[n - 1];
  s.absarc(spine[n - 1][0], spine[n - 1][1], widths[n - 1] / 2, Math.atan2(nl.y, nl.x), Math.atan2(nl.y, nl.x) - Math.PI, true);
  for (let i = n - 2; i >= 0; i--) s.lineTo(side(i, -1).x, side(i, -1).y);
  const n0 = normals[0];
  s.absarc(spine[0][0], spine[0][1], widths[0] / 2, Math.atan2(n0.y, n0.x) + Math.PI, Math.atan2(n0.y, n0.x), true);
  return s;
}

/** Puente en "Y": tres brazos redondeados unidos por curvas suaves alrededor del centro. */
function yBridgeShape(c: XY, arms: { to: XY; hw: number }[]): Shape {
  const sorted = arms
    .map((a) => {
      const d = new Vector2(a.to[0] - c[0], a.to[1] - c[1]).normalize();
      return { ...a, d, p: new Vector2(-d.y, d.x), ang: Math.atan2(d.y, d.x) };
    })
    .sort((a, b) => a.ang - b.ang);
  const C = new Vector2(...c);
  const s = new Shape();
  sorted.forEach((arm, i) => {
    const E = new Vector2(...arm.to);
    const r0 = arm.hw * 1.7;
    const rs = C.clone().addScaledVector(arm.d, r0).addScaledVector(arm.p, -arm.hw);
    const re = E.clone().addScaledVector(arm.p, -arm.hw);
    if (i === 0) s.moveTo(rs.x, rs.y);
    else s.lineTo(rs.x, rs.y);
    s.lineTo(re.x, re.y);
    const pa = Math.atan2(arm.p.y, arm.p.x);
    s.absarc(E.x, E.y, arm.hw, pa + Math.PI, pa + TAU, false);
    const ls = C.clone().addScaledVector(arm.d, r0).addScaledVector(arm.p, arm.hw);
    s.lineTo(ls.x, ls.y);
    // Curva cóncava hasta el brazo siguiente
    const next = sorted[(i + 1) % sorted.length];
    const nrs = C.clone().addScaledVector(next.d, next.hw * 1.7).addScaledVector(next.p, -next.hw);
    const bis = arm.d.clone().add(next.d).normalize();
    const ctrl = C.clone().addScaledVector(bis, (arm.hw + next.hw) * 0.55);
    s.quadraticCurveTo(ctrl.x, ctrl.y, nrs.x, nrs.y);
  });
  return s;
}

/* ---------- Materiales propios ---------- */

export /** Acero azulado al calor: tornillos del calibre y agujas. */
const blued = () =>
  new MeshPhysicalMaterial({ color: '#1f3a86', metalness: 0.7, roughness: 0.24, clearcoat: 0.6, emissive: '#0b1a4d', emissiveIntensity: 0.55 });

/** Agujas de hora y minutos: azul casi negro, pulido, que destaca sobre la plata. */
const bluedDark = () =>
  new MeshPhysicalMaterial({ color: '#16224a', metalness: 0.8, roughness: 0.18, clearcoat: 0.8, emissive: '#060c24', emissiveIntensity: 0.4, side: DoubleSide });

/** Dorado del calibre con el damasquinado (Côtes de Genève) teñido. UV del extrude en mm. */
function giltCotes(maxAnisotropy: number) {
  const { map, roughness } = makeCotesTexture(maxAnisotropy);
  for (const t of [map, roughness]) {
    t.repeat.set(0.075, 0.075);
    t.rotation = 0.35;
  }
  return new MeshPhysicalMaterial({ color: '#ffd889', map, roughnessMap: roughness, metalness: 1, roughness: 0.26, clearcoat: 0.25, envMapIntensity: 1.6 });
}

export const movementSteel = (rough = 0.08) =>
  new MeshPhysicalMaterial({ color: '#e4e7eb', metalness: 1, roughness: rough, clearcoat: 0.3, clearcoatRoughness: 0.05, envMapIntensity: 1.5 });

/* ---------- Caja, asas, tapa ---------- */

/** Asa facetada: prisma con lomo en punta y ranura lateral, barrido a lo largo de una curva que baja hacia la muñeca. */
export interface LugSpec {
  path: readonly (readonly [number, number])[];
  width: readonly [number, number];
  height: readonly [number, number];
}
export function lugGeometry(spec: LugSpec = BK.lug): BufferGeometry {
  const { path, width, height } = spec;
  const curve = new CatmullRomCurve3(path.map(([y, z]) => new Vector3(0, y, z)));
  const N = 36;
  // Asa estilizada: sección redondeada (media elipse sobre base plana), pulida
  const profile = (w: number, h: number): [number, number][] => {
    const pts: [number, number][] = [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
    ];
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * Math.PI;
      pts.push([(Math.cos(a) * w) / 2, -h / 2 + 0.25 * h + Math.sin(a) * 0.75 * h]);
    }
    return pts;
  };
  const rings: Vector3[][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const p = curve.getPointAt(t);
    const tg = curve.getTangentAt(t);
    const up = new Vector3(0, -tg.z, tg.y).normalize();
    // Se afina hacia la punta y termina en bisel
    const w = width[0] + (width[1] - width[0]) * t;
    const h = height[0] + (height[1] - height[0]) * t;
    rings.push(profile(w, h).map(([x, u]) => p.clone().addScaledVector(up, u).setX(x)));
  }
  const pos: number[] = [];
  const push = (...vs: Vector3[]) => vs.forEach((v) => pos.push(v.x, v.y, v.z));
  const m = rings[0].length;
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < m; j++) {
      const a = rings[i][j];
      const b = rings[i][(j + 1) % m];
      const c = rings[i + 1][(j + 1) % m];
      const d = rings[i + 1][j];
      push(a, b, c, a, c, d);
    }
  }
  // Tapa de la punta
  const end = rings[N];
  const prof = profile(width[1], height[1]).map(([x, y]) => new Vector2(x, y));
  for (const [a, b, c] of ShapeUtils.triangulateShape(prof, [])) push(end[a], end[b], end[c]);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals(); // sin índices: cada cara con su normal, aristas vivas
  return geo;
}

function buildCase(): Group {
  const g = new Group();
  g.name = 'caja';
  const { outerR: R, innerR, zBack, zFront } = BK.case;
  const gold = polishedSteel();
  // Carrura de flanco redondeado, pulida
  g.add(
    lathe(
      [
        [innerR, zBack],
        [R - 0.9, zBack],
        [R - 0.35, zBack + 0.25],
        [R - 0.05, zBack + 1.0],
        [R + 0.05, -1.6],
        [R, -0.2],
        [R - 0.2, 0.9],
        [R - 0.6, zFront - 0.05],
        [innerR + 0.1, zFront],
        [innerR, zFront - 0.35],
        [innerR, zBack],
      ],
      gold,
      192,
    ),
  );
  // Cuatro asas facetadas
  const lugMat = polishedSteel();
  lugMat.side = DoubleSide;
  const lug = lugGeometry();
  for (const sx of [1, -1]) {
    for (const sy of [1, -1]) {
      const m = new Mesh(lug, lugMat);
      m.position.x = sx * BK.lug.x;
      m.scale.y = sy;
      g.add(m);
    }
  }
  // Pasadores de la correa
  const pin = new MeshPhysicalMaterial({ color: '#b8bbbf', metalness: 1, roughness: 0.3 });
  for (const sy of [1, -1]) g.add(barX(-BK.lug.x - 0.4, BK.lug.x + 0.4, BK.springBar.r, sy * BK.springBar.y, BK.springBar.z, pin));
  // Tubo de la corona
  g.add(barX(R - 0.4, BK.crown.tubeFrom + 0.8, 1.15, 0, BK.crown.z, polishedSteel()));
  return g;
}

/**
 * Tapa roscada con ventana: aro de acero pulido con la leyenda grabada, borde con muescas y
 * cristal transparente que deja ver el calibre dorado.
 */
function buildCaseBack(legend: string, maxAnisotropy: number): Group {
  const g = new Group();
  g.name = 'fondo';
  const { r, glassR, zFront, zBack } = BK.back;
  const steel = new MeshPhysicalMaterial({ color: '#cfd3d8', metalness: 1, roughness: 0.14, clearcoat: 0.4, envMapIntensity: 1.5 });
  // Flanco del aro y escalón hacia el cristal
  g.add(
    lathe(
      [
        [BK.case.innerR + 0.2, zFront],
        [r, zFront],
        [r, zFront - 0.35],
        [r - 0.35, zBack + 0.05],
        [r - 0.6, zBack],
      ],
      steel,
      160,
    ),
  );
  g.add(lathe([[glassR + 0.05, zBack], [glassR - 0.15, zBack + 0.35], [glassR - 0.15, zFront]], steel, 128));
  const tex = makeBackRingTexture(legend, maxAnisotropy);
  const ring = flatRing(glassR, r - 0.6, zBack, zBack, new MeshPhysicalMaterial({ color: '#ffffff', map: tex.map, bumpMap: tex.bump, bumpScale: 1.4, metalness: 1, roughness: 0.2, envMapIntensity: 1.5 }), 192);
  // El mapa cubre el diámetro r del aro completo
  const uv = ring.geometry.attributes.uv;
  const pos = ring.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (2 * r) + 0.5, pos.getY(i) / (2 * r) + 0.5);
  ring.rotation.y = Math.PI;
  ring.position.z = zBack * 2; // al girar 180°, z pasa a −z: se compensa para dejarlo en zBack
  g.add(ring);
  // Seis muescas para la llave de la tapa roscada
  const slot = new MeshPhysicalMaterial({ color: '#2a2d31', metalness: 1, roughness: 0.5 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + Math.PI / 6;
    const n = new Mesh(new BoxGeometry(0.5, 1.1, 0.2), slot);
    n.position.set(Math.cos(a) * (r - 0.45), Math.sin(a) * (r - 0.45), zBack + 0.15);
    n.rotation.z = a + Math.PI / 2;
    g.add(n);
  }
  // Cristal transparente
  const glass = new Mesh(new CircleGeometry(glassR - 0.1, 96), sapphire());
  glass.position.z = zBack + 0.25;
  g.add(glass);
  return g;
}

function buildBezel(): Mesh {
  const { innerR, outerR, zBase, zTop } = BK.bezel;
  const m = lathe(
    [
      [innerR, zBase],
      [outerR - 0.25, zBase],
      [outerR, zBase + 0.3],
      [outerR - 0.05, zBase + 0.7],
      [outerR - 0.45, zTop - 0.2],
      [outerR - 1.2, zTop],
      [innerR + 0.25, zTop - 0.03],
      [innerR, zTop - 0.25],
      [innerR, zBase],
    ],
    polishedSteel(),
    192,
  );
  m.name = 'bisel';
  return m;
}

function buildCrystal(): Mesh {
  const { r, zEdge, zWall, dome } = BK.crystal;
  const pts: [number, number][] = [];
  for (let k = 0; k <= 40; k++) {
    const rr = (r * k) / 40;
    pts.push([rr, zWall + dome * Math.pow(1 - (rr / r) ** 2, 0.8)]);
  }
  pts.push([r, zEdge]);
  const m = lathe(pts, sapphire(), 160);
  m.name = 'cristal';
  return m;
}

function buildCrown(): Group {
  const g = new Group();
  g.name = 'corona';
  const { z, tubeFrom, stemTo, to, r, flutes } = BK.crown;
  g.add(barX(tubeFrom, stemTo + 0.1, 0.62, 0, z, polishedSteel()));
  const geo = new CylinderGeometry(r, r, to - stemTo, flutes * 6, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    // Estrías profundas, con la arista de cada una apenas redondeada
    const k = 1 - 0.1 * Math.pow(0.5 + 0.5 * Math.cos(a * flutes), 2);
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  const crown = new Mesh(geo, polishedSteel());
  crown.rotation.z = -Math.PI / 2;
  crown.position.set((stemTo + to) / 2, 0, z);
  g.add(crown);
  const cap = new Mesh(new SphereGeometry(r * 0.86, 48, 16, 0, TAU, 0, Math.PI / 2), polishedSteel());
  cap.rotation.z = -Math.PI / 2;
  cap.scale.set(1, 0.32, 1);
  cap.position.set(to, 0, z);
  g.add(cap);
  return g;
}

/** Pulsadores cilíndricos con cabeza redondeada a las 2 y a las 4. */
function buildPushers(): { group: Group; angle: number }[] {
  const { angle, from, to, r } = BK.pusher;
  return [angle, -angle].map((a) => {
    const g = new Group();
    g.name = 'pulsador';
    g.add(barX(from - 0.6, from + 1.4, 0.75, 0, 0, polishedSteel()));
    g.add(barX(from + 1.2, to - 0.4, r, 0, 0, polishedSteel(), 40));
    const cap = new Mesh(new SphereGeometry(r, 32, 12, 0, TAU, 0, Math.PI / 2), polishedSteel());
    cap.rotation.z = -Math.PI / 2;
    cap.scale.set(1, 0.4, 1);
    cap.position.x = to - 0.4;
    g.add(cap);
    g.rotation.z = a;
    g.position.z = BK.crown.z;
    return { group: g, angle: a };
  });
}

/* ---------- Esfera y agujas ---------- */

/** Aguja "feuille" (hoja) con lomo central en relieve: dos caras inclinadas que toman la luz. */
function leafHand(length: number, width: number, material: Material): Group {
  const keys: [number, number][] = [
    [-0.2, 0.14],
    [-0.06, 0.3],
    [0.06, 0.2],
    [0.22, 0.16],
    [0.45, 0.4],
    [0.63, 0.5],
    [0.8, 0.38],
    [0.93, 0.15],
    [1, 0],
  ];
  const halfW = (t: number) => {
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const [t0, w0] = keys[i - 1];
        const [t1, w1] = keys[i];
        const k = (t - t0) / (t1 - t0);
        return (w0 + (w1 - w0) * (k * k * (3 - 2 * k))) * width;
      }
    }
    return 0;
  };
  const N = 60;
  const ridge = width * 0.2;
  const pos: number[] = [];
  const v = (x: number, y: number, z: number) => pos.push(x, y, z);
  for (let i = 0; i < N; i++) {
    const t0 = -0.2 + (1.2 * i) / N;
    const t1 = -0.2 + (1.2 * (i + 1)) / N;
    const [y0, y1] = [t0 * length, t1 * length];
    const [w0, w1] = [halfW(t0), halfW(t1)];
    const [h0, h1] = [w0 > 0 ? ridge : 0, w1 > 0 ? ridge : 0];
    // Cara izquierda, derecha y dorso plano
    v(0, y0, h0); v(-w0, y0, 0); v(-w1, y1, 0);
    v(0, y0, h0); v(-w1, y1, 0); v(0, y1, h1);
    v(0, y0, h0); v(w1, y1, 0); v(w0, y0, 0);
    v(0, y0, h0); v(0, y1, h1); v(w1, y1, 0);
    v(-w0, y0, 0); v(w0, y0, 0); v(w1, y1, 0);
    v(-w0, y0, 0); v(w1, y1, 0); v(-w1, y1, 0);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  const g = new Group();
  g.add(new Mesh(geo, material));
  const hub = disc(width * 0.45, 0, 0, 0, 0.22, material, 32);
  g.add(hub);
  return g;
}

/** Abertura clásica de fase lunar: semicírculo con dos jorobas abajo que tapan la luna al entrar y salir. */
function moonApertureShape(a: number): Shape {
  const s = new Shape();
  s.moveTo(a, 0);
  s.absarc(0, 0, a, 0, Math.PI, false);
  s.absarc(-a / 2, 0, a / 2, Math.PI, 0, true);
  s.absarc(a / 2, 0, a / 2, Math.PI, 0, true);
  return s;
}

/** Edad de la Luna (0–1) para una fecha: mes sinódico de 29,53 días desde una luna nueva conocida. */
function moonAge(now: Date): number {
  const days = (now.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
  return (((days / 29.530588) % 1) + 1) % 1;
}

function buildDial(brand: string, maxAnisotropy: number) {
  const D = BK.dial;
  const dial = new Group();
  dial.name = 'esfera';
  const now = new Date();
  const tex = makeBaikalDialTexture(brand, now, maxAnisotropy);
  // Plata satinada: algo de metal para que el guilloché tome la luz, sin perder el blanco
  const faceMat = new MeshPhysicalMaterial({
    map: tex,
    metalness: 0.45,
    roughness: 0.32,
    clearcoat: 0.5,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.25,
    side: DoubleSide,
  });
  const shape = new Shape();
  shape.absarc(0, 0, D.r, 0, TAU, false);
  for (const sub of BK_SUBDIALS) {
    const hole = new Path();
    hole.absarc(sub.x, sub.y, D.subR, 0, TAU, true);
    shape.holes.push(hole);
  }
  const faceGeo = new ShapeGeometry(shape, 128);
  planarUV(faceGeo, 0, 0, D.r);
  const face = new Mesh(faceGeo, faceMat);
  face.position.z = D.z;
  dial.add(face);
  // Contadores hundidos con anillo pulido fino
  const wallMat = new MeshPhysicalMaterial({ color: '#c9cbcf', metalness: 0.6, roughness: 0.3, side: DoubleSide });
  const ringMat = polishedSteel();
  for (const sub of BK_SUBDIALS) {
    const floorGeo = new CircleGeometry(D.subR, 96);
    planarUV(floorGeo, sub.x, sub.y, D.r);
    const floor = new Mesh(floorGeo, faceMat);
    floor.position.set(sub.x, sub.y, D.z - D.subDepth);
    const wall = new Mesh(new CylinderGeometry(D.subR, D.subR, D.subDepth, 96, 1, true), wallMat);
    wall.rotation.x = Math.PI / 2;
    wall.position.set(sub.x, sub.y, D.z - D.subDepth / 2);
    const lip = new Mesh(new TorusGeometry(D.subR + 0.04, 0.06, 8, 96), ringMat);
    lip.position.set(sub.x, sub.y, D.z + 0.01);
    dial.add(floor, wall, lip);
  }
  dial.add(disc(D.r, 0, 0, D.z - D.subDepth - 0.4, D.z - D.subDepth - 0.04, wallMat, 128));

  // Fase lunar: disco de lunas visto por la abertura del contador de las 6
  const moonTex = makeMoonDiscTexture(maxAnisotropy);
  moonTex.center.set(0.5, 0.5);
  const mr = BK_MOON.r;
  const apGeo = new ShapeGeometry(moonApertureShape(mr), 48);
  planarUV(apGeo, 0, 0, mr);
  const aperture = new Mesh(apGeo, new MeshPhysicalMaterial({ map: moonTex, metalness: 0.3, roughness: 0.35, clearcoat: 0.6, envMapIntensity: 1.2 }));
  aperture.position.set(0, D.moonY + BK_MOON.dy, D.z - D.subDepth + 0.02);
  dial.add(aperture);
  // Una vuelta del disco = dos lunaciones (lleva dos lunas)
  const setMoon = (date: Date) => {
    moonTex.rotation = -moonAge(date) * Math.PI + Math.PI / 2;
  };
  setMoon(now);

  // Marco pulido de la ventanilla de fecha
  const frame = roundRect(new Shape(), BK_DATE.w / 2 + 0.22, BK_DATE.h / 2 + 0.22, 0.12);
  frame.holes.push(roundRect(new Path(), BK_DATE.w / 2, BK_DATE.h / 2, 0.06));
  const frameMesh = extrude(frame, D.z, D.z + 0.16, 0.04, polishedSteel(), 1);
  frameMesh.position.set(BK_DATE.x, BK_DATE.y, 0);
  dial.add(frameMesh);

  // Agujas: hoja azul pavonado para horas y minutos; trotadora y contadores en azul térmico
  const darkBlue = bluedDark();
  const hands = new Group();
  hands.name = 'agujas';
  const hour = leafHand(8.6, 1.3, darkBlue);
  hour.position.z = D.z + 0.28;
  const minute = leafHand(13.6, 1.05, darkBlue);
  minute.position.z = D.z + 0.52;
  const blue = blued();
  const chrono = new Group();
  const needle = new Mesh(new BoxGeometry(0.14, 18.4, 0.06), blue);
  needle.position.y = 6.2;
  chrono.add(needle, disc(0.6, 0, -2.7, -0.04, 0.04, blue, 32), disc(0.5, 0, 0, -0.05, 0.12, blue, 32));
  chrono.position.z = D.z + 0.78;
  const subHand = (material: Material, len = D.subR * 1.2) => {
    const g = new Group();
    const n = new Mesh(new BoxGeometry(0.13, len, 0.05), material);
    n.position.y = len * 0.31;
    g.add(n, disc(0.32, 0, 0, -0.04, 0.08, material, 24));
    return g;
  };
  const smallSec = subHand(blue);
  smallSec.position.set(-D.subOff, 0, D.z - D.subDepth + 0.1);
  const counter = subHand(blue);
  counter.position.set(D.subOff, 0, D.z - D.subDepth + 0.1);
  // Aguja roja del calendario en el contador de la fase lunar
  const datePointer = subHand(new MeshPhysicalMaterial({ color: '#b3342c', metalness: 0.3, roughness: 0.35, clearcoat: 0.6 }), D.subR * 1.15);
  datePointer.position.set(0, D.moonY, D.z - D.subDepth + 0.14);
  datePointer.rotation.z = -((now.getDate() - 0.5) / 31) * TAU;
  const cap = disc(0.34, 0, 0, D.z + 0.8, D.z + 0.98, polishedSteel(), 32);
  hands.add(hour, minute, chrono, smallSec, counter, datePointer, cap);

  const setTime = (t: Date, chronoSeconds: number, smooth: boolean) => {
    const s = t.getSeconds() + (smooth ? t.getMilliseconds() / 1000 : 0);
    const m = t.getMinutes() + s / 60;
    const hr = (t.getHours() % 12) + m / 60;
    hour.rotation.z = -(hr / 12) * TAU;
    minute.rotation.z = -(m / 60) * TAU;
    smallSec.rotation.z = -((smooth ? s : Math.floor(s)) / 60) * TAU;
    // 21.600 alt/h: la trotadora avanza en sextos de segundo
    const cs = smooth ? Math.floor(chronoSeconds * 6) / 6 : Math.floor(chronoSeconds);
    chrono.rotation.z = -((cs % 60) / 60) * TAU;
    counter.rotation.z = -(((chronoSeconds / 60) % 30) / 30) * TAU;
  };
  return { dial, hands, setTime, setMoon };
}

/* ---------- Calibre de rueda de pilares ---------- */

/**
 * Cronógrafo de cuerda manual en cuatro capas que se separan al despiezar:
 * platina perlada, tren dorado, puentes (con el volante) y el mecanismo del cronógrafo.
 * Todo mira hacia atrás (−Z), que es lo que se ve al sacar la tapa.
 */
function buildMovement(maxAnisotropy: number) {
  const { r: R, front, back } = BK.movement;
  const C: XY = [0.4, -0.8];
  const BAL: XY = [-1.2, 9.2];
  const zBr = [back - 0.45, back - 1.15] as const; // puentes: de −1,35 a −2,05
  const zCh = zBr[1] - 0.12; // base del mecanismo del cronógrafo

  const steel = movementSteel(0.2);
  const slot = new MeshPhysicalMaterial({ color: '#16181b', roughness: 0.6 });
  const rubyMat = ruby();
  const giltMat = gilt();
  // Puentes dorados con damasquinado y biseles pulidos dorados; tornillos azulados
  const bridgeMat = giltCotes(maxAnisotropy);
  const screwBlue = blued();
  const anglage = new MeshPhysicalMaterial({ color: "#f6d98f", metalness: 1, roughness: 0.06, clearcoat: 0.4, envMapIntensity: 1.7 });

  /** Tornillo ranurado mirando hacia atrás. */
  const screw = (parent: Group, x: number, y: number, z: number, r = 0.55) => {
    parent.add(disc(r, x, y, z, z - 0.22, screwBlue, 28));
    const s = new Mesh(new BoxGeometry(r * 1.8, r * 0.28, 0.1), slot);
    s.position.set(x, y, z - 0.2);
    s.rotation.z = ((x * 7 + y * 13) % 10) * 0.3;
    parent.add(s);
  };
  /** Rubí en su chatón pulido. */
  const jewel = (parent: Group, x: number, y: number, z: number, r = 0.34) => {
    const chaton = new Mesh(new TorusGeometry(r + 0.12, 0.09, 8, 32), anglage);
    chaton.position.set(x, y, z - 0.02);
    parent.add(chaton, disc(r, x, y, z, z - 0.08, rubyMat, 24));
  };
  const gear = (parent: Group, x: number, y: number, z: number, teeth: number, radius: number, material: Material, depth = 0.2, holes = 5) => {
    const geo = gearGeometry(teeth, radius, depth, holes);
    geo.center();
    const m = new Mesh(geo, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  /* Capa 1: platina */
  const plate = new Group();
  plate.name = 'platina';
  const perlage = makePerlageTexture(maxAnisotropy);
  perlage.repeat.set(3, 3);
  const plateFace = new MeshPhysicalMaterial({ color: '#e9bf68', map: perlage, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.5 });
  plate.add(disc(R, 0, 0, front, back, [anglage, plateFace, plateFace], 128));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3;
    screw(plate, Math.cos(a) * (R - 0.9), Math.sin(a) * (R - 0.9), back, 0.42);
  }

  /* Capa 2: tren de rodaje dorado */
  const train = new Group();
  train.name = 'tren';
  const zT = back - 0.2;
  const wheels = [
    { m: gear(train, ...C, zT, 80, 3.4, giltMat), speed: 0.05 },
    { m: gear(train, -4.8, 1.2, zT - 0.05, 64, 2.5, giltMat), speed: -0.4 },
    { m: gear(train, 5.0, 0.9, zT, 60, 2.3, giltMat), speed: 1.05 },
    { m: gear(train, 5.4, -6.6, zT + 0.05, 90, 3.8, giltMat, 0.5, 0), speed: 0.012 },
    { m: gear(train, 2.6, 5.6, zT - 0.1, 15, 1.25, steel, 0.16, 0), speed: -3.2 },
  ];
  // Piñones de acero bajo cada rueda
  for (const [x, y] of [C, [-4.8, 1.2], [5.0, 0.9]] as XY[]) train.add(disc(0.45, x, y, back + 0.05, zT - 0.15, steel, 20));
  // Ancla (horquilla) entre la rueda de escape y el volante
  const fork = new Mesh(new ExtrudeGeometry(leverShape([[2.0, 6.4], [0.6, 7.4], [-0.4, 8.2]], [0.7, 0.4, 0.3]), { depth: 0.14, bevelEnabled: false }), steel);
  fork.position.z = zT - 0.3;
  train.add(fork);

  /* Capa 3: puentes, volante y escape */
  const bridges = new Group();
  bridges.name = 'puentes';
  const yArms = [
    { to: [-9.8, 3.2] as XY, hw: 2.0 },
    { to: [9.8, 2.6] as XY, hw: 2.0 },
    { to: [-2.6, -11.0] as XY, hw: 2.2 },
  ];
  bridges.add(extrude(yBridgeShape(C, yArms), zBr[1], zBr[0], 0.09, [bridgeMat, anglage]));
  for (const a of yArms) screw(bridges, ...a.to, zBr[1]);
  jewel(bridges, -4.8, 1.2, zBr[1]);
  jewel(bridges, 5.0, 0.9, zBr[1]);
  // Puente de escape y puente de barrilete
  bridges.add(extrude(capsule([2.6, 5.6], [6.0, 7.4], 0.95), zBr[1] + 0.2, zBr[0], 0.07, [bridgeMat, anglage]));
  jewel(bridges, 2.6, 5.6, zBr[1] + 0.2, 0.26);
  screw(bridges, 6.0, 7.4, zBr[1] + 0.2, 0.45);
  bridges.add(extrude(capsule([5.4, -6.6], [3.0, -10.6], 2.6), zBr[1], zBr[0], 0.09, [bridgeMat, anglage]));
  screw(bridges, 3.0, -10.6, zBr[1]);
  // Rochete y rueda de corona de acero sobre el puente de barrilete
  const ratchet = gear(bridges, 5.4, -6.6, zBr[1] - 0.12, 48, 3.2, steel, 0.24, 0);
  screw(bridges, 5.4, -6.6, zBr[1] - 0.24, 0.75);
  const crownWheel = gear(bridges, 10.2, -4.4, zBr[1] - 0.12, 26, 1.5, steel, 0.22, 0);
  screw(bridges, 10.2, -4.4, zBr[1] - 0.24, 0.4);
  // Gallo del volante, con regulador F/S
  const zCock = [zBr[1] - 0.05, zBr[1] - 0.55] as const;
  bridges.add(extrude(capsule(BAL, [-7.4, 10.0], 1.5), zCock[1], zCock[0], 0.08, [bridgeMat, anglage]));
  bridges.add(disc(1.9, ...BAL, zCock[0], zCock[1] + 0.02, bridgeMat, 48));
  screw(bridges, -7.4, 10.0, zCock[1]);
  jewel(bridges, ...BAL, zCock[1], 0.3);
  const regulator = new Mesh(new ExtrudeGeometry(leverShape([BAL, [1.4, 10.6], [3.0, 11.2]], [0.9, 0.35, 0.2]), { depth: 0.1, bevelEnabled: false }), movementSteel(0.08));
  regulator.position.z = zCock[1] - 0.12;
  bridges.add(regulator);
  // Volante dorado con tornillos de compensación y espiral
  const balance = new Group();
  balance.add(new Mesh(new TorusGeometry(3.0, 0.2, 12, 96), giltMat));
  for (const a of [0, Math.PI / 2]) {
    const arm = new Mesh(new BoxGeometry(6.0, 0.28, 0.12), giltMat);
    arm.rotation.z = a;
    balance.add(arm);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const s = new Mesh(new CylinderGeometry(0.13, 0.13, 0.36, 10), giltMat);
    s.rotation.z = a - Math.PI / 2;
    s.position.set(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0);
    balance.add(s);
  }
  const spiral: Vector3[] = [];
  for (let i = 0; i <= 420; i++) {
    const t = i / 420;
    const a = t * TAU * 9;
    const rr = 0.55 + t * 1.85;
    spiral.push(new Vector3(Math.cos(a) * rr, Math.sin(a) * rr, -0.22));
  }
  balance.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(spiral), 840, 0.028, 3, false), new MeshPhysicalMaterial({ color: '#bfc6d0', metalness: 1, roughness: 0.2 })));
  balance.position.set(...BAL, zBr[1] + 0.15);
  bridges.add(balance);

  /* Capa 4: mecanismo del cronógrafo en acero pulido */
  const chronoWorks = new Group();
  chronoWorks.name = 'cronografo';
  // Palancas de acero satinado (en la foto se ven claras, no espejadas)
  const leverSteel = new MeshPhysicalMaterial({ color: '#d9dce0', metalness: 0.85, roughness: 0.36, envMapIntensity: 1.6 });
  const lever = (spine: XY[], widths: number[], z0: number, z1: number) =>
    chronoWorks.add(extrude(leverShape(spine, widths), z1, z0, 0.05, [leverSteel, movementSteel(0.05)]));
  // Rueda de pilares: base dentada oscura, seis pilares y tapa con tornillo
  const CW: XY = [8.6, 6.6];
  const columnWheel = new Group();
  columnWheel.position.set(...CW, 0);
  const darkSteel = new MeshPhysicalMaterial({ color: '#4d535b', metalness: 1, roughness: 0.22, clearcoat: 0.5 });
  gear(columnWheel, 0, 0, zCh - 0.12, 18, 1.9, darkSteel, 0.24, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const p = new Mesh(new BoxGeometry(0.6, 0.62, 0.7), darkSteel);
    p.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, zCh - 0.6);
    p.rotation.z = a;
    columnWheel.add(p);
  }
  columnWheel.add(disc(0.95, 0, 0, zCh - 0.95, zCh - 1.05, steel, 32));
  screw(columnWheel, 0, 0, zCh - 1.05, 0.45);
  chronoWorks.add(columnWheel);
  // Rueda central del cronógrafo y corazón de puesta a cero
  const runner = gear(chronoWorks, ...C, zCh - 0.1, 90, 3.2, giltMat, 0.16, 6);
  const heart = new Shape();
  heart.moveTo(0, -1.4);
  heart.bezierCurveTo(1.6, -0.2, 1.3, 1.3, 0, 0.75);
  heart.bezierCurveTo(-1.3, 1.3, -1.6, -0.2, 0, -1.4);
  const heartCam = extrude(heart, zCh - 0.5, zCh - 0.22, 0.04, [movementSteel(0.05), movementSteel(0.05)]);
  heartCam.position.set(C[0], C[1], 0);
  chronoWorks.add(heartCam);
  jewel(chronoWorks, ...C, zCh - 0.5, 0.28);
  // Embrague con su rueda intermedia
  lever([[-10.6, -3.0], [-8.6, -0.4], [-5.8, 1.6], [-3.0, 2.8]], [1.5, 1.0, 0.9, 1.3], zCh, zCh - 0.24);
  const intermediate = gear(chronoWorks, -3.0, 2.8, zCh - 0.36, 44, 1.6, giltMat, 0.16, 4);
  jewel(chronoWorks, -3.0, 2.8, zCh - 0.46, 0.22);
  screw(chronoWorks, -10.6, -3.0, zCh - 0.24, 0.5);
  // Martillo de puesta a cero (de la pulsadora de las 4 al corazón)
  lever([[11.6, -5.2], [8.6, -3.6], [5.4, -2.4], [2.6, -1.9]], [1.7, 1.2, 1.0, 1.6], zCh - 0.08, zCh - 0.34);
  screw(chronoWorks, 11.6, -5.2, zCh - 0.34, 0.5);
  // Palanca de mando (pulsadora de las 2 a la rueda de pilares) y freno
  lever([[12.4, 3.4], [11.2, 5.0], [9.9, 5.9]], [1.2, 0.8, 0.5], zCh - 0.02, zCh - 0.22);
  screw(chronoWorks, 12.4, 3.4, zCh - 0.22, 0.42);
  lever([[-7.0, -9.6], [-4.4, -7.6], [-1.6, -4.6]], [1.3, 0.9, 0.7], zCh, zCh - 0.2);
  screw(chronoWorks, -7.0, -9.6, zCh - 0.2, 0.45);
  // Rueda del contador de minutos
  const minuteWheel = gear(chronoWorks, 6.6, 2.4, zCh - 0.08, 30, 1.4, giltMat, 0.16, 3);
  jewel(chronoWorks, 6.6, 2.4, zCh - 0.2, 0.22);
  // Resortes de alambre pulido
  const wire = movementSteel(0.1);
  for (const pts of [
    [[11.0, -8.0], [9.6, -7.2], [8.2, -5.0], [7.8, -3.6]],
    [[-9.8, 1.6], [-9.0, 3.4], [-7.4, 4.0], [-6.6, 2.6]],
    [[12.2, 7.2], [11.6, 8.4], [10.2, 8.6]],
  ] as XY[][]) {
    const curve = new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(x, y, zCh - 0.15)));
    chronoWorks.add(new Mesh(new TubeGeometry(curve, 48, 0.09, 6, false), wire));
  }

  const animate = (elapsed: number, chrono: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    // 18 000 alternancias por hora: 2,5 oscilaciones por segundo
    balance.rotation.z = Math.sin(elapsed * TAU * 2.5) * 2.2;
    for (const { m, speed } of wheels) m.rotation.z = elapsed * speed;
    ratchet.rotation.z = elapsed * 0.01;
    crownWheel.rotation.z = -elapsed * 0.02;
    runner.rotation.z = -((chrono % 60) / 60) * TAU;
    intermediate.rotation.z = (chrono / 60) * TAU * 2;
    minuteWheel.rotation.z = -((chrono / 1800) % 1) * TAU;
    // La rueda de pilares avanza un diente cada 4 s, con un salto suave
    const step = Math.floor(elapsed / 4) + Math.min(1, (elapsed % 4) * 3);
    columnWheel.rotation.z = -(step / 18) * TAU;
  };

  return {
    layers: [
      { group: plate, distance: 9, range: [0.3, 0.84] as [number, number] },
      { group: train, distance: 14, range: [0.32, 0.88] as [number, number] },
      { group: bridges, distance: 20, range: [0.34, 0.92] as [number, number] },
      { group: chronoWorks, distance: 27, range: [0.36, 0.96] as [number, number] },
    ],
    labelPoint: new Vector3(CW[0], CW[1], zCh - 1.1),
    animate,
  };
}

/* ---------- Correa de cuero ---------- */

export function strapGeometry(
  path: readonly XY[],
  sign: 1 | -1,
  n = 90,
  dims: { width: number; endWidth: number; thickness: number; tile: number } = BK.strap,
): { geo: BufferGeometry; curve: CatmullRomCurve3 } {
  const { width, endWidth, thickness, tile } = dims;
  const curve = new CatmullRomCurve3(path.map(([y, z]) => new Vector3(0, y * sign, z)));
  const len = curve.getLength();
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const corners: [number, number][] = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  for (let face = 0; face < 4; face++) {
    const start = pos.length / 3;
    const [c0, c1] = [corners[face], corners[(face + 1) % 4]];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = curve.getPointAt(t);
      const tg = curve.getTangentAt(t);
      const nrm = new Vector3(0, -tg.z, tg.y).normalize().multiplyScalar(sign);
      const hw = (width + (endWidth - width) * t) / 2;
      // Canto redondeado: el lomo se levanta un poco al centro del ancho
      for (const [cx, cn] of [c0, c1]) {
        const v = p.clone().addScaledVector(nrm, (cn * thickness) / 2);
        v.x += cx * hw;
        pos.push(v.x, v.y, v.z);
        // El reverso (cara 2) se mapea de 0 a 1 a lo largo: lleva el grabado una sola vez
        uv.push(face % 2 === 0 ? (cx + 1) / 2 : 0.02, face === 2 ? t : (t * len) / tile);
      }
      if (i < n) {
        const a = start + i * 2;
        index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  }
  const end = curve.getPointAt(1);
  const tgEnd = curve.getTangentAt(1);
  const nEnd = new Vector3(0, -tgEnd.z, tgEnd.y).normalize().multiplyScalar(sign);
  const capStart = pos.length / 3;
  for (const [cx, cn] of corners) {
    const v = end.clone().addScaledVector(nEnd, (cn * thickness) / 2);
    v.x += (cx * endWidth) / 2;
    pos.push(v.x, v.y, v.z);
    uv.push(0.02, 0);
  }
  index.push(capStart, capStart + 1, capStart + 2, capStart, capStart + 2, capStart + 3);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  // Material 0: cara y cantos; material 1: reverso
  geo.addGroup(0, n * 12, 0);
  geo.addGroup(n * 12, n * 6, 1);
  geo.addGroup(n * 18, n * 6 + 6, 0);
  geo.computeVertexNormals();
  return { geo, curve };
}

const STRAP_PATH: XY[] = [
  [BK.springBar.y, BK.springBar.z],
  [26.0, -2.6],
  [29.8, -5.1],
  [32.5, -9.5],
  [33.6, -15.7],
  [32.9, -22.1],
  [30.5, -27.5],
];

function buildStrapSide(sign: 1 | -1, withBuckle: boolean, maxAnisotropy: number, engraving: string) {
  const group = new Group();
  group.name = 'correa';
  // Cuero marrón oscuro con pespunte claro; el reverso de la hebilla lleva el grabado "Richard Marsell"
  const leather = makeLeatherTexture(maxAnisotropy);
  const mat = new MeshPhysicalMaterial({
    color: '#8c6f60',
    map: leather.map,
    bumpMap: leather.bump,
    bumpScale: 1.2,
    roughness: 0.5,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
    sheen: 0.15,
    sheenColor: '#4a2f20',
    side: DoubleSide,
  });
  const inner = makeLeatherInnerTexture(withBuckle ? engraving : null, maxAnisotropy);
  const innerMat = new MeshPhysicalMaterial({ color: '#8f7462', map: inner.map, bumpMap: inner.bump, bumpScale: 1.4, roughness: 0.85, sheen: 0.1, sheenColor: '#7a5a40', side: DoubleSide });
  const path = withBuckle ? STRAP_PATH : [...STRAP_PATH, [26.0, -32.6] as XY];
  const { geo, curve } = strapGeometry(path, sign);
  group.add(new Mesh(geo, [mat, innerMat]));

  if (withBuckle) {
    const t = curve.getTangentAt(1);
    const n = new Vector3(0, -t.z, t.y).normalize().multiplyScalar(sign);
    const basis = new Matrix4().makeBasis(new Vector3(1, 0, 0), t.clone(), n);
    // Hebilla clásica de varilla redondeada
    const buckle = new Group();
    const metal = polishedSteel();
    const outer = roundRect(new Shape(), 8.7, 4.2, 2.0);
    outer.holes.push(roundRect(new Path(), 7.7, 3.2, 1.3));
    buckle.add(extrude(outer, -0.5, 0.5, 0.22, metal, 3));
    const tongue = new Mesh(new BoxGeometry(0.75, 7.8, 0.5), metal);
    tongue.position.z = 0.4;
    buckle.add(tongue, barX(-7.7, 7.7, 0.42, -3.3, 0, metal));
    buckle.quaternion.setFromRotationMatrix(basis);
    buckle.position.copy(curve.getPointAt(1)).addScaledVector(t, 3.4);
    // Pasador de cuero
    const keeper = new Shape();
    roundRect(keeper, BK.strap.endWidth / 2 + 0.5, BK.strap.thickness / 2 + 0.45, 0.6);
    keeper.holes.push(roundRect(new Path(), BK.strap.endWidth / 2 + 0.05, BK.strap.thickness / 2 + 0.05, 0.4));
    const loop = extrude(keeper, -1.2, 1.2, 0.15, mat, 2);
    const loopGroup = new Group();
    loopGroup.add(loop);
    // El aro rodea la correa: su eje (Z del extrude) va a lo largo de la correa
    loopGroup.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(1, 0, 0), n, t.clone().negate()));
    loopGroup.position.copy(curve.getPointAt(0.93));
    group.add(buckle, loopGroup);
  }
  return { group, labelPoint: curve.getPointAt(0.45) };
}

/* ---------- Armado ---------- */

/**
 * Poljot International Baikal: cronógrafo de cuerda manual con fase lunar, con el mismo contrato que los
 * demás relojes. El fondo transparente deja ver el calibre dorado; al despiezar se abre en cuatro capas
 * (platina, tren, puentes damasquinados con tornillos azulados y mecanismo con rueda de pilares).
 */
export function buildBaikalChrono(opts: { maxAnisotropy: number; style: ModelStyle }): WatchModel {
  const inMetal = <T,>(build: () => T) => withMetal(opts.style.metal, build);
  const root = new Group();
  root.name = 'reloj';
  root.scale.setScalar(FRAME_SCALE);
  const nodes: ExplodeNode[] = [];
  const anchors: PartAnchor[] = [];

  const add = (object: Object3D, part: PartId, direction: [number, number, number], distance: number, range: [number, number]) => {
    tagPart(object, part);
    root.add(object);
    nodes.push({ object, part, base: object.position.clone(), offset: new Vector3(...direction).normalize().multiplyScalar(distance), range });
  };
  const anchor = (parent: Object3D, part: PartId, x: number, y: number, z: number) => {
    const o = new Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    anchors.push({ part, object: o });
  };

  const caseBody = inMetal(buildCase);
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -BK.lug.x - 1.2, -22.6, -1.6);
  // La tapa sale en diagonal para no tapar el calibre
  add(buildCaseBack(opts.style.fondoTexto ?? '5 ATM WATER RESISTANT ★ FINE MECHANICS ★ STAINLESS STEEL', opts.maxAnisotropy), 'caja', [0.6, 0.35, -1], 42, [0.14, 0.7]);

  const mv = buildMovement(opts.maxAnisotropy);
  // Las capas del calibre se abren en abanico hacia atrás y a un costado, para verlas por encima de la caja
  for (const { group, distance, range } of mv.layers) add(group, 'movimiento', [0.22, 0.1, -1], distance, range);
  anchors.push({ part: 'movimiento', object: (() => {
    const o = new Object3D();
    o.position.copy(mv.labelPoint);
    mv.layers[3].group.add(o);
    return o;
  })() });

  const dial = inMetal(() => buildDial(opts.style.firma ?? 'POLJOT INTERNATIONAL', opts.maxAnisotropy));
  add(dial.dial, 'esfera', [0, 0, 1], 11, [0.22, 0.76]);
  add(dial.hands, 'esfera', [0, 0, 1], 18, [0.16, 0.7]);
  anchor(dial.dial, 'esfera', 10.4, -10.4, BK.dial.z + 0.05);

  const bezel = inMetal(buildBezel);
  add(bezel, 'bisel', [0, 0, 1], 26, [0.07, 0.6]);
  anchor(bezel, 'bisel', -12.0, 12.0, BK.bezel.zTop);
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 34, [0, 0.55]);
  anchor(crystal, 'cristal', 5.0, 7.0, BK.crystal.zWall + 1.0);

  const crown = inMetal(buildCrown);
  add(crown, 'corona', [1, 0, 0], 9, [0.18, 0.68]);
  anchor(crown, 'corona', BK.crown.to + 0.3, 0, BK.crown.z);
  for (const { group, angle } of inMetal(buildPushers)) add(group, 'corona', [Math.cos(angle), Math.sin(angle), 0], 8, [0.22, 0.72]);

  const top = inMetal(() => buildStrapSide(1, true, opts.maxAnisotropy, STRAP_ENGRAVING));
  add(top.group, 'brazalete', [0, 1, -0.8], 20, [0.3, 1]);
  anchor(top.group, 'brazalete', top.labelPoint.x, top.labelPoint.y, top.labelPoint.z);
  add(buildStrapSide(-1, false, opts.maxAnisotropy, STRAP_ENGRAVING).group, 'brazalete', [0, -1, -0.8], 20, [0.3, 1]);

  return {
    root,
    nodes,
    anchors,
    update: (s) => {
      dial.setTime(s.now, s.chrono, !s.reducedMotion);
      if (Math.floor(s.elapsed) % 60 === 0) dial.setMoon(s.now);
      mv.animate(s.elapsed, s.chrono, s.reducedMotion);
    },
    dispose: () => disposeObject(root),
  };
}
