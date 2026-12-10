import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  Object3D,
  Path,
  Shape,
  Vector3,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { brushedSteel, lume, orangeLacquer, polishedSteel, withMetal } from '../materials';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { disposeObject, flatRing, lathe, tagPart } from '../parts/helpers';
import { buildQuartzMovement } from '../parts/quartzMovement';
import type { ModelStyle } from '../style';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { CUSHION } from './dimensions';
import { makeCrownEmblemTexture, makeCushionBackTexture, makeCushionDialTexture, makeInnerRingTexture } from './textures';

const TAU = Math.PI * 2;

/* ---------- Formas ---------- */

/** Contorno cojín (superelipse) con los entrantes de la correa a las 12 y a las 6. `inset` achica todo. */
function cushionPoints(inset: number, steps = 360): [number, number][] {
  const { hw, hh, n } = CUSHION.body;
  const nw = CUSHION.notch.hw + inset;
  const ny = CUSHION.notch.y - inset;
  const pts: [number, number][] = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * TAU;
    const c = Math.cos(t);
    const s = Math.sin(t);
    let x = Math.sign(c) * Math.abs(c) ** (2 / n) * (hw - inset);
    let y = Math.sign(s) * Math.abs(s) ** (2 / n) * (hh - inset);
    if (Math.abs(x) < nw && Math.abs(y) > ny) y = Math.sign(y) * ny;
    // Esquinas del entrante en el lugar exacto
    if (Math.abs(Math.abs(x) - nw) < 0.6 && Math.abs(y) > ny) x = Math.sign(x) * nw;
    pts.push([x, y]);
  }
  return pts;
}

function cushionShape(inset: number): Shape {
  const pts = cushionPoints(inset);
  const shape = new Shape();
  pts.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  return shape;
}

function extrude(shapes: Shape | Shape[], z0: number, z1: number, b: number, material: Material | Material[]): Mesh {
  const geo = new ExtrudeGeometry(shapes, {
    depth: Math.max(0.01, z1 - z0 - 2 * b),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 4,
    curveSegments: 48,
  });
  geo.translate(0, 0, z0 + b);
  return new Mesh(geo, material);
}

/* ---------- Piezas ---------- */

/**
 * Cubierta de la caja: superficie que sube del contorno cojín hasta el aro del bisel, con caída
 * convexa. Así el acero cepillado en círculos toma luz desde cualquier ángulo en vez de verse negro.
 */
