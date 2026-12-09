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
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
  type Texture,
} from 'three';
import type { PartId } from '../../config/watch';
import { brushedSteel, gilt, lume, polishedSteel, ruby, sapphire, withMetal } from '../materials';
import { disposeObject, flatRing, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makePerlageTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import {
  makeCalendarDiscTexture,
  makeChampagneDialTexture,
  makeCojinCaseBackTexture,
  makeCojinRotorTexture,
  makeNatoTexture,
  makeSubdialTexture,
  makeTachyRingTexture,
} from './textures';

/**
 * Cronógrafo automático japonés de caja cojín, años setenta (referencia de época 6139-6012):
 * caja cepillada con asas integradas, pulsadores tipo bomba a las 2 y a las 4, esfera champagne
 * soleil con anillo taquimétrico interno, día/fecha a las 3, contador de 30 minutos a las 6,
 * calibre automático con rueda de pilares y embrague vertical, y correa NATO.
 *
 * Medidas en mm. Z hacia el frente, Y hacia las 12, X hacia las 3 (corona).
 */
const D = {
  /** Silueta cojín: superelipse con entrantes a las 12 y a las 6 para la correa. */
  body: { a: 20.4, b: 21.6, n: 2.7, holeR: 15.9, zBack: -5.0, zFront: 2.6, bevel: 0.8, notchHw: 9.5, notchY: 19.3 },
  bezel: { innerR: 15.4, outerR: 17.9, zBase: 2.6, zTop: 3.55 },
  crystal: { r: 15.5, z: 3.25, dome: 1.05 },
  flange: { innerR: 12.9, outerR: 15.7, zInner: 1.0, zOuter: 2.75 },
  dial: { r: 13.3, zBack: 0.45, zFace: 0.8, sub: { y: -6.1, r: 3.55 } },
  /** Ventanas del día y la fecha a las 3. */
  win: { day: { x: 5.9, w: 3.9 }, date: { x: 10.0, w: 2.5 }, h: 2.3 },
  calendar: { day: { inner: 3.5, outer: 8.1, text: 5.9 }, date: { inner: 8.6, outer: 12.6, text: 10.0 }, z: 0.3 },
  back: { r: 17.4, zBack: -6.25, zFront: -5.0 },
  crown: { z: -0.9, r: 2.05, len: 2.3 },
  pusher: { angle: (31 * Math.PI) / 180, z: -0.9, r: 1.45, len: 3.1 },
  springBarY: 20.25,
  strap: { width: 18, thickness: 1.25 },
  movement: { r: 13.3, front: -0.15, back: -1.35 },
} as const;

const TAU = Math.PI * 2;

/* ---------- Formas ---------- */

function superR(theta: number): number {
  const { a, b, n } = D.body;
  return Math.pow(Math.pow(Math.abs(Math.cos(theta) / a), n) + Math.pow(Math.abs(Math.sin(theta) / b), n), -1 / n);
}

function cushionShape(inset: number): Shape {
  const { notchHw, notchY, holeR } = D.body;
  const s = new Shape();
  const steps = 240;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * TAU;
    const r = superR(t) - inset;
    const x = Math.cos(t) * r;
    let y = Math.sin(t) * r;
    // Entrante recto entre las asas
    if (Math.abs(x) < notchHw + inset && Math.abs(y) > notchY - inset) y = Math.sign(y) * (notchY - inset);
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

function roundRect(p: Path, cx: number, cy: number, hw: number, hh: number, r: number, reverse = false): Path {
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

/** Cilindro a lo largo de X. */
function barX(x0: number, x1: number, r: number, y: number, z: number, material: Material, segments = 24): Mesh {
  const m = new Mesh(new CylinderGeometry(r, r, x1 - x0, segments), material);
  m.rotation.z = -Math.PI / 2;
  m.position.set((x0 + x1) / 2, y, z);
  return m;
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

/* ---------- Caja, tapa, bisel, cristal ---------- */

function buildCase(): Group {
  const g = new Group();
  g.name = 'caja';
  const { zBack, zFront, bevel } = D.body;
  // Caja cepillada en dirección radial con chaflanes pulidos que atrapan la luz
  g.add(extrude(cushionShape(bevel), zBack, zFront, bevel, [brushedSteel(Math.PI / 2, 0.75), polishedSteel()], 48));
  // Aro de encaje del calibre: cierra el hueco entre el movimiento y la caja
  g.add(
    lathe(
      [
        [D.movement.r + 0.05, -4.6],
        [D.body.holeR + 0.02, -4.6],
        [D.body.holeR + 0.02, 0.3],
        [D.movement.r + 0.05, 0.3],
        [D.movement.r + 0.05, -4.6],
      ],
      new MeshPhysicalMaterial({ color: '#3a3d42', metalness: 0.6, roughness: 0.5 }),
      96,
    ),
  );
  // Pasadores de la correa entre las asas
  const pin = new MeshPhysicalMaterial({ color: '#c3c7cc', metalness: 1, roughness: 0.28 });
  for (const s of [1, -1]) g.add(barX(-D.body.notchHw - 0.2, D.body.notchHw + 0.2, 0.55, s * D.springBarY, -2.5, pin));
  // Tubos de la corona y los pulsadores
  for (const a of [0, D.pusher.angle, -D.pusher.angle]) {
    const r = superR(a);
    const tube = new Mesh(new CylinderGeometry(a === 0 ? 1.5 : 1.2, a === 0 ? 1.5 : 1.2, 1.2, 24), polishedSteel());
    tube.rotation.z = -Math.PI / 2 + a;
    tube.position.set(Math.cos(a) * (r + 0.1), Math.sin(a) * (r + 0.1), a === 0 ? D.crown.z : D.pusher.z);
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
        [r - 0.9, zBack],
        [r - 0.3, zBack + 0.25],
        [r, zBack + 0.7],
        [r, zFront],
        [0, zFront],
      ],
      brushedSteel(0, 0.4),
      128,
    ),
  );
  // Seis muescas para la llave de apertura
  const dark = new MeshPhysicalMaterial({ color: '#5d6168', metalness: 1, roughness: 0.55 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + Math.PI / 6;
    const m = new Mesh(new BoxGeometry(1.5, 1.0, 0.55), dark);
    m.rotation.z = a;
    m.position.set(Math.cos(a) * (r - 0.55), Math.sin(a) * (r - 0.55), zBack + 0.2);
    g.add(m);
  }
  const tex = makeCojinCaseBackTexture({ firma, serial: '433257', ref: '6139-6012' }, maxAnisotropy);
  const plate = new Mesh(
    new CircleGeometry(r - 1.0, 128),
    new MeshPhysicalMaterial({ color: '#ffffff', map: tex.map, bumpMap: tex.bump, bumpScale: 1.4, metalness: 1, roughness: 0.36, envMapIntensity: 1.3 }),
  );
  plate.rotation.y = Math.PI;
  plate.position.z = zBack - 0.004;
  g.add(plate);
  return g;
}

function buildBezel(): Group {
  const g = new Group();
  g.name = 'bisel';
  const { innerR, outerR, zBase, zTop } = D.bezel;
  // Bisel liso pulido de perfil redondeado
  g.add(
    lathe(
      [
        [innerR, zBase + 0.2],
        [innerR, zTop - 0.3],
        [innerR + 0.35, zTop],
        [outerR - 0.9, zTop - 0.05],
        [outerR - 0.3, zTop - 0.35],
        [outerR, zBase + 0.25],
        [outerR - 0.15, zBase],
      ],
      polishedSteel(),
      192,
    ),
  );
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

/* ---------- Corona y pulsadores ---------- */

function buildCrownAndPushers(): Group {
  const g = new Group();
  g.name = 'corona';
  // Corona estriada semi-embutida a las 3
  const r0 = superR(0);
  const { r, len, z } = D.crown;
  const geo = new CylinderGeometry(r, r, len, 120, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    const k = 1 - 0.07 * (0.5 + 0.5 * Math.cos(a * 30));
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  const crown = new Mesh(geo, polishedSteel());
  crown.rotation.z = -Math.PI / 2;
  crown.position.set(r0 + 0.35 + len / 2, 0, z);
  g.add(crown);
  const cap = new Mesh(new CylinderGeometry(r * 0.82, r * 0.92, 0.25, 48), polishedSteel());
  cap.rotation.z = -Math.PI / 2;
  cap.position.set(r0 + 0.35 + len + 0.12, 0, z);
  g.add(cap);
  // Pulsadores tipo bomba a las 2 y a las 4: cilindro con punta biselada
  for (const a of [D.pusher.angle, -D.pusher.angle]) {
    const pr = superR(a);
    const p = D.pusher;
    const body = lathe(
      [
        [0.8, 0],
        [p.r, 0.1],
        [p.r, p.len - 0.45],
        [p.r - 0.25, p.len - 0.08],
        [p.r - 0.5, p.len],
        [0, p.len],
      ],
      polishedSteel(),
      48,
    );
    // lathe gira alrededor de Z: lo apuntamos hacia afuera en la dirección del pulsador
    const holder = new Group();
    body.rotation.set(0, Math.PI / 2, 0);
    holder.add(body);
    holder.rotation.z = a;
    holder.position.set(Math.cos(a) * (pr + 0.55), Math.sin(a) * (pr + 0.55), p.z);
    g.add(holder);
  }
  return g;
}

/* ---------- Esfera y agujas ---------- */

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
  // Línea negra con lumen al centro
  const black = new Mesh(new BoxGeometry(width * 0.5, length * 0.72, 0.04), new MeshPhysicalMaterial({ color: '#0d0e10', roughness: 0.4 }));
  black.position.set(0, length * 0.5, 0.14);
  const lumeStrip = new Mesh(new BoxGeometry(width * 0.26, length * 0.66, 0.05), lume());
  lumeStrip.position.set(0, length * 0.52, 0.16);
  g.add(black, lumeStrip);
  const hub = post(0, 0, width * 0.85, 0, 0.16, polishedSteel());
  g.add(hub);
  return g;
}

function buildDial(firma: string, maxAnisotropy: number) {
  const { r, zBack, zFace, sub } = D.dial;
  const dial = new Group();
  dial.name = 'esfera';

  // Placa de la esfera con huecos para la subesfera y las dos ventanas
  const shape = new Shape().absarc(0, 0, r, 0, TAU, false);
  shape.holes.push(new Path().absarc(0, sub.y, sub.r, 0, TAU, true));
  for (const w of [D.win.day, D.win.date]) shape.holes.push(roundRect(new Path(), w.x, 0, w.w / 2, D.win.h / 2, 0.25, true));
  const tex = makeChampagneDialTexture({ r, sub: { y: sub.y, r: sub.r }, firma }, maxAnisotropy);
  fitTexture(tex, r);
  const faceMat = new MeshPhysicalMaterial({
    map: tex,
    metalness: 0.42,
    roughness: 0.3,
    anisotropy: 0.5,
    clearcoat: 0.55,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.25,
    emissive: '#2a1d06',
    emissiveIntensity: 0.25,
  });
  const sideMat = new MeshPhysicalMaterial({ color: '#b89a62', metalness: 0.6, roughness: 0.4 });
  const plate = new Mesh(new ExtrudeGeometry(shape, { depth: zFace - zBack, bevelEnabled: false, curveSegments: 64 }), [faceMat, sideMat]);
  plate.position.z = zBack;
  dial.add(plate);

  // Subesfera hundida negra mate con bisel pulido
  const subTex = makeSubdialTexture(maxAnisotropy);
  const subFloor = new Mesh(new CircleGeometry(sub.r, 64), new MeshPhysicalMaterial({ map: subTex, roughness: 0.75, metalness: 0.1 }));
  subFloor.position.set(0, sub.y, zBack + 0.02);
  dial.add(subFloor);
  const subRing = new Mesh(new TorusGeometry(sub.r + 0.02, 0.07, 8, 96), polishedSteel());
  subRing.position.set(0, sub.y, zFace);
  dial.add(subRing);

  // Marco metálico doble del día y la fecha
  const frameShape = roundRect(new Shape(), (D.win.day.x - D.win.day.w / 2 + D.win.date.x + D.win.date.w / 2) / 2, 0, (D.win.date.x + D.win.date.w / 2 - (D.win.day.x - D.win.day.w / 2)) / 2 + 0.45, D.win.h / 2 + 0.45, 0.5) as Shape;
  for (const w of [D.win.day, D.win.date]) frameShape.holes.push(roundRect(new Path(), w.x, 0, w.w / 2 + 0.02, D.win.h / 2 + 0.02, 0.25, true));
  dial.add(extrude(frameShape, zFace, zFace + 0.32, 0.06, polishedSteel(), 12));

  // Índices aplicados en relieve con centro luminiscente (sin índice a las 3 ni a las 6)
  const idxMat = polishedSteel();
  const lumeMat = lume();
  for (let h = 0; h < 12; h++) {
    if (h === 3 || h === 6) continue;
    const a = (h / 12) * TAU;
    const holder = new Group();
    holder.rotation.z = -a;
    const offsets = h === 0 ? [-0.55, 0.55] : [0];
    for (const dx of offsets) {
      const bar = new Mesh(new BoxGeometry(0.72, 2.5, 0.3), idxMat);
      bar.position.set(dx, 10.25, zFace + 0.15);
      const l = new Mesh(new BoxGeometry(0.3, 2.0, 0.06), lumeMat);
      l.position.set(dx, 10.25, zFace + 0.33);
      holder.add(bar, l);
    }
    dial.add(holder);
  }

  // Agujas
  const hands = new Group();
  hands.name = 'agujas';
  const hour = batonHand(7.6, 0.95, 1.4);
  hour.position.z = zFace + 0.45;
  const minute = batonHand(11.6, 0.8, 1.6);
  minute.position.z = zFace + 0.75;
  // Trotadora central amarilla con contrapeso
  const yellow = new MeshPhysicalMaterial({ color: '#f4d321', metalness: 0.2, roughness: 0.28, clearcoat: 0.8, emissive: '#6b5600', emissiveIntensity: 0.35 });
  const chrono = new Group();
  const needle = new Mesh(new BoxGeometry(0.2, 15.4, 0.06), yellow);
  needle.position.y = 15.4 / 2 - 3.2;
  const counter = post(0, -2.8, 0.55, -0.03, 0.03, yellow);
  chrono.add(needle, counter, post(0, 0, 0.5, -0.06, 0.12, yellow));
  chrono.position.z = zFace + 1.05;
  // Aguja amarilla del contador de 30 minutos
  const subHand = new Group();
  const sn = new Mesh(new BoxGeometry(0.22, sub.r * 0.95, 0.05), new MeshPhysicalMaterial({ color: '#e2a92a', metalness: 0.5, roughness: 0.3 }));
  sn.position.y = sub.r * 0.4;
  subHand.add(sn, post(0, 0, 0.32, -0.04, 0.06, polishedSteel()));
  subHand.position.set(0, sub.y, zBack + 0.15);
  hands.add(hour, minute, chrono, subHand);

  const update = (now: Date, chronoSeconds: number, smooth: boolean) => {
    const s = now.getSeconds() + (smooth ? now.getMilliseconds() / 1000 : 0);
    const m = now.getMinutes() + s / 60;
    const hr = (now.getHours() % 12) + m / 60;
    hour.rotation.z = -(hr / 12) * TAU;
    minute.rotation.z = -(m / 60) * TAU;
    // 21.600 alt/h: la trotadora avanza seis saltos por segundo
    const cs = smooth ? Math.floor(chronoSeconds * 6) / 6 : Math.floor(chronoSeconds);
    chrono.rotation.z = -((cs % 60) / 60) * TAU;
    subHand.rotation.z = -(((chronoSeconds / 60) % 30) / 30) * TAU;
  };
  return { dial, hands, update };
}

/** Disco de días bilingüe y disco de fechas, visibles por las ventanas y al separar la esfera. */
function buildCalendar(maxAnisotropy: number): Group {
  const g = new Group();
  g.name = 'calendario';
  const { day, date, z } = D.calendar;
  const days = ['MAR', 'TUE', 'MIÉ', 'WED', 'JUE', 'THU', 'VIE', 'FRI', 'SÁB', 'SAT', 'DOM', 'SUN', 'LUN', 'MON'];
  const dates = ['31', ...Array.from({ length: 30 }, (_, i) => String(i + 1))];
  for (const [cfg, entries, dz] of [
    [day, days, 0],
    [date, dates, 0.02],
  ] as const) {
    const t = makeCalendarDiscTexture([...entries], cfg.text, cfg.inner, cfg.outer, maxAnisotropy);
    const ring = flatRing(cfg.inner, cfg.outer, z + dz, z + dz, new MeshPhysicalMaterial({ map: t, roughness: 0.55 }), 128);
    g.add(ring);
  }
  return g;
}

/* ---------- Calibre automático con rueda de pilares y embrague vertical ---------- */

function slottedScrew(x: number, y: number, z: number, dir: 1 | -1, r = 0.42): Group {
  const g = new Group();
  g.add(post(x, y, r, z, z + dir * 0.16, polishedSteel(), 20));
  const slot = new Mesh(new BoxGeometry(r * 1.7, 0.09, 0.06), new MeshPhysicalMaterial({ color: '#2a2c30', roughness: 0.6 }));
  slot.position.set(x, y, z + dir * 0.17);
  slot.rotation.z = (x * 7 + y * 3) % Math.PI;
  g.add(slot);
  return g;
}

function jewel(x: number, y: number, z: number, r = 0.3): Mesh {
  return post(x, y, r, z - 0.06, z + 0.06, ruby(), 18);
}

function gear(x: number, y: number, z: number, teeth: number, r: number, material: Material, holes = 4, depth = 0.2): Mesh {
  const m = new Mesh(gearGeometry(teeth, r, depth, holes), material);
  m.geometry.center();
  m.position.set(x, y, z);
  return m;
}

/** Platina, tren de rodaje, puentes y volante. */
function buildBaseMovement(maxAnisotropy: number) {
  const { r, front, back } = D.movement;
  const g = new Group();
  g.name = 'movimiento';
  const perlage = makePerlageTexture(maxAnisotropy);
  perlage.repeat.set(2.2, 2.2);
  g.add(post(0, 0, r, back, front, new MeshPhysicalMaterial({ color: '#d4d7dc', map: perlage, metalness: 0.9, roughness: 0.4 }), 128));

  // Tren de rodaje dorado (barrilete, centro, tercera, cuarta, escape) a distintas alturas
  const giltMat = gilt();
  const train = (
    [
      [-5.2, 4.6, 3.4, 60, 0.1, -1.55],
      [-1.2, 5.6, 2.0, 48, 0.55, -1.75],
      [-4.0, 0.6, 1.6, 40, -1.4, -1.6],
      [-6.9, -2.2, 1.35, 36, 2.6, -1.85],
      [-3.4, -4.2, 1.0, 15, -6, -1.65],
    ] as const
  ).map(([x, y, rad, teeth, speed, z]) => ({ m: gear(x, y, z, teeth, rad, giltMat, rad > 1.5 ? 5 : 0), speed }));
  for (const { m } of train) g.add(m);
  // Rueda de escape con dientes tipo club en acero
  const escape = gear(-3.4, -4.2, -1.95, 20, 0.95, polishedSteel(), 0, 0.12);
  g.add(escape);

  // Puentes satinados con tornillos ranurados
  const bridgeMat = new MeshPhysicalMaterial({ color: '#c8ccd2', metalness: 1, roughness: 0.38, anisotropy: 0.5, envMapIntensity: 1.3 });
  const zB0 = -2.0;
  const zB1 = -2.45;
  const barrelBridge = capsule(-8.6, 6.4, -2.6, 6.8, 3.0, 2.4);
  const trainBridge = capsule(-7.8, -1.0, -1.4, 3.2, 1.7, 1.5);
  g.add(extrude([barrelBridge, trainBridge], zB1, zB0, 0.08, bridgeMat));
  for (const [x, y] of [
    [-9.6, 7.2],
    [-1.8, 8.2],
    [-8.4, -1.6],
    [-0.6, 3.6],
  ] as const)
    g.add(slottedScrew(x, y, zB1, -1));
  for (const [x, y] of [
    [-5.2, 4.6],
    [-1.2, 5.6],
    [-4.0, 0.6],
    [-6.9, -2.2],
  ] as const)
    g.add(jewel(x, y, zB1 - 0.02));
  // Rochete y rueda de corona en acero sobre el puente del barrilete
  g.add(gear(-5.2, 4.6, zB1 - 0.14, 50, 2.8, polishedSteel(), 0, 0.18));
  g.add(gear(-1.8, 7.9, zB1 - 0.14, 24, 1.15, polishedSteel(), 0, 0.18));
  g.add(slottedScrew(-5.2, 4.6, zB1 - 0.24, -1, 0.6));

  // Volante dorado con espiral, bajo su puente
  const bal: [number, number] = [-6.8, -6.6];
  const balance = new Group();
  balance.add(new Mesh(new TorusGeometry(2.45, 0.2, 10, 72), giltMat));
  for (let k = 0; k < 3; k++) {
    const spoke = new Mesh(new BoxGeometry(2.45, 0.22, 0.12), giltMat);
    spoke.position.set(Math.cos((k / 3) * TAU) * 1.2, Math.sin((k / 3) * TAU) * 1.2, 0);
    spoke.rotation.z = (k / 3) * TAU;
    balance.add(spoke);
  }
  for (let k = 0; k < 8; k++) {
    const screw = new Mesh(new SphereGeometry(0.16, 8, 6), giltMat);
    screw.position.set(Math.cos((k / 8) * TAU) * 2.62, Math.sin((k / 8) * TAU) * 2.62, 0);
    balance.add(screw);
  }
  const spiralPts: Vector3[] = [];
  for (let i = 0; i <= 260; i++) {
    const t = i / 260;
    const a = t * TAU * 11;
    const rr = 0.45 + t * 1.55;
    spiralPts.push(new Vector3(Math.cos(a) * rr, Math.sin(a) * rr, -0.18));
  }
  balance.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(spiralPts), 520, 0.025, 4), new MeshPhysicalMaterial({ color: '#8f97a3', metalness: 1, roughness: 0.25 })));
  balance.position.set(...bal, -1.8);
  g.add(balance);
  const cock = capsule(bal[0], bal[1], -11.2, -1.8, 1.0, 1.5);
  g.add(extrude(cock, -2.55, -2.15, 0.07, bridgeMat));
  g.add(jewel(bal[0], bal[1], -2.6, 0.36));
  g.add(slottedScrew(-11.2, -1.8, -2.55, -1, 0.5));
  // Raqueta de ajuste fino
  const regulator = new Mesh(new ExtrudeGeometry(capsule(bal[0], bal[1], -4.0, -8.6, 0.32, 0.18), { depth: 0.08, bevelEnabled: false }), polishedSteel());
  regulator.position.z = -2.72;
  g.add(regulator);

  const animate = (elapsed: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    balance.rotation.z = Math.sin(elapsed * TAU * 3) * 2.0;
    for (const { m, speed } of train) m.rotation.z = elapsed * speed * 0.2;
    escape.rotation.z = Math.floor(elapsed * 6) * (TAU / 20);
  };
  return { movement: g, animate };
}

/** Mecanismo del cronógrafo: rueda de pilares, embrague vertical, palancas y martillo. */
function buildChronoWorks() {
  const g = new Group();
  g.name = 'cronografo';
  const steel = polishedSteel();
  const giltMat = gilt();
  const z0 = -2.55;

  // Rueda de pilares: trinquete de acero, siete columnas y tapa con tornillo
  const cw: [number, number] = [5.6, 4.4];
  const columnWheel = new Group();
  columnWheel.add(gear(0, 0, z0 - 0.12, 21, 1.55, steel, 0, 0.24));
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU;
    columnWheel.add(post(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0.27, z0 - 0.24, z0 - 1.0, steel, 16));
  }
  columnWheel.add(post(0, 0, 0.62, z0 - 0.24, z0 - 0.9, steel, 24));
  columnWheel.add(slottedScrew(0, 0, z0 - 1.0, -1, 0.5));
  columnWheel.position.set(cw[0], cw[1], 0);
  g.add(columnWheel);
  g.add(jewel(cw[0], cw[1], z0 + 0.02));

  // Embrague vertical al centro: dos discos de fricción, piñón y resorte de presión
  const clutch = new Group();
  clutch.add(post(0, 0, 1.85, z0 - 0.05, z0 - 0.25, giltMat, 48));
  clutch.add(post(0, 0, 1.55, z0 - 0.32, z0 - 0.5, steel, 48));
  clutch.add(post(0, 0, 1.0, z0 - 0.55, z0 - 0.66, new MeshPhysicalMaterial({ color: '#7b2a20', metalness: 0.3, roughness: 0.5 }), 32));
  clutch.add(post(0, 0, 0.5, z0 + 0.1, z0 - 1.25, steel, 24));
  clutch.add(jewel(0, 0, z0 - 1.27, 0.32));
  g.add(clutch);
  // Resorte del embrague: lámina en arco
  const springPts = Array.from({ length: 24 }, (_, i) => {
    const a = Math.PI * 0.15 + (i / 23) * Math.PI * 0.95;
    return new Vector3(Math.cos(a) * 2.6, Math.sin(a) * 2.6 - 0.2, z0 - 0.75);
  });
  g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(springPts), 48, 0.11, 6), steel));

  // Palancas en acero pulido
  const lever = (shape: Shape, z: number) => {
    const m = new Mesh(new ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }), polishedSteel());
    m.position.z = z;
    g.add(m);
  };
  lever(capsule(cw[0] + 0.4, cw[1] + 0.9, 11.0, 6.4, 0.5, 0.65), z0 - 0.55); // de mando, al pulsador de las 2
  lever(capsule(cw[0] - 1.1, cw[1] - 0.8, 1.6, 1.4, 0.42, 0.55), z0 - 0.85); // horquilla del embrague
  lever(capsule(10.6, -6.4, 2.0, -1.1, 0.55, 0.45), z0 - 0.4); // martillo de puesta a cero, al pulsador de las 4
  lever(capsule(cw[0] + 1.2, cw[1] - 1.0, 8.2, -2.6, 0.4, 0.4), z0 - 0.7); // bloqueo
  for (const [x, y] of [
    [11.0, 6.4],
    [10.6, -6.4],
    [8.2, -2.6],
  ] as const)
    g.add(slottedScrew(x, y, z0 - 0.75, -1, 0.38));
  // Corazones de puesta a cero bajo el martillo
  const heart = new Shape();
  heart.moveTo(0, 0.9);
  heart.bezierCurveTo(0.9, 0.9, 0.9, -0.3, 0, -0.9);
  heart.bezierCurveTo(-0.9, -0.3, -0.9, 0.9, 0, 0.9);
  const h = new Mesh(new ExtrudeGeometry(heart, { depth: 0.12, bevelEnabled: false }), steel);
  h.position.set(0, 0, z0 - 1.42);
  g.add(h);

  // Rueda del contador de minutos y su puente
  g.add(gear(0, -6.1, z0 - 0.1, 30, 1.25, giltMat, 3));
  g.add(jewel(0, -6.1, z0 - 0.28));
  g.add(extrude(capsule(-2.4, -6.1, 3.2, -8.6, 0.9, 0.8), z0 - 0.62, z0 - 0.32, 0.05, new MeshPhysicalMaterial({ color: '#c8ccd2', metalness: 1, roughness: 0.38 })));
  g.add(slottedScrew(3.2, -8.6, z0 - 0.62, -1, 0.38));
  // Magic Lever: palanca con dos uñas que carga el barrilete en ambos sentidos del rotor
  lever(capsule(-1.2, 1.2, -4.6, 3.6, 0.45, 0.32), z0 - 1.2);
  const claw = new Mesh(new TorusGeometry(0.55, 0.12, 6, 24, Math.PI * 1.3), steel);
  claw.position.set(-4.7, 3.7, z0 - 1.26);
  g.add(claw);
  g.add(gear(-3.4, 4.8, z0 - 1.2, 24, 1.05, steel, 0, 0.14));
  // Rubíes del tren del cronógrafo
  for (const [x, y] of [
    [cw[0] + 0.4, cw[1] + 0.9],
    [3.2, 2.1],
    [6.6, -2.2],
  ] as const)
    g.add(jewel(x, y, z0 - 0.05, 0.26));

  const animate = (chrono: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    // La rueda de pilares avanza un séptimo de vuelta con cada pulsación: aquí, cada 10 s de cronógrafo
    columnWheel.rotation.z = Math.floor(chrono / 10) * (TAU / 7);
    clutch.rotation.z = -(chrono / 60) * TAU;
  };
  return { group: g, animate, anchorAt: new Vector3(cw[0], cw[1], z0 - 1.0) };
}

