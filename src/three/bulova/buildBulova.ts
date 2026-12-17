import {
  BufferGeometry,
  CanvasTexture,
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
  SRGBColorSpace,
  Shape,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { BEZEL, CROWN, DIAL, FLANGE, MOVEMENT } from '../dimensions';
import { brushedSteel, gilt, polishedSteel, ruby, withMetal } from '../materials';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { buildCase, buildClosedCaseBack } from '../parts/case';
import { buildCrown } from '../parts/crownAndBracelet';
import { disposeObject, flatRing, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { canvas, makeDateDiscTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { makeTagPlateTexture } from '../tag1500/textures';
import {
  BU_DATE,
  BU_SUB,
  makeBulovaBezelTexture,
  makeBulovaCaseBackTexture,
  makeBulovaCrownTexture,
  makeBulovaDialTexture,
  makeBulovaLeatherTexture,
} from './textures';

const TAU = Math.PI * 2;

/* ---------- Materiales propios ---------- */

/** Material luminiscente: blanco verdoso mate con un brillo propio leve. */
const tritium = () =>
  new MeshPhysicalMaterial({ color: '#e6ead6', roughness: 0.5, metalness: 0, emissive: '#b9c79a', emissiveIntensity: 0.14 });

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
const rrShape = (w: number, h: number, r: number) => rrPath(new Shape(), w, h, r);
const zCyl = (r: number, h: number, mat: Material, seg = 48) => {
  const m = new Mesh(new CylinderGeometry(r, r, h, seg), mat);
  m.rotation.x = Math.PI / 2;
  return m;
};

type XY = [number, number];

function rrPath<T extends Path>(p: T, w: number, h: number, r: number): T {
  p.moveTo(-w / 2 + r, -h / 2);
  p.lineTo(w / 2 - r, -h / 2);
  p.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  p.lineTo(w / 2, h / 2 - r);
  p.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  p.lineTo(-w / 2 + r, h / 2);
  p.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  p.lineTo(-w / 2, -h / 2 + r);
  p.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return p;
}

/* ---------- Correa de cuero con doble pespunte ---------- */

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

/** Cinta de cuatro caras recorriendo una curva (y, z). Material 0: cara y cantos; material 1: reverso. */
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

/** Una mitad de la correa. Arriba (12): hebilla de acero con BULOVA y pasadores. Abajo (6): agujeros con ojal. */
function buildStrapSide(sign: 1 | -1, buckled: boolean, an: number) {
  const group = new Group();
  group.name = 'correa';
  const leather = makeBulovaLeatherTexture(an);
  const mat = new MeshPhysicalMaterial({
    color: '#ffffff',
    map: leather.map,
    bumpMap: leather.bump,
    bumpScale: 1.8,
    roughness: 0.5,
    clearcoat: 0.3,
    clearcoatRoughness: 0.35,
    sheen: 0.25,
    sheenColor: '#d98a45',
    side: DoubleSide,
  });
  const innerMat = new MeshPhysicalMaterial({ color: '#8a5a30', bumpMap: leather.bump, bumpScale: 0.8, roughness: 0.85, side: DoubleSide });
  const path = buckled ? STRAP_PATH : [...STRAP_PATH, [28.0, -33.2] as XY];
  const { geo, curve, normalAt } = strapGeometry(path, sign);
  group.add(new Mesh(geo, [mat, innerMat]));

  const frame = (t: number) => {
    const tg = curve.getTangentAt(t);
    const nrm = normalAt(t);
    return { tg, nrm, p: curve.getPointAt(t), basis: new Matrix4().makeBasis(new Vector3(1, 0, 0), tg.clone(), nrm.clone()) };
  };
  const placeFlat = (obj: Object3D, t: number, lift: number) => {
    const f = frame(t);
    obj.quaternion.setFromRotationMatrix(f.basis);
    obj.position.copy(f.p).addScaledVector(f.nrm, STRAP.thickness / 2 + lift);
  };

  if (!buckled) {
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

  /* Hebilla de acero cepillado de esquinas redondeadas, con BULOVA en el travesaño */
  const f = frame(1);
  const buckle = new Group();
  const brushed = brushedSteel(0);
  const outer = rrPath(new Shape(), 21.4, 7.0, 1.6);
  outer.holes.push(rrPath(new Path(), 18.8, 4.5, 0.9));
  const frameMesh = new Mesh(ext(outer, 1.0, 0.28), brushed);
  frameMesh.position.z = -0.5;
  buckle.add(frameMesh);
  const tongue = new Mesh(new RoundedBoxGeometry(1.1, 8.0, 0.7, 2, 0.3), polishedSteel());
  tongue.position.set(0, 0.2, 0.55);
  const pivot = new Mesh(new CylinderGeometry(0.62, 0.62, 19.6, 24), polishedSteel());
  pivot.rotation.z = Math.PI / 2;
  pivot.position.set(0, -2.8, 0.1);
  buckle.add(tongue, pivot);
  const [tc, tctx] = canvas(512);
  tctx.clearRect(0, 0, 512, 512);
  tctx.fillStyle = '#2b2e34';
  tctx.font = '700 70px "Bodoni Moda", Georgia, serif';
  tctx.textAlign = 'center';
  tctx.textBaseline = 'middle';
  tctx.fillText('BULOVA', 256, 256);
  const nameTex = (() => {
    const t = new CanvasTexture(tc);
    t.colorSpace = SRGBColorSpace;
    return t;
  })();
  const engraved = new Mesh(new PlaneGeometry(7, 7), new MeshPhysicalMaterial({ map: nameTex, transparent: true, alphaTest: 0.2, metalness: 0.6, roughness: 0.4 }));
  engraved.position.set(0, 2.75, 0.54);
  buckle.add(engraved);
  buckle.quaternion.setFromRotationMatrix(f.basis);
  buckle.position.copy(f.p).addScaledVector(f.tg, 3.2);
  group.add(buckle);

  /* Pasadores de cuero: uno fijo y uno corredizo */
  const keeperShape = rrPath(new Shape(), STRAP.endWidth + 1.2, STRAP.thickness + 1.0, 0.7);
  keeperShape.holes.push(rrPath(new Path(), STRAP.endWidth + 0.1, STRAP.thickness + 0.05, 0.5));
  const keeperGeo = ext(keeperShape, 1.6, 0.08);
  keeperGeo.translate(0, 0, -0.8);
  const keeperMat = mat.clone();
  keeperMat.side = DoubleSide;
  const keeper = (t: number) => {
    const g = new Group();
    g.add(new Mesh(keeperGeo, keeperMat));
    const fr = frame(t);
    g.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(1, 0, 0), fr.nrm, fr.tg.clone().negate()));
    g.position.copy(fr.p);
    return g;
  };
  group.add(keeper(0.93), keeper(0.8));
  return { group, labelPoint: curve.getPointAt(0.45) };
}

/**
 * Bulova Chronograph 262 kHz (Lunar Pilot), modelado según las fotos de la pieza: caja de acero granallado con
 * protector lateral, bisel con escala TACHYMETER, esfera negra con tres subesferas, corona con el diapasón,
 * pulsadores anchos, correa de cuero con doble pespunte y un calibre de alta frecuencia en seis capas.
 */
export function buildBulova(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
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
  const guardBlock = new Mesh(new RoundedBoxGeometry(2.6, 17.0, 6.6, 4, 1.2), satin(0.42));
  guardBlock.position.set(21.0, 0, -1.4);
  caseBody.add(guardBlock);
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -18.6, -11.2, 0.4);

  const caseBack = steel(() => buildClosedCaseBack('', opts.brand, an));
  const backMap = makeBulovaCaseBackTexture(an);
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

  // 1b · Cronógrafo: ruedas de puesta a cero con levas de corazón y martillo
  const chrono = new Group();
  chrono.name = 'cronografo';
  const heart = () => {
    const h = new Shape();
    h.moveTo(0, -1.1);
    h.bezierCurveTo(1.5, -0.4, 1.4, 1.3, 0, 1.0);
    h.bezierCurveTo(-1.4, 1.3, -1.5, -0.4, 0, -1.1);
    return h;
  };
  const chronoWheels: Mesh[] = [];
  for (const p of [BU_SUB.left, BU_SUB.right, BU_SUB.bottom]) {
    const wheel = new Mesh(gearGeometry(36, 2.7, 0.28), giltMat);
    wheel.position.set(p.x, p.y, -1.1);
    const cam = new Mesh(ext(heart(), 0.3, 0.03), polished);
    cam.position.set(p.x, p.y, -0.8);
    const arbor = zCyl(0.28, 1.1, polished, 16);
    arbor.position.set(p.x, p.y, -0.9);
    chrono.add(wheel, cam, arbor);
    chronoWheels.push(wheel);
  }
  const hammer = new Mesh(ext(rrShape(17.0, 0.9, 0.35), 0.3, 0.03), polished);
  hammer.position.set(0, -3.4, -1.45);
  hammer.rotation.z = -0.08;
  const hammerPivot = zCyl(0.55, 0.5, polished, 20);
  hammerPivot.position.set(-9.2, -3.4, -1.45);
  const spring = new Mesh(new TorusGeometry(0.9, 0.09, 8, 40), gilt());
  spring.position.set(-9.2, -3.4, -1.65);
  chrono.add(hammer, hammerPivot, spring);
  add(chrono, 'movimiento', [0, 0, -1], 9, [0.4, 0.92]);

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
  for (const p of [BU_SUB.left, BU_SUB.right, BU_SUB.bottom]) {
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
  // Resonador de 262 kHz: diapasón de cuarzo dorado sobre su base metálica
  const quartz = new Group();
  const forkShape = new Shape();
  forkShape.moveTo(-1.3, -3);
  forkShape.lineTo(1.3, -3);
  forkShape.lineTo(1.3, 3);
  forkShape.lineTo(0.45, 3);
  forkShape.lineTo(0.45, -1.8);
  forkShape.lineTo(-0.45, -1.8);
  forkShape.lineTo(-0.45, 3);
  forkShape.lineTo(-1.3, 3);
  forkShape.closePath();
  const fork = new Mesh(ext(forkShape, 0.5, 0.05), giltMat);
  fork.position.z = 0.35;
  const forkBase = new Mesh(new RoundedBoxGeometry(4.4, 7.4, 0.5, 2, 0.2), polished);
  quartz.add(forkBase, fork);
  quartz.rotation.z = 0.42;
  quartz.position.set(4.0, 9.6, -3.7);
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

  /* ---------- Esfera negra mate con índices luminosos ---------- */
  const dial = new Group();
  dial.name = 'esfera';
  const faceMat = new MeshPhysicalMaterial({
    map: makeBulovaDialTexture(opts.date ?? new Date(), an),
    metalness: 0.15,
    roughness: 0.62,
    clearcoat: 0.12,
    clearcoatRoughness: 0.4,
  });
  const face = new Mesh(new CircleGeometry(DIAL.radius, 160), faceMat);
  face.position.z = DIAL.zFace;
  const edge = new Mesh(new CylinderGeometry(DIAL.radius, DIAL.radius, DIAL.thickness, 120, 1, true), polished);
  edge.rotation.x = Math.PI / 2;
  edge.position.z = DIAL.zFace - DIAL.thickness / 2;
  dial.add(face, edge);

  // Índices bastón aplicados (acero con relleno luminoso); doble a las 12 y cuadrados a las 3, 6 y 9
  const addBar = (cx: number, cy: number, angle: number, w: number, l: number) => {
    const holder = new Group();
    holder.rotation.z = -angle;
    holder.position.set(cx, cy, 0);
    const base = new Mesh(ext(roundRect(w, l, 0.15), 0.34, 0.06), satin(0.3));
    base.position.z = DIAL.zFace;
    const fill = new Mesh(ext(roundRect(w * 0.62, l * 0.82, 0.1), 0.08, 0.02), lumeMat);
    fill.position.z = DIAL.zFace + 0.4;
    holder.add(base, fill);
    dial.add(holder);
  };
  for (const h of [1, 2, 4, 5, 7, 8, 10, 11]) {
    const a = (h / 12) * TAU;
    addBar(Math.sin(a) * 12.3, Math.cos(a) * 12.3, a, 1.05, 3.4);
  }
  for (const d of [-0.85, 0.85]) addBar(d, 12.4, 0, 0.9, 3.6);
  for (const [x, y] of [[13.3, 0.1], [-13.3, 0.1], [0, -13.3]]) addBar(x, y, 0, 1.25, 1.25);
  // Aro fino de acero alrededor de cada subesfera
  for (const p of [BU_SUB.left, BU_SUB.right, BU_SUB.bottom]) {
    const ring = new Mesh(new TorusGeometry(BU_SUB.r + 0.12, 0.09, 10, 64), satin(0.3));
    ring.position.set(p.x, p.y, DIAL.zFace + 0.06);
    dial.add(ring);
  }
  // Marco del fechador
  for (const [x, y, bw, bh] of [
    [BU_DATE.x, BU_DATE.y + BU_DATE.height / 2 + 0.1, BU_DATE.width + 0.4, 0.2],
    [BU_DATE.x, BU_DATE.y - BU_DATE.height / 2 - 0.1, BU_DATE.width + 0.4, 0.2],
    [BU_DATE.x - BU_DATE.width / 2 - 0.1, BU_DATE.y, 0.2, BU_DATE.height],
    [BU_DATE.x + BU_DATE.width / 2 + 0.1, BU_DATE.y, 0.2, BU_DATE.height],
  ] as const) {
    const bar = new Mesh(new RoundedBoxGeometry(bw, bh, 0.2, 2, 0.05), satin(0.3));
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

/* ---------- Agujas bastón con relleno luminoso, cronógrafo central y subagujas ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  const sword = (len: number, w: number, tail: number) => {
    const g = new Group();
    const body = new Shape();
    body.moveTo(-w / 2, -tail);
    body.lineTo(w / 2, -tail);
    body.lineTo(w / 2, len - 1.4);
    body.lineTo(0, len);
    body.lineTo(-w / 2, len - 1.4);
    body.closePath();
    g.add(new Mesh(ext(body, 0.16, 0.05), satin(0.28)));
    const l = new Shape();
    const iw = w * 0.56;
    l.moveTo(-iw / 2, 1.0);
    l.lineTo(iw / 2, 1.0);
    l.lineTo(iw / 2, len - 2.0);
    l.lineTo(0, len - 1.1);
    l.lineTo(-iw / 2, len - 2.0);
    l.closePath();
    const fill = new Mesh(ext(l, 0.06, 0), lumeMat);
    fill.position.z = 0.22;
    g.add(fill);
    return g;
  };
  const hour = sword(8.6, 1.9, 1.6);
  hour.position.z = DIAL.zFace + 0.55;
  const minute = sword(12.8, 1.6, 1.8);
  minute.position.z = DIAL.zFace + 0.85;
  // Aguja central del cronógrafo, detenida en las 12: flecha luminosa arriba y cola ancha abajo
  const seconds = new Group();
  {
    const s2 = new Shape();
    s2.moveTo(-0.12, -4.8);
    s2.lineTo(0.12, -4.8);
    s2.lineTo(0.08, 13.0);
    s2.lineTo(-0.08, 13.0);
    s2.closePath();
    seconds.add(new Mesh(ext(s2, 0.08, 0.03), satin(0.25)));
    const arrow = new Shape();
    arrow.moveTo(0, 13.0);
    arrow.lineTo(0.75, 10.2);
    arrow.lineTo(-0.75, 10.2);
    arrow.closePath();
    const arrowMesh = new Mesh(ext(arrow, 0.06, 0), lumeMat);
    arrowMesh.position.z = 0.12;
    const tail = new Mesh(ext(roundRect(1.0, 4.4, 0.2), 0.08, 0.02), lumeMat);
    tail.position.set(0, -2.6, 0.12);
    seconds.add(arrowMesh, tail);
  }
  seconds.position.z = DIAL.zFace + 1.12;
  const cap = zCyl(0.8, 0.4, satin(0.25), 32);
  cap.position.z = DIAL.zFace + 1.32;
  hands.add(hour, minute, seconds, cap);
  // Subagujas: crono a las 9 y a las 3 (en cero) y segundero pequeño a las 6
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
  subHand(BU_SUB.left, 3.3);
  subHand(BU_SUB.right, 3.3);
  const subBottom = subHand(BU_SUB.bottom, 3.2);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

/* ---------- Bisel de acero con la escala TACHYMETER sobre banda negra ---------- */
  const bezel = new Group();
  bezel.name = 'bisel';
  const top = BEZEL.zTop;
  bezel.add(
    lathe([[BEZEL.innerR, BEZEL.zBase], [BEZEL.innerR, top - 0.2], [BEZEL.innerR + 0.35, top]], polished),
    flatRing(
      BEZEL.innerR + 0.35,
      BEZEL.outerR,
      top,
      top,
      new MeshPhysicalMaterial({ map: makeBulovaBezelTexture(BEZEL.innerR, BEZEL.outerR, an), metalness: 0.75, roughness: 0.32, clearcoat: 0.35, envMapIntensity: 1.4 }),
      256,
    ),
    lathe([[BEZEL.outerR, top], [21.6, top - 0.4], [21.6, 2.6], [BEZEL.innerR, BEZEL.zBase]], steel(() => brushedSteel(Math.PI / 2))),
  );
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -13.2, 13.2, 4.3);

    /* ---------- Cristal de zafiro ---------- */
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

/* ---------- Corona moleteada con el diapasón y pulsadores anchos ---------- */
  const crown = steel(buildCrown);
  const red: Object3D[] = [];
  crown.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshPhysicalMaterial && o.material.color.r > 0.6 && o.material.color.g < 0.3) red.push(o);
  });
  for (const o of red) o.removeFromParent();
  const emblem = new Mesh(
    new CircleGeometry(2.5, 40),
    new MeshPhysicalMaterial({ map: makeBulovaCrownTexture(an), metalness: 0.85, roughness: 0.32, clearcoat: 0.3 }),
  );
  emblem.rotation.y = Math.PI / 2;
  emblem.position.x = CROWN.crown.to + 0.03;
  crown.add(emblem);
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', CROWN.crown.to + 0.4, 0, 0);
  for (const a of [Math.PI / 6, -Math.PI / 6]) {
    const p = new Group();
    p.rotation.z = a - Math.PI / 2;
    const stem = new Mesh(new CylinderGeometry(1.1, 1.1, 3.0, 24), polished);
    stem.position.y = 21.0;
    const slab = new Mesh(new RoundedBoxGeometry(2.5, 6.4, 1.9, 4, 0.8), satin(0.18));
    slab.position.y = 24.2;
    p.add(stem, slab);
    p.position.z = -0.6;
    add(p, 'corona', [Math.cos(a), Math.sin(a), 0], 9, [0.22, 0.72]);
  }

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
      subBottom.rotation.z = -(sec / 60) * TAU;
      if (s.reducedMotion) return;
      const steps = Math.floor(s.elapsed);
      motorRotor.rotation.z = steps * Math.PI;
      for (const r of chronoMotors) r.rotation.z = steps * 0.5;
      for (const w of chronoWheels) w.rotation.z = 0;
      for (const { mesh, step } of wheels) mesh.rotation.z = steps * step;
    },
    dispose: () => disposeObject(root),
  };
}
