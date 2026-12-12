import {
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  Matrix4,
  CatmullRomCurve3,
  RepeatWrapping,
  MeshPhysicalMaterial,
  Object3D,
  Shape,
  TorusGeometry,
  SphereGeometry,
  Vector3,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { BEZEL, CROWN, DIAL, FLANGE, MOVEMENT } from '../dimensions';
import { brushedSteel, gilt, polishedSteel, ruby, withMetal } from '../materials';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { buildCase, buildClosedCaseBack } from '../parts/case';
import { BRACELET } from '../dimensions';
import { buildBraceletSide, buildCrown } from '../parts/crownAndBracelet';
import { disposeObject, flatRing, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makeDateDiscTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { makeTagPlateTexture } from '../tag1500/textures';
import { FS_DATE, FS_SUB, makeFestinaBezelTexture, makeFestinaCaseBackTexture, makeFestinaDialTexture, makeFestinaMeshTexture } from './textures';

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
const zCyl = (r: number, h: number, mat: Material, seg = 48) => {
  const m = new Mesh(new CylinderGeometry(r, r, h, seg), mat);
  m.rotation.x = Math.PI / 2;
  return m;
};

/**
 * Festina Chrono Bike (F16774), modelado según las fotos de la pieza: caja maciza con tornillos a la vista,
 * bisel de acero con 05 a 55, esfera grafito con tres subesferas, pulsadores negros acanalados a las 2 y 4,
 * tapa roscada grabada, brazalete con rodillos de malla y un calibre de cuarzo cronógrafo en cinco capas.
 */
export function buildFestina(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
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
  const lumeMat = tritium();

  /* ---------- Caja con protectores y tapa roscada grabada ---------- */
  const caseBody = steel(() => buildCase({ crownGuard: true }));
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -18.6, -11.2, 0.4);

  const caseBack = steel(() => buildClosedCaseBack('', opts.brand, an));
  const backMap = makeFestinaCaseBackTexture(an);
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
  const chronoMotors: Mesh[] = [];
  for (const p of [FS_SUB.left, FS_SUB.right, FS_SUB.bottom]) {
    const rotor = zCyl(0.7, 0.5, new MeshPhysicalMaterial({ color: '#4a1717', metalness: 0.4, roughness: 0.35, clearcoat: 0.6 }), 24);
    rotor.position.set(p.x, p.y, -3.05);
    const sta = new Mesh(ext(roundRect(3.4, 1.4, 0.6), 0.2, 0.03), polished);
    sta.position.set(p.x, p.y, -3.5);
    train.add(rotor, sta);
    chronoMotors.push(rotor);
  }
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
    map: makeFestinaDialTexture(opts.date ?? new Date(), an),
    metalness: 0.3,
    roughness: 0.45,
    clearcoat: 0.4,
    clearcoatRoughness: 0.3,
  });
  const face = new Mesh(new CircleGeometry(DIAL.radius, 160), faceMat);
  face.position.z = DIAL.zFace;
  const edge = new Mesh(new CylinderGeometry(DIAL.radius, DIAL.radius, DIAL.thickness, 120, 1, true), polished);
  edge.rotation.x = Math.PI / 2;
  edge.position.z = DIAL.zFace - DIAL.thickness / 2;
  dial.add(face, edge);

  // Índices aplicados: barras de acero facetadas con relleno luminoso; doble a las 12
  const addBar = (cx: number, cy: number, angle: number, w: number, l: number) => {
    const holder = new Group();
    holder.rotation.z = -angle;
    holder.position.set(cx, cy, 0);
    const base = new Mesh(ext(roundRect(w, l, 0.2), 0.34, 0.07), satin(0.3));
    base.position.z = DIAL.zFace;
    const fill = new Mesh(ext(roundRect(w * 0.45, l * 0.8, 0.12), 0.08, 0.02), lumeMat);
    fill.position.z = DIAL.zFace + 0.4;
    holder.add(base, fill);
    dial.add(holder);
  };
  for (let h = 0; h < 12; h++) {
    if (h % 3 === 0 && h !== 0) continue; // 3, 6 y 9 son subesferas
    const a = (h / 12) * TAU;
    const [sx, sy] = [Math.sin(a), Math.cos(a)];
    if (h === 0) {
      for (const d of [-0.95, 0.95]) addBar(sx * 11.4 + sy * d, sy * 11.4 - sx * d, a, 0.95, 3.4);
    } else addBar(sx * 11.5, sy * 11.5, a, 1.05, 3.0);
  }
  // Aros negros elevados alrededor de las subesferas
  for (const p of [FS_SUB.left, FS_SUB.right, FS_SUB.bottom]) {
    const ring = new Mesh(new TorusGeometry(FS_SUB.r + 0.1, 0.12, 10, 64), darkMetal());
    ring.position.set(p.x, p.y, DIAL.zFace + 0.1);
    dial.add(ring);
  }
  // Marco pulido del fechador
  for (const [x, y, bw, bh] of [
    [FS_DATE.x, FS_DATE.y + FS_DATE.height / 2 + 0.1, FS_DATE.width + 0.4, 0.2],
    [FS_DATE.x, FS_DATE.y - FS_DATE.height / 2 - 0.1, FS_DATE.width + 0.4, 0.2],
    [FS_DATE.x - FS_DATE.width / 2 - 0.1, FS_DATE.y, 0.2, FS_DATE.height],
    [FS_DATE.x + FS_DATE.width / 2 + 0.1, FS_DATE.y, 0.2, FS_DATE.height],
  ] as const) {
    const bar = new Mesh(new RoundedBoxGeometry(bw, bh, 0.2, 2, 0.05), polished);
    bar.position.set(x, y, DIAL.zFace + 0.1);
    dial.add(bar);
  }
  add(dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  anchor(dial, 'esfera', 7.4, -9.2, 1.0);

  // Rehaut liso entre la esfera y el bisel
  const flange = new Group();
  flange.add(
    flatRing(FLANGE.innerR, FLANGE.outerR, FLANGE.zInner, FLANGE.zOuter, new MeshPhysicalMaterial({ color: '#2c2e32', metalness: 0.8, roughness: 0.35 }), 160),
  );
  add(flange, 'esfera', [0, 0, 1], 29, [0.12, 0.66]);

/* ---------- Agujas de espada con relleno luminoso, aguja de cronógrafo y subagujas ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  const sword = (len: number, w: number, tail: number) => {
    const g = new Group();
    const body = new Shape();
    body.moveTo(-w / 2, -tail);
    body.lineTo(w / 2, -tail);
    body.lineTo(w / 2, len - 1.5);
    body.lineTo(0, len);
    body.lineTo(-w / 2, len - 1.5);
    body.closePath();
    g.add(new Mesh(ext(body, 0.16, 0.05), satin(0.28)));
    const l = new Shape();
    const iw = w * 0.5;
    l.moveTo(-iw / 2, 0.8);
    l.lineTo(iw / 2, 0.8);
    l.lineTo(iw / 2, len - 2.1);
    l.lineTo(0, len - 1.1);
    l.lineTo(-iw / 2, len - 2.1);
    l.closePath();
    const fill = new Mesh(ext(l, 0.06, 0), lumeMat);
    fill.position.z = 0.22;
    g.add(fill);
    return g;
  };
  const hour = sword(8.0, 1.9, 1.4);
  hour.position.z = DIAL.zFace + 0.55;
  const minute = sword(12.6, 1.6, 1.6);
  minute.position.z = DIAL.zFace + 0.85;
  const seconds = new Group();
  {
    const s2 = new Shape();
    s2.moveTo(-0.14, -3.6);
    s2.lineTo(0.14, -3.6);
    s2.lineTo(0.08, 13.4);
    s2.lineTo(-0.08, 13.4);
    s2.closePath();
    seconds.add(new Mesh(ext(s2, 0.08, 0.03), satin(0.25)));
    const tip = new Mesh(ext(roundRect(0.22, 2.6, 0.1), 0.05, 0), lumeMat);
    tip.position.set(0, 11.6, 0.1);
    seconds.add(tip);
  }
  seconds.position.z = DIAL.zFace + 1.12;
  const cap = zCyl(0.78, 0.4, satin(0.25), 32);
  cap.position.z = DIAL.zFace + 1.32;
  hands.add(hour, minute, seconds, cap);
  // Subagujas: cronógrafo (9 y 3) y horas de la subesfera inferior
  const subHand = (p: { x: number; y: number }, len: number) => {
    const holder = new Group();
    holder.position.set(p.x, p.y, DIAL.zFace + 0.4);
    const sh = new Shape();
    sh.moveTo(-0.16, -0.9);
    sh.lineTo(0.16, -0.9);
    sh.lineTo(0.07, len);
    sh.lineTo(-0.07, len);
    sh.closePath();
    holder.add(new Mesh(ext(sh, 0.06, 0.02), satin(0.25)), zCyl(0.3, 0.14, satin(0.25), 20));
    hands.add(holder);
    return holder;
  };
  subHand(FS_SUB.left, 3.0);
  subHand(FS_SUB.right, 3.0);
  const subBottom = subHand(FS_SUB.bottom, 2.6);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

/* ---------- Bisel de acero con 05 a 55, tornillos y topes negros ---------- */
  const bezel = new Group();
  bezel.name = 'bisel';
  const top = BEZEL.zTop;
  const faceR = 21.4;
  const faceMap = makeFestinaBezelTexture(17.3 / faceR, an);
  bezel.add(
    lathe([[BEZEL.innerR, BEZEL.zBase], [BEZEL.innerR, top - 0.2], [BEZEL.innerR + 0.4, top]], polished),
    flatRing(BEZEL.innerR + 0.4, 17.3, top, top - 0.5, new MeshPhysicalMaterial({ color: '#d4d7dc', metalness: 0.9, roughness: 0.2, envMapIntensity: 1.5 }), 256),
    flatRing(17.3, faceR, top + 0.05, top + 0.05, new MeshPhysicalMaterial({ map: faceMap, bumpMap: faceMap, bumpScale: 3, metalness: 0.9, roughness: 0.3, clearcoat: 0.35, envMapIntensity: 1.4 }), 256),
    lathe([[faceR, top + 0.05], [21.6, top - 0.4], [21.6, 2.6], [BEZEL.innerR, BEZEL.zBase]], steel(() => brushedSteel(Math.PI / 2))),
  );
  // Tornillos con cabeza redondeada en las cuatro esquinas, entre el bisel y las asas
  for (const [x, y] of [[-11.2, 19.2], [11.2, 19.2], [-11.2, -19.2], [11.2, -19.2]]) {
    const head = new Mesh(new SphereGeometry(1.35, 24, 12), satin(0.2));
    head.scale.z = 0.8;
    head.position.set(x, y, top - 0.2);
    bezel.add(head);
  }
  // Topes negros a las 12 y a las 6
  for (const y of [18.6, -18.6]) {
    const stop = new Mesh(new RoundedBoxGeometry(2.4, 2.8, 1.4, 2, 0.3), darkMetal());
    stop.position.set(0, y, top + 0.1);
    bezel.add(stop);
  }
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -13.2, 13.2, 4.3);

    /* ---------- Cristal de zafiro ---------- */
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