function buildRotor(firma: string | undefined, maxAnisotropy: number) {
  const g = new Group();
  g.name = 'rotor';
  const R = 12.9;
  const z0 = -3.95;
  const z1 = -3.75;
  const tex = makeCojinRotorTexture('17 JEWELS · JAPAN · 6139B', firma, maxAnisotropy);
  fitTexture(tex, R);
  const plate = new Shape();
  plate.absarc(0, 0, R, Math.PI, TAU, false);
  plate.absarc(0, 0, 1.6, TAU, Math.PI, true);
  const mat = new MeshPhysicalMaterial({ map: tex, metalness: 1, roughness: 0.3, anisotropy: 0.6, anisotropyRotation: Math.PI / 2, envMapIntensity: 1.4 });
  g.add(extrude(plate, z0, z1, 0.04, [mat, brushedSteel()], 64));
  // Masa oscilante: borde más grueso
  const rim = new Shape();
  rim.absarc(0, 0, R, Math.PI, TAU, false);
  rim.absarc(0, 0, R - 1.3, TAU, Math.PI, true);
  g.add(extrude(rim, z0 - 0.45, z1, 0.08, brushedSteel(0, 0.4), 64));
  g.add(post(0, 0, 1.7, z0 - 0.15, z1 + 0.25, polishedSteel(), 32));
  g.add(slottedScrew(0, 0, z0 - 0.15, -1, 0.75));
  return g;
}

