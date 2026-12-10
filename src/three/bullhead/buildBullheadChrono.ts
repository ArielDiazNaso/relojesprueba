import {
  BoxGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Object3D,
  Path,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
  type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { makeCojinRotorTexture } from '../cronoCojin/textures';
import { brushedSteel, gilt, lume, polishedSteel, ruby, sapphire, withMetal } from '../materials';
import { makeClaspCoverTexture, makeLettersMask, makePandaTachyTexture } from '../panda/textures';
import { disposeObject, flatRing, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makePerlageTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { makeBullheadCalendarTexture, makeBullheadCaseBackTexture, makeBullheadDialTexture, makeBullheadSubdialTexture } from './textures';

/**
 * Cronógrafo automático japonés "Bullhead" de 1971 (Ref. 67-9038, Cal. 8110A):
 * caja tonneau de acero cepillado con la corona y dos pulsadores bomba arriba (a las 12), bisel negro,
 * taquímetro interno inclinado, esfera plateada con contadores negros a las 9 (12 h) y a las 3 (30 min),
 * día y fecha apilados a las 6, trotadora naranja, calibre de rueda de pilares con flyback a 28.800 alt/h,
 * tapa roscada grabada y brazalete de cinco eslabones con cierre desplegable firmado.
 *
 * Medidas en mm. Z hacia el frente, Y hacia las 12 (corona), X hacia las 3.
 */
const D = {
  /** Silueta: superelipse cuadrada, recortada arriba y abajo donde se toma el brazalete, algo más ancha abajo. */
  body: { a: 21.2, b: 22.8, n: 2.6, flatY: 21.4, flare: 0.06, holeR: 16.6, zBack: -5.6, zFront: 2.5, bevel: 0.8 },
  slope: { r0: 17.6, z0: 3.1, r1: 20.4, z1: 2.4 },
  bezel: { innerR: 16.0, outerR: 18.3, zBase: 2.9, zTop: 3.9 },
  crystal: { r: 16.1, z: 3.55, dome: 1.3 },
  flange: { innerR: 13.6, outerR: 16.3, zInner: 1.0, zOuter: 3.0 },
  dial: { r: 14.0, zBack: 0.45, zFace: 0.8 },
  subs: [
    { kind: 'horas', x: -6.5, y: 0.6, r: 3.75 },
    { kind: 'minutos', x: 6.5, y: 0.6, r: 3.75 },
  ] as const,
  /** Disco negro hundido a las 6 con el día arriba (texto vertical) y la fecha abajo. */
  cal: { y: -7.0, r: 3.6, day: { y: -5.75, w: 1.6, h: 2.8 }, date: { y: -8.45, w: 2.3, h: 1.7 } },
  calendar: { day: { inner: 4.1, outer: 7.3, text: 5.75 }, date: { inner: 7.5, outer: 9.6, text: 8.45 }, z: 0.3 },
  back: { r: 18.6, zBack: -6.85, zFront: -5.6 },
  crown: { z: -0.9, r: 2.25, len: 2.6 },
  /** Pulsadores bomba sobre los hombros de la caja, apenas abiertos hacia afuera. */
  pusher: { x: 12.2, tilt: 0.22, z: -0.9, r: 1.85, len: 4.0 },
  movement: { r: 14.0, front: -0.15, back: -1.35 },
  bracelet: { width: 21.0, columns: 5, gap: 0.3, pitch: 5.0, thickness: 3.0 },
} as const;

const TAU = Math.PI * 2;

/* ---------- Utilidades de forma ---------- */

function superR(theta: number): number {
  const { a, b, n } = D.body;
  return Math.pow(Math.pow(Math.abs(Math.cos(theta) / a), n) + Math.pow(Math.abs(Math.sin(theta) / b), n), -1 / n);
}

/** Altura del borde superior de la caja en x (sin el ensanche de abajo). */
function edgeY(x: number): number {
  const { a, b, n, flatY } = D.body;
  return Math.min(flatY, b * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / a, n)), 1 / n));
}

function bodyShape(inset: number): Shape {
  const { flatY, flare, holeR } = D.body;
  const s = new Shape();
  const steps = 240;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * TAU;
    const r = superR(t) - inset;
    // Tonneau: la mitad de abajo se abre un poco
    const x = Math.cos(t) * r * (1 + flare * Math.max(0, -Math.sin(t)));
    let y = Math.sin(t) * r;
    if (Math.abs(y) > flatY - inset) y = Math.sign(y) * (flatY - inset);
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.holes.push(new Path().absarc(0, 0, holeR + inset, 0, TAU, true));
  return s;
}

function extrude(shapes: Shape | Shape[], z0: number, z1: number, b: number, material: Material | Material[], curveSegments = 24): Mesh {
  const geo = new ExtrudeGeometry(shapes, {
    depth: Math.max(0.01, z1 - z0 - 2 * b),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
    curveSegments,
  });
  geo.translate(0, 0, z0 + b);
  return new Mesh(geo, material);
}

function capsule(ax: number, ay: number, bx: number, by: number, r: number, rb = r): Shape {
  const a = Math.atan2(by - ay, bx - ax);
  const s = new Shape();
  s.absarc(bx, by, rb, a - Math.PI / 2, a + Math.PI / 2, false);
  s.absarc(ax, ay, r, a + Math.PI / 2, a + (3 * Math.PI) / 2, false);
  s.closePath();
  return s;
}

function roundRect<T extends Path>(p: T, cx: number, cy: number, hw: number, hh: number, r: number, reverse = false): T {
  const pts: [number, number][] = [];
  const corners: [number, number, number][] = [
    [cx + hw - r, cy - hh + r, -Math.PI / 2],
    [cx + hw - r, cy + hh - r, 0],
    [cx - hw + r, cy + hh - r, Math.PI / 2],
    [cx - hw + r, cy - hh + r, Math.PI],
  ];
  for (const [x, y, a0] of corners) for (let k = 0; k <= 4; k++) pts.push([x + Math.cos(a0 + (k / 4) * (Math.PI / 2)) * r, y + Math.sin(a0 + (k / 4) * (Math.PI / 2)) * r]);
  if (reverse) pts.reverse();
  pts.forEach(([x, y], i) => (i === 0 ? p.moveTo(x, y) : p.lineTo(x, y)));
  p.closePath();
  return p;
}

