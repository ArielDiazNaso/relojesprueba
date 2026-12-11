import {
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshPhysicalMaterial,
  Object3D,
  PlaneGeometry,
  Shape,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { BEZEL, CROWN, DIAL, FLANGE, MOVEMENT } from '../dimensions';
import { brushedSteel, COLORS, gilt, polishedSteel, ruby, withMetal } from '../materials';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { buildCase, buildClosedCaseBack } from '../parts/case';
import { buildBraceletSide, buildCrown } from '../parts/crownAndBracelet';
import { disposeObject, flatRing, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makeDateDiscTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import {
  TAG_DATE,
  makeTagBezelTexture,
  makeTagBezelTrackTexture,
  makeTagCaseBackTexture,
  makeTagDialTexture,
  makeTagPlateTexture,
  makeTagShieldTexture,
} from './textures';

const TAU = Math.PI * 2;

/* ---------- Materiales propios ---------- */

/** Tritio envejecido: crema verdoso, mate, con un brillo propio muy leve. */
const tritium = () =>
  new MeshPhysicalMaterial({ color: '#ddd5ad', roughness: 0.55, metalness: 0, emissive: '#a3ad7c', emissiveIntensity: 0.12 });
/** Contorno oscuro de índices y agujas: metal pavonado con laca. */
const darkMetal = () =>
  new MeshPhysicalMaterial({ color: '#262b36', metalness: 1, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.06, envMapIntensity: 1.4 });

/** Acero satinado claro: pestañas y brazalete, para que el pulido espejo no refleje el estudio oscuro como negro. */
const satin = (rough = 0.34) =>
  new MeshPhysicalMaterial({ color: '#c6cbd2', metalness: 0.9, roughness: rough, envMapIntensity: 1.6, clearcoat: 0.2, clearcoatRoughness: 0.2 });

const ext = (shape: Shape, depth: number, bevel = 0.05) =>
  new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 32 });

function roundRect(w: number, h: number, r: number) {
  const s = new Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}
const rhombus = (d: number) => {
  const s = new Shape();
  s.moveTo(0, d / 2);
  s.lineTo(d / 2, 0);
  s.lineTo(0, -d / 2);
  s.lineTo(-d / 2, 0);
  s.closePath();
  return s;
};
const circle = (r: number) => {
  const s = new Shape();
  s.absarc(0, 0, r, 0, TAU, false);
  return s;
};
const zCyl = (r: number, h: number, mat: Material, seg = 48) => {
  const m = new Mesh(new CylinderGeometry(r, r, h, seg), mat);
  m.rotation.x = Math.PI / 2;
  return m;
};

/**
 * TAG Heuer 1500 Series Professional 200 m (años noventa), modelado según las fotos de la pieza:
 * caja con protectores de corona, bisel de seis pestañas con 10–50 y rombo luminiscente,
 * esfera crema patinada con escudo aplicado, agujas Mercedes, tapa roscada grabada,
 * brazalete de tres filas y un calibre de cuarzo que se despieza en cinco capas.
 */