function deckGeometry(inset: number, zOuter: number, innerR: number, zInner: number): BufferGeometry {
  const steps = 360;
  const rows = 8;
  const outline = cushionPoints(inset, steps);
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const [ox, oy] = outline[i % steps];
    const a = Math.atan2(oy, ox);
    for (let j = 0; j <= rows; j++) {
      const s = j / rows;
      const x = ox + (Math.cos(a) * innerR - ox) * s;
      const y = oy + (Math.sin(a) * innerR - oy) * s;
      pos.push(x, y, zOuter + (zInner - zOuter) * (1 - (1 - s) ** 2));
      uv.push(s, i / steps);
    }
  }
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < rows; j++) {
      const k = i * (rows + 1) + j;
      const k2 = k + rows + 1;
      index.push(k, k2, k + 1, k + 1, k2, k2 + 1);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

/** Caja cojín de acero cepillado: cuerpo con cantos biselados, cubierta inclinada y entrantes para la correa. */
function buildCase(): Group {
  const g = new Group();
  g.name = 'caja';
  const { holeR, zBack, zFront, bevel } = CUSHION.body;
  const shape = cushionShape(bevel);
  const hole = new Path();
  hole.absarc(0, 0, holeR + bevel, 0, TAU, true);
  shape.holes.push(hole);
  const zDeck = zFront - 1.1;
  // Caras cepilladas; flancos y biseles satinados en vertical, con un brillo más vivo
  g.add(extrude(shape, zBack, zDeck + bevel, bevel, [brushedSteel(0, 0.75), brushedSteel(Math.PI / 2, 0.45)]));
  // Cubierta cepillada en círculos que sube hasta el bisel
  const deck = new Mesh(deckGeometry(bevel * 0.2, zDeck + bevel * 0.98, CUSHION.bezel.outerR + 0.05, zFront + 0.15), brushedSteel(Math.PI / 2, 0.85));
  g.add(deck);
  const ring = CUSHION.casingRing;
  g.add(
    lathe(
      [
        [ring.innerR, ring.zBack],
        [ring.outerR, ring.zBack],
        [ring.outerR, ring.zFront],
        [ring.innerR, ring.zFront],
      ],
      new MeshPhysicalMaterial({ color: '#2a2e35', metalness: 0.8, roughness: 0.45 }),
      96,
    ),
  );
  return g;
}

/** Tapa roscada: aro con muescas de llave, escalón pulido y centro satinado grabado. */
function buildCaseBack(legend: string, maxAnisotropy: number, firma?: string): Group {
  const g = new Group();
  g.name = 'fondo';
  const { r, notchR, notches, zBack, zFront, centerR } = CUSHION.back;
  const shape = new Shape();
  const steps = 360;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * TAU;
    const k = ((a / TAU) * notches) % 1;
    const rr = k > 0.44 && k < 0.56 ? notchR : r;
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  g.add(extrude(shape, zBack + 0.35, zFront, 0.18, [brushedSteel(), polishedSteel()]));
  // Escalón pulido y centro satinado algo más atrás
  g.add(
    lathe(
      [
        [centerR + 1.4, zBack + 0.36],
        [centerR + 0.6, zBack + 0.02],
        [centerR, zBack],
      ],
      polishedSteel(),
      128,
    ),
  );
  const center = new Mesh(
    new CircleGeometry(centerR + 0.02, 128),
    (() => {
      const tex = makeCushionBackTexture(legend, maxAnisotropy, firma);
      return new MeshPhysicalMaterial({ color: '#dfe3e8', map: tex, bumpMap: tex, bumpScale: 1.4, metalness: 1, roughness: 0.3, envMapIntensity: 1.4 });
    })(),
  );
  center.position.z = zBack - 0.002;
  center.rotation.y = Math.PI;
  g.add(center);
  return g;
}

function buildBezel(): Group {
  const g = new Group();
  g.name = 'bisel';
  const { innerR, outerR, zBase, zTop } = CUSHION.bezel;
  g.add(
    lathe(
      [
        [innerR, zBase],
        [innerR, zTop - 0.7],
        [innerR + 0.5, zTop - 0.05],
        [innerR + 1.0, zTop],
        [outerR - 0.9, zTop],
        [outerR - 0.15, zTop - 0.45],
        [outerR, zTop - 1.0],
        [outerR, zBase],
      ],
      polishedSteel(),
      192,
    ),
  );
  return g;
}

function buildCrown(maxAnisotropy: number, firma?: string): Group {
  const g = new Group();
  g.name = 'corona';
  const { z, tubeFrom, tubeTo, from, to, r } = CUSHION.crown;
  const tube = new Mesh(new CylinderGeometry(1.25, 1.25, tubeTo - tubeFrom, 32), polishedSteel());
  tube.rotation.z = -Math.PI / 2;
  tube.position.set((tubeFrom + tubeTo) / 2, 0, z);
  g.add(tube);
  // Corona estriada
  const geo = new CylinderGeometry(r, r, to - from, 120, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    const k = 1 - 0.055 * (0.5 + 0.5 * Math.cos(a * 30));
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  const body = new Mesh(geo, brushedSteel(Math.PI / 2, 0.4));
  body.rotation.z = -Math.PI / 2;
  body.position.set((from + to) / 2, 0, z);
  g.add(body);
  // Cara con el emblema en relieve
  const tex = makeCrownEmblemTexture(maxAnisotropy, firma);
  const face = new Mesh(
    new CircleGeometry(r * 0.84, 64),
    new MeshPhysicalMaterial({ color: '#eef1f5', map: tex, bumpMap: tex, bumpScale: 2.2, metalness: 1, roughness: 0.12, envMapIntensity: 1.6 }),
  );
  face.rotation.y = Math.PI / 2;
  face.position.set(to + 0.01, 0, z);
  g.add(face);
  return g;
}

/** Aguja bastón con inserto luminiscente. Apunta a +Y desde el eje. */
function batonHand(length: number, width: number, metal: Material, lumeMat: Material): Group {
  const g = new Group();
  const s = new Shape();
  s.moveTo(-width * 0.35, -1.4);
  s.lineTo(width * 0.35, -1.4);
  s.lineTo(width / 2, 0.5);
  s.lineTo(width / 2, length - width * 0.7);
  s.lineTo(0, length);
  s.lineTo(-width / 2, length - width * 0.7);
  s.lineTo(-width / 2, 0.5);
  s.closePath();
  g.add(new Mesh(new ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3 }), metal));
  const l = new Mesh(new BoxGeometry(width * 0.52, length - 3.2, 0.08), lumeMat);
  l.position.set(0, 1.4 + (length - 3.2) / 2, 0.22);
  g.add(l);
  return g;
}