/** Cilindro a lo largo de Z, entre z0 y z1. */
function post(x: number, y: number, r: number, z0: number, z1: number, material: Material, segments = 28): Mesh {
  const m = new Mesh(new CylinderGeometry(r, r, Math.abs(z1 - z0), segments), material);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, (z0 + z1) / 2);
  return m;
}

/** Textura plana circular sobre una ShapeGeometry: sus UV son coordenadas en mm. */
function fitTexture(t: Texture, r: number, cx = 0, cy = 0) {
  t.repeat.set(1 / (2 * r), 1 / (2 * r));
  t.offset.set(0.5 - cx / (2 * r), 0.5 - cy / (2 * r));
}

/** Letras en relieve: plano recortado por la máscara, con una sombra oscura debajo. */
function raisedLetters(text: string, w: number, h: number, material: MeshPhysicalMaterial, maxAnisotropy: number, shadow = true): Group {
  const g = new Group();
  const mask = makeLettersMask(text, 1024, Math.round((1024 * h) / w), maxAnisotropy);
  material.alphaMap = mask;
  material.alphaTest = 0.45;
  for (const dz of [0, 0.05]) {
    const m = new Mesh(new PlaneGeometry(w, h), material);
    m.position.z = dz;
    g.add(m);
  }
  if (shadow) {
    const s = new Mesh(new PlaneGeometry(w, h), new MeshPhysicalMaterial({ color: '#14161a', alphaMap: mask, alphaTest: 0.45, roughness: 0.8 }));
    s.position.set(0.1, -0.1, -0.02);
    g.add(s);
  }
  return g;
}

/** Cilindro estriado a lo largo de Y (corona). */
function fluted(r: number, len: number, flutes: number, depth: number): CylinderGeometry {
  const geo = new CylinderGeometry(r, r, len, flutes * 4, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    const k = 1 - depth * (0.5 + 0.5 * Math.cos(a * flutes));
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  return geo;
}

const orangeMaterial = () =>
  new MeshPhysicalMaterial({ color: '#ff5f12', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, emissive: '#b02c00', emissiveIntensity: 0.5 });

/* ---------- Caja, tapa, bisel, cristal ---------- */

function buildCase(): Group {
  const g = new Group();
  g.name = 'caja';
  const { zBack, zFront, bevel } = D.body;
  // Cara superior cepillada a lo largo y flancos pulidos
  g.add(extrude(bodyShape(bevel), zBack, zFront, bevel, [brushedSteel(Math.PI / 2, 0.7), polishedSteel()], 48));
  // Cubierta en pendiente, de cepillado radial, que baja desde el bisel
  const { r0, z0, r1, z1 } = D.slope;
  g.add(lathe([[r1, z1 - 0.05], [r1, z1], [r0, z0], [r0 - 0.05, z0 - 0.3]], brushedSteel(0, 0.75), 192));
  g.add(lathe([[r0 + 0.05, z0], [r0 - 0.25, z0 + 0.05], [r0 - 0.4, z0 - 0.25]], polishedSteel(), 160));
  // Aro de encaje del calibre
  g.add(
    lathe(
      [
        [D.movement.r + 0.05, -5.0],
        [D.body.holeR + 0.02, -5.0],
        [D.body.holeR + 0.02, 0.3],
        [D.movement.r + 0.05, 0.3],
        [D.movement.r + 0.05, -5.0],
      ],
      new MeshPhysicalMaterial({ color: '#3a3d42', metalness: 0.6, roughness: 0.5 }),
      96,
    ),
  );
  // Tubos de la corona (a las 12) y de los pulsadores, en el canto de arriba
  const top = D.body.flatY;
  const crownTube = new Mesh(new CylinderGeometry(1.5, 1.5, 1.0, 24), polishedSteel());
  crownTube.position.set(0, top + 0.3, D.crown.z);
  g.add(crownTube);
  for (const sx of [-1, 1]) {
    const p = D.pusher;
    const tube = new Mesh(new CylinderGeometry(1.25, 1.25, 1.2, 24), polishedSteel());
    tube.rotation.z = -sx * p.tilt;
    tube.position.set(sx * p.x, edgeY(p.x) + 0.2, p.z);
    g.add(tube);
  }
  return g;
}

function buildCaseBack(firma: string | undefined, maxAnisotropy: number): Group {
  const g = new Group();
  g.name = 'fondo';
  const { r, zBack, zFront } = D.back;
  g.add(
    lathe(
      [
        [0, zBack],
        [r - 1.0, zBack],
        [r - 0.35, zBack + 0.3],
        [r, zBack + 0.75],
        [r, zFront],
        [0, zFront],
      ],
      brushedSteel(0, 0.4),
      128,
    ),
  );
  // Tapa roscada: muescas periféricas para la llave
  const dark = new MeshPhysicalMaterial({ color: '#5a5e65', metalness: 1, roughness: 0.55 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + Math.PI / 6;
    const m = new Mesh(new BoxGeometry(1.7, 1.0, 0.6), dark);
    m.rotation.z = a;
    m.position.set(Math.cos(a) * (r - 0.6), Math.sin(a) * (r - 0.6), zBack + 0.22);
    g.add(m);
  }
  for (let k = 0; k < 4; k++) {
    const ring = new Mesh(new TorusGeometry(r - 0.05, 0.06, 6, 128), dark);
    ring.position.z = zFront - 0.18 - k * 0.22;
    g.add(ring);
  }
  const tex = makeBullheadCaseBackTexture(firma, maxAnisotropy);
  const plate = new Mesh(
    new CircleGeometry(r - 1.1, 128),
    new MeshPhysicalMaterial({ color: '#ffffff', map: tex.map, bumpMap: tex.bump, bumpScale: 1.4, metalness: 1, roughness: 0.34, envMapIntensity: 1.3 }),
  );
  plate.rotation.y = Math.PI;
  plate.position.z = zBack - 0.004;
  g.add(plate);
  return g;
}

/** Bisel negro brillante con filos pulidos, como en la pieza. */
function buildBezel(): Group {
  const g = new Group();
  g.name = 'bisel';
  const { innerR, outerR, zBase, zTop } = D.bezel;
  const black = new MeshPhysicalMaterial({ color: '#0a0b0d', metalness: 0.35, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2 });
  g.add(lathe([[innerR, zBase + 0.2], [innerR, zTop - 0.15], [innerR + 0.25, zTop], [innerR + 0.5, zTop]], polishedSteel(), 192));
  g.add(lathe([[innerR + 0.5, zTop], [outerR - 0.6, zTop - 0.22]], black, 192));
  g.add(lathe([[outerR - 0.6, zTop - 0.22], [outerR - 0.2, zTop - 0.42], [outerR, zTop - 0.8], [outerR - 0.1, zBase]], polishedSteel(), 192));
  return g;
}

function buildCrystal(): Mesh {
  const { r, z, dome } = D.crystal;
  const geo = new SphereGeometry(1, 64, 16, 0, TAU, 0, Math.PI / 2);
  geo.rotateX(Math.PI / 2);
  geo.scale(r, r, dome);
  const m = new Mesh(geo, sapphire());
  m.position.z = z;
  m.name = 'cristal';
  return m;
}

/* ---------- Corona y pulsadores arriba ("Bullhead") ---------- */

function buildCrownAndPushers(): Group {
  const g = new Group();
  g.name = 'corona';
  const top = D.body.flatY;
  const { r, len, z } = D.crown;
  // Corona estriada a las 12, entre los dos pulsadores
  const crown = new Mesh(fluted(r, len, 30, 0.08), polishedSteel());
  crown.position.set(0, top + 0.8 + len / 2, z);
  const cap = new Mesh(new CylinderGeometry(r * 0.8, r * 0.92, 0.25, 48), polishedSteel());
  cap.position.set(0, top + 0.8 + len + 0.12, z);
  g.add(crown, cap);
  // Pulsadores cilíndricos tipo bomba con el borde biselado: 1 = arranque/parada, 11 = puesta a cero/flyback
  for (const sx of [-1, 1]) {
    const p = D.pusher;
    const body = lathe(
      [
        [0.85, 0],
        [p.r, 0.1],
        [p.r, p.len - 0.55],
        [p.r - 0.3, p.len - 0.1],
        [p.r - 0.6, p.len],
        [0, p.len],
      ],
      polishedSteel(),
      48,
    );
    // lathe() gira alrededor de Z: lo llevo al eje Y y lo inclino hacia afuera
    body.rotation.x = -Math.PI / 2;
    const holder = new Group();
    holder.add(body);
    holder.rotation.z = -sx * p.tilt;
    holder.position.set(sx * p.x, edgeY(p.x) + 0.55, p.z);
    g.add(holder);
  }
  return g;
}

/* ---------- Esfera plateada y agujas ---------- */

function batonHand(length: number, width: number, tail: number): Group {
  const g = new Group();
  const s = new Shape();
  s.moveTo(-width / 2, -tail);
  s.lineTo(-width * 0.42, length - width * 0.6);
  s.lineTo(0, length);
  s.lineTo(width * 0.42, length - width * 0.6);
  s.lineTo(width / 2, -tail);
  s.closePath();
  g.add(new Mesh(new ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 2 }), polishedSteel()));
  // Inserto negro con trazo luminiscente
  const black = new Mesh(new BoxGeometry(width * 0.52, length * 0.72, 0.04), new MeshPhysicalMaterial({ color: '#0d0e10', roughness: 0.4 }));
  black.position.set(0, length * 0.5, 0.14);
  const lumeStrip = new Mesh(new BoxGeometry(width * 0.24, length * 0.64, 0.05), lume());
  lumeStrip.position.set(0, length * 0.53, 0.16);
  g.add(black, lumeStrip, post(0, 0, width * 0.85, 0, 0.16, polishedSteel()));
  return g;
}