export function buildTag1500(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
  const an = opts.maxAnisotropy;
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
  const steel = <T,>(build: () => T) => withMetal('acero', build);
  const polished = steel(polishedSteel);
  const dark = darkMetal();
  const lumeMat = tritium();

  /* ---------- Caja con protectores y tapa roscada grabada ---------- */
  const caseBody = steel(() => buildCase({ crownGuard: true }));
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -18.6, -11.2, 0.4);

  const caseBack = steel(() => buildClosedCaseBack('', opts.brand, an));
  const backMap = makeTagCaseBackTexture(an);
  caseBack.traverse((o) => {
    if (o instanceof Mesh && o.geometry instanceof CircleGeometry && o.material instanceof MeshPhysicalMaterial && o.material.map) {
      o.material.map.dispose();
      o.material.map = backMap;
      o.material.bumpMap = backMap;
      o.material.bumpScale = 2.2;
      o.material.roughness = 0.3;
      o.material.envMapIntensity = 1.9;
      o.material.clearcoat = 0.3;
    }
  });
  add(caseBack, 'caja', [0, 0, -1], 46, [0.08, 0.6]);

  /* ---------- Calibre de cuarzo en cinco capas ---------- */
  const { plateR } = MOVEMENT;
  const giltMat = gilt();
  const rubyMat = ruby();

  // 1 · Calendario: disco de fechas, rueda de mando y rueda de horas, del lado esfera
  const calendar = new Group();
  calendar.name = 'calendario';
  const dd = MOVEMENT.dateDisc;
  calendar.add(
    flatRing(dd.innerR, dd.outerR, dd.z, dd.z, new MeshPhysicalMaterial({ map: makeDateDiscTexture(dd.innerR / dd.outerR, an), roughness: 0.5 }), 160),
  );
  const driver = new Mesh(gearGeometry(24, 1.5, 0.25), giltMat);
  driver.position.set(9.0, -3.4, -0.35);
  const hourWheel = new Mesh(gearGeometry(40, 2.9, 0.25), giltMat);
  hourWheel.position.z = -0.4;
  const cannon = zCyl(0.6, 1.4, polished, 24);
  cannon.position.z = -0.2;
  calendar.add(driver, hourWheel, cannon);
  add(calendar, 'movimiento', [0, 0, -1], 6, [0.42, 0.94]);

  // 2 · Platina: base metálica con graneado, tija de corona y palanca de puesta en hora
  const plateGroup = new Group();
  plateGroup.name = 'platina';
  const plateMat = new MeshPhysicalMaterial({ color: '#d2d5da', metalness: 0.9, roughness: 0.38 });
  const plate = zCyl(plateR, 1.0, plateMat, 128);
  plate.position.z = -2.1;
  const plateFace = new Mesh(
    new CircleGeometry(plateR - 0.05, 128),
    new MeshPhysicalMaterial({ map: makeTagPlateTexture(an), metalness: 0.85, roughness: 0.42 }),
  );
  plateFace.rotation.y = Math.PI;
  plateFace.position.z = -2.62;
  const stem = new Mesh(new CylinderGeometry(0.32, 0.32, CROWN.tube.from - 11.5, 16), polished);
  stem.rotation.z = Math.PI / 2;
  stem.position.set((CROWN.tube.from + 11.5) / 2, 0, CROWN.z);
  const lever = new Mesh(ext(roundRect(4.2, 1.0, 0.45), 0.25, 0.04), polished);
  lever.rotation.z = 0.5;
  lever.position.set(10.8, 2.4, -2.95);
  plateGroup.add(plate, plateFace, stem, lever);
  for (const [x, y] of [[0, 0], [-3.6, 3.4], [-1.2, 6.6], [3.4, -2.6]]) {
    const j = zCyl(0.36, 0.18, rubyMat, 20);
    j.position.set(x, y, -2.7);
    plateGroup.add(j);
  }
  add(plateGroup, 'movimiento', [0, 0, -1], 13, [0.36, 0.9]);

  // 3 · Tren de engranajes reductores y motor paso a paso (rotor imantado + estator)
  const train = new Group();
  train.name = 'tren';
  const wheels = [
    { x: 0, y: 0, r: 2.6, t: 44, step: -TAU / 60 },
    { x: -3.6, y: 3.4, r: 2.0, t: 34, step: TAU / 24 },
    { x: -1.2, y: 6.6, r: 1.6, t: 28, step: -TAU / 12 },
    { x: 3.4, y: -2.6, r: 2.2, t: 36, step: TAU / 90 },
  ].map((w) => {
    const g = new Mesh(gearGeometry(w.t, w.r, 0.28), giltMat);
    g.position.set(w.x, w.y, -3.0);
    const pinion = zCyl(0.42, 0.7, polished, 16);
    pinion.position.set(w.x, w.y, -3.0);
    train.add(g, pinion);
    return { mesh: g, step: w.step };
  });
  const motorRotor = new Group();
  motorRotor.position.set(-5.6, 7.6, -3.05);
  const magnet = zCyl(0.85, 0.5, new MeshPhysicalMaterial({ color: '#4a1717', metalness: 0.4, roughness: 0.35, clearcoat: 0.6 }), 32);
  const pole = new Mesh(new RoundedBoxGeometry(0.3, 1.7, 0.52, 1, 0.08), new MeshPhysicalMaterial({ color: '#b9bcc2', metalness: 1, roughness: 0.3 }));
  motorRotor.add(magnet, pole);
  const stator = new Mesh(ext(roundRect(7.6, 2.6, 1.1), 0.25, 0.04), polished);
  stator.rotation.z = -0.62;
  stator.position.set(-8.0, 5.4, -3.55);
  const bridgeShape = new Shape();
  bridgeShape.absarc(0, 0, plateR - 0.8, Math.PI * 0.95, Math.PI * 1.45, false);
  bridgeShape.absarc(0, 0, 5.4, Math.PI * 1.45, Math.PI * 0.95, true);
  const trainBridge = new Mesh(ext(bridgeShape, 0.35, 0.06), steel(() => brushedSteel(0, 0)));
  trainBridge.position.z = -3.75;
  train.add(motorRotor, stator, trainBridge);
  add(train, 'movimiento', [0, 0, -1], 21, [0.3, 0.84]);
  anchor(train, 'movimiento', -5.6, 7.6, -3.2);

  // 4 · Cápsula de circuito: placa, integrado, cristal de cuarzo y bobina de cobre
  const circuit = new Group();
  circuit.name = 'circuito';
  const board = new Mesh(
    new RoundedBoxGeometry(8.4, 4.6, 0.35, 2, 0.25),
    new MeshPhysicalMaterial({ color: '#1f4a33', metalness: 0.2, roughness: 0.42, clearcoat: 0.8 }),
  );
  board.rotation.z = 0.42;
  board.position.set(6.2, 4.4, -3.6);
  const chip = new Mesh(new RoundedBoxGeometry(2.0, 2.0, 0.45, 1, 0.1), new MeshPhysicalMaterial({ color: '#0c0d0f', roughness: 0.6 }));
  chip.position.set(6.0, 4.2, -3.95);
  const quartz = new Mesh(new CylinderGeometry(0.75, 0.75, 4.6, 32), polished);
  quartz.rotation.z = Math.PI / 2 + 0.42;
  quartz.position.set(4.2, 9.4, -3.7);
  const copper = new MeshPhysicalMaterial({ color: '#b8692f', metalness: 1, roughness: 0.3, clearcoat: 0.6 });
  const coil = new Mesh(new CylinderGeometry(1.15, 1.15, 6.6, 48), copper);
  coil.rotation.z = Math.PI / 2 - 0.62;
  coil.position.set(-8.6, -3.4, -3.9);
  const core = new Mesh(new RoundedBoxGeometry(9.6, 1.0, 0.45, 2, 0.15), polished);
  core.rotation.z = -0.62;
  core.position.set(-8.6, -3.4, -3.3);
  // Pistas de cobre impresas sobre la placa
  for (let i = 0; i < 4; i++) {
    const track = new Mesh(new RoundedBoxGeometry(5.6, 0.14, 0.05), copper);
    track.rotation.z = 0.42;
    track.position.set(6.6 + i * 0.25, 2.9 + i * 0.75, -3.8);
    circuit.add(track);
  }
  circuit.add(board, chip, quartz, coil, core);
  add(circuit, 'movimiento', [0, 0, -1], 29, [0.24, 0.78]);

  // 5 · Alojamiento de pila, fleje de sujeción y tornillos
  const cellGroup = new Group();
  cellGroup.name = 'pila';
  const cell = zCyl(5.6, 1.5, polished, 96);
  cell.position.set(5.0, -5.0, -4.5);
  const seat = new Mesh(
    new TorusGeometry(5.9, 0.35, 12, 96),
    new MeshPhysicalMaterial({ color: '#1b1c1f', roughness: 0.55 }),
  );
  seat.position.set(5.0, -5.0, -4.2);
  const strap = new Mesh(new RoundedBoxGeometry(9.0, 1.6, 0.25, 2, 0.1), polished);
  strap.rotation.z = 0.8;
  strap.position.set(5.0, -5.0, -5.35);
  cellGroup.add(cell, seat, strap);
  const slotMat = new MeshPhysicalMaterial({ color: '#1a1c20', roughness: 0.6 });
  for (const [x, y] of [[-11.0, -4.2], [-3.2, -12.2], [9.6, 7.8], [-10.4, 6.2], [10.4, -10.2]]) {
    const head = zCyl(0.6, 0.45, polished, 24);
    head.position.set(x, y, -4.2);
    const slot = new Mesh(new RoundedBoxGeometry(1.05, 0.18, 0.1, 1, 0.04), slotMat);
    slot.rotation.z = x + y;
    slot.position.set(x, y, -4.46);
    cellGroup.add(head, slot);
  }
  add(cellGroup, 'movimiento', [0, 0, -1], 37, [0.16, 0.7]);

  /* ---------- Esfera crema patinada ---------- */
  const dial = new Group();
  dial.name = 'esfera';
  const faceMat = new MeshPhysicalMaterial({
    map: makeTagDialTexture(opts.date ?? new Date(), an),
    metalness: 0.05,
    roughness: 0.62,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
  });
  const face = new Mesh(new CircleGeometry(DIAL.radius, 160), faceMat);
  face.position.z = DIAL.zFace;
  const edge = new Mesh(new CylinderGeometry(DIAL.radius, DIAL.radius, DIAL.thickness, 120, 1, true), polished);
  edge.rotation.x = Math.PI / 2;
  edge.position.z = DIAL.zFace - DIAL.thickness / 2;
  dial.add(face, edge);

  // Índices aplicados: contorno oscuro y centro de tritio
  const addIndex = (angle: number, r: number, outer: Shape, inner: Shape) => {
    const holder = new Group();
    holder.rotation.z = -angle;
    const base = new Mesh(ext(outer, 0.3, 0.05), dark);
    base.position.set(0, r, DIAL.zFace);
    const fill = new Mesh(ext(inner, 0.12, 0.03), lumeMat);
    fill.position.set(0, r, DIAL.zFace + 0.32);
    holder.add(base, fill);
    dial.add(holder);
  };
  for (let h = 0; h < 12; h++) {
    if (h === 3) continue; // fechador
    const a = (h / 12) * TAU;
    if (h === 0) addIndex(a, 11.3, rhombus(2.9), rhombus(2.4));
    else if (h === 6 || h === 9) addIndex(a, 12.2, circle(1.0), circle(0.78));
    else addIndex(a, 12.4, roundRect(0.86, 2.3, 0.4), roundRect(0.56, 1.95, 0.26));
  }

  // Marco pulido del fechador
  const w = TAG_DATE;
  for (const [x, y, bw, bh] of [
    [w.x, w.y + w.height / 2 + 0.13, w.width + 0.52, 0.26],
    [w.x, w.y - w.height / 2 - 0.13, w.width + 0.52, 0.26],
    [w.x - w.width / 2 - 0.13, w.y, 0.26, w.height],
    [w.x + w.width / 2 + 0.13, w.y, 0.26, w.height],
  ] as const) {
    const bar = new Mesh(new RoundedBoxGeometry(bw, bh, 0.22, 2, 0.06), polished);
    bar.position.set(x, y, DIAL.zFace + 0.11);
    dial.add(bar);
  }

  // Escudo aplicado a las 12: base pulida con relieve y esmalte verde y rojo encima
  const SW = 3.3;
  const SH = SW * 1.1;
  const shieldShape = new Shape();
  shieldShape.moveTo(-0.46 * SW, 0.47 * SH);
  shieldShape.lineTo(0.46 * SW, 0.47 * SH);
  shieldShape.lineTo(0.46 * SW, -0.16 * SH);
  shieldShape.lineTo(0, -0.47 * SH);
  shieldShape.lineTo(-0.46 * SW, -0.16 * SH);
  shieldShape.closePath();
  const shieldBase = new Mesh(ext(shieldShape, 0.12, 0.05), polished);
  shieldBase.position.set(0, 6.6, DIAL.zFace);
  const shieldFace = new Mesh(
    new PlaneGeometry(SW, SH),
    new MeshPhysicalMaterial({ map: makeTagShieldTexture(an), transparent: true, alphaTest: 0.4, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
  );
  shieldFace.position.set(0, 6.6, DIAL.zFace + 0.2);
  dial.add(shieldBase, shieldFace);
  add(dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  anchor(dial, 'esfera', 7.4, -9.2, 1.0);

  // Rehaut liso entre la esfera y el bisel
  const flange = new Group();
  flange.add(
    flatRing(FLANGE.innerR, FLANGE.outerR, FLANGE.zInner, FLANGE.zOuter, new MeshPhysicalMaterial({ color: '#c9ccd0', metalness: 0.7, roughness: 0.35 }), 160),
  );
  add(flange, 'esfera', [0, 0, 1], 29, [0.12, 0.66]);

  /* ---------- Agujas Mercedes, minutero espada y segundero con punto ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  const hour = new Group();
  {
    const L = 7.9;
    const ringY = L - 2.0;
    const body = new Shape();
    body.moveTo(-0.5, -1.5);
    body.lineTo(0.5, -1.5);
    body.lineTo(0.5, ringY - 0.8);
    body.lineTo(-0.5, ringY - 0.8);
    body.closePath();
    hour.add(new Mesh(ext(body, 0.12, 0.05), dark));
    const fill = new Mesh(ext(roundRect(0.42, ringY - 2.6, 0.2), 0.05, 0), lumeMat);
    fill.position.set(0, (ringY - 0.8 + 1.0) / 2, 0.18);
    const disc = zCyl(1.02, 0.1, lumeMat, 40);
    disc.position.set(0, ringY, 0.1);
    const ring = new Mesh(new TorusGeometry(1.08, 0.17, 10, 48), dark);
    ring.position.set(0, ringY, 0.12);
    hour.add(fill, disc, ring);
    for (const a of [Math.PI, Math.PI / 3, -Math.PI / 3]) {
      const spoke = new Mesh(new RoundedBoxGeometry(0.22, 1.05, 0.2, 1, 0.06), dark);
      spoke.position.set(Math.sin(a) * 0.52, ringY + Math.cos(a) * 0.52, 0.16);
      spoke.rotation.z = -a;
      hour.add(spoke);
    }
    const tip = new Shape();
    tip.moveTo(-0.38, ringY + 1.0);
    tip.lineTo(0.38, ringY + 1.0);
    tip.lineTo(0, L);
    tip.closePath();
    hour.add(new Mesh(ext(tip, 0.12, 0.04), dark));
  }
  hour.position.z = DIAL.zFace + 0.55;

  const minute = new Group();
  {
    const L = 12.7;
    const s = new Shape();
    s.moveTo(-0.42, -1.8);
    s.lineTo(0.42, -1.8);
    s.lineTo(0.6, 1.2);
    s.lineTo(0.5, L - 1.4);
    s.lineTo(0, L);
    s.lineTo(-0.5, L - 1.4);
    s.lineTo(-0.6, 1.2);
    s.closePath();
    minute.add(new Mesh(ext(s, 0.12, 0.05), dark));
    const l = new Shape();
    l.moveTo(-0.3, 1.6);
    l.lineTo(0.3, 1.6);
    l.lineTo(0.24, L - 1.9);
    l.lineTo(0, L - 1.0);
    l.lineTo(-0.24, L - 1.9);
    l.closePath();
    const fill = new Mesh(ext(l, 0.05, 0), lumeMat);
    fill.position.z = 0.18;
    minute.add(fill);
  }
  minute.position.z = DIAL.zFace + 0.85;

  const seconds = new Group();
  {
    const s = new Shape();
    s.moveTo(-0.16, -3.4);
    s.lineTo(0.16, -3.4);
    s.lineTo(0.09, 13.4);
    s.lineTo(-0.09, 13.4);
    s.closePath();
    seconds.add(new Mesh(ext(s, 0.08, 0.03), dark));
    const dotRing = zCyl(0.62, 0.14, dark, 32);
    dotRing.position.y = 8.6;
    const dot = zCyl(0.48, 0.08, lumeMat, 32);
    dot.position.set(0, 8.6, 0.08);
    const counter = zCyl(0.5, 0.12, dark, 24);
    counter.position.y = -2.9;
    seconds.add(dotRing, dot, counter);
  }
  seconds.position.z = DIAL.zFace + 1.12;
  const cap = zCyl(0.72, 0.4, dark, 32);
  cap.position.z = DIAL.zFace + 1.32;
  hands.add(hour, minute, seconds, cap);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

  /* ---------- Bisel giratorio de seis pestañas ---------- */
  const bezel = new Group();
  bezel.name = 'bisel';
  const top = BEZEL.zTop;
  const trackR = 16.9;
  const faceR = 20.85;
  const brushed = steel(() => brushedSteel(Math.PI / 2));
  const trackMap = makeTagBezelTrackTexture(BEZEL.innerR / trackR, an);
  const faceMap = makeTagBezelTexture(trackR / faceR, an);
  bezel.add(
    lathe([[BEZEL.innerR, BEZEL.zBase], [BEZEL.innerR, 3.72]], polished),
    flatRing(BEZEL.innerR, trackR, 3.72, top, new MeshPhysicalMaterial({ map: trackMap, metalness: 0.85, roughness: 0.32, envMapIntensity: 1.3 }), 256),
    flatRing(
      trackR,
      faceR,
      top,
      top,
      new MeshPhysicalMaterial({ map: faceMap, bumpMap: faceMap, bumpScale: 3, metalness: 0.9, roughness: 0.3, clearcoat: 0.35, envMapIntensity: 1.4 }),
      256,
    ),
    lathe([[faceR, top], [21.25, top - 0.2], [21.45, top - 0.7], [21.45, 3.0], [21.2, BEZEL.zBase], [BEZEL.innerR, BEZEL.zBase]], brushed),
  );
  const tabGeo = new RoundedBoxGeometry(2.3, 3.1, 1.0, 3, 0.4);
  const tabMat = satin(0.2);
  for (let k = 0; k < 6; k++) {
    const holder = new Group();
    holder.rotation.z = -((30 + 60 * k) / 360) * TAU;
    const tab = new Mesh(tabGeo, tabMat);
    tab.position.set(0, 19.7, top + 0.3);
    holder.add(tab);
    bezel.add(holder);
  }
  const pip = new Mesh(new RoundedBoxGeometry(1.9, 1.9, 0.7, 2, 0.25), tabMat);
  pip.rotation.z = Math.PI / 4;
  pip.position.set(0, 19.2, top + 0.15);
  const pipLume = new Mesh(new RoundedBoxGeometry(1.15, 1.15, 0.2, 1, 0.08), lumeMat);
  pipLume.rotation.z = Math.PI / 4;
  pipLume.position.set(0, 19.2, top + 0.5);
  bezel.add(pip, pipLume);
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -13.2, 13.2, 4.3);

  /* ---------- Cristal de zafiro ---------- */
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

  /* ---------- Corona estriada (sin el punto rojo del cronógrafo genérico) ---------- */
  const crown = steel(buildCrown);
  const red: Object3D[] = [];
  crown.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshPhysicalMaterial && o.material.color.equals(COLORS.red)) red.push(o);
  });
  for (const o of red) o.removeFromParent();
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', CROWN.crown.to + 0.4, 0, 0);

  /* ---------- Brazalete de tres filas con cierre desplegable ---------- */
  const clasp = opts.style.cierreGrabado ?? opts.style.firma;
  const topSide = steel(() => buildBraceletSide(1, false, clasp, an));
  add(topSide.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(topSide.group, 'brazalete', topSide.labelPoint.x, topSide.labelPoint.y, topSide.labelPoint.z);
  const bottomSide = steel(() => buildBraceletSide(-1, true, clasp, an));
  // Eslabones satinados (las fotos muestran todo el brazalete cepillado): la fila central un poco más brillante
  const outerLinks = satin(0.4);
  const centerLinks = satin(0.24);
  for (const side of [topSide.group, bottomSide.group]) {
    side.traverse((o) => {
      if (!(o instanceof Mesh) || (o.material instanceof MeshPhysicalMaterial && o.material.map)) return;
      o.material = o instanceof InstancedMesh && o !== side.children[0] ? outerLinks : centerLinks;
    });
  }
  add(bottomSide.group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

  return {
    root,
    nodes,
    anchors,
    update: (s) => {
      const sec = s.now.getSeconds(); // cuarzo: el segundero avanza a saltos de un segundo
      const m = s.now.getMinutes() + sec / 60;
      const h = (s.now.getHours() % 12) + m / 60;
      hour.rotation.z = -(h / 12) * TAU;
      minute.rotation.z = -(m / 60) * TAU;
      seconds.rotation.z = -(sec / 60) * TAU;
      if (s.reducedMotion) return;
      const steps = Math.floor(s.elapsed);
      motorRotor.rotation.z = steps * Math.PI;
      for (const { mesh, step } of wheels) mesh.rotation.z = steps * step;
    },
    dispose: () => disposeObject(root),
  };
}
