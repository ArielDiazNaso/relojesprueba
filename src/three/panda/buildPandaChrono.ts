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
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
  type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { makeCalendarDiscTexture, makeCojinCaseBackTexture, makeCojinRotorTexture } from '../cronoCojin/textures';
import { brushedSteel, gilt, lume, polishedSteel, ruby, sapphire, withMetal } from '../materials';
import { disposeObject, flatRing, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makePerlageTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { makeClaspCoverTexture, makeLettersMask, makePandaDialTexture, makePandaSubdialTexture, makePandaTachyTexture } from './textures';

/**
 * Cronógrafo automático japonés "Panda" de los años setenta (referencia de época 6138-8020):
 * caja redondeada de acero con cubierta cepillada y flancos pulidos, cristal elevado con bisel fino,
 * esfera plateada de cepillado vertical con contadores azul-negro a las 12 (horas) y a las 6 (minutos),
 * día/fecha a las 3, taquímetro interno negro, calibre automático de rueda de pilares y embrague
 * vertical (6138B), tapa roscada y brazalete de tres eslabones con cierre desplegable firmado.
 *
 * Medidas en mm. Z hacia el frente, Y hacia las 12, X hacia las 3 (corona).
 */
const D = {
  /** Silueta: superelipse algo más alta que ancha, con entrantes a las 12 y a las 6 para los terminales. */
  body: { a: 20.1, b: 21.1, n: 2.25, holeR: 15.9, zBack: -5.2, zFront: 2.3, bevel: 0.7, notchHw: 9.9, notchY: 18.9 },
  /** Cubierta cepillada en pendiente entre el bisel y el borde. */
  slope: { r0: 16.5, z0: 2.95, r1: 19.5, z1: 2.2 },
  bezel: { innerR: 15.45, outerR: 16.7, zBase: 2.7, zTop: 3.55 },
  crystal: { r: 15.5, z: 3.25, dome: 1.55 },
  flange: { innerR: 12.9, outerR: 15.7, zInner: 1.0, zOuter: 2.75 },
  dial: { r: 13.3, zBack: 0.45, zFace: 0.8 },
  subs: [
    { kind: 'horas', y: 6.1, r: 3.55 },
    { kind: 'minutos', y: -6.1, r: 3.55 },
  ] as const,
  win: { day: { x: 5.9, w: 3.9 }, date: { x: 10.0, w: 2.5 }, h: 2.3 },
  calendar: { day: { inner: 3.5, outer: 8.1, text: 5.9 }, date: { inner: 8.6, outer: 12.6, text: 10.0 }, z: 0.3 },
  back: { r: 17.6, zBack: -6.45, zFront: -5.2 },
  crown: { z: -1.2, r: 2.05, len: 2.4 },
  pusher: { angle: (32 * Math.PI) / 180, z: -1.2, r: 1.45, len: 3.3 },
  movement: { r: 13.3, front: -0.15, back: -1.35 },
  bracelet: { width: 19.4, center: 7.0, pitch: 5.4, thickness: 2.9 },
} as const;

const TAU = Math.PI * 2;

/* ---------- Utilidades de forma ---------- */

function superR(theta: number): number {
  const { a, b, n } = D.body;
  return Math.pow(Math.pow(Math.abs(Math.cos(theta) / a), n) + Math.pow(Math.abs(Math.sin(theta) / b), n), -1 / n);
}

function bodyShape(inset: number): Shape {
  const { notchHw, notchY, holeR } = D.body;
  const s = new Shape();
  const steps = 240;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * TAU;
    const r = superR(t) - inset;
    const x = Math.cos(t) * r;
    let y = Math.sin(t) * r;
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

/* ---------- Caja, tapa, bisel, cristal ---------- */

function buildCase(): Group {
  const g = new Group();
  g.name = 'caja';
  const { zBack, zFront, bevel } = D.body;
  // Flancos pulidos y cara superior cepillada
  g.add(extrude(bodyShape(bevel), zBack, zFront, bevel, [brushedSteel(Math.PI / 2, 0.7), polishedSteel()], 48));
  // Cubierta cepillada en pendiente, de cepillado radial, que baja desde el bisel
  const { r0, z0, r1, z1 } = D.slope;
  g.add(lathe([[r1, z1 - 0.05], [r1, z1], [r0, z0], [r0 - 0.05, z0 - 0.3]], brushedSteel(0, 0.75), 192));
  // Arista pulida entre cubierta y bisel
  g.add(lathe([[r0 + 0.05, z0], [r0 - 0.25, z0 + 0.05], [r0 - 0.4, z0 - 0.25]], polishedSteel(), 160));
  // Aro de encaje del calibre
  g.add(
    lathe(
      [
        [D.movement.r + 0.05, -4.8],
        [D.body.holeR + 0.02, -4.8],
        [D.body.holeR + 0.02, 0.3],
        [D.movement.r + 0.05, 0.3],
        [D.movement.r + 0.05, -4.8],
      ],
      new MeshPhysicalMaterial({ color: '#3a3d42', metalness: 0.6, roughness: 0.5 }),
      96,
    ),
  );
  // Tubos de corona y pulsadores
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
    const m = new Mesh(new BoxGeometry(1.6, 1.0, 0.6), dark);
    m.rotation.z = a;
    m.position.set(Math.cos(a) * (r - 0.6), Math.sin(a) * (r - 0.6), zBack + 0.22);
    g.add(m);
  }
  // Rosca a la vista en el canto
  for (let k = 0; k < 4; k++) {
    const ring = new Mesh(new TorusGeometry(r - 0.05, 0.06, 6, 128), dark);
    ring.position.z = zFront - 0.18 - k * 0.22;
    g.add(ring);
  }
  const tex = makeCojinCaseBackTexture({ firma, serial: '', ref: '6138-8020' }, maxAnisotropy);
  const plate = new Mesh(
    new CircleGeometry(r - 1.1, 128),
    new MeshPhysicalMaterial({ color: '#ffffff', map: tex.map, bumpMap: tex.bump, bumpScale: 1.4, metalness: 1, roughness: 0.34, envMapIntensity: 1.3 }),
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
  // Bisel metálico fino y pulido que sostiene el cristal elevado
  g.add(
    lathe(
      [
        [innerR, zBase + 0.2],
        [innerR, zTop - 0.2],
        [innerR + 0.3, zTop],
        [outerR - 0.35, zTop - 0.1],
        [outerR, zTop - 0.5],
        [outerR - 0.1, zBase],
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
  const r0 = superR(0);
  const { r, len, z } = D.crown;
  // Corona estriada
  const geo = new CylinderGeometry(r, r, len, 120, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    const k = 1 - 0.08 * (0.5 + 0.5 * Math.cos(a * 30));
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  const crown = new Mesh(geo, polishedSteel());
  crown.rotation.z = -Math.PI / 2;
  crown.position.set(r0 + 0.35 + len / 2, 0, z);
  g.add(crown);
  const cap = new Mesh(new CylinderGeometry(r * 0.8, r * 0.92, 0.25, 48), polishedSteel());
  cap.rotation.z = -Math.PI / 2;
  cap.position.set(r0 + 0.35 + len + 0.12, 0, z);
  g.add(cap);
  // Pulsadores cilíndricos tipo bomba, pulidos, a las 2 y a las 4
  for (const a of [D.pusher.angle, -D.pusher.angle]) {
    const p = D.pusher;
    const body = lathe(
      [
        [0.8, 0],
        [p.r, 0.1],
        [p.r, p.len - 0.5],
        [p.r - 0.25, p.len - 0.1],
        [p.r - 0.55, p.len],
        [0, p.len],
      ],
      polishedSteel(),
      48,
    );
    const holder = new Group();
    body.rotation.set(0, Math.PI / 2, 0);
    holder.add(body);
    holder.rotation.z = a;
    const pr = superR(a);
    holder.position.set(Math.cos(a) * (pr + 0.55), Math.sin(a) * (pr + 0.55), p.z);
    g.add(holder);
  }
  return g;
}

/* ---------- Esfera Panda y agujas ---------- */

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
  // Centro negro con trazo luminiscente
  const black = new Mesh(new BoxGeometry(width * 0.52, length * 0.72, 0.04), new MeshPhysicalMaterial({ color: '#0d0e10', roughness: 0.4 }));
  black.position.set(0, length * 0.5, 0.14);
  const lumeStrip = new Mesh(new BoxGeometry(width * 0.24, length * 0.64, 0.05), lume());
  lumeStrip.position.set(0, length * 0.53, 0.16);
  g.add(black, lumeStrip, post(0, 0, width * 0.85, 0, 0.16, polishedSteel()));
  return g;
}

/** Índice aplicado facetado: barra pulida con chaflanes, línea negra al centro y punto de lumen. */
function appliedIndex(len: number, w: number, z: number): Group {
  const g = new Group();
  const s = roundRect(new Shape(), 0, 0, w / 2 - 0.12, len / 2 - 0.12, 0.05);
  const geo = new ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 1 });
  const bar = new Mesh(geo, polishedSteel());
  bar.position.z = z + 0.12;
  const line = new Mesh(new BoxGeometry(w * 0.3, len * 0.78, 0.04), new MeshPhysicalMaterial({ color: '#111316', roughness: 0.35 }));
  line.position.set(0, -len * 0.08, z + 0.44);
  const dot = new Mesh(new BoxGeometry(w * 0.56, len * 0.13, 0.08), lume());
  dot.position.set(0, len * 0.41, z + 0.44);
  g.add(bar, line, dot);
  return g;
}

function buildDial(firma: string, maxAnisotropy: number) {
  const { r, zBack, zFace } = D.dial;
  const dial = new Group();
  dial.name = 'esfera';

  const shape = new Shape().absarc(0, 0, r, 0, TAU, false);
  for (const s of D.subs) shape.holes.push(new Path().absarc(0, s.y, s.r, 0, TAU, true));
  for (const w of [D.win.day, D.win.date]) shape.holes.push(roundRect(new Path(), w.x, 0, w.w / 2, D.win.h / 2, 0.25, true));
  const tex = makePandaDialTexture({ r, subs: [...D.subs], emblemX: 3.0 }, maxAnisotropy);
  fitTexture(tex, r);
  // Plata cepillada: metálica, con anisotropía vertical que estira los reflejos como en la pieza
  const faceMat = new MeshPhysicalMaterial({
    map: tex,
    metalness: 0.55,
    roughness: 0.32,
    anisotropy: 0.75,
    anisotropyRotation: Math.PI / 2,
    clearcoat: 0.35,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.3,
    emissive: '#30343a',
    emissiveIntensity: 0.18,
  });
  const sideMat = new MeshPhysicalMaterial({ color: '#a9adb2', metalness: 0.7, roughness: 0.4 });
  const plate = new Mesh(new ExtrudeGeometry(shape, { depth: zFace - zBack, bevelEnabled: false, curveSegments: 64 }), [faceMat, sideMat]);
  plate.position.z = zBack;
  dial.add(plate);

  // Subesferas hundidas azul-negro mate con aro pulido
  for (const s of D.subs) {
    const floor = new Mesh(
      new CircleGeometry(s.r, 64),
      new MeshPhysicalMaterial({ map: makePandaSubdialTexture(s.kind, maxAnisotropy), roughness: 0.72, metalness: 0.12, clearcoat: 0.2 }),
    );
    floor.position.set(0, s.y, zBack + 0.02);
    const ring = new Mesh(new TorusGeometry(s.r + 0.02, 0.07, 8, 96), polishedSteel());
    ring.position.set(0, s.y, zFace);
    dial.add(floor, ring);
  }

  // Marco pulido del día y la fecha
  const x0 = D.win.day.x - D.win.day.w / 2;
  const x1 = D.win.date.x + D.win.date.w / 2;
  const frame = roundRect(new Shape(), (x0 + x1) / 2, 0, (x1 - x0) / 2 + 0.45, D.win.h / 2 + 0.45, 0.4);
  for (const w of [D.win.day, D.win.date]) frame.holes.push(roundRect(new Path(), w.x, 0, w.w / 2 + 0.02, D.win.h / 2 + 0.02, 0.25, true));
  dial.add(extrude(frame, zFace, zFace + 0.3, 0.06, polishedSteel(), 12));

  // Índices aplicados (sin las 12 ni las 6, ocupadas por los contadores, ni las 3, por el calendario)
  for (let h = 0; h < 12; h++) {
    if (h === 0 || h === 3 || h === 6) continue;
    const holder = new Group();
    holder.rotation.z = -(h / 12) * TAU;
    const idx = appliedIndex(2.7, 0.78, zFace);
    idx.position.y = 10.55;
    holder.add(idx);
    dial.add(holder);
  }

  // Firma aplicada en relieve a las 9
  const logoMat = polishedSteel();
  logoMat.roughness = 0.16;
  logoMat.color.set('#c4c9cf');
  const logo = raisedLetters(firma.toUpperCase(), firma.length > 8 ? 7.2 : 5.2, 1.35, logoMat, maxAnisotropy);
  logo.position.set(-6.4, 1.05, zFace + 0.06);
  dial.add(logo);

  // Agujas
  const hands = new Group();
  hands.name = 'agujas';
  const hour = batonHand(7.4, 1.0, 1.4);
  hour.position.z = zFace + 0.45;
  const minute = batonHand(11.6, 0.82, 1.6);
  minute.position.z = zFace + 0.75;
  // Trotadora cromada con punta naranja saturada
  const chrome = polishedSteel();
  const orange = new MeshPhysicalMaterial({ color: '#ff5a14', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05, emissive: '#a32800', emissiveIntensity: 0.45 });
  const chrono = new Group();
  const needle = new Mesh(new BoxGeometry(0.2, 13.0, 0.06), chrome);
  needle.position.y = 13.0 / 2 - 2.9;
  const tip = new Mesh(new BoxGeometry(0.22, 2.6, 0.08), orange);
  tip.position.y = 10.1 + 1.3;
  const counter = new Mesh(new BoxGeometry(0.6, 1.4, 0.06), chrome);
  counter.position.y = -2.7;
  chrono.add(needle, tip, counter, post(0, 0, 0.5, -0.06, 0.12, chrome));
  chrono.position.z = zFace + 1.05;
  // Agujas blancas de los contadores
  const white = new MeshPhysicalMaterial({ color: '#f4f5f2', roughness: 0.3, clearcoat: 0.6 });
  const subHands = D.subs.map((s) => {
    const g = new Group();
    const n = new Mesh(new BoxGeometry(0.24, s.r * 0.92, 0.05), white);
    n.position.y = s.r * 0.38;
    g.add(n, post(0, 0, 0.34, -0.04, 0.07, white));
    g.position.set(0, s.y, zBack + 0.15);
    return g;
  });
  hands.add(hour, minute, chrono, ...subHands);

  const update = (now: Date, chronoSeconds: number, smooth: boolean) => {
    const s = now.getSeconds() + (smooth ? now.getMilliseconds() / 1000 : 0);
    const m = now.getMinutes() + s / 60;
    const hr = (now.getHours() % 12) + m / 60;
    hour.rotation.z = -(hr / 12) * TAU;
    minute.rotation.z = -(m / 60) * TAU;
    // 21.600 alt/h: seis saltos por segundo
    const cs = smooth ? Math.floor(chronoSeconds * 6) / 6 : Math.floor(chronoSeconds);
    chrono.rotation.z = -((cs % 60) / 60) * TAU;
    subHands[0].rotation.z = -(((chronoSeconds / 3600) % 12) / 12) * TAU;
    subHands[1].rotation.z = -(((chronoSeconds / 60) % 30) / 30) * TAU;
  };
  return { dial, hands, update };
}

/** Discos de día bilingüe y de fecha: por las ventanas se lee MAR | 12. */
function buildCalendar(maxAnisotropy: number): Group {
  const g = new Group();
  g.name = 'calendario';
  const { day, date, z } = D.calendar;
  const days = ['MAR', 'TUE', 'MIÉ', 'WED', 'JUE', 'THU', 'VIE', 'FRI', 'SÁB', 'SAT', 'DOM', 'SUN', 'LUN', 'MON'];
  const dates = Array.from({ length: 31 }, (_, i) => String(((i + 11) % 31) + 1));
  for (const [cfg, entries, dz] of [
    [day, days, 0],
    [date, dates, 0.02],
  ] as const) {
    const t = makeCalendarDiscTexture([...entries], cfg.text, cfg.inner, cfg.outer, maxAnisotropy);
    g.add(flatRing(cfg.inner, cfg.outer, z + dz, z + dz, new MeshPhysicalMaterial({ map: t, roughness: 0.55 }), 128));
  }
  return g;
}

/* ---------- Calibre 6138B ---------- */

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

const bridgeMaterial = () => new MeshPhysicalMaterial({ color: '#c8ccd2', metalness: 1, roughness: 0.36, anisotropy: 0.55, envMapIntensity: 1.35 });

/** Platina perlada, tren de rodaje dorado en varios planos, puentes satinados y volante con espiral. */
function buildBaseMovement(maxAnisotropy: number) {
  const { r, front, back } = D.movement;
  const g = new Group();
  g.name = 'movimiento';
  const perlage = makePerlageTexture(maxAnisotropy);
  perlage.repeat.set(2.2, 2.2);
  g.add(post(0, 0, r, back, front, new MeshPhysicalMaterial({ color: '#d4d7dc', map: perlage, metalness: 0.9, roughness: 0.4 }), 128));

  const giltMat = gilt();
  const train = (
    [
      [-5.2, 4.6, 3.4, 60, 0.1, -1.55],
      [-1.2, 5.6, 2.0, 48, 0.55, -1.8],
      [-4.0, 0.6, 1.6, 40, -1.4, -1.6],
      [-6.9, -2.2, 1.35, 36, 2.6, -1.9],
      [-3.4, -4.2, 1.0, 15, -6, -1.65],
    ] as const
  ).map(([x, y, rad, teeth, speed, z]) => ({ m: gear(x, y, z, teeth, rad, giltMat, rad > 1.5 ? 5 : 0), speed }));
  for (const { m } of train) g.add(m);
  const escape = gear(-3.4, -4.2, -1.95, 20, 0.95, polishedSteel(), 0, 0.12);
  g.add(escape);
  // Áncora de acero entre la rueda de escape y el volante
  g.add(extrude(capsule(-3.6, -5.0, -6.0, -6.0, 0.3, 0.25), -2.0, -1.88, 0.02, polishedSteel()));

  const bridgeMat = bridgeMaterial();
  const zB0 = -2.0;
  const zB1 = -2.45;
  g.add(extrude([capsule(-8.6, 6.4, -2.6, 6.8, 3.0, 2.4), capsule(-7.8, -1.0, -1.4, 3.2, 1.7, 1.5)], zB1, zB0, 0.08, bridgeMat));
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
  g.add(gear(-5.2, 4.6, zB1 - 0.14, 50, 2.8, polishedSteel(), 0, 0.18));
  g.add(gear(-1.8, 7.9, zB1 - 0.14, 24, 1.15, polishedSteel(), 0, 0.18));
  g.add(slottedScrew(-5.2, 4.6, zB1 - 0.24, -1, 0.6));

  // Volante dorado con tornillos y espiral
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
  g.add(extrude(capsule(bal[0], bal[1], -11.2, -1.8, 1.0, 1.5), -2.55, -2.15, 0.07, bridgeMat));
  g.add(jewel(bal[0], bal[1], -2.6, 0.36));
  g.add(slottedScrew(-11.2, -1.8, -2.55, -1, 0.5));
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

/**
 * Mecanismo del cronógrafo: rueda de pilares, embrague vertical, palancas y martillos pulidos,
 * corazones de puesta a cero, contadores de 30 minutos y de 12 horas, y Magic Lever.
 */
function buildChronoWorks() {
  const g = new Group();
  g.name = 'cronografo';
  const steel = polishedSteel();
  const giltMat = gilt();
  const z0 = -2.55;

  // Rueda de pilares: trinquete, siete columnas altas y tapa con tornillo
  const cw: [number, number] = [5.6, 3.4];
  const columnWheel = new Group();
  columnWheel.add(gear(0, 0, z0 - 0.12, 21, 1.6, steel, 0, 0.24));
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU;
    const col = post(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0.28, z0 - 0.24, z0 - 1.15, steel, 16);
    columnWheel.add(col);
  }
  columnWheel.add(post(0, 0, 0.62, z0 - 0.24, z0 - 1.0, steel, 24));
  columnWheel.add(slottedScrew(0, 0, z0 - 1.15, -1, 0.5));
  columnWheel.position.set(cw[0], cw[1], 0);
  g.add(columnWheel);
  g.add(jewel(cw[0], cw[1], z0 + 0.02));

  // Embrague vertical al centro: discos de fricción apilados, eje y resorte
  const clutch = new Group();
  clutch.add(post(0, 0, 1.85, z0 - 0.05, z0 - 0.25, giltMat, 48));
  clutch.add(post(0, 0, 1.55, z0 - 0.32, z0 - 0.5, steel, 48));
  clutch.add(post(0, 0, 1.0, z0 - 0.55, z0 - 0.66, new MeshPhysicalMaterial({ color: '#7b2a20', metalness: 0.3, roughness: 0.5 }), 32));
  clutch.add(post(0, 0, 1.3, z0 - 0.7, z0 - 0.84, giltMat, 40));
  clutch.add(post(0, 0, 0.5, z0 + 0.1, z0 - 1.3, steel, 24));
  clutch.add(jewel(0, 0, z0 - 1.32, 0.32));
  g.add(clutch);
  const springPts = Array.from({ length: 24 }, (_, i) => {
    const a = Math.PI * 0.15 + (i / 23) * Math.PI * 0.95;
    return new Vector3(Math.cos(a) * 2.6, Math.sin(a) * 2.6 - 0.2, z0 - 0.8);
  });
  g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(springPts), 48, 0.11, 6), steel));

  // Palancas y martillos en acero pulido
  const lever = (shape: Shape, z: number) => {
    const m = new Mesh(new ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }), polishedSteel());
    m.position.z = z;
    g.add(m);
  };
  lever(capsule(cw[0] + 0.4, cw[1] + 0.9, 11.0, 6.6, 0.5, 0.65), z0 - 0.55); // mando, al pulsador de las 2
  lever(capsule(cw[0] - 1.1, cw[1] - 0.8, 1.6, 1.2, 0.42, 0.55), z0 - 0.9); // horquilla del embrague
  lever(capsule(10.6, -6.6, 2.0, -1.1, 0.55, 0.45), z0 - 0.4); // martillo de puesta a cero, al pulsador de las 4
  lever(capsule(1.6, 8.6, -1.4, 3.4, 0.4, 0.5), z0 - 0.4); // martillo del contador de horas
  lever(capsule(cw[0] + 1.2, cw[1] - 1.0, 8.2, -2.6, 0.4, 0.4), z0 - 0.7); // bloqueo
  for (const [x, y] of [
    [11.0, 6.6],
    [10.6, -6.6],
    [8.2, -2.6],
    [1.6, 8.6],
  ] as const)
    g.add(slottedScrew(x, y, z0 - 0.75, -1, 0.38));
  // Corazones de puesta a cero
  const heart = new Shape();
  heart.moveTo(0, 0.9);
  heart.bezierCurveTo(0.9, 0.9, 0.9, -0.3, 0, -0.9);
  heart.bezierCurveTo(-0.9, -0.3, -0.9, 0.9, 0, 0.9);
  for (const [x, y, s] of [
    [0, 0, 1],
    [0, -6.1, 0.7],
    [0, 6.1, 0.7],
  ] as const) {
    const h = new Mesh(new ExtrudeGeometry(heart, { depth: 0.12, bevelEnabled: false }), steel);
    h.scale.set(s, s, 1);
    h.position.set(x, y, z0 - 1.45);
    g.add(h);
  }

  // Contadores: 30 minutos a las 6 y 12 horas a las 12, cada uno con su puente
  const bridgeMat = bridgeMaterial();
  const counters: Mesh[] = [];
  for (const [y, sx] of [
    [-6.1, 1],
    [6.1, -1],
  ] as const) {
    const w = gear(0, y, z0 - 0.1, 30, 1.25, giltMat, 3);
    counters.push(w);
    g.add(w);
    g.add(jewel(0, y, z0 - 0.28));
    g.add(extrude(capsule(-2.4 * sx, y, 3.2 * sx, y - 2.5 * Math.sign(y) * -1, 0.9, 0.8), z0 - 0.62, z0 - 0.32, 0.05, bridgeMat));
    g.add(slottedScrew(3.2 * sx, y + 2.5 * Math.sign(y), z0 - 0.62, -1, 0.38));
  }
  // Rueda intermedia del contador de horas, dorada
  g.add(gear(3.0, 7.4, z0 - 0.15, 22, 0.9, giltMat, 0, 0.16));

  // Magic Lever: palanca de dos uñas que carga el barrilete en ambos sentidos del rotor
  lever(capsule(-1.2, 1.2, -4.6, 3.6, 0.45, 0.32), z0 - 1.25);
  const claw = new Mesh(new TorusGeometry(0.55, 0.12, 6, 24, Math.PI * 1.3), steel);
  claw.position.set(-4.7, 3.7, z0 - 1.3);
  g.add(claw);
  g.add(gear(-3.4, 4.8, z0 - 1.25, 24, 1.05, steel, 0, 0.14));
  for (const [x, y] of [
    [cw[0] + 0.4, cw[1] + 0.9],
    [3.2, 2.1],
    [6.6, -2.2],
    [3.0, 7.4],
  ] as const)
    g.add(jewel(x, y, z0 - 0.05, 0.26));

  const animate = (chrono: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    // La rueda de pilares avanza un séptimo de vuelta con cada pulsación: aquí, cada 10 s
    columnWheel.rotation.z = Math.floor(chrono / 10) * (TAU / 7);
    clutch.rotation.z = -(chrono / 60) * TAU;
    counters[0].rotation.z = -(chrono / 1800) * TAU;
    counters[1].rotation.z = -(chrono / 43200) * TAU;
  };
  return { group: g, animate, anchorAt: new Vector3(cw[0], cw[1], z0 - 1.15) };
}

