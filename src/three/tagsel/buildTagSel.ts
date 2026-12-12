import {
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  CatmullRomCurve3,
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
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { buildCase, buildClosedCaseBack } from '../parts/case';
import { BRACELET } from '../dimensions';
import { buildBraceletSide, buildCrown } from '../parts/crownAndBracelet';
import { disposeObject, flatRing, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makeDateDiscTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { TAG_DATE, makeTagCaseBackTexture, makeTagPlateTexture, makeTagShieldTexture } from '../tag1500/textures';
import { makeSelBezelTexture, makeSelDialTexture } from './textures';

const TAU = Math.PI * 2;

/* ---------- Materiales propios ---------- */

/** Tritio envejecido: crema verdoso, mate, con un brillo propio muy leve. */
const tritium = () =>
  new MeshPhysicalMaterial({ color: '#ddd5ad', roughness: 0.55, metalness: 0, emissive: '#a3ad7c', emissiveIntensity: 0.12 });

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
 * TAG Heuer S/el Professional 200 m bitono (años noventa), modelado según las fotos de la pieza:
 * caja de acero con asas en "S", bisel dorado dentado con 10–50, esfera grafito con escudo aplicado,
 * agujas Mercedes doradas, corona dorada, tapa roscada grabada, brazalete de eslabones en "S"
 * (acero y oro) con cierre desplegable y un calibre de cuarzo que se despieza en cinco capas.
 */
export function buildTagSel(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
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
  const goldPol = withMetal('oro', polishedSteel);
  const lumeMat = tritium();

  /* ---------- Caja con protectores y tapa roscada grabada ---------- */
  const caseBody = steel(() => buildCase());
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
    map: makeSelDialTexture(opts.date ?? new Date(), an),
    metalness: 0.15,
    roughness: 0.55,
    clearcoat: 0.3,
    clearcoatRoughness: 0.35,
  });
  const face = new Mesh(new CircleGeometry(DIAL.radius, 160), faceMat);
  face.position.z = DIAL.zFace;
  const edge = new Mesh(new CylinderGeometry(DIAL.radius, DIAL.radius, DIAL.thickness, 120, 1, true), polished);
  edge.rotation.x = Math.PI / 2;
  edge.position.z = DIAL.zFace - DIAL.thickness / 2;
  dial.add(face, edge);

  // Índices aplicados: contorno dorado y centro de tritio; triángulo a las 12 y bastones ovalados
  const addIndex = (angle: number, r: number, outer: Shape, inner: Shape) => {
    const holder = new Group();
    holder.rotation.z = -angle;
    const base = new Mesh(ext(outer, 0.3, 0.05), goldPol);
    base.position.set(0, r, DIAL.zFace);
    const fill = new Mesh(ext(inner, 0.12, 0.03), lumeMat);
    fill.position.set(0, r, DIAL.zFace + 0.32);
    holder.add(base, fill);
    dial.add(holder);
  };
  const triangle = (d: number) => {
    const t = new Shape();
    t.moveTo(-d / 2, d * 0.42);
    t.lineTo(d / 2, d * 0.42);
    t.lineTo(0, -d * 0.5);
    t.closePath();
    return t;
  };
  for (let h = 0; h < 12; h++) {
    if (h === 3) continue; // fechador
    const a = (h / 12) * TAU;
    if (h === 0) addIndex(a, 11.0, triangle(3.0), triangle(2.4));
    else if (h === 6) addIndex(a, 11.6, roundRect(1.0, 2.9, 0.48), roundRect(0.66, 2.5, 0.32));
    else addIndex(a, 11.9, roundRect(0.95, 2.7, 0.46), roundRect(0.62, 2.3, 0.3));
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
    hour.add(new Mesh(ext(body, 0.12, 0.05), goldPol));
    const fill = new Mesh(ext(roundRect(0.42, ringY - 2.6, 0.2), 0.05, 0), lumeMat);
    fill.position.set(0, (ringY - 0.8 + 1.0) / 2, 0.18);
    const disc = zCyl(1.02, 0.1, lumeMat, 40);
    disc.position.set(0, ringY, 0.1);
    const ring = new Mesh(new TorusGeometry(1.08, 0.17, 10, 48), goldPol);
    ring.position.set(0, ringY, 0.12);
    hour.add(fill, disc, ring);
    for (const a of [Math.PI, Math.PI / 3, -Math.PI / 3]) {
      const spoke = new Mesh(new RoundedBoxGeometry(0.22, 1.05, 0.2, 1, 0.06), goldPol);
      spoke.position.set(Math.sin(a) * 0.52, ringY + Math.cos(a) * 0.52, 0.16);
      spoke.rotation.z = -a;
      hour.add(spoke);
    }
    const tip = new Shape();
    tip.moveTo(-0.38, ringY + 1.0);
    tip.lineTo(0.38, ringY + 1.0);
    tip.lineTo(0, L);
    tip.closePath();
    hour.add(new Mesh(ext(tip, 0.12, 0.04), goldPol));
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
    minute.add(new Mesh(ext(s, 0.12, 0.05), goldPol));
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
    seconds.add(new Mesh(ext(s, 0.08, 0.03), goldPol));
    const dotRing = zCyl(0.62, 0.14, goldPol, 32);
    dotRing.position.y = 8.6;
    const dot = zCyl(0.48, 0.08, lumeMat, 32);
    dot.position.set(0, 8.6, 0.08);
    const counter = zCyl(0.5, 0.12, goldPol, 24);
    counter.position.y = -2.9;
    seconds.add(dotRing, dot, counter);
  }
  seconds.position.z = DIAL.zFace + 1.12;
  const cap = zCyl(0.72, 0.4, goldPol, 32);
  cap.position.z = DIAL.zFace + 1.32;
  hands.add(hour, minute, seconds, cap);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

  /* ---------- Bisel giratorio dorado de borde dentado ---------- */
  const bezel = new Group();
  bezel.name = 'bisel';
  const top = BEZEL.zTop;
  const faceR = 20.7;
  const gold = withMetal('oro', polishedSteel);
  const teethShape = new Shape();
  const TEETH = 60;
  const N = TEETH * 6;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU;
    const saw = Math.abs(((i % 6) / 6) * 2 - 1); // 1 en el valle, 0 en la punta
    const r = 21.55 - 0.85 * saw;
    if (i === 0) teethShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else teethShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const hole = new Shape();
  hole.absarc(0, 0, BEZEL.innerR, 0, TAU, true);
  teethShape.holes.push(hole);
  const ring = new Mesh(new ExtrudeGeometry(teethShape, { depth: top - BEZEL.zBase - 0.04, bevelEnabled: false, curveSegments: 96 }), gold);
  ring.position.z = BEZEL.zBase;
  const faceMap = makeSelBezelTexture(BEZEL.innerR / faceR, an);
  bezel.add(
    ring,
    lathe([[BEZEL.innerR, BEZEL.zBase], [BEZEL.innerR, top - 0.25], [BEZEL.innerR + 0.3, top - 0.02]], goldPol),
    flatRing(
      BEZEL.innerR + 0.3,
      faceR,
      top - 0.02,
      top - 0.02,
      new MeshPhysicalMaterial({ map: faceMap, bumpMap: faceMap, bumpScale: 2.2, metalness: 0.55, roughness: 0.38, clearcoat: 0.5, envMapIntensity: 1.3, emissive: '#ffffff', emissiveMap: faceMap, emissiveIntensity: 0.28 }),
      256,
    ),
  );
  // Triángulo negro con punto luminoso a las 12
  const tri = new Shape();
  tri.moveTo(-1.1, 0.8);
  tri.lineTo(1.1, 0.8);
  tri.lineTo(0, -0.9);
  tri.closePath();
  const triMesh = new Mesh(ext(tri, 0.15, 0.03), new MeshPhysicalMaterial({ color: '#15130f', roughness: 0.4, clearcoat: 0.5 }));
  triMesh.position.set(0, 19.1, top);
  const triDot = zCyl(0.32, 0.1, lumeMat, 20);
  triDot.position.set(0, 19.0, top + 0.2);
  bezel.add(triMesh, triDot);
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -13.2, 13.2, 4.3);

  /* ---------- Cristal de zafiro ---------- */
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