/** Índice aplicado facetado: barra pulida con inserto negro y punto de lumen hacia afuera. */
function appliedIndex(len: number, w: number, z: number): Group {
  const g = new Group();
  const s = roundRect(new Shape(), 0, 0, w / 2 - 0.12, len / 2 - 0.12, 0.05);
  const geo = new ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 1 });
  const bar = new Mesh(geo, polishedSteel());
  bar.position.z = z + 0.12;
  const line = new Mesh(new BoxGeometry(w * 0.34, len * 0.62, 0.04), new MeshPhysicalMaterial({ color: '#111316', roughness: 0.35 }));
  line.position.set(0, -len * 0.14, z + 0.44);
  const dot = new Mesh(new CylinderGeometry(w * 0.3, w * 0.3, 0.1, 20), lume());
  dot.rotation.x = Math.PI / 2;
  dot.position.set(0, len * 0.3, z + 0.44);
  g.add(bar, line, dot);
  return g;
}

function buildDial(firma: string, maxAnisotropy: number) {
  const { r, zBack, zFace } = D.dial;
  const { cal } = D;
  const dial = new Group();
  dial.name = 'esfera';

  const shape = new Shape().absarc(0, 0, r, 0, TAU, false);
  for (const s of D.subs) shape.holes.push(new Path().absarc(s.x, s.y, s.r, 0, TAU, true));
  shape.holes.push(new Path().absarc(0, cal.y, cal.r, 0, TAU, true));
  const tex = makeBullheadDialTexture({ r, subs: [...D.subs], cal }, maxAnisotropy);
  fitTexture(tex, r);
  // Plata satinada: metálica y con barniz, para que el blanco no se vea gris
  const faceMat = new MeshPhysicalMaterial({
    map: tex,
    metalness: 0.5,
    roughness: 0.3,
    clearcoat: 0.4,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.3,
    emissive: '#33373d',
    emissiveIntensity: 0.2,
  });
  const sideMat = new MeshPhysicalMaterial({ color: '#a9adb2', metalness: 0.7, roughness: 0.4 });
  const plate = new Mesh(new ExtrudeGeometry(shape, { depth: zFace - zBack, bevelEnabled: false, curveSegments: 64 }), [faceMat, sideMat]);
  plate.position.z = zBack;
  dial.add(plate);

  // Contadores hundidos negros con aro pulido
  for (const s of D.subs) {
    const floor = new Mesh(
      new CircleGeometry(s.r, 64),
      new MeshPhysicalMaterial({ map: makeBullheadSubdialTexture(s.kind, maxAnisotropy), roughness: 0.6, metalness: 0.15, clearcoat: 0.3 }),
    );
    floor.position.set(s.x, s.y, zBack + 0.02);
    const ring = new Mesh(new TorusGeometry(s.r + 0.02, 0.07, 8, 96), polishedSteel());
    ring.position.set(s.x, s.y, zFace);
    dial.add(floor, ring);
  }

  // Disco negro del calendario a las 6, con las dos ventanas apiladas y sus marcos pulidos
  const win = (w: { y: number; w: number; h: number }, grow: number, reverse: boolean) =>
    roundRect(reverse ? new Path() : new Shape(), 0, w.y - cal.y, w.w / 2 + grow, w.h / 2 + grow, 0.22, reverse);
  const calFloor = new Shape().absarc(0, 0, cal.r, 0, TAU, false);
  calFloor.holes.push(win(cal.day, 0, true), win(cal.date, 0, true));
  const floor = new Mesh(new ShapeGeometry(calFloor, 48), new MeshPhysicalMaterial({ color: '#111317', roughness: 0.45, metalness: 0.2, clearcoat: 0.5 }));
  floor.position.set(0, cal.y, zBack + 0.03);
  const calRing = new Mesh(new TorusGeometry(cal.r + 0.02, 0.07, 8, 96), polishedSteel());
  calRing.position.set(0, cal.y, zFace);
  dial.add(floor, calRing);
  for (const w of [cal.day, cal.date]) {
    const frame = win(w, 0.22, false) as Shape;
    frame.holes.push(win(w, 0, true));
    const m = extrude(frame, zBack + 0.03, zBack + 0.2, 0.03, polishedSteel(), 8);
    m.position.y = cal.y;
    dial.add(m);
  }

  // Índices aplicados (sin las 3, las 6 ni las 9, ocupadas por contadores y calendario)
  for (let h = 0; h < 12; h++) {
    if (h === 3 || h === 6 || h === 9) continue;
    const holder = new Group();
    holder.rotation.z = -(h / 12) * TAU;
    const idx = appliedIndex(h === 0 ? 3.0 : 2.7, h === 0 ? 1.15 : 0.8, zFace);
    idx.position.y = 11.1;
    holder.add(idx);
    dial.add(holder);
  }

  // Firma aplicada en relieve a las 12
  const logoMat = polishedSteel();
  logoMat.roughness = 0.14;
  logoMat.color.set('#c9ced4');
  const logo = raisedLetters(firma.toUpperCase(), firma.length > 5 ? 7.6 : 5.4, 1.6, logoMat, maxAnisotropy);
  logo.position.set(0, 6.35, zFace + 0.06);
  dial.add(logo);

  // Agujas
  const hands = new Group();
  hands.name = 'agujas';
  const hour = batonHand(7.8, 1.05, 1.4);
  hour.position.z = zFace + 0.45;
  const minute = batonHand(12.3, 0.85, 1.6);
  minute.position.z = zFace + 0.75;
  // Trotadora central naranja con contrapeso
  const orange = orangeMaterial();
  const chrono = new Group();
  const needle = new Mesh(new BoxGeometry(0.24, 15.6, 0.07), orange);
  needle.position.y = 15.6 / 2 - 2.9;
  const counter = new Mesh(new BoxGeometry(0.7, 1.6, 0.07), orange);
  counter.position.y = -2.6;
  chrono.add(needle, counter, post(0, 0, 0.55, -0.06, 0.14, orange), post(0, 0, 0.22, 0.14, 0.2, polishedSteel()));
  chrono.position.z = zFace + 1.05;
  // Agujas naranja de los contadores
  const subHands = D.subs.map((s) => {
    const g = new Group();
    const n = new Mesh(new BoxGeometry(0.28, s.r * 0.92, 0.05), orange);
    n.position.y = s.r * 0.38;
    g.add(n, post(0, 0, 0.4, -0.04, 0.08, orange));
    g.position.set(s.x, s.y, zBack + 0.15);
    return g;
  });
  hands.add(hour, minute, chrono, ...subHands);

  const update = (now: Date, chronoSeconds: number, smooth: boolean) => {
    const s = now.getSeconds() + (smooth ? now.getMilliseconds() / 1000 : 0);
    const m = now.getMinutes() + s / 60;
    const hr = (now.getHours() % 12) + m / 60;
    hour.rotation.z = -(hr / 12) * TAU;
    minute.rotation.z = -(m / 60) * TAU;
    // 28.800 alt/h: ocho saltos por segundo
    const cs = smooth ? Math.floor(chronoSeconds * 8) / 8 : Math.floor(chronoSeconds);
    chrono.rotation.z = -((cs % 60) / 60) * TAU;
    subHands[0].rotation.z = -(((chronoSeconds / 3600) % 12) / 12) * TAU;
    subHands[1].rotation.z = -(((chronoSeconds / 60) % 30) / 30) * TAU;
  };
  return { dial, hands, update };
}