function buildDial(brand: string, date: Date, maxAnisotropy: number) {
  const { r, z, window: w } = CUSHION.dial;
  const dial = new Group();
  dial.name = 'esfera';
  const base = new Mesh(new CylinderGeometry(r, r, 0.4, 128), new MeshPhysicalMaterial({ color: '#0b2c94', metalness: 0.4, roughness: 0.4 }));
  base.rotation.x = Math.PI / 2;
  base.position.z = z - 0.201;
  dial.add(base);
  const face = new Mesh(
    new CircleGeometry(r, 128),
    new MeshPhysicalMaterial({
      map: makeCushionDialTexture({ date, brand, maxAnisotropy }),
      metalness: 0.32,
      roughness: 0.3,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.3,
    }),
  );
  face.position.z = z;
  dial.add(face);

  // Índices aplicados: acero pulido con relleno luminiscente (12, 6 y 9 son números; a las 3, la fecha)
  const steel = polishedSteel();
  const lumeMat = lume();
  for (let h = 1; h < 12; h++) {
    if (h % 3 === 0) continue;
    const a = (h / 12) * TAU;
    const idx = new Group();
    const bar = new Mesh(new RoundedBoxGeometry(1.0, 2.6, 0.42, 2, 0.12), steel);
    const fill = new Mesh(new BoxGeometry(0.48, 2.0, 0.1), lumeMat);
    fill.position.z = 0.2;
    idx.add(bar, fill);
    idx.position.set(Math.sin(a) * 10.2, Math.cos(a) * 10.2, z + 0.21);
    idx.rotation.z = -a;
    dial.add(idx);
  }
  // Marco pulido de la ventana de fecha
  const frame = new Group();
  for (const [fw, fh, x, y] of [
    [w.w + 0.5, 0.25, 0, w.h / 2 + 0.12],
    [w.w + 0.5, 0.25, 0, -w.h / 2 - 0.12],
    [0.25, w.h, w.w / 2 + 0.12, 0],
    [0.25, w.h, -w.w / 2 - 0.12, 0],
  ] as const) {
    const m = new Mesh(new BoxGeometry(fw, fh, 0.18), steel);
    m.position.set(x, y, 0);
    frame.add(m);
  }
  frame.position.set(w.x, 0, z + 0.09);
  dial.add(frame);

  // Bisel interno inclinado con el arco amarillo
  const ir = CUSHION.innerRing;
  const ring = flatRing(
    ir.innerR,
    ir.outerR,
    ir.zInner,
    ir.zOuter,
    new MeshPhysicalMaterial({ map: makeInnerRingTexture(maxAnisotropy), metalness: 0.2, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.08 }),
  );
  const flange = new Group();
  flange.name = 'bisel-interno';
  flange.add(ring);

  // Agujas
  const hands = new Group();
  hands.name = 'agujas';
  const hour = batonHand(8.2, 1.35, polishedSteel(), lume());
  hour.position.z = z + 0.5;
  const minute = batonHand(12.4, 1.05, polishedSteel(), lume());
  minute.position.z = z + 0.78;
  const orange = orangeLacquer();
  const second = new Group();
  const ss = new Shape();
  ss.moveTo(-0.13, -3.6);
  ss.lineTo(0.13, -3.6);
  ss.lineTo(0.1, 13.2);
  ss.lineTo(0, 13.7);
  ss.lineTo(-0.1, 13.2);
  ss.closePath();
  second.add(new Mesh(new ExtrudeGeometry(ss, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }), orange));
  // Contrapeso y punto luminiscente cerca de la punta
  const weight = new Mesh(new CylinderGeometry(0.62, 0.62, 0.12, 32), orange);
  weight.rotation.x = Math.PI / 2;
  weight.position.y = -2.7;
  const dot = new Mesh(new CylinderGeometry(0.42, 0.42, 0.14, 24), lume());
  dot.rotation.x = Math.PI / 2;
  dot.position.set(0, 10.6, 0.06);
  second.add(weight, dot);
  second.position.z = z + 1.02;
  const cap = new Mesh(new CylinderGeometry(0.7, 0.7, 0.32, 32), orange);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = z + 1.18;
  hands.add(hour, minute, second, cap);

  // Cuarzo: el segundero avanza de a un salto por segundo
  const setTime = (now: Date) => {
    const s = now.getSeconds();
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    hour.rotation.z = -(h / 12) * TAU;
    minute.rotation.z = -(m / 60) * TAU;
    second.rotation.z = -(s / 60) * TAU;
  };
  return { dial, flange, hands, setTime };
}