function buildRotor(firma: string | undefined, maxAnisotropy: number) {
  const g = new Group();
  g.name = 'rotor';
  const R = 12.9;
  const z0 = -4.05;
  const z1 = -3.85;
  const tex = makeCojinRotorTexture('21 JEWELS · JAPAN 6138B', firma, maxAnisotropy);
  fitTexture(tex, R);
  const plate = new Shape();
  plate.absarc(0, 0, R, Math.PI, TAU, false);
  plate.absarc(0, 0, 1.6, TAU, Math.PI, true);
  const mat = new MeshPhysicalMaterial({ map: tex, metalness: 1, roughness: 0.3, anisotropy: 0.6, anisotropyRotation: Math.PI / 2, envMapIntensity: 1.4 });
  g.add(extrude(plate, z0, z1, 0.04, [mat, brushedSteel()], 64));
  const rim = new Shape();
  rim.absarc(0, 0, R, Math.PI, TAU, false);
  rim.absarc(0, 0, R - 1.3, TAU, Math.PI, true);
  g.add(extrude(rim, z0 - 0.45, z1, 0.08, brushedSteel(0, 0.4), 64));
  g.add(post(0, 0, 1.7, z0 - 0.15, z1 + 0.25, polishedSteel(), 32));
  g.add(slottedScrew(0, 0, z0 - 0.15, -1, 0.75));
  // Rodamiento del rotor con su rubí
  g.add(jewel(0, 0, z0 - 0.33, 0.4));
  return g;
}