/** Discos de día bilingüe y de fecha: por las ventanas de las 6 se lee JUE sobre 11, como en la pieza. */
function buildCalendar(maxAnisotropy: number): Group {
  const g = new Group();
  g.name = 'calendario';
  const { day, date, z } = D.calendar;
  const days = ['JUE', 'THU', 'VIE', 'FRI', 'SÁB', 'SAT', 'DOM', 'SUN', 'LUN', 'MON', 'MAR', 'TUE', 'MIÉ', 'WED'];
  const dates = Array.from({ length: 31 }, (_, i) => String(((i + 10) % 31) + 1));
  for (const [cfg, entries, dz, tangential] of [
    [day, days, 0, false],
    [date, dates, 0.02, true],
  ] as const) {
    const t = makeBullheadCalendarTexture([...entries], cfg.text, cfg.inner, cfg.outer, tangential, maxAnisotropy);
    g.add(flatRing(cfg.inner, cfg.outer, z + dz, z + dz, new MeshPhysicalMaterial({ map: t, roughness: 0.5 }), 128));
  }
  return g;
}

/* ---------- Calibre 8110A ---------- */

function slottedScrew(x: number, y: number, z: number, dir: 1 | -1, r = 0.42): Group {
  const g = new Group();
  g.add(post(x, y, r, z, z + dir * 0.16, polishedSteel(), 20));
  const slot = new Mesh(new BoxGeometry(r * 1.7, 0.09, 0.06), new MeshPhysicalMaterial({ color: '#2a2c30', roughness: 0.6 }));
  slot.position.set(x, y, z + dir * 0.17);
  slot.rotation.z = (x * 7 + y * 3) % Math.PI;
  g.add(slot);
  return g;
}

