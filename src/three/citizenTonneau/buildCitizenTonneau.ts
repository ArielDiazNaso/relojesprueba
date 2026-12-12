import {
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  Matrix4,
  CatmullRomCurve3,
  ShapeGeometry,
  Path,
  MeshPhysicalMaterial,
  Object3D,
  Shape,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { CROWN, DIAL, MOVEMENT } from '../dimensions';
import { brushedSteel, gilt, polishedSteel, ruby, sapphire, withMetal } from '../materials';
import { buildClosedCaseBack } from '../parts/case';
import { BRACELET } from '../dimensions';
import { buildBraceletSide, buildCrown } from '../parts/crownAndBracelet';
import { disposeObject, flatRing, gearGeometry, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makeDateDiscTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { makeTagPlateTexture } from '../tag1500/textures';
import { CZ, DIAL_A, DIAL_B, TONNEAU_N, dayPointerAngle, makeCitizenCaseBackTexture, makeCitizenDialTexture } from './textures';

const TAU = Math.PI * 2;

/* ---------- Materiales propios ---------- */

/** Tritio envejecido: crema verdoso, mate, con un brillo propio muy leve. */
const tritium = () =>
  new MeshPhysicalMaterial({ color: '#ddd5ad', roughness: 0.55, metalness: 0, emissive: '#a3ad7c', emissiveIntensity: 0.12 });

/** Acero satinado claro: así el estudio oscuro no lo refleja como negro. */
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

/** Contorno de barril (superelipse) de semiejes a y b. */
function tonneauPts(a: number, b: number, seg = 200): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < seg; i++) {
    const t = (i / seg) * TAU;
    const co = Math.cos(t);
    const si = Math.sin(t);
    pts.push([a * Math.sign(co) * Math.abs(co) ** (2 / TONNEAU_N), b * Math.sign(si) * Math.abs(si) ** (2 / TONNEAU_N)]);
  }
  return pts;
}
function tonneauShape(a: number, b: number): Shape {
  const s = new Shape();
  tonneauPts(a, b).forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
}
function tonneauRing(aOut: number, bOut: number, aIn: number, bIn: number): Shape {
  const s = tonneauShape(aOut, bOut);
  const h = new Path();
  tonneauPts(aIn, bIn).forEach(([x, y], i) => (i === 0 ? h.moveTo(x, y) : h.lineTo(x, y)));
  h.closePath();
  s.holes.push(h);
  return s;
}

/**
 * Citizen Chronograph Tonneau, modelado según las fotos de la pieza: caja de barril de acero con facetas
 * pulidas, esfera grafito con acentos dorados, subesferas, indicador vertical de días, corona moleteada
 * con dos pulsadores, brazalete integrado con cierre desplegable y un calibre de cuarzo cronógrafo en cinco capas.
 */