/* ---------- Brazalete de tres eslabones y cierre firmado ---------- */

/** Recorrido de un lado (y, z): del terminal a las asas hasta el centro, bajo la muñeca. */
const BRACELET_PATH: [number, number][] = [
  [22.2, -1.6],
  [26.2, -3.9],
  [29.4, -8.4],
  [31.0, -14.4],
  [30.8, -21.0],
  [28.6, -27.4],
  [24.4, -32.8],
  [18.4, -36.8],
  [10.8, -39.2],
  [1.4, -40.0],
];

function buildBraceletSide(sign: 1 | -1, firma: string | undefined, maxAnisotropy: number) {
  const { width, center, pitch, thickness } = D.bracelet;
  const group = new Group();
  group.name = sign > 0 ? 'brazalete-12' : 'brazalete-6';
  const brushed = brushedSteel(0, 0);
  brushed.roughness = 0.42;

  // Terminal macizo que llena el entrante de la caja
  const end = new Mesh(new RoundedBoxGeometry(D.body.notchHw * 2 - 0.3, 3.4, 4.0, 3, 0.6), brushedSteel(Math.PI / 2, 0.6));
  end.position.set(0, sign * (D.body.notchY + 1.5), -1.4);
  group.add(end);

  const curve = new CatmullRomCurve3(BRACELET_PATH.map(([y, z]) => new Vector3(0, sign * y, z)), false, 'centripetal');
  const length = curve.getLength();
  const count = Math.floor((length - (sign < 0 ? 12.5 : 1)) / pitch);
  const outerW = (width - center) / 2 - 0.25;
  const linkL = pitch - 0.4;
  const centers = new InstancedMesh(new RoundedBoxGeometry(center, linkL, thickness * 1.04, 3, 0.6), brushed, count);
  const outers = new InstancedMesh(new RoundedBoxGeometry(outerW, linkL, thickness * 0.94, 3, 0.7), brushed, count * 2);
  // Pasadores pulidos entre eslabones, apenas visibles en las juntas
  const pins = new InstancedMesh(new CylinderGeometry(0.45, 0.45, width - 0.6, 12), polishedSteel(), count);

  const X = new Vector3(sign, 0, 0);
  const T = new Vector3();
  const N = new Vector3();
  const P = new Vector3();
  const basis = new Matrix4();
  const local = new Matrix4();
  const m = new Matrix4();
  const rot = new Matrix4().makeRotationZ(Math.PI / 2);
  const outerOffset = center / 2 + 0.25 + outerW / 2;
  const labelPoint = new Vector3();
  for (let i = 0; i < count; i++) {
    const u = Math.min(1, (pitch * (i + 0.5)) / length);
    curve.getPointAt(u, P);
    curve.getTangentAt(u, T);
    N.crossVectors(X, T).normalize();
    basis.makeBasis(X, T, N).setPosition(P);
    local.makeTranslation(0, 0, -thickness * 0.35);
    m.multiplyMatrices(basis, local);
    centers.setMatrixAt(i, m);
    // Los eslabones de los lados van desfasados medio paso, como en un brazalete real
    for (const side of [-1, 1]) {
      local.makeTranslation(side * outerOffset, 0, -thickness * 0.38);
      m.multiplyMatrices(basis, local);
      outers.setMatrixAt(i * 2 + (side > 0 ? 1 : 0), m);
    }
    local.makeTranslation(0, pitch / 2, -thickness * 0.4).multiply(rot);
    m.multiplyMatrices(basis, local);
    pins.setMatrixAt(i, m);
    if (i === 2) labelPoint.copy(P).addScaledVector(N, thickness);
  }
  for (const im of [centers, outers, pins]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }

  if (sign < 0) {
    // Cierre desplegable bajo la muñeca, con la firma en relieve sobre la tapa cepillada
    const clasp = new Group();
    const coverMat = brushedSteel(Math.PI / 2, 0.5);
    coverMat.map = makeClaspCoverTexture(maxAnisotropy);
    const cover = new Mesh(new RoundedBoxGeometry(width - 1.4, 26, 1.8, 3, 0.7), coverMat);
    clasp.add(cover);
    // Hoja interna y bisagras a la vista en los extremos
    const blade = new Mesh(new RoundedBoxGeometry(width - 3.2, 24, 0.8, 2, 0.3), brushed);
    blade.position.z = 1.2;
    clasp.add(blade);
    for (const y of [-12.6, 12.6]) {
      const hinge = new Mesh(new CylinderGeometry(0.75, 0.75, width - 2.0, 16), polishedSteel());
      hinge.rotation.z = Math.PI / 2;
      hinge.position.set(0, y, 0.5);
      clasp.add(hinge);
    }
    if (firma) {
      const letters = raisedLetters(firma.toUpperCase(), 9.6, 2.2, polishedSteel(), maxAnisotropy, false);
      // Se lee desde atrás: el plano mira hacia -Z
      letters.rotation.y = Math.PI;
      letters.position.set(0, 7.4, -0.92);
      clasp.add(letters);
    }
    clasp.position.set(0, 0, -41.5);
    group.add(clasp);
  }
  return { group, labelPoint };
}