/** Rubí sintético engastado en su chatón pulido. */
function jewel(x: number, y: number, z: number, r = 0.3): Group {
  const g = new Group();
  g.add(post(x, y, r + 0.16, z - 0.04, z + 0.04, polishedSteel(), 20));
  g.add(post(x, y, r, z - 0.07, z + 0.07, ruby(), 18));
  return g;
}

function gear(x: number, y: number, z: number, teeth: number, r: number, material: Material, holes = 4, depth = 0.2): Mesh {
  const m = new Mesh(gearGeometry(teeth, r, depth, holes), material);
  m.geometry.center();
  m.position.set(x, y, z);
  return m;
}

const bridgeMaterial = () => new MeshPhysicalMaterial({ color: '#cdd1d7', metalness: 1, roughness: 0.32, anisotropy: 0.6, envMapIntensity: 1.4 });

/** Platina perlada, tren de rodaje dorado en varios planos, puentes satinados y volante de 4 Hz con espiral. */
function buildBaseMovement(maxAnisotropy: number) {
  const { r, front, back } = D.movement;
  const g = new Group();
  g.name = 'movimiento';
  const perlage = makePerlageTexture(maxAnisotropy);
  perlage.repeat.set(2.3, 2.3);
  g.add(post(0, 0, r, back, front, new MeshPhysicalMaterial({ color: '#d6d9de', map: perlage, metalness: 0.9, roughness: 0.38 }), 128));

  const giltMat = gilt();
  const train = (
    [
      [-5.4, 4.4, 3.5, 60, 0.1, -1.55],
      [-1.3, 5.8, 2.0, 48, 0.55, -1.8],
      [-4.2, 0.4, 1.6, 40, -1.4, -1.6],
      [-7.2, -2.4, 1.4, 36, 2.6, -1.9],
      [-3.6, -4.4, 1.0, 15, -6, -1.65],
    ] as const
  ).map(([x, y, rad, teeth, speed, z]) => ({ m: gear(x, y, z, teeth, rad, giltMat, rad > 1.5 ? 5 : 0), speed }));
  for (const { m } of train) g.add(m);
  const escape = gear(-3.6, -4.4, -1.95, 20, 0.95, polishedSteel(), 0, 0.12);
  g.add(escape);
  g.add(extrude(capsule(-3.8, -5.2, -6.2, -6.3, 0.3, 0.25), -2.0, -1.88, 0.02, polishedSteel()));

  // Puentes de barrilete y de rodaje, satinados, con tornillos ranurados y rubíes
  const bridgeMat = bridgeMaterial();
  const zB0 = -2.0;
  const zB1 = -2.45;
  g.add(extrude([capsule(-9.0, 6.2, -2.6, 7.0, 3.1, 2.4), capsule(-8.0, -1.2, -1.4, 3.2, 1.7, 1.5)], zB1, zB0, 0.08, bridgeMat));
  for (const [x, y] of [
    [-10.1, 7.0],
    [-1.8, 8.4],
    [-8.6, -1.8],
    [-0.6, 3.6],
  ] as const)
    g.add(slottedScrew(x, y, zB1, -1));
  for (const [x, y] of [
    [-5.4, 4.4],
    [-1.3, 5.8],
    [-4.2, 0.4],
    [-7.2, -2.4],
  ] as const)
    g.add(jewel(x, y, zB1 - 0.02));
  g.add(gear(-5.4, 4.4, zB1 - 0.14, 50, 2.9, polishedSteel(), 0, 0.18));
  g.add(gear(-1.8, 8.1, zB1 - 0.14, 24, 1.15, polishedSteel(), 0, 0.18));
  g.add(slottedScrew(-5.4, 4.4, zB1 - 0.24, -1, 0.6));

  // Volante dorado de alta frecuencia con tornillos y espiral
  const bal: [number, number] = [-7.0, -7.0];
  const balance = new Group();
  balance.add(new Mesh(new TorusGeometry(2.35, 0.2, 10, 72), giltMat));
  for (let k = 0; k < 2; k++) {
    const spoke = new Mesh(new BoxGeometry(4.7, 0.24, 0.12), giltMat);
    spoke.rotation.z = (k / 2) * Math.PI;
    balance.add(spoke);
  }
  for (let k = 0; k < 10; k++) {
    const screw = new Mesh(new SphereGeometry(0.15, 8, 6), giltMat);
    screw.position.set(Math.cos((k / 10) * TAU) * 2.52, Math.sin((k / 10) * TAU) * 2.52, 0);
    balance.add(screw);
  }
  const spiralPts: Vector3[] = [];
  for (let i = 0; i <= 280; i++) {
    const t = i / 280;
    const a = t * TAU * 12;
    const rr = 0.42 + t * 1.5;
    spiralPts.push(new Vector3(Math.cos(a) * rr, Math.sin(a) * rr, -0.18));
  }
  balance.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(spiralPts), 560, 0.024, 4), new MeshPhysicalMaterial({ color: '#8f97a3', metalness: 1, roughness: 0.25 })));
  balance.position.set(...bal, -1.8);
  g.add(balance);
  g.add(extrude(capsule(bal[0], bal[1], -11.6, -2.0, 1.0, 1.5), -2.55, -2.15, 0.07, bridgeMat));
  g.add(jewel(bal[0], bal[1], -2.6, 0.36));
  g.add(slottedScrew(-11.6, -2.0, -2.55, -1, 0.5));
  const regulator = new Mesh(new ExtrudeGeometry(capsule(bal[0], bal[1], -4.2, -9.0, 0.32, 0.18), { depth: 0.08, bevelEnabled: false }), polishedSteel());
  regulator.position.z = -2.72;
  g.add(regulator);

  const animate = (elapsed: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    // 4 Hz
    balance.rotation.z = Math.sin(elapsed * TAU * 4) * 2.0;
    for (const { m, speed } of train) m.rotation.z = elapsed * speed * 0.2;
    escape.rotation.z = Math.floor(elapsed * 8) * (TAU / 20);
  };
  return { movement: g, animate };
}