export function buildCitizenTonneau(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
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
  const polished = satin(0.2);
  const lumeMat = tritium();

  /* ---------- Caja con protectores y tapa roscada grabada ---------- */
  const caseBody = new Group();
  caseBody.name = 'caja';
  {
    const brushed = satin(0.42);
    const body = new Mesh(new ExtrudeGeometry(tonneauRing(20.2, 20.8, 17.6, 18.0), { depth: 7.2, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.55, bevelSegments: 3, curveSegments: 4 }), brushed);
    body.position.z = -5.0;
    const chamfer = new Mesh(new ExtrudeGeometry(tonneauRing(19.5, 20.1, 17.5, 17.9), { depth: 0.25, bevelEnabled: false }), polished);
    chamfer.position.z = 2.85;
    caseBody.add(body, chamfer);
    for (const sy of [1, -1]) {
      const lugBlock = new Mesh(new RoundedBoxGeometry(21.8, 7.4, 5.2, 3, 0.9), brushed);
      lugBlock.position.set(0, sy * 23.4, -1.4);
      const edge = new Mesh(new RoundedBoxGeometry(22.2, 1.0, 5.4, 2, 0.4), polished);
      edge.position.set(0, sy * 20.2, -1.4);
      caseBody.add(lugBlock, edge);
    }
  }
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -18.6, -11.2, 0.4);

  const caseBack = steel(() => buildClosedCaseBack('', opts.brand, an));
  const backMap = makeCitizenCaseBackTexture(an);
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
  for (const p of [CZ.ul, CZ.low, CZ.day]) {
    const rotor = zCyl(0.7, 0.5, new MeshPhysicalMaterial({ color: '#4a1717', metalness: 0.4, roughness: 0.35, clearcoat: 0.6 }), 24);
    rotor.position.set(p.x * 0.8, p.y * 0.8, -3.05);
    const sta = new Mesh(ext(roundRect(3.4, 1.4, 0.6), 0.2, 0.03), polished);
    sta.position.set(p.x * 0.8, p.y * 0.8, -3.5);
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
  const faceGeo = new ShapeGeometry(tonneauShape(DIAL_A - 0.1, DIAL_B - 0.1), 4);
  {
    const p = faceGeo.attributes.position;
    const uv = faceGeo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + DIAL_A) / (2 * DIAL_A), (p.getY(i) + DIAL_B) / (2 * DIAL_B));
  }
  const face = new Mesh(
    faceGeo,
    new MeshPhysicalMaterial({
      map: makeCitizenDialTexture(opts.date ?? new Date(), an),
      metalness: 0.3,
      roughness: 0.42,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    }),
  );
  face.position.z = DIAL.zFace;
  dial.add(face);
  // Aros dorados aplicados alrededor de las subesferas
  const goldPol = withMetal('oro', polishedSteel);
  for (const p of [CZ.ul, CZ.low]) {
    const ring = new Mesh(new TorusGeometry(p.r + 0.45, 0.28, 12, 80), goldPol);
    ring.scale.z = 0.7;
    ring.position.set(p.x, p.y, DIAL.zFace + 0.1);
    dial.add(ring);
  }
  // Marco dorado del fechador
  for (const [x, y, bw, bh] of [
    [CZ.date.x, CZ.date.y + CZ.date.h / 2 + 0.35, CZ.date.w + 1.0, 0.35],
    [CZ.date.x, CZ.date.y - CZ.date.h / 2 - 0.35, CZ.date.w + 1.0, 0.35],
    [CZ.date.x - CZ.date.w / 2 - 0.35, CZ.date.y, 0.35, CZ.date.h],
    [CZ.date.x + CZ.date.w / 2 + 0.35, CZ.date.y, 0.35, CZ.date.h],
  ] as const) {
    const bar = new Mesh(new RoundedBoxGeometry(bw, bh, 0.3, 2, 0.08), goldPol);
    bar.position.set(x, y, DIAL.zFace + 0.12);
    dial.add(bar);
  }
  add(dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  anchor(dial, 'esfera', 7.4, -9.2, 1.0);

/* ---------- Agujas doradas de espada con relleno luminoso, cronógrafo y subagujas ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  const sword = (len: number, w: number, tail: number) => {
    const g = new Group();
    const body = new Shape();
    body.moveTo(-w / 2, -tail);
    body.lineTo(w / 2, -tail);
    body.lineTo(w / 2, len - 1.8);
    body.lineTo(0, len);
    body.lineTo(-w / 2, len - 1.8);
    body.closePath();
    g.add(new Mesh(ext(body, 0.16, 0.05), goldPol));
    const l = new Shape();
    const iw = w * 0.52;
    l.moveTo(-iw / 2, 0.9);
    l.lineTo(iw / 2, 0.9);
    l.lineTo(iw / 2, len - 2.6);
    l.lineTo(0, len - 1.5);
    l.lineTo(-iw / 2, len - 2.6);
    l.closePath();
    const fill = new Mesh(ext(l, 0.06, 0), lumeMat);
    fill.position.z = 0.22;
    g.add(fill);
    return g;
  };
  const hour = sword(9.0, 2.1, 1.4);
  hour.position.z = DIAL.zFace + 0.55;
  const minute = sword(13.6, 1.9, 1.6);
  minute.position.z = DIAL.zFace + 0.85;
  const seconds = new Group();
  {
    const s2 = new Shape();
    s2.moveTo(-0.13, -3.6);
    s2.lineTo(0.13, -3.6);
    s2.lineTo(0.07, 15.8);
    s2.lineTo(-0.07, 15.8);
    s2.closePath();
    seconds.add(new Mesh(ext(s2, 0.08, 0.03), goldPol));
  }
  seconds.position.z = DIAL.zFace + 1.12;
  const cap = zCyl(0.85, 0.4, goldPol, 32);
  cap.position.z = DIAL.zFace + 1.32;
  hands.add(hour, minute, seconds, cap);
  const whiteHand = new MeshPhysicalMaterial({ color: '#eceef1', roughness: 0.35, metalness: 0.2 });
  const subHand = (x: number, y: number, len: number) => {
    const holder = new Group();
    holder.position.set(x, y, DIAL.zFace + 0.5);
    const sh = new Shape();
    sh.moveTo(-0.16, -0.9);
    sh.lineTo(0.16, -0.9);
    sh.lineTo(0.07, len);
    sh.lineTo(-0.07, len);
    sh.closePath();
    holder.add(new Mesh(ext(sh, 0.06, 0.02), whiteHand), zCyl(0.32, 0.14, whiteHand, 20));
    hands.add(holder);
    return holder;
  };
  subHand(CZ.ul.x, CZ.ul.y, CZ.ul.r - 0.7);
  const subLow = subHand(CZ.low.x, CZ.low.y, CZ.low.r - 0.6);
  const subDay = subHand(CZ.day.x, CZ.day.y, 3.5);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

/* ---------- Bisel: marco pulido de barril que enmarca la esfera ---------- */
  const bezel = new Group();
  bezel.name = 'bisel';
  bezel.add(new Mesh(new ExtrudeGeometry(tonneauRing(19.3, 19.8, 17.2, 17.6), { depth: 0.7, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.3, bevelSegments: 3, curveSegments: 4 }), polished));
  bezel.position.z = 3.1;
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -13.2, 13.2, 1.2);

  /* ---------- Cristal abombado de barril ---------- */
  const crystal = new Group();
  crystal.name = 'cristal';
  const crystalMesh = new Mesh(new ExtrudeGeometry(tonneauShape(17.3, 17.7), { depth: 0.3, bevelEnabled: true, bevelThickness: 0.9, bevelSize: 0.6, bevelSegments: 6, curveSegments: 4 }), sapphire());
  crystalMesh.position.z = 3.1;
  crystalMesh.renderOrder = 2;
  crystal.add(crystalMesh);
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 4.4);

  /* ---------- Corona moleteada a las 3 y dos pulsadores ---------- */
  const crown = steel(buildCrown);
  const red: Object3D[] = [];
  crown.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshPhysicalMaterial && o.material.color.r > 0.6 && o.material.color.g < 0.3) red.push(o);
  });
  for (const o of red) o.removeFromParent();
  crown.position.set(-1.5, -1.0, 0);
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', CROWN.crown.to + 0.4, 0, 0);
  for (const sy of [1, -1]) {
    const p = new Group();
    const stem = new Mesh(new CylinderGeometry(1.3, 1.3, 4.2, 28), polished);
    stem.rotation.z = Math.PI / 2;
    stem.position.x = 20.5;
    const capP = new Mesh(new CylinderGeometry(1.75, 1.75, 1.6, 32), polished);
    capP.rotation.z = Math.PI / 2;
    capP.position.x = 22.5;
    p.add(stem, capP);
    p.position.set(0, sy * 11.8, -0.4);
    add(p, 'corona', [1, sy * 0.4, 0], 9, [0.22, 0.72]);
  }

  /* ---------- Brazalete integrado: eslabón central ancho cepillado y laterales pulidos ---------- */
  const clasp = opts.style.cierreGrabado ?? opts.style.firma;
  const pitch = 8.6;
  const path: [number, number][] = [
    [24.5, -1.4],
    [29.2, -4.4],
    [33.0, -9.6],
    [35.4, -18],
    [35.6, -27],
    [32.2, -37],
    [23.8, -45.2],
    [12.4, -50.2],
    [1.6, -51.6],
  ];
  const centerGeo = new RoundedBoxGeometry(13.4, pitch - 0.6, 3.4, 3, 0.8);
  const sideGeo = new RoundedBoxGeometry(4.2, pitch - 0.6, 3.0, 3, 0.8);
  const buildCzSide = (sign: 1 | -1, withClasp: boolean) => {
    const group = new Group();
    group.name = sign > 0 ? 'brazalete-12' : 'brazalete-6';
    const curve = new CatmullRomCurve3(path.map(([y, z]) => new Vector3(0, sign * y, z)), false, 'centripetal');
    const length = curve.getLength();
    const count = Math.floor((length - (withClasp ? 2 : 0.5)) / pitch);
    const centers = new InstancedMesh(centerGeo, satin(0.42), count);
    const sides = new InstancedMesh(sideGeo, polished.clone(), count * 2);
    const X = new Vector3(sign, 0, 0);
    const T = new Vector3();
    const Nn = new Vector3();
    const P = new Vector3();
    const basis = new Matrix4();
    const local = new Matrix4();
    const m = new Matrix4();
    const labelPoint = new Vector3();
    for (let i = 0; i < count; i++) {
      const u = Math.min(1, (pitch * (i + 0.5)) / length);
      curve.getPointAt(u, P);
      curve.getTangentAt(u, T);
      Nn.crossVectors(X, T).normalize();
      basis.makeBasis(X, T, Nn).setPosition(P);
      local.makeTranslation(0, 0, -BRACELET.thickness * 0.35);
      m.multiplyMatrices(basis, local);
      centers.setMatrixAt(i, m);
      for (const side of [-1, 1]) {
        local.makeTranslation(side * 8.9, 0, -BRACELET.thickness * 0.35 - 0.1);
        m.multiplyMatrices(basis, local);
        sides.setMatrixAt(i * 2 + (side > 0 ? 1 : 0), m);
      }
      if (i === 2) labelPoint.copy(P).addScaledVector(Nn, BRACELET.thickness);
    }
    for (const im of [centers, sides]) {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    }
    if (withClasp) {
      const tmp = buildBraceletSide(sign, true, clasp, an);
      const cg = tmp.group.children[tmp.group.children.length - 1];
      for (const c of tmp.group.children.slice(0, 2)) (c as InstancedMesh).geometry.dispose();
      cg.scale.x = 1.12;
      group.add(cg);
    }
    return { group, labelPoint };
  };
  const topSide = buildCzSide(1, false);
  add(topSide.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(topSide.group, 'brazalete', topSide.labelPoint.x, topSide.labelPoint.y, topSide.labelPoint.z);
  add(buildCzSide(-1, true).group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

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
      subLow.rotation.z = -(sec / 60) * TAU;
      subDay.rotation.z = dayPointerAngle(s.now.getDay()) - Math.PI / 2;
      if (s.reducedMotion) return;
      const steps = Math.floor(s.elapsed);
      motorRotor.rotation.z = steps * Math.PI;
      for (const r of chronoMotors) r.rotation.z = steps * 0.5;
      for (const { mesh, step } of wheels) mesh.rotation.z = steps * step;
    },
    dispose: () => disposeObject(root),
  };
}