/* ---------- Correa integrada ---------- */

/**
 * Sección de la correa (u = ancho, v = espesor, ambos de −1 a 1): cantos redondeados y dos canales
 * longitudinales hundidos en la cara de arriba. Va en el sentido de las agujas mirando de frente.
 */
const STRAP_SECTION: [number, number][] = [
  [-1, 0.5],
  [-0.96, 0.86],
  [-0.86, 1],
  [-0.5, 1],
  [-0.46, 0.64],
  [-0.24, 0.64],
  [-0.2, 1],
  [0.2, 1],
  [0.24, 0.64],
  [0.46, 0.64],
  [0.5, 1],
  [0.86, 1],
  [0.96, 0.86],
  [1, 0.5],
  [1, -0.6],
  [0.94, -0.92],
  [0.82, -1],
  [-0.82, -1],
  [-0.94, -0.92],
  [-1, -0.6],
];

function strapGeometry(path: readonly (readonly [number, number])[], sign: 1 | -1, n = 90) {
  const { width, endWidth, thickness } = CUSHION.strap;
  const curve = new CatmullRomCurve3(path.map(([y, z]) => new Vector3(0, y * sign, z)));
  const pos: number[] = [];
  const index: number[] = [];
  const frames = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const p = curve.getPointAt(t);
    const tg = curve.getTangentAt(t);
    const nrm = new Vector3(0, -tg.z, tg.y).normalize().multiplyScalar(sign);
    return { p, nrm, hw: (width + (endWidth - width) * t) / 2 };
  });
  const at = (f: (typeof frames)[number], [u, v]: [number, number]) => f.p.clone().addScaledVector(f.nrm, (v * thickness) / 2).setX(u * f.hw);
  // Cada cara de la sección es su propia tira: aristas vivas en canales y cantos
  const m = STRAP_SECTION.length;
  for (let e = 0; e < m; e++) {
    const a = STRAP_SECTION[e];
    const b = STRAP_SECTION[(e + 1) % m];
    const start = pos.length / 3;
    for (const f of frames) {
      const va = at(f, a);
      const vb = at(f, b);
      pos.push(va.x, va.y, va.z, vb.x, vb.y, vb.z);
    }
    for (let i = 0; i < n; i++) {
      const k = start + i * 2;
      if (sign > 0) index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      else index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  // Tapa del extremo (la sección es estrellada desde el centro)
  const last = frames[n];
  const c0 = pos.length / 3;
  pos.push(last.p.x, last.p.y, last.p.z);
  for (const s of STRAP_SECTION) {
    const v = at(last, s);
    pos.push(v.x, v.y, v.z);
  }
  for (let e = 0; e < m; e++) {
    const a = c0 + 1 + e;
    const b = c0 + 1 + ((e + 1) % m);
    if (sign > 0) index.push(c0, b, a);
    else index.push(c0, a, b);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return { geo, curve };
}

const STRAP_PATH = [
  [CUSHION.strap.startY, CUSHION.strap.zStart],
  [22.6, -1.9],
  [27.0, -4.2],
  [30.2, -9.0],
  [31.6, -15.0],
  [31.0, -21.0],
  [28.6, -26.4],
] as const;

function buildStrapSide(sign: 1 | -1) {
  const group = new Group();
  group.name = 'correa';
  // Caucho negro mate con un brillo suave de satinado: se lee el volumen sin verse plástico
  const rubber = new MeshPhysicalMaterial({
    color: '#16181c',
    roughness: 0.58,
    metalness: 0,
    sheen: 0.6,
    sheenRoughness: 0.5,
    sheenColor: '#56606e',
    clearcoat: 0.18,
    clearcoatRoughness: 0.5,
  });
  const { geo, curve } = strapGeometry(STRAP_PATH, sign);
  group.add(new Mesh(geo, rubber));
  // Encastre: bloque de caucho que llena el entrante de la caja, con un eje de acero a la vista en los lados
  const { hw, y } = CUSHION.notch;
  const block = new Mesh(new RoundedBoxGeometry(hw * 2 - 0.3, 3.4, 5.6, 3, 0.7), rubber.clone());
  block.position.set(0, sign * (y + 0.9), -1.5);
  group.add(block);
  const pin = new Mesh(new CylinderGeometry(0.55, 0.55, hw * 2 + 0.2, 24), polishedSteel());
  pin.rotation.z = Math.PI / 2;
  pin.position.set(0, sign * (y + 0.6), -2.6);
  group.add(pin);
  return { group, labelPoint: curve.getPointAt(0.5) };
}

/* ---------- Armado ---------- */

/**
 * Deportivo de caja cojín años setenta: caja de acero cepillado con cantos pulidos, bisel liso,
 * bisel interno con arco amarillo, esfera azul, calibre de cuarzo, tapa roscada y correa de caucho
 * integrada. Mismo contrato que el cronógrafo redondo: caja fija y piezas que se separan escalonadas.
 */
export function buildCushionWatch(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
  const inMetal = <T,>(build: () => T) => withMetal(opts.style.metal, build);
  const root = new Group();
  root.name = 'reloj';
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
  anchor(caseBody, 'caja', -19.4, -10.6, 0.6);
  const legend = opts.style.fondoTexto ?? 'WATER RESISTANT 10 ATM';
  add(inMetal(() => buildCaseBack(legend, opts.maxAnisotropy, opts.style.firma)), 'caja', [0, 0, -1], 40, [0.18, 0.72]);

  const mv = buildQuartzMovement({ maxAnisotropy: opts.maxAnisotropy });
  add(mv.movement, 'movimiento', [0, 0, -1], 17, [0.28, 0.84]);
  anchor(mv.movement, 'movimiento', -9.5, 6.5, -4.0);

  const dial = inMetal(() => buildDial(opts.brand, opts.date ?? new Date(), opts.maxAnisotropy));
  add(dial.dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  add(dial.hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);
  add(dial.flange, 'esfera', [0, 0, 1], 29, [0.12, 0.66]);
  anchor(dial.dial, 'esfera', 7.4, -9.2, 1.0);

  const bezel = inMetal(buildBezel);
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -12.0, 12.0, 4.0);
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

  const crown = inMetal(() => buildCrown(opts.maxAnisotropy, opts.style.firma));
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', CUSHION.crown.to + 0.4, 0, CUSHION.crown.z);

  const top = buildStrapSide(1);
  add(top.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(top.group, 'brazalete', top.labelPoint.x, top.labelPoint.y, top.labelPoint.z);
  add(buildStrapSide(-1).group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

  return {
    root,
    nodes,
    anchors,
    update: (s) => {
      dial.setTime(s.now);
      mv.animate(s.elapsed, s.rotorAngle, s.reducedMotion);
    },
    dispose: () => disposeObject(root),
  };
}