/**
 * Mecanismo del cronógrafo: rueda de pilares, embrague, palancas de mando, martillos de puesta a cero,
 * palanca flyback, corazones, contadores de 30 minutos (a las 3) y de 12 horas (a las 9) e inversores.
 * Los mandos llegan a los pulsadores de arriba: a la 1 arranca y frena, a las 11 pone a cero o hace flyback.
 */
function buildChronoWorks() {
  const g = new Group();
  g.name = 'cronografo';
  const steel = polishedSteel();
  const giltMat = gilt();
  const z0 = -2.55;
  const pushR: [number, number] = [9.0, 10.2];
  const pushL: [number, number] = [-9.0, 10.2];

  // Rueda de pilares: trinquete, siete columnas altas y tapa con tornillo
  const cw: [number, number] = [4.8, 6.0];
  const columnWheel = new Group();
  columnWheel.add(gear(0, 0, z0 - 0.12, 21, 1.6, steel, 0, 0.24));
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU;
    columnWheel.add(post(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0.28, z0 - 0.24, z0 - 1.2, steel, 16));
  }
  columnWheel.add(post(0, 0, 0.62, z0 - 0.24, z0 - 1.0, steel, 24));
  columnWheel.add(slottedScrew(0, 0, z0 - 1.2, -1, 0.5));
  columnWheel.position.set(cw[0], cw[1], 0);
  g.add(columnWheel);
  g.add(jewel(cw[0], cw[1], z0 + 0.02));

  // Embrague al centro: discos apilados, eje y resorte
  const clutch = new Group();
  clutch.add(post(0, 0, 1.85, z0 - 0.05, z0 - 0.25, giltMat, 48));
  clutch.add(post(0, 0, 1.55, z0 - 0.32, z0 - 0.5, steel, 48));
  clutch.add(post(0, 0, 1.0, z0 - 0.55, z0 - 0.66, new MeshPhysicalMaterial({ color: '#7b2a20', metalness: 0.3, roughness: 0.5 }), 32));
  clutch.add(post(0, 0, 1.3, z0 - 0.7, z0 - 0.84, giltMat, 40));
  clutch.add(post(0, 0, 0.5, z0 + 0.1, z0 - 1.3, steel, 24));
  clutch.add(jewel(0, 0, z0 - 1.32, 0.32));
  g.add(clutch);
  const springPts = Array.from({ length: 24 }, (_, i) => {
    const a = Math.PI * 1.15 + (i / 23) * Math.PI * 0.9;
    return new Vector3(Math.cos(a) * 2.6, Math.sin(a) * 2.6 + 0.2, z0 - 0.8);
  });
  g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(springPts), 48, 0.11, 6), steel));

  // Palancas y martillos en acero pulido
  const lever = (shape: Shape, z: number) => {
    const m = new Mesh(new ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }), polishedSteel());
    m.position.z = z;
    g.add(m);
    return m;
  };
  lever(capsule(cw[0] + 0.6, cw[1] + 0.8, ...pushR, 0.5, 0.65), z0 - 0.55); // mando, al pulsador de la 1
  lever(capsule(cw[0] - 1.1, cw[1] - 0.8, 1.4, 1.6, 0.42, 0.55), z0 - 0.9); // horquilla del embrague
  lever(capsule(...pushL, -1.6, 1.4, 0.55, 0.45), z0 - 0.4); // martillo de puesta a cero, al pulsador de las 11
  // Flyback: palanca que, con el cronógrafo en marcha, pone a cero y vuelve a acoplar en un solo toque
  const flyback = lever(capsule(-6.6, 7.6, 2.8, 3.6, 0.55, 0.4), z0 - 1.05);
  const flyTip = new Mesh(new BoxGeometry(0.5, 1.4, 0.3), steel);
  flyTip.position.set(2.8, 3.0, z0 - 1.0);
  g.add(flyTip);
  const flySpring = Array.from({ length: 16 }, (_, i) => new Vector3(-6.6 - Math.sin((i / 15) * Math.PI) * 1.6, 7.6 - (i / 15) * 4.6, z0 - 1.1));
  g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(flySpring), 32, 0.09, 6), steel));
  lever(capsule(-0.6, 8.8, -5.2, 2.0, 0.4, 0.5), z0 - 0.4); // martillo del contador de horas
  lever(capsule(cw[0] + 1.2, cw[1] - 1.0, 8.6, 0.0, 0.4, 0.4), z0 - 0.7); // bloqueo
  for (const [x, y] of [pushR, pushL, [8.6, 0.0], [-0.6, 8.8], [-6.6, 7.6]] as const) g.add(slottedScrew(x, y, z0 - 0.75, -1, 0.38));
  // Corazones de puesta a cero: centro, minutos (a las 3) y horas (a las 9)
  const heart = new Shape();
  heart.moveTo(0, 0.9);
  heart.bezierCurveTo(0.9, 0.9, 0.9, -0.3, 0, -0.9);
  heart.bezierCurveTo(-0.9, -0.3, -0.9, 0.9, 0, 0.9);
  for (const s of [{ x: 0, y: 0 }, ...D.subs]) {
    const h = new Mesh(new ExtrudeGeometry(heart, { depth: 0.12, bevelEnabled: false }), steel);
    const k = s.x === 0 ? 1 : 0.7;
    h.scale.set(k, k, 1);
    h.position.set(s.x, s.y, z0 - 1.45);
    g.add(h);
  }

  // Contadores con su puente cada uno
  const bridgeMat = bridgeMaterial();
  const counters: Mesh[] = [];
  for (const s of D.subs) {
    const sx = Math.sign(s.x);
    const w = gear(s.x, s.y, z0 - 0.1, 30, 1.25, giltMat, 3);
    counters.push(w);
    g.add(w, jewel(s.x, s.y, z0 - 0.28));
    g.add(extrude(capsule(s.x - 2.4 * sx, s.y + 2.2, s.x + 2.2 * sx, s.y - 2.4, 0.9, 0.8), z0 - 0.62, z0 - 0.32, 0.05, bridgeMat));
    g.add(slottedScrew(s.x + 2.2 * sx, s.y - 2.4, z0 - 0.62, -1, 0.38));
  }
  g.add(gear(-3.4, 2.6, z0 - 0.15, 22, 0.9, giltMat, 0, 0.16)); // intermedia del contador de horas

  // Inversores de la carga automática: dos ruedas de acero con su puente, bajo el rotor
  for (const [x, y] of [
    [-2.6, -6.8],
    [0.4, -7.6],
  ] as const) {
    g.add(gear(x, y, z0 - 1.25, 24, 1.1, steel, 0, 0.14), jewel(x, y, z0 - 1.36, 0.24));
  }
  g.add(extrude(capsule(-4.2, -6.0, 2.2, -8.0, 0.9, 0.8), z0 - 1.62, z0 - 1.45, 0.04, bridgeMat));
  for (const [x, y] of [
    [cw[0] + 0.6, cw[1] + 0.8],
    [3.2, 2.1],
    [6.6, -2.2],
    [-3.4, 2.6],
  ] as const)
    g.add(jewel(x, y, z0 - 0.05, 0.26));

  const animate = (chrono: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    // La rueda de pilares avanza un séptimo de vuelta con cada pulsación: aquí, cada 10 s
    columnWheel.rotation.z = Math.floor(chrono / 10) * (TAU / 7);
    clutch.rotation.z = -(chrono / 60) * TAU;
    counters[1].rotation.z = -(chrono / 1800) * TAU;
    counters[0].rotation.z = -(chrono / 43200) * TAU;
    // La palanca flyback cabecea apenas en cada reinicio
    flyback.rotation.z = Math.floor(chrono / 10) % 2 ? 0.015 : 0;
  };
  return { group: g, animate, anchorAt: new Vector3(cw[0], cw[1], z0 - 1.2) };
}