/* ---------- Correa NATO ---------- */

function ribbonGeometry(path: [number, number][], sign: 1 | -1, closed = false, n = 90): { geo: BufferGeometry; curve: CatmullRomCurve3 } {
  const { width, thickness } = D.strap;
  const curve = new CatmullRomCurve3(path.map(([y, z]) => new Vector3(0, y * sign, z)), closed);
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
      for (const [cx, cn] of [c0, c1]) {
        const v = p.clone().addScaledVector(nrm, (cn * thickness) / 2);
        v.x += (cx * width) / 2;
        pos.push(v.x, v.y, v.z);
        uv.push(face % 2 === 0 ? (cx + 1) / 2 : 0.02, (t * len) / 9);
      }
      if (i < n) {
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
  return { geo, curve };
}

function natoMaterial(maxAnisotropy: number) {
  const t = makeNatoTexture(maxAnisotropy);
  return new MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 1.6, roughness: 0.78, sheen: 0.6, sheenColor: '#4a4a3a', side: DoubleSide });
}

/** Lazo rectangular de acero (pasador o hebilla) orientado según la correa en ese punto. */
function placeOnStrap(obj: Object3D, curve: CatmullRomCurve3, t: number, sign: 1 | -1, lift = 0) {
  const tg = curve.getTangentAt(t);
  const n = new Vector3(0, -tg.z, tg.y).normalize().multiplyScalar(sign);
  obj.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(1, 0, 0), tg.clone(), n));
  obj.position.copy(curve.getPointAt(t)).addScaledVector(n, lift);
}

