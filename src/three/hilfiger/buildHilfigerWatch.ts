import {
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
  PlaneGeometry,
  Shape,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { BEZEL, CROWN, DIAL, FLANGE, MOVEMENT } from '../dimensions';
import { brushedSteel, COLORS, gilt, lume, polishedSteel, redLacquer, ruby } from '../materials';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { buildCase, buildClosedCaseBack } from '../parts/case';
import { buildCrown, buildPushers } from '../parts/crownAndBracelet';
import { disposeObject, flatRing, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makeDateDiscTexture } from '../textures';
import { makeTagPlateTexture } from '../tag1500/textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import {
  TH_SUB,
  dateAngle,
  dayAngle,
  makeHilfigerBezelTexture,
  makeHilfigerCaseBackTexture,
  makeHilfigerDialTexture,
  makeHilfigerFlagTexture,
  makeHilfigerLeatherTexture,
  makeHilfigerNumeralsTexture,
  makeHilfigerSuedeTexture,
} from './textures';

const TAU = Math.PI * 2;
type XY = [number, number];

/* ---------- Utilidades de forma ---------- */

const ext = (shape: Shape, depth: number, bevel = 0.05) =>
  new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 32 });

function roundRect<T extends Path>(s: T, w: number, h: number, r: number): T {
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

/** Acero satinado claro para el calibre y los pequeños mecanismos. */
const satin = (rough = 0.34) =>
  new MeshPhysicalMaterial({ color: '#c6cbd2', metalness: 0.9, roughness: rough, envMapIntensity: 1.6, clearcoat: 0.2, clearcoatRoughness: 0.2 });
/** Aluminio anodizado rojo de los pulsadores. */
const redAnodized = () =>
  new MeshPhysicalMaterial({ color: '#c8262c', metalness: 0.85, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 1.5 });
const navyRubber = () => new MeshPhysicalMaterial({ color: '#16224d', metalness: 0.1, roughness: 0.55, clearcoat: 0.3 });

/* ---------- Correa de cuero ---------- */

const STRAP = { width: 19.0, endWidth: 16.8, thickness: 3.3, tile: 16 } as const;
const STRAP_PATH: XY[] = [
  [25.2, -1.8],
  [28.6, -2.9],
  [32.4, -5.6],
  [35.0, -10.2],
  [36.0, -16.4],
  [35.3, -22.8],
  [33.0, -28.4],
];

/**
 * Cinta de cuatro caras recorriendo una curva (y, z). Material 0: cara y cantos; material 1: reverso.
 * Mismo esquema que la correa del Poljot, con medidas propias.
 */
function strapGeometry(path: readonly XY[], sign: 1 | -1, n = 90) {
  const { width, endWidth, thickness, tile } = STRAP;
  const curve = new CatmullRomCurve3(path.map(([y, z]) => new Vector3(0, y * sign, z)));
  const len = curve.getLength();
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const corners: XY[] = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  const normalAt = (t: number) => {
    const tg = curve.getTangentAt(t);
    return new Vector3(0, -tg.z, tg.y).normalize().multiplyScalar(sign);
  };
  for (let face = 0; face < 4; face++) {
    const start = pos.length / 3;
    const [c0, c1] = [corners[face], corners[(face + 1) % 4]];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = curve.getPointAt(t);
      const nrm = normalAt(t);
      const hw = (width + (endWidth - width) * t) / 2;
      for (const [cx, cn] of [c0, c1]) {
        const v = p.clone().addScaledVector(nrm, (cn * thickness) / 2);
        v.x += cx * hw;
        pos.push(v.x, v.y, v.z);
        uv.push(face % 2 === 0 ? (cx + 1) / 2 : 0.02, face === 2 ? t : (t * len) / tile);
      }
      if (i < n) {
        const a = start + i * 2;
        index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  }
  const nEnd = normalAt(1);
  const end = curve.getPointAt(1);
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
  geo.addGroup(0, n * 12, 0);
  geo.addGroup(n * 12, n * 6, 1);
  geo.addGroup(n * 18, n * 6 + 6, 0);
  geo.computeVertexNormals();
  return { geo, curve, normalAt };
}

/**
 * Una mitad de la correa. Arriba (12): lleva hebilla de acero con la bandera, el pasador fijo con
 * parche de bandera y el pasador corredizo. Abajo (6): lleva los cinco agujeros con ojal.
 */
function buildStrapSide(sign: 1 | -1, buckled: boolean, an: number) {
  const group = new Group();
  group.name = 'correa';
  const leather = makeHilfigerLeatherTexture(an);
  const mat = new MeshPhysicalMaterial({
    color: '#ffffff',
    map: leather.map,
    bumpMap: leather.bump,
    bumpScale: 1.8,
    roughness: 0.5,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
    sheen: 0.25,
    sheenColor: '#d98a45',
    side: DoubleSide,
  });
  const suede = makeHilfigerSuedeTexture(
    buckled
      ? [
          { text: 'GENUINE LEATHER', v: 0.5, size: 70 },
          { text: '22', v: 0.78, size: 86 },
        ]
      : [
          { text: '1739', v: 0.17, size: 84 },
          { text: '', v: 0.36, size: 58, flag: true },
        ],
    an,
  );
  const innerMat = new MeshPhysicalMaterial({
    color: '#ffffff',
    map: suede.map,
    bumpMap: suede.bump,
    bumpScale: 1.4,
    roughness: 0.92,
    sheen: 0.35,
    sheenColor: '#e8cfa0',
    side: DoubleSide,
  });
  const path = buckled ? STRAP_PATH : [...STRAP_PATH, [28.0, -33.2] as XY];
  const { geo, curve, normalAt } = strapGeometry(path, sign);
  group.add(new Mesh(geo, [mat, innerMat]));

  const frame = (t: number) => {
    const tg = curve.getTangentAt(t);
    const nrm = normalAt(t);
    return { tg, nrm, p: curve.getPointAt(t), basis: new Matrix4().makeBasis(new Vector3(1, 0, 0), tg.clone(), nrm.clone()) };
  };
  const placeFlat = (obj: Object3D, t: number, lift: number, dx = 0) => {
    const f = frame(t);
    obj.quaternion.setFromRotationMatrix(f.basis);
    obj.position.copy(f.p).addScaledVector(f.nrm, STRAP.thickness / 2 + lift);
    obj.position.x += dx;
  };

  if (!buckled) {
    // Cinco agujeros con ojal; el borde de cuero se ve levemente remarcado
    const holeMat = new MeshPhysicalMaterial({ color: '#1a0d05', roughness: 0.9 });
    const rimMat = new MeshPhysicalMaterial({ color: '#5a2c10', roughness: 0.55, clearcoat: 0.3 });
    for (let k = 0; k < 5; k++) {
      const holder = new Group();
      holder.add(new Mesh(new CircleGeometry(0.62, 28), holeMat));
      const rim = new Mesh(new TorusGeometry(0.7, 0.1, 8, 28), rimMat);
      rim.position.z = 0.02;
      holder.add(rim);
      placeFlat(holder, 0.47 + k * 0.095, 0.03);
      group.add(holder);
    }
    return { group, labelPoint: curve.getPointAt(0.4) };
  }

  /* Hebilla de acero pulido con marco ancho y la bandera grabada en el travesaño */
  const f = frame(1);
  const buckle = new Group();
  const polished = polishedSteel();
  const outer = roundRect(new Shape(), 21.4, 7.2, 1.7);
  outer.holes.push(roundRect(new Path(), 18.8, 4.6, 1.0));
  const frameMesh = new Mesh(ext(outer, 1.0, 0.28), polished);
  frameMesh.position.z = -0.5;
  buckle.add(frameMesh);
  const tongue = new Mesh(new RoundedBoxGeometry(1.1, 8.2, 0.7, 2, 0.3), brushedSteel(0));
  tongue.position.set(0, 0.2, 0.55);
  const pivot = new Mesh(new CylinderGeometry(0.62, 0.62, 19.6, 24), polished);
  pivot.rotation.z = Math.PI / 2;
  pivot.position.set(0, -2.9, 0.1);
  buckle.add(tongue, pivot);
  const flagMat = new MeshPhysicalMaterial({
    map: makeHilfigerFlagTexture(an, '#5b6169'),
    transparent: true,
    alphaTest: 0.2,
    metalness: 0.6,
    roughness: 0.35,
  });
  const engraved = new Mesh(new PlaneGeometry(3.2, 2.1), flagMat);
  engraved.position.set(0, 2.9, 0.54);
  buckle.add(engraved);
  buckle.quaternion.setFromRotationMatrix(f.basis);
  buckle.position.copy(f.p).addScaledVector(f.tg, 3.2);
  group.add(buckle);

  /* Pasadores de cuero: uno fijo con parche de bandera y uno corredizo */
  const keeperShape = roundRect(new Shape(), STRAP.endWidth + 1.2, STRAP.thickness + 1.0, 0.7);
  keeperShape.holes.push(roundRect(new Path(), STRAP.endWidth + 0.1, STRAP.thickness + 0.05, 0.5));
  const keeperGeo = ext(keeperShape, 1.6, 0.08);
  keeperGeo.translate(0, 0, -0.8);
  const keeperMat = mat.clone();
  keeperMat.side = DoubleSide;
  const keeper = (t: number, patch: boolean) => {
    const g = new Group();
    g.add(new Mesh(keeperGeo, keeperMat));
    if (patch) {
      const tag = new Mesh(
        new PlaneGeometry(2.4, 1.6),
        new MeshPhysicalMaterial({ map: makeHilfigerFlagTexture(an), transparent: true, alphaTest: 0.2, roughness: 0.6 }),
      );
      tag.position.set(STRAP.endWidth / 2 - 1.8, STRAP.thickness / 2 + 0.52, 0);
      tag.rotation.x = -Math.PI / 2;
      g.add(tag);
    }
    const fr = frame(t);
    g.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(1, 0, 0), fr.nrm, fr.tg.clone().negate()));
    g.position.copy(fr.p);
    return g;
  };
  group.add(keeper(0.93, true), keeper(0.8, false));
  return { group, labelPoint: curve.getPointAt(0.45) };
}