function buildRotor(firma: string | undefined, maxAnisotropy: number) {
  const g = new Group();
  g.name = 'rotor';
  const R = 13.6;
  const z0 = -4.05;
  const z1 = -3.85;
  const tex = makeCojinRotorTexture('23 JEWELS · 8110A', firma, maxAnisotropy);
  fitTexture(tex, R);
  const plate = new Shape();
  plate.absarc(0, 0, R, Math.PI, TAU, false);
  plate.absarc(0, 0, 1.6, TAU, Math.PI, true);
  const mat = new MeshPhysicalMaterial({ map: tex, metalness: 1, roughness: 0.28, anisotropy: 0.6, anisotropyRotation: Math.PI / 2, envMapIntensity: 1.45 });
  g.add(extrude(plate, z0, z1, 0.04, [mat, brushedSteel()], 64));
  const rim = new Shape();
  rim.absarc(0, 0, R, Math.PI, TAU, false);
  rim.absarc(0, 0, R - 1.3, TAU, Math.PI, true);
  g.add(extrude(rim, z0 - 0.45, z1, 0.08, brushedSteel(0, 0.4), 64));
  g.add(post(0, 0, 1.7, z0 - 0.15, z1 + 0.25, polishedSteel(), 32));
  g.add(slottedScrew(0, 0, z0 - 0.15, -1, 0.75));
  g.add(jewel(0, 0, z0 - 0.33, 0.4));
  return g;
}

/* ---------- Brazalete de cinco eslabones y cierre firmado ---------- */

/** Recorrido de un lado (y, z): del canto de la caja hasta el centro, bajo la muñeca. */
const BRACELET_PATH: [number, number][] = [
  [23.6, -2.2],
  [27.4, -4.6],
  [30.4, -9.0],
  [31.8, -15.0],
  [31.4, -21.4],
  [29.2, -27.8],
  [25.0, -33.2],
  [19.0, -37.2],
  [11.4, -39.6],
  [1.4, -40.4],
];

function buildBraceletSide(sign: 1 | -1, firma: string | undefined, maxAnisotropy: number) {
  const { width, columns, gap, pitch, thickness } = D.bracelet;
  const group = new Group();
  group.name = sign > 0 ? 'brazalete-12' : 'brazalete-6';
  const brushed = brushedSteel(0, 0);
  brushed.roughness = 0.38;
  // Arriba el brazalete se toma por detrás de la corona: arranca más bajo y se empareja enseguida
  const drop = (i: number) => (sign > 0 ? -2.0 * Math.max(0, 1 - i / 3) : 0);

  const endZ = BRACELET_PATH[0][1] + drop(0) - 0.6;
  const end = new Mesh(new RoundedBoxGeometry(width, 3.0, 3.0, 3, 0.6), brushedSteel(Math.PI / 2, 0.6));
  end.position.set(0, sign * (D.body.flatY + 1.3), endZ);
  group.add(end);

  const curve = new CatmullRomCurve3(BRACELET_PATH.map(([y, z], i) => new Vector3(0, sign * y, z + drop(i))), false, 'centripetal');
  const length = curve.getLength();
  const count = Math.floor((length - (sign < 0 ? 12.5 : 1)) / pitch);
  const colW = (width - gap * (columns - 1)) / columns;
  const linkL = pitch - 0.35;
  // Cinco filas: la central y las dos de los bordes en fase, las intermedias desfasadas medio paso
  const links = new InstancedMesh(new RoundedBoxGeometry(colW, linkL, thickness, 3, 0.6), brushed, count * columns);
  const pins = new InstancedMesh(new CylinderGeometry(0.45, 0.45, width - 0.6, 12), polishedSteel(), count);

  const X = new Vector3(sign, 0, 0);
  const T = new Vector3();
  const N = new Vector3();
  const P = new Vector3();
  const basis = new Matrix4();
  const local = new Matrix4();
  const m = new Matrix4();
  const rot = new Matrix4().makeRotationZ(Math.PI / 2);
  const labelPoint = new Vector3();
  const place = (u: number) => {
    curve.getPointAt(Math.min(1, Math.max(0, u)), P);
    curve.getTangentAt(Math.min(1, Math.max(0, u)), T);
    N.crossVectors(X, T).normalize();
    basis.makeBasis(X, T, N).setPosition(P);
  };
  for (let i = 0; i < count; i++) {
    for (let c = 0; c < columns; c++) {
      const odd = c % 2 === 1;
      place((pitch * (i + (odd ? 0.95 : 0.5))) / length);
      const x = -width / 2 + colW / 2 + c * (colW + gap);
      local.makeTranslation(x, 0, -thickness * (odd ? 0.4 : 0.35));
      m.multiplyMatrices(basis, local);
      links.setMatrixAt(i * columns + c, m);
    }
    place((pitch * (i + 0.5)) / length);
    local.makeTranslation(0, pitch / 2, -thickness * 0.4).multiply(rot);
    m.multiplyMatrices(basis, local);
    pins.setMatrixAt(i, m);
    if (i === 2) labelPoint.copy(P).addScaledVector(N, thickness);
  }
  for (const im of [links, pins]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }

  if (sign < 0) {
    // Cierre desplegable bajo la muñeca, con la firma en relieve sobre la tapa cepillada
    const clasp = new Group();
    const coverMat = brushedSteel(Math.PI / 2, 0.5);
    coverMat.map = makeClaspCoverTexture(maxAnisotropy);
    clasp.add(new Mesh(new RoundedBoxGeometry(width - 1.2, 27, 1.8, 3, 0.7), coverMat));
    const blade = new Mesh(new RoundedBoxGeometry(width - 3.0, 25, 0.8, 2, 0.3), brushed);
    blade.position.z = 1.2;
    clasp.add(blade);
    for (const y of [-13.1, 13.1]) {
      const hinge = new Mesh(new CylinderGeometry(0.75, 0.75, width - 1.8, 16), polishedSteel());
      hinge.rotation.z = Math.PI / 2;
      hinge.position.set(0, y, 0.5);
      clasp.add(hinge);
    }
    if (firma) {
      const letters = raisedLetters(firma.toUpperCase(), 10.4, 2.3, polishedSteel(), maxAnisotropy, false);
      letters.rotation.y = Math.PI;
      letters.position.set(0, 8.0, -0.92);
      clasp.add(letters);
    }
    clasp.position.set(0, 0, -41.9);
    group.add(clasp);
  }
  return { group, labelPoint };
}