/* ---------- Corona con emblema y pulsadores negros acanalados ---------- */
  const crown = steel(buildCrown);
  const red: Object3D[] = [];
  crown.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshPhysicalMaterial && o.material.color.r > 0.6 && o.material.color.g < 0.3) red.push(o);
  });
  for (const o of red) o.removeFromParent();
  const crownBand = new Mesh(new CylinderGeometry(3.05, 3.05, 0.9, 48), darkMetal());
  crownBand.rotation.z = Math.PI / 2;
  crownBand.position.x = CROWN.crown.from + 0.9;
  crown.add(crownBand);
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', CROWN.crown.to + 0.4, 0, 0);
  for (const a of [Math.PI / 6, -Math.PI / 6]) {
    const p = new Group();
    p.rotation.z = a - Math.PI / 2;
    const ribbed = new Mesh(new CylinderGeometry(2.0, 2.0, 5.6, 40), darkMetal());
    ribbed.position.y = 24.4;
    p.add(ribbed);
    for (let k = 0; k < 6; k++) {
      const rib = new Mesh(new TorusGeometry(2.05, 0.28, 10, 40), satin(0.25));
      rib.rotation.x = Math.PI / 2;
      rib.position.y = 22.4 + k * 0.95;
      p.add(rib);
    }
    const base = new Mesh(new CylinderGeometry(2.7, 2.7, 3.0, 40), satin(0.3));
    base.position.y = 21.4;
    p.add(base);
    p.position.z = 0.9;
    add(p, 'corona', [Math.cos(a), Math.sin(a), 0], 9, [0.22, 0.72]);
  }

  /* ---------- Brazalete: rieles de acero y rodillos de malla alternados con placas cepilladas ---------- */
  const clasp = opts.style.cierreGrabado ?? opts.style.firma;
  const pitch = 8.0;
  const meshTex = makeFestinaMeshTexture(an);
  meshTex.map.wrapS = meshTex.map.wrapT = meshTex.bump.wrapS = meshTex.bump.wrapT = RepeatWrapping;
  meshTex.map.repeat.set(3, 1);
  meshTex.bump.repeat.set(3, 1);
  const railGeo = new RoundedBoxGeometry(3.0, pitch - 0.5, 3.3, 3, 0.7);
  const plateGeo = new RoundedBoxGeometry(12.6, pitch - 1.0, 2.7, 3, 0.7);
  const rollerGeo = new CylinderGeometry(1.7, 1.7, 12.6, 40, 1);
  rollerGeo.rotateZ(Math.PI / 2);
  const buildFsSide = (sign: 1 | -1, withClasp: boolean) => {
    const group = new Group();
    group.name = sign > 0 ? 'brazalete-12' : 'brazalete-6';
    const curve = new CatmullRomCurve3(BRACELET.path.map(([y, z]) => new Vector3(0, sign * y, z)), false, 'centripetal');
    const length = curve.getLength();
    const count = Math.floor((length - (withClasp ? 2 : 0.5)) / pitch);
    const nRoll = Math.ceil(count / 2);
    const nPlate = Math.floor(count / 2);
    const rails = new InstancedMesh(railGeo, satin(0.32), count * 2);
    const plates = new InstancedMesh(plateGeo, steel(() => brushedSteel(0, 0)), Math.max(nPlate, 1));
    const rollers = new InstancedMesh(
      rollerGeo,
      new MeshPhysicalMaterial({ map: meshTex.map, bumpMap: meshTex.bump, bumpScale: 2.2, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.5 }),
      nRoll,
    );
    const X = new Vector3(sign, 0, 0);
    const T = new Vector3();
    const Nn = new Vector3();
    const P = new Vector3();
    const basis = new Matrix4();
    const local = new Matrix4();
    const m = new Matrix4();
    const labelPoint = new Vector3();
    let ip = 0;
    let ir = 0;
    for (let i = 0; i < count; i++) {
      const u = Math.min(1, (pitch * (i + 0.5)) / length);
      curve.getPointAt(u, P);
      curve.getTangentAt(u, T);
      Nn.crossVectors(X, T).normalize();
      basis.makeBasis(X, T, Nn).setPosition(P);
      local.makeTranslation(0, 0, -BRACELET.thickness * 0.35);
      m.multiplyMatrices(basis, local);
      if (i % 2 === 0) rollers.setMatrixAt(ir++, m);
      else plates.setMatrixAt(ip++, m);
      for (const side of [-1, 1]) {
        local.makeTranslation(side * 8.0, 0, -BRACELET.thickness * 0.35);
        m.multiplyMatrices(basis, local);
        rails.setMatrixAt(i * 2 + (side > 0 ? 1 : 0), m);
      }
      if (i === 2) labelPoint.copy(P).addScaledVector(Nn, BRACELET.thickness);
    }
    plates.count = ip;
    for (const im of [rails, plates, rollers]) {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    }
    if (withClasp) {
      const tmp = buildBraceletSide(sign, true, clasp, an);
      const cg = tmp.group.children[tmp.group.children.length - 1];
      for (const c of tmp.group.children.slice(0, 2)) (c as InstancedMesh).geometry.dispose();
      group.add(cg);
    }
    return { group, labelPoint };
  };
  const topSide = buildFsSide(1, false);
  add(topSide.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(topSide.group, 'brazalete', topSide.labelPoint.x, topSide.labelPoint.y, topSide.labelPoint.z);
  add(buildFsSide(-1, true).group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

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
      subBottom.rotation.z = -((s.now.getHours() % 12) / 12 + 0.0) * TAU;
      if (s.reducedMotion) return;
      const steps = Math.floor(s.elapsed);
      motorRotor.rotation.z = steps * Math.PI;
      for (const r of chronoMotors) r.rotation.z = steps * 0.5;
      for (const { mesh, step } of wheels) mesh.rotation.z = steps * step;
    },
    dispose: () => disposeObject(root),
  };
}