/* ---------- Armado ---------- */

/**
 * Mismo contrato que el resto de los relojes: caja fija, capas que se separan escalonadas y etiquetas
 * por pieza. El calibre 6138B se abre en cuatro planos: calendario, base, cronógrafo y rotor.
 */
export function buildPandaChrono(opts: { brand: string; maxAnisotropy: number; style: ModelStyle }): WatchModel {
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
  anchor(caseBody, 'caja', new Vector3(-17.0, -11.6, 2.4));

  add(inMetal(() => buildCaseBack(firma, maxAnisotropy)), 'caja', [-1, 0, -0.75], 38, [0.06, 0.58]);

  const rotor = buildRotor(firma, maxAnisotropy);
  add(rotor, 'movimiento', [0.75, 0.35, -1], 28, [0.14, 0.66]);
  const chrono = buildChronoWorks();
  add(chrono.group, 'movimiento', [0, 0, -1], 18, [0.22, 0.76]);
  anchor(chrono.group, 'movimiento', chrono.anchorAt);
  const base = buildBaseMovement(maxAnisotropy);
  add(base.movement, 'movimiento', [0, 0, -1], 9, [0.3, 0.86]);

  add(buildCalendar(maxAnisotropy), 'esfera', [0, 0, 1], 5, [0.3, 0.84]);
  const dial = buildDial(firma ?? opts.brand, maxAnisotropy);
  add(dial.dial, 'esfera', [0, 0, 1], 11, [0.22, 0.78]);
  add(dial.hands, 'esfera', [0, 0, 1], 17, [0.16, 0.72]);
  anchor(dial.dial, 'esfera', new Vector3(-4.2, 6.1, D.dial.zFace));

  const flange = flatRing(
    D.flange.innerR,
    D.flange.outerR,
    D.flange.zInner,
    D.flange.zOuter,
    new MeshPhysicalMaterial({ map: makePandaTachyTexture(D.flange.innerR / D.flange.outerR, maxAnisotropy), metalness: 0.2, roughness: 0.4, clearcoat: 0.35 }),
  );
  flange.name = 'taquimetro';
  add(flange, 'bisel', [0, 0, 1], 22, [0.1, 0.66]);
  const bezel = inMetal(buildBezel);
  add(bezel, 'bisel', [0, 0, 1], 27, [0.06, 0.6]);
  anchor(bezel, 'bisel', new Vector3(-11.6, 11.2, D.bezel.zTop));
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 35, [0, 0.55]);
  anchor(crystal, 'cristal', new Vector3(5.2, 9.2, 1.2));

  const crown = inMetal(buildCrownAndPushers);
  add(crown, 'corona', [1, 0, 0], 9, [0.18, 0.7]);
  anchor(crown, 'corona', new Vector3(superR(0) + 2.9, 0, D.crown.z));

  const top = inMetal(() => buildBraceletSide(1, firma, maxAnisotropy));
  add(top.group, 'brazalete', [0, 1, -0.6], 16, [0.28, 1]);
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