function keeper(steel: Material, along = 1.7): Mesh {
  const { width } = D.strap;
  const s = roundRect(new Shape(), 0, 0, width / 2 + 0.55, 1.45, 0.7) as Shape;
  s.holes.push(roundRect(new Path(), 0, 0, width / 2 + 0.1, 1.0, 0.45, true));
  const geo = new ExtrudeGeometry(s, { depth: along, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 6 });
  geo.translate(0, 0, -along / 2);
  // El lazo rodea la correa: su eje largo va a lo ancho (X) y su profundidad a lo largo (Y)
  geo.rotateX(Math.PI / 2);
  return new Mesh(geo, steel);
}

const TAIL: [number, number][] = [
  [D.springBarY, -2.5],
  [23.2, -3.6],
  [27.0, -6.6],
  [29.6, -11.0],
  [30.6, -16.5],
  [29.8, -22.0],
  [27.4, -26.8],
];

function buildStrap(maxAnisotropy: number) {
  const mat = natoMaterial(maxAnisotropy);
  const steel = brushedSteel(0, 0.25);
  const top = new Group();
  top.name = 'correa-12';
  const bottom = new Group();
  bottom.name = 'correa-6';
  const under = new Group();
  under.name = 'correa-fondo';

  // Lado de las 12: dos capas (la NATO va doble) con hebilla y dos pasadores
  const t = ribbonGeometry(TAIL, 1);
  top.add(new Mesh(t.geo, mat));
  const outer = ribbonGeometry(
    TAIL.map(([y, z], i) => [y + (i === 0 ? 0 : 0.18 * i), z + (i === 0 ? 0.6 : 0.7)] as [number, number]).slice(0, 5),
    1,
  );
  top.add(new Mesh(outer.geo, mat));
  for (const tt of [0.32, 0.55]) {
    const k = keeper(steel);
    placeOnStrap(k, t.curve, tt, 1, 0.35);
    top.add(k);
  }
  const buckle = new Group();
  const bs = roundRect(new Shape(), 0, 0, D.strap.width / 2 + 1.2, 3.6, 1.2) as Shape;
  bs.holes.push(roundRect(new Path(), 0, 0, D.strap.width / 2 + 0.2, 2.6, 0.8, true));
  buckle.add(extrude(bs, -0.45, 0.45, 0.14, steel, 8));
  const tongue = new Mesh(new BoxGeometry(0.8, 6.4, 0.5), steel);
  tongue.position.z = 0.35;
  buckle.add(tongue);
  buckle.add(barX(-D.strap.width / 2 - 0.4, D.strap.width / 2 + 0.4, 0.42, -2.8, 0, steel));
  placeOnStrap(buckle, t.curve, 0.97, 1, 0.3);
  top.add(buckle);

  // Lado de las 6: punta con agujeros
  const b = ribbonGeometry([...TAIL, [23.4, -31.4], [18.8, -34.6]], -1);
  bottom.add(new Mesh(b.geo, mat));
  const holeMat = new MeshPhysicalMaterial({ color: '#08090a', roughness: 0.9 });
  for (const tt of [0.6, 0.67, 0.74, 0.81]) {
    const hole = new Mesh(new CircleGeometry(0.42, 16), holeMat);
    placeOnStrap(hole, b.curve, tt, -1, D.strap.thickness / 2 + 0.01);
    bottom.add(hole);
  }
  const k3 = keeper(steel);
  placeOnStrap(k3, b.curve, 0.3, -1, 0.0);
  bottom.add(k3);

  // Tramo que pasa por debajo de la tapa trasera, entre los dos pasadores
  const u = ribbonGeometry(
    [
      [-D.springBarY, -2.5],
      [-D.springBarY + 0.6, -5.4],
      [-15, -7.0],
      [0, -7.15],
      [15, -7.0],
      [D.springBarY - 0.6, -5.4],
      [D.springBarY, -2.5],
    ],
    1,
  );
  under.add(new Mesh(u.geo, mat));
  return { top, bottom, under, labelPoint: t.curve.getPointAt(0.42) };
}