/* ---------- Corona estriada dorada ---------- */
  const crown = withMetal('oro', buildCrown);
  const red: Object3D[] = [];
  crown.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshPhysicalMaterial && o.material.color.equals(COLORS.red)) red.push(o);
  });
  for (const o of red) o.removeFromParent();
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', CROWN.crown.to + 0.4, 0, 0);

  /* ---------- Brazalete S/el: eslabones en "S" entrelazados, acero satinado y dorado ---------- */
  const clasp = opts.style.cierreGrabado ?? opts.style.firma;
  const pitch = BRACELET.pitch;
  // Cada eslabón es una «S» continua: tres cápsulas extruidas unidas (tramo superior, diagonal e inferior)
  const linkGeo = (mirror: 1 | -1) => {
    const capsule = (x0: number, y0: number, x1: number, y1: number, hw: number) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      const sh = new Shape();
      sh.absarc(0, 0, hw, Math.PI / 2, (3 * Math.PI) / 2, false);
      sh.lineTo(len, -hw);
      sh.absarc(len, 0, hw, -Math.PI / 2, Math.PI / 2, false);
      sh.closePath();
      const g = new ExtrudeGeometry(sh, { depth: BRACELET.thickness - 1.0, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 3, curveSegments: 14 });
      g.translate(0, 0, -(BRACELET.thickness - 1.0) / 2);
      g.applyMatrix4(new Matrix4().makeRotationZ(Math.atan2(y1 - y0, x1 - x0)));
      g.translate(x0, y0, 0);
      g.scale(mirror, 1, 1);
      if (mirror < 0) {
        // El espejo invierte el sentido de las caras: se intercambian dos vértices de cada triángulo
        for (const name of ['position', 'normal', 'uv'] as const) {
          const at = g.getAttribute(name);
          const sz = at.itemSize;
          for (let t = 0; t < at.count; t += 3) {
            for (let k = 0; k < sz; k++) {
              const v1 = at.getComponent(t + 1, k);
              at.setComponent(t + 1, k, at.getComponent(t + 2, k));
              at.setComponent(t + 2, k, v1);
            }
          }
        }
      }
      return g;
    };
    return mergeGeometries([capsule(2.2, 3.3, 5.2, 3.3, 1.7), capsule(5.2, 3.3, 4.4, -3.3, 1.7), capsule(4.4, -3.3, 7.2, -3.3, 1.7)])!;
  };
  const geoR = linkGeo(1);
  const geoL = linkGeo(-1);
  const goldLink = () => {
    const m = withMetal('oro', polishedSteel);
    m.roughness = 0.12;
    return m;
  };
  const buildSelSide = (sign: 1 | -1, withClasp: boolean) => {
    const group = new Group();
    group.name = sign > 0 ? 'brazalete-12' : 'brazalete-6';
    const curve = new CatmullRomCurve3(BRACELET.path.map(([y, z]) => new Vector3(0, sign * y, z)), false, 'centripetal');
    const length = curve.getLength();
    const count = Math.floor((length - (withClasp ? 2 : 0.5)) / pitch);
    const rows = [0, 1].map((k) => ({ n: Math.ceil((count - k) / 2) }));
    const mk = (geo: typeof geoR, mat: Material, n: number) => new InstancedMesh(geo, mat, n);
    const goldMat = goldLink();
    const steelMat = satin(0.38);
    const meshes = [
      { r: mk(geoR, goldMat, rows[0].n), l: mk(geoL, goldMat, rows[0].n) },
      { r: mk(geoR, steelMat, rows[1].n), l: mk(geoL, steelMat, rows[1].n) },
    ];
    const X = new Vector3(sign, 0, 0);
    const T = new Vector3();
    const Nn = new Vector3();
    const P = new Vector3();
    const basis = new Matrix4();
    const m = new Matrix4();
    const local = new Matrix4();
    const labelPoint = new Vector3();
    const used = [0, 0];
    for (let i = 0; i < count; i++) {
      const u = Math.min(1, (pitch * (i + 0.5)) / length);
      curve.getPointAt(u, P);
      curve.getTangentAt(u, T);
      Nn.crossVectors(X, T).normalize();
      basis.makeBasis(X, T, Nn).setPosition(P);
      const k = i % 2;
      // El eslabón dorado sobresale un poco más, como en las fotos
      local.makeTranslation(0, 0, -BRACELET.thickness * 0.35 + (k === 0 ? 0.25 : 0));
      m.multiplyMatrices(basis, local);
      const n = used[k]++;
      meshes[k].r.setMatrixAt(n, m);
      meshes[k].l.setMatrixAt(n, m);
      if (i === 2) labelPoint.copy(P).addScaledVector(Nn, BRACELET.thickness);
    }
    for (const row of meshes) for (const im of [row.r, row.l]) {
      im.count = used[meshes.indexOf(row)];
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
  const topSide = buildSelSide(1, false);
  add(topSide.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(topSide.group, 'brazalete', topSide.labelPoint.x, topSide.labelPoint.y, topSide.labelPoint.z);
  const bottomSide = buildSelSide(-1, true);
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