/* ---------- Armado ---------- */

/**
 * Tommy Hilfiger multifunción de cuarzo, modelado según las fotos de la pieza: caja de acero de 44 mm,
 * bisel fijo con minutos grabados, esfera azul sunray con numerales en relieve y tres subesferas
 * (24 horas, día y fecha), pulsador rojo, correa de cuero granulado con hebilla de la bandera y un
 * calibre de cuarzo que se despieza en cinco capas.
 */
export function buildHilfigerWatch(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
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
  const polished = polishedSteel();
  const lumeMat = lume();

  /* ---------- Caja y tapa lisa grabada ---------- */
  const caseBody = buildCase();
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -18.6, -11.2, 0.4);

  const caseBack = buildClosedCaseBack('', opts.brand, an);
  const backMap = makeHilfigerCaseBackTexture(an);
  caseBack.traverse((o) => {
    if (o instanceof Mesh && o.geometry instanceof CircleGeometry && o.material instanceof MeshPhysicalMaterial && o.material.map) {
      o.material.map.dispose();
      o.material.map = backMap;
      o.material.bumpMap = backMap;
      o.material.bumpScale = 1.8;
      o.material.roughness = 0.3;
      o.material.envMapIntensity = 1.8;
    }
  });
  add(caseBack, 'caja', [0, 0, -1], 46, [0.08, 0.6]);

  /* ---------- Calibre de cuarzo multifunción en cinco capas ---------- */
  const { plateR } = MOVEMENT;
  const giltMat = gilt();
  const rubyMat = ruby();
  const copper = new MeshPhysicalMaterial({ color: '#b8692f', metalness: 1, roughness: 0.3, clearcoat: 0.6 });
  const subPos = [TH_SUB.h24, TH_SUB.day, TH_SUB.date];

  // 1 · Calendario: disco de fechas, rueda de horas y ruedas de mando de las subesferas
  const calendar = new Group();
  calendar.name = 'calendario';
  const dd = MOVEMENT.dateDisc;
  calendar.add(
    flatRing(dd.innerR, dd.outerR, dd.z, dd.z, new MeshPhysicalMaterial({ map: makeDateDiscTexture(dd.innerR / dd.outerR, an), roughness: 0.5 }), 160),
  );
  const hourWheel = new Mesh(gearGeometry(40, 2.9, 0.25), giltMat);
  hourWheel.position.z = -0.4;
  const cannon = zCyl(0.6, 1.4, polished, 24);
  cannon.position.z = -0.2;
  calendar.add(hourWheel, cannon);
  for (const s of subPos) {
    const w = new Mesh(gearGeometry(22, 1.5, 0.22, 3), giltMat);
    w.position.set(s.x, s.y, -0.4);
    const pin = zCyl(0.3, 1.3, polished, 16);
    pin.position.set(s.x, s.y, -0.2);
    calendar.add(w, pin);
  }
  add(calendar, 'movimiento', [0, 0, -1], 6, [0.42, 0.94]);

  // 2 · Platina con graneado, tija de corona y palanca de puesta en hora
  const plateGroup = new Group();
  plateGroup.name = 'platina';
  const plate = zCyl(plateR, 1.0, new MeshPhysicalMaterial({ color: '#d2d5da', metalness: 0.9, roughness: 0.38 }), 128);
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
  const lever = new Mesh(ext(roundRect(new Shape(), 4.2, 1.0, 0.45), 0.25, 0.04), polished);
  lever.rotation.z = 0.5;
  lever.position.set(10.8, 2.4, -2.95);
  plateGroup.add(plate, plateFace, stem, lever);
  for (const [x, y] of [[0, 0], [-3.6, 3.4], [-1.2, 6.6], [3.4, -2.6]]) {
    const j = zCyl(0.36, 0.18, rubyMat, 20);
    j.position.set(x, y, -2.7);
    plateGroup.add(j);
  }
  add(plateGroup, 'movimiento', [0, 0, -1], 13, [0.36, 0.9]);

  // 3 · Tren de engranajes y cuatro motores paso a paso (horas y minutos + una por subesfera)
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
  const magnetMat = new MeshPhysicalMaterial({ color: '#4a1717', metalness: 0.4, roughness: 0.35, clearcoat: 0.6 });
  const poleMat = new MeshPhysicalMaterial({ color: '#b9bcc2', metalness: 1, roughness: 0.3 });
  const motors: Group[] = [];
  const motor = (x: number, y: number, k = 1) => {
    const rotor = new Group();
    rotor.position.set(x, y, -3.05);
    rotor.add(zCyl(0.85 * k, 0.5, magnetMat, 32), new Mesh(new RoundedBoxGeometry(0.3, 1.7 * k, 0.52, 1, 0.08), poleMat));
    const stator = new Mesh(ext(roundRect(new Shape(), 5.2 * k, 1.8 * k, 0.8 * k), 0.22, 0.04), polished);
    stator.position.set(x, y, -3.55);
    train.add(rotor, stator);
    motors.push(rotor);
  };
  motor(-5.6, 7.6);
  for (const s of subPos) motor(s.x, s.y, 0.62);
  const bridgeShape = new Shape();
  bridgeShape.absarc(0, 0, plateR - 0.8, Math.PI * 0.95, Math.PI * 1.45, false);
  bridgeShape.absarc(0, 0, 5.4, Math.PI * 1.45, Math.PI * 0.95, true);
  const trainBridge = new Mesh(ext(bridgeShape, 0.35, 0.06), brushedSteel(0, 0));
  trainBridge.position.z = -3.75;
  train.add(trainBridge);
  add(train, 'movimiento', [0, 0, -1], 21, [0.3, 0.84]);
  anchor(train, 'movimiento', -5.6, 7.6, -3.2);

  // 4 · Circuito: placa verde, integrado, cristal de cuarzo y bobina de cobre con núcleo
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
  const coil = new Mesh(new CylinderGeometry(1.15, 1.15, 6.6, 48), copper);
  coil.rotation.z = Math.PI / 2 - 0.62;
  coil.position.set(-8.6, -3.4, -3.9);
  const core = new Mesh(new RoundedBoxGeometry(9.6, 1.0, 0.45, 2, 0.15), polished);
  core.rotation.z = -0.62;
  core.position.set(-8.6, -3.4, -3.3);
  for (let i = 0; i < 4; i++) {
    const track = new Mesh(new RoundedBoxGeometry(5.6, 0.14, 0.05), copper);
    track.rotation.z = 0.42;
    track.position.set(6.6 + i * 0.25, 2.9 + i * 0.75, -3.8);
    circuit.add(track);
  }
  circuit.add(board, chip, quartz, coil, core);
  add(circuit, 'movimiento', [0, 0, -1], 29, [0.24, 0.78]);

  // 5 · Pila con su fleje y tornillos de platina
  const cellGroup = new Group();
  cellGroup.name = 'pila';
  const cell = zCyl(5.6, 1.5, polished, 96);
  cell.position.set(5.0, -5.0, -4.5);
  const seat = new Mesh(new TorusGeometry(5.9, 0.35, 12, 96), new MeshPhysicalMaterial({ color: '#1b1c1f', roughness: 0.55 }));
  seat.position.set(5.0, -5.0, -4.2);
  const clip = new Mesh(new RoundedBoxGeometry(9.0, 1.6, 0.25, 2, 0.1), polished);
  clip.rotation.z = 0.8;
  clip.position.set(5.0, -5.0, -5.35);
  cellGroup.add(cell, seat, clip);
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

  /* ---------- Esfera azul sunray con numerales en relieve ---------- */
  const dial = new Group();
  dial.name = 'esfera';
  const face = new Mesh(
    new CircleGeometry(DIAL.radius, 160),
    new MeshPhysicalMaterial({ map: makeHilfigerDialTexture(an), metalness: 0.35, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 1.2 }),
  );
  face.position.z = DIAL.zFace;
  const edge = new Mesh(new CylinderGeometry(DIAL.radius, DIAL.radius, DIAL.thickness, 120, 1, true), polished);
  edge.rotation.x = Math.PI / 2;
  edge.position.z = DIAL.zFace - DIAL.thickness / 2;
  dial.add(face, edge);

  // Numerales: la silueta gris hace de espesor y la cara blanca luminosa va encima
  const numSide = new Mesh(
    new PlaneGeometry(DIAL.radius * 2, DIAL.radius * 2),
    new MeshPhysicalMaterial({ map: makeHilfigerNumeralsTexture(an, 'side'), transparent: true, alphaTest: 0.4, roughness: 0.4 }),
  );
  numSide.position.z = DIAL.zFace + 0.1;
  const numTopMap = makeHilfigerNumeralsTexture(an, 'top');
  const numTop = new Mesh(
    new PlaneGeometry(DIAL.radius * 2, DIAL.radius * 2),
    new MeshPhysicalMaterial({
      map: numTopMap,
      bumpMap: numTopMap,
      bumpScale: 1.4,
      emissive: '#dfe8ff',
      emissiveMap: numTopMap,
      emissiveIntensity: 0.1,
      transparent: true,
      alphaTest: 0.4,
      roughness: 0.3,
      clearcoat: 0.6,
    }),
  );
  numTop.position.z = DIAL.zFace + 0.3;
  dial.add(numSide, numTop);

  // Aros de acero aplicados alrededor de las subesferas y el arco fino interior
  for (const s of subPos) {
    const ring = new Mesh(new TorusGeometry(TH_SUB.r + 0.16, 0.1, 10, 64), polished);
    ring.position.set(s.x, s.y, DIAL.zFace + 0.1);
    dial.add(ring);
  }
  const arc = new Mesh(new TorusGeometry(9.75, 0.06, 8, 160), polished);
  arc.position.z = DIAL.zFace + 0.06;
  dial.add(arc);
  add(dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  anchor(dial, 'esfera', 7.4, -9.2, 1.0);

  // Rehaut azul oscuro entre la esfera y el bisel
  const flange = new Group();
  flange.add(
    flatRing(FLANGE.innerR, FLANGE.outerR, FLANGE.zInner, FLANGE.zOuter, new MeshPhysicalMaterial({ color: '#cdd2d9', metalness: 0.7, roughness: 0.35 }), 160),
  );
  add(flange, 'esfera', [0, 0, 1], 29, [0.12, 0.66]);

  /* ---------- Agujas: bastones luminosos con contorno de acero y segundero con cola roja ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  const baton = (len: number, w: number, tail: number) => {
    const g = new Group();
    const s = new Shape();
    s.moveTo(-w / 2, -tail);
    s.lineTo(w / 2, -tail);
    s.lineTo(w / 2, len - 1.6);
    s.lineTo(0, len);
    s.lineTo(-w / 2, len - 1.6);
    s.closePath();
    g.add(new Mesh(ext(s, 0.18, 0.05), polished));
    const l = new Shape();
    const iw = w * 0.56;
    l.moveTo(-iw / 2, 0.5);
    l.lineTo(iw / 2, 0.5);
    l.lineTo(iw / 2, len - 2.0);
    l.lineTo(0, len - 0.9);
    l.lineTo(-iw / 2, len - 2.0);
    l.closePath();
    const fill = new Mesh(ext(l, 0.06, 0), lumeMat);
    fill.position.z = 0.24;
    g.add(fill);
    return g;
  };
  const hour = baton(8.8, 1.9, 1.5);
  hour.position.z = DIAL.zFace + 0.8;
  const minute = baton(12.9, 1.6, 1.8);
  minute.position.z = DIAL.zFace + 1.1;
  const seconds = new Group();
  {
    const needle = new Shape();
    needle.moveTo(-0.14, -2.4);
    needle.lineTo(0.14, -2.4);
    needle.lineTo(0.07, 13.4);
    needle.lineTo(-0.07, 13.4);
    needle.closePath();
    seconds.add(new Mesh(ext(needle, 0.08, 0.03), polished));
    const tail = new Shape();
    tail.moveTo(-0.34, -4.4);
    tail.lineTo(0.34, -4.4);
    tail.lineTo(0.22, -1.0);
    tail.lineTo(-0.22, -1.0);
    tail.closePath();
    const red = new Mesh(ext(tail, 0.1, 0.03), redLacquer());
    red.position.z = 0.02;
    seconds.add(red);
    const hub = zCyl(0.5, 0.12, redLacquer(), 24);
    hub.position.y = -3.9;
    seconds.add(hub);
  }
  seconds.position.z = DIAL.zFace + 1.4;
  const cap = zCyl(0.78, 0.4, polished, 32);
  cap.position.z = DIAL.zFace + 1.6;
  const capDot = zCyl(0.3, 0.1, redLacquer(), 16);
  capDot.position.z = DIAL.zFace + 1.84;
  hands.add(hour, minute, seconds, cap, capDot);

  // Agujas de las subesferas: giran sobre su propio centro
  const subHand = (p: { x: number; y: number }, len: number, tipRed: boolean) => {
    const holder = new Group();
    holder.position.set(p.x, p.y, DIAL.zFace + 0.5);
    const s = new Shape();
    s.moveTo(-0.17, -0.9);
    s.lineTo(0.17, -0.9);
    s.lineTo(0.08, len);
    s.lineTo(-0.08, len);
    s.closePath();
    const body = new Mesh(ext(s, 0.06, 0.02), satin(0.25));
    const tip = new Mesh(ext(roundRect(new Shape(), 0.2, 0.9, 0.08), 0.05, 0), tipRed ? redLacquer() : lumeMat);
    tip.position.set(0, len - 0.55, 0.1);
    const hubS = zCyl(0.3, 0.14, satin(0.25), 20);
    hubS.position.z = 0.04;
    holder.add(body, tip, hubS);
    hands.add(holder);
    return holder;
  };
  const hand24 = subHand(TH_SUB.h24, 2.5, false);
  const handDay = subHand(TH_SUB.day, 2.4, false);
  const handDate = subHand(TH_SUB.date, 2.6, true);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

  /* ---------- Bisel fijo de acero cepillado con los minutos grabados ---------- */
  const bezel = new Group();
  bezel.name = 'bisel';
  const top = BEZEL.zTop;
  const faceR = BEZEL.outerR;
  const bezelMap = makeHilfigerBezelTexture(BEZEL.innerR / faceR, an);
  bezel.add(
    lathe([[BEZEL.innerR, BEZEL.zBase], [BEZEL.innerR, top - 0.25], [BEZEL.innerR + 0.4, top]], polished),
    flatRing(
      BEZEL.innerR + 0.4,
      faceR,
      top,
      top,
      new MeshPhysicalMaterial({ map: bezelMap, bumpMap: bezelMap, bumpScale: 2.4, metalness: 0.9, roughness: 0.3, clearcoat: 0.3, envMapIntensity: 1.4 }),
      256,
    ),
    lathe([[faceR, top], [21.65, top - 0.28], [21.65, 2.8]], brushedSteel(Math.PI / 2)),
  );
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -13.2, 13.2, 4.3);

  /* ---------- Cristal ---------- */
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

  /* ---------- Corona con aro azul y bandera, y pulsadores (el de las 2, rojo) ---------- */
  const crown = buildCrown();
  const dots: Object3D[] = [];
  crown.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshPhysicalMaterial && o.material.color.equals(COLORS.red)) dots.push(o);
  });
  for (const o of dots) o.removeFromParent();
  const ring = new Mesh(new CylinderGeometry(3.07, 3.07, 0.8, 64), navyRubber());
  ring.rotation.z = Math.PI / 2;
  ring.position.x = CROWN.crown.from + 0.45;
  const crownFlag = new Mesh(
    new PlaneGeometry(2.8, 1.9),
    new MeshPhysicalMaterial({ map: makeHilfigerFlagTexture(an, '#5b6169'), transparent: true, alphaTest: 0.2, metalness: 0.7, roughness: 0.3 }),
  );
  crownFlag.rotation.y = Math.PI / 2;
  crownFlag.rotation.x = Math.PI / 2;
  crownFlag.position.x = CROWN.crown.to + 0.03;
  crown.add(ring, crownFlag);
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', CROWN.crown.to + 0.4, 0, 0);
  buildPushers().forEach(({ group, angle }, i) => {
    if (i === 0) {
      const red = redAnodized();
      group.traverse((o) => {
        if (o instanceof Mesh) o.material = red;
      });
    }
    add(group, 'corona', [Math.cos(angle), Math.sin(angle), 0], 9, [0.22, 0.72]);
  });

  /* ---------- Correa de cuero: cada mitad se abre hacia su lado ---------- */
  const topSide = buildStrapSide(1, true, an);
  add(topSide.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(topSide.group, 'brazalete', topSide.labelPoint.x, topSide.labelPoint.y, topSide.labelPoint.z);
  add(buildStrapSide(-1, false, an).group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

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
      hand24.rotation.z = -((s.now.getHours() + m / 60) / 24) * TAU;
      handDay.rotation.z = -dayAngle(s.now.getDay());
      handDate.rotation.z = -dateAngle(s.now.getDate());
      if (s.reducedMotion) return;
      const steps = Math.floor(s.elapsed);
      motors[0].rotation.z = steps * Math.PI;
      for (const { mesh, step } of wheels) mesh.rotation.z = steps * step;
    },
    dispose: () => disposeObject(root),
  };
}