/* ---------- Armado ---------- */

/**
 * Mismo contrato que el cronógrafo redondo: caja fija, piezas que se separan escalonadas
 * y etiquetas por pieza. El calibre se abre en cuatro capas: calendario, base, cronógrafo y rotor.
 */
export function buildCronoCojinWatch(opts: { brand: string; maxAnisotropy: number; style: ModelStyle }): WatchModel {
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
  anchor(caseBody, 'caja', new Vector3(-17.2, -13.4, 2.2));

  const strap = buildStrap(maxAnisotropy);
  add(strap.under, 'brazalete', [0, -1, -0.55], 26, [0, 0.5]);
  add(inMetal(() => buildCaseBack(firma, maxAnisotropy)), 'caja', [-1, 0, -0.75], 36, [0.06, 0.58]);

  const rotor = buildRotor(firma, maxAnisotropy);
  add(rotor, 'movimiento', [0.75, 0.35, -1], 27, [0.14, 0.66]);
  const chrono = buildChronoWorks();
  add(chrono.group, 'movimiento', [0, 0, -1], 17, [0.22, 0.76]);
  anchor(chrono.group, 'movimiento', chrono.anchorAt);
  const base = buildBaseMovement(maxAnisotropy);
  add(base.movement, 'movimiento', [0, 0, -1], 9, [0.3, 0.86]);

  add(buildCalendar(maxAnisotropy), 'esfera', [0, 0, 1], 5, [0.3, 0.84]);
  const dial = buildDial(firma ?? opts.brand, maxAnisotropy);
  add(dial.dial, 'esfera', [0, 0, 1], 11, [0.22, 0.78]);
  add(dial.hands, 'esfera', [0, 0, 1], 17, [0.16, 0.72]);
  anchor(dial.dial, 'esfera', new Vector3(-7.4, 5.6, D.dial.zFace));

  const flange = flatRing(
    D.flange.innerR,
    D.flange.outerR,
    D.flange.zInner,
    D.flange.zOuter,
    new MeshPhysicalMaterial({ map: makeTachyRingTexture(D.flange.innerR / D.flange.outerR, maxAnisotropy), metalness: 0.2, roughness: 0.42, clearcoat: 0.3 }),
  );
  flange.name = 'taquimetro';
  add(flange, 'bisel', [0, 0, 1], 22, [0.1, 0.66]);
  const bezel = inMetal(buildBezel);
  add(bezel, 'bisel', [0, 0, 1], 27, [0.06, 0.6]);
  anchor(bezel, 'bisel', new Vector3(-12.0, 11.4, D.bezel.zTop));
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 35, [0, 0.55]);
  anchor(crystal, 'cristal', new Vector3(5.2, 9.0, 0.8));

  const crown = inMetal(buildCrownAndPushers);
  add(crown, 'corona', [1, 0, 0], 9, [0.18, 0.7]);
  anchor(crown, 'corona', new Vector3(superR(0) + 2.8, 0, D.crown.z));

  add(strap.top, 'brazalete', [0, 1, -0.6], 16, [0.28, 1]);
  anchor(strap.top, 'brazalete', strap.labelPoint);
  add(strap.bottom, 'brazalete', [0, -1, -0.6], 16, [0.28, 1]);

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