/* ---------- Armado ---------- */

/**
 * Mismo contrato que el resto de los relojes: caja fija, capas que se separan escalonadas y etiquetas
 * por pieza. El calibre 8110A se abre en cuatro planos: calendario, base, cronógrafo y rotor.
 */
export function buildBullheadChrono(opts: { brand: string; maxAnisotropy: number; style: ModelStyle }): WatchModel {
  const { maxAnisotropy, style } = opts;
  const inMetal = <T,>(build: () => T) => withMetal(style.metal, build);
  const firma = style.firma;
  const root = new Group();
  root.name = 'reloj';
  const nodes: ExplodeNode[] = [];
  const anchors: PartAnchor[] = [];

  const add = (object: Object3D, part: PartId, direction: [number, number, number], distance: number, range: [number, number]) => {
    tagPart(object, part);
    root.add(object);
    nodes.push({ object, part, base: object.position.clone(), offset: new Vector3(...direction).normalize().multiplyScalar(distance), range });
  };
  const anchor = (parent: Object3D, part: PartId, p: Vector3) => {
    const o = new Object3D();
    o.position.copy(p);
    parent.add(o);
    anchors.push({ part, object: o });
  };

  const caseBody = inMetal(buildCase);
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', new Vector3(-17.6, -12.6, 2.5));

  add(inMetal(() => buildCaseBack(firma, maxAnisotropy)), 'caja', [-1, 0, -0.75], 40, [0.06, 0.58]);

  const rotor = buildRotor(firma, maxAnisotropy);
  add(rotor, 'movimiento', [0.75, -0.35, -1], 29, [0.14, 0.66]);
  const chrono = buildChronoWorks();
  add(chrono.group, 'movimiento', [0, 0, -1], 18, [0.22, 0.76]);
  anchor(chrono.group, 'movimiento', chrono.anchorAt);
  const base = buildBaseMovement(maxAnisotropy);
  add(base.movement, 'movimiento', [0, 0, -1], 9, [0.3, 0.86]);

  add(buildCalendar(maxAnisotropy), 'esfera', [0, 0, 1], 5, [0.3, 0.84]);
  const dial = buildDial(firma ?? opts.brand, maxAnisotropy);
  add(dial.dial, 'esfera', [0, 0, 1], 11, [0.22, 0.78]);
  add(dial.hands, 'esfera', [0, 0, 1], 17, [0.16, 0.72]);
  anchor(dial.dial, 'esfera', new Vector3(6.5, 0.6, D.dial.zFace));

  const flange = flatRing(
    D.flange.innerR,
    D.flange.outerR,
    D.flange.zInner,
    D.flange.zOuter,
    new MeshPhysicalMaterial({ map: makePandaTachyTexture(D.flange.innerR / D.flange.outerR, maxAnisotropy), metalness: 0.2, roughness: 0.4, clearcoat: 0.4 }),
  );
  flange.name = 'taquimetro';
  add(flange, 'bisel', [0, 0, 1], 22, [0.1, 0.66]);
  const bezel = inMetal(buildBezel);
  add(bezel, 'bisel', [0, 0, 1], 27, [0.06, 0.6]);
  anchor(bezel, 'bisel', new Vector3(-12.2, -12.2, D.bezel.zTop));
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 35, [0, 0.55]);
  anchor(crystal, 'cristal', new Vector3(5.4, 9.6, 1.2));

  const crown = inMetal(buildCrownAndPushers);
  add(crown, 'corona', [0, 1, 0.25], 10, [0.18, 0.7]);
  anchor(crown, 'corona', new Vector3(0, D.body.flatY + 3.6, D.crown.z));

  const top = inMetal(() => buildBraceletSide(1, firma, maxAnisotropy));
  add(top.group, 'brazalete', [0, 1, -0.6], 18, [0.28, 1]);
  anchor(top.group, 'brazalete', top.labelPoint);
  const bottom = inMetal(() => buildBraceletSide(-1, firma, maxAnisotropy));
  add(bottom.group, 'brazalete', [0, -1, -0.6], 16, [0.28, 1]);

  return {
    root,
    nodes,
    anchors,
    update: (s) => {
      dial.update(s.now, s.chrono, !s.reducedMotion);
      base.animate(s.elapsed, s.reducedMotion);
      chrono.animate(s.chrono, s.reducedMotion);
      if (!s.reducedMotion) rotor.rotation.z = s.rotorAngle;
    },
    dispose: () => disposeObject(root),
  };
}
