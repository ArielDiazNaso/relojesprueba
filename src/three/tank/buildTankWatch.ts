import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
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
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three';
import type { PartId } from '../../config/watch';
import { brushedSteel, gilt, polishedSteel, ruby, sapphire, withMetal } from '../materials';
import { disposeObject, gearGeometry, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makeCotesTexture, makePerlageTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { TANK } from './dimensions';
import {
  makeCaseBackInsideTexture,
  makeCaseBackTexture,
  makeEngravedTexture,
  makeEngravingTexture,
  makeLeatherTexture,
  makeTankDialTexture,
} from './textures';

/** El Tank es más chico que el cronógrafo de 43 mm: se agranda para ocupar el mismo encuadre. */
const FRAME_SCALE = 1.12;
const TAU = Math.PI * 2;

/* ---------- Formas ---------- */

function roundRect<T extends Path>(p: T, cx: number, cy: number, hw: number, hh: number, r: number): T {
  p.moveTo(cx - hw + r, cy - hh);
  p.lineTo(cx + hw - r, cy - hh);
  p.quadraticCurveTo(cx + hw, cy - hh, cx + hw, cy - hh + r);
  p.lineTo(cx + hw, cy + hh - r);
  p.quadraticCurveTo(cx + hw, cy + hh, cx + hw - r, cy + hh);
  p.lineTo(cx - hw + r, cy + hh);
  p.quadraticCurveTo(cx - hw, cy + hh, cx - hw, cy + hh - r);
  p.lineTo(cx - hw, cy - hh + r);
  p.quadraticCurveTo(cx - hw, cy - hh, cx - hw + r, cy - hh);
  return p;
}

/** Marco rectangular redondeado. Las medidas son las finales: el chaflán se descuenta solo. */
function frame(hw: number, hh: number, r: number, holeHw: number, holeHh: number, holeR: number, b: number): Shape {
  const s = roundRect(new Shape(), 0, 0, hw - b, hh - b, Math.max(0.05, r - b));
  s.holes.push(roundRect(new Path(), 0, 0, holeHw + b, holeHh + b, holeR + b));
  return s;
}

/** Extruye una forma entre z0 y z1 con aristas suavizadas (chaflán b). */
function extrude(shapes: Shape | Shape[], z0: number, z1: number, b: number, material: Material): Mesh {
  const geo = new ExtrudeGeometry(shapes, {
    depth: Math.max(0.01, z1 - z0 - 2 * b),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.translate(0, 0, z0 + b);
  return new Mesh(geo, material);
}

function capsule(ax: number, ay: number, bx: number, by: number, r: number): Shape {
  const a = Math.atan2(by - ay, bx - ax);
  const s = new Shape();
  s.absarc(bx, by, r, a - Math.PI / 2, a + Math.PI / 2, false);
  s.absarc(ax, ay, r, a + Math.PI / 2, a + (3 * Math.PI) / 2, false);
  s.closePath();
  return s;
}

/** Cilindro a lo largo de X, entre x0 y x1. */
function barX(x0: number, x1: number, r: number, y: number, z: number, material: Material, segments = 24): Mesh {
  const m = new Mesh(new CylinderGeometry(r, r, x1 - x0, segments), material);
  m.rotation.z = -Math.PI / 2;
  m.position.set((x0 + x1) / 2, y, z);
  return m;
}

/* ---------- Piezas ---------- */

function buildCase(maxAnisotropy: number): Group {
  const g = new Group();
  g.name = 'caja';
  const { rail, body } = TANK;
  const railMat = brushedSteel(Math.PI / 2);
  const engraved = makeEngravedTexture(maxAnisotropy);
  engraved.repeat.set(2, 1);
  const engravedMat = new MeshPhysicalMaterial({ map: engraved, bumpMap: engraved, bumpScale: 1.2, metalness: 1, roughness: 0.4 });
  const cx = (rail.xIn + rail.xOut) / 2;
  const hw = (rail.xOut - rail.xIn) / 2;
  const b = 0.32;
  for (const sign of [1, -1]) {
    const shape = roundRect(new Shape(), sign * cx, 0, hw - b, rail.yEnd - b, rail.round - b);
    g.add(extrude(shape, rail.zBack, rail.zFront, b, railMat));
    // Grabado lateral sobre la cara externa de cada barra
    const panel = new Mesh(new PlaneGeometry(2 * (body.hh - 0.6), rail.zFront - rail.zBack - 2 * b - 0.3), engravedMat);
    panel.rotation.set(0, (sign * Math.PI) / 2, Math.PI / 2);
    panel.position.set(sign * (rail.xOut + 0.004), 0, (rail.zFront + rail.zBack) / 2);
    g.add(panel);
  }
  g.add(extrude(frame(body.hw, body.hh, 1.2, body.holeHw, body.holeHh, 0.8, 0.2), body.zBack, body.zFront, 0.2, brushedSteel()));
  // Pasadores de la correa entre las asas
  const pin = new MeshPhysicalMaterial({ color: '#b9bcc0', metalness: 1, roughness: 0.3 });
  for (const sign of [1, -1]) g.add(barX(-rail.xIn - 0.1, rail.xIn + 0.1, 0.42, sign * TANK.springBarY, -1.1, pin));
  return g;
}

/**
 * Tapa trasera con bisagra a las 12. El grupo tiene el pivote en el eje de la bisagra,
 * así al despiezar la tapa se abre hacia arriba, como en la pieza real.
 */
function buildCaseBack(maxAnisotropy: number): Group {
  const g = new Group();
  g.name = 'fondo';
  const { w, h, zBack, zFront, hingeY } = TANK.back;
  const zMid = (zBack + zFront) / 2;
  g.position.set(0, hingeY, zMid);
  const lid = new Group();
  lid.position.set(0, -hingeY, -zMid);
  g.add(lid);
  lid.add(extrude(roundRect(new Shape(), 0, 0, w / 2 - 0.2, h / 2 - 0.2, 1.4), zBack, zFront, 0.2, brushedSteel()));
  const pw = w - 1.6;
  const ph = h - 1.6;
  // Afuera: oro cepillado con la numeración
  const outside = new Mesh(
    new PlaneGeometry(pw, ph),
    new MeshPhysicalMaterial({ map: makeCaseBackTexture(['71808', '1124', 'ROLLED GOLD'], maxAnisotropy), metalness: 1, roughness: 0.42 }),
  );
  outside.position.z = zBack - 0.003;
  outside.rotation.y = Math.PI;
  lid.add(outside);
  // Adentro: oro envejecido con el grabado de la caja en bajo relieve
  const inner = makeCaseBackInsideTexture(pw, ph, maxAnisotropy);
  const inside = new Mesh(
    new PlaneGeometry(pw, ph),
    new MeshPhysicalMaterial({ map: inner.map, bumpMap: inner.bump, bumpScale: 1.2, metalness: 0.7, roughness: 0.5 }),
  );
  inside.position.z = zFront + 0.003;
  // Girada 180°: se lee derecha con la tapa abierta hacia arriba, como en la pieza
  inside.rotation.z = Math.PI;
  lid.add(inside);
  // Bisagra superior: tres nudillos
  const hinge = polishedSteel();
  for (const x of [-6.2, 0, 6.2]) lid.add(barX(x - 1.9, x + 1.9, 0.5, hingeY, zMid, hinge));
  return g;
}

function buildBezel(): Group {
  const g = new Group();
  g.name = 'bisel';
  const { hw, hh, openHw, openHh, zBase, zTop } = TANK.bezel;
  g.add(extrude(frame(hw, hh, 1.0, openHw, openHh, 0.9, 0.22), zBase, zTop, 0.22, polishedSteel()));
  // Escalón interior pulido que baja hacia el cristal: da el filo de luz de un marco torneado
  g.add(extrude(frame(openHw + 0.5, openHh + 0.5, 1.15, openHw, openHh, 0.9, 0.08), zTop - 0.05, zTop + 0.12, 0.08, polishedSteel()));
  return g;
}

function buildCrystal(): Mesh {
  const { hw, hh, z, dome } = TANK.crystal;
  const geo = new PlaneGeometry(hw * 2, hh * 2, 28, 36);
  const pos = geo.attributes.position;
  // Abombado sobre todo de lado a lado, como los cristales de época
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / hw;
    const y = pos.getY(i) / hh;
    pos.setZ(i, dome * (1 - x * x) * (1 - 0.35 * y * y));
  }
  geo.computeVertexNormals();
  const m = new Mesh(geo, sapphire());
  m.position.z = z;
  m.name = 'cristal';
  return m;
}

function buildCrown(): Group {
  const g = new Group();
  g.name = 'corona';
  const { x, z, stemTo, to, r } = TANK.crown;
  g.add(barX(x - 0.3, stemTo, 0.55, 0, z, polishedSteel()));
  const geo = new CylinderGeometry(r, r, to - stemTo, 96, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    const k = 1 - 0.06 * (0.5 + 0.5 * Math.cos(a * 22));
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  const crown = new Mesh(geo, polishedSteel());
  crown.rotation.z = -Math.PI / 2;
  crown.position.set((stemTo + to) / 2, 0, z);
  g.add(crown);
  // Cabujón pulido en la punta de la corona, como en los Tank de época
  const cab = new Mesh(new SphereGeometry(r * 0.62, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), polishedSteel());
  cab.rotation.z = -Math.PI / 2;
  cab.scale.set(1, 0.55, 1);
  cab.position.set(to, 0, z);
  g.add(cab);
  return g;
}

/** Aguja Breguet: tallo afinado, anillo hueco ("pomme") y punta fina. */
function breguetHand(length: number, width: number, ringR: number, material: Material): Group {
  const g = new Group();
  const ringY = length * 0.7;
  const stem = new Shape();
  stem.moveTo(-width / 2, -length * 0.16);
  stem.lineTo(-width * 0.28, ringY - ringR * 0.8);
  stem.lineTo(width * 0.28, ringY - ringR * 0.8);
  stem.lineTo(width / 2, -length * 0.16);
  stem.closePath();
  const tip = new Shape();
  tip.moveTo(-width * 0.26, ringY + ringR * 0.8);
  tip.lineTo(0, length);
  tip.lineTo(width * 0.26, ringY + ringR * 0.8);
  tip.closePath();
  g.add(
    new Mesh(
      new ExtrudeGeometry([stem, tip], { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2 }),
      material,
    ),
  );
  const ring = new Mesh(new TorusGeometry(ringR, ringR * 0.26, 12, 48), material);
  ring.position.set(0, ringY, 0.04);
  g.add(ring);
  const hub = new Mesh(new CylinderGeometry(width * 0.9, width * 0.9, 0.12, 24), material);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.04;
  g.add(hub);
  return g;
}

function buildDial(brand: string, maxAnisotropy: number) {
  const { w, h, z, seconds } = TANK.dial;
  const dial = new Group();
  dial.name = 'esfera';
  const base = new Mesh(new BoxGeometry(w, h, 0.3), new MeshPhysicalMaterial({ color: '#d9cba9', roughness: 0.6 }));
  base.position.z = z - 0.151;
  dial.add(base);
  const face = new Mesh(
    new PlaneGeometry(w, h),
    new MeshPhysicalMaterial({ map: makeTankDialTexture(brand, maxAnisotropy), metalness: 0.05, roughness: 0.48, clearcoat: 0.55, clearcoatRoughness: 0.18 }),
  );
  face.position.z = z;
  dial.add(face);
  // Aro fino dorado alrededor del pequeño segundero
  const secRing = new Mesh(new TorusGeometry(seconds.half + 0.35, 0.06, 8, 64), gilt());
  secRing.position.set(0, seconds.y, z + 0.03);
  dial.add(secRing);

  // Acero azulado: con algo de emisión para que no se vea negro contra el estudio oscuro
  const blued = new MeshPhysicalMaterial({
    color: '#23397f',
    metalness: 0.7,
    roughness: 0.26,
    clearcoat: 0.6,
    emissive: '#0d1a48',
    emissiveIntensity: 0.5,
  });
  const hands = new Group();
  hands.name = 'agujas';
  const hour = breguetHand(5.2, 0.62, 0.62, blued);
  hour.position.z = z + 0.12;
  const minute = breguetHand(7.9, 0.5, 0.5, blued);
  minute.position.z = z + 0.3;
  const second = new Group();
  const needle = new Mesh(new BoxGeometry(0.12, seconds.half * 0.95, 0.05), blued);
  needle.position.y = seconds.half * 0.38;
  const secHub = new Mesh(new CylinderGeometry(0.28, 0.28, 0.1, 20), blued);
  secHub.rotation.x = Math.PI / 2;
  second.add(needle, secHub);
  second.position.set(0, seconds.y, z + 0.1);
  hands.add(hour, minute, second);

  const setTime = (now: Date, smooth: boolean) => {
    const s = now.getSeconds() + (smooth ? now.getMilliseconds() / 1000 : 0);
    const m = now.getMinutes() + s / 60;
    const hr = (now.getHours() % 12) + m / 60;
    hour.rotation.z = -(hr / 12) * TAU;
    minute.rotation.z = -(m / 60) * TAU;
    second.rotation.z = -((smooth ? s : Math.floor(s)) / 60) * TAU;
  };
  return { dial, hands, setTime };
}

/** Calibre redondo de cuerda manual, 15 rubíes: platina perlada, puente central con côtes, volante y rodaje. */
function buildMovement(maxAnisotropy: number) {
  const { r, front, back } = TANK.movement;
  const g = new Group();
  g.name = 'movimiento';
  const perlage = makePerlageTexture(maxAnisotropy);
  perlage.repeat.set(2, 2);
  const plate = new Mesh(
    new CylinderGeometry(r, r, front - back, 96),
    new MeshPhysicalMaterial({ color: '#d6d9de', map: perlage, metalness: 0.9, roughness: 0.42 }),
  );
  plate.rotation.x = Math.PI / 2;
  plate.position.z = (front + back) / 2;
  g.add(plate);

  const cotes = makeCotesTexture(maxAnisotropy);
  cotes.map.repeat.set(0.16, 0.16);
  cotes.roughness.repeat.set(0.16, 0.16);
  const bridgeMat = new MeshPhysicalMaterial({ color: '#e1e4e8', map: cotes.map, roughnessMap: cotes.roughness, metalness: 0.95, roughness: 0.35 });
  const A: [number, number] = [-5.2, 2.2];
  const B: [number, number] = [5.0, 0.2];
  const zBridge = back - 0.6;
  g.add(extrude(capsule(...A, ...B, 2.2), zBridge, back, 0.06, bridgeMat));
  const bal: [number, number] = [-3.4, -3.9];
  const zCock = back - 1.25;
  g.add(extrude(capsule(...bal, -0.6, -2.1, 1.15), zCock, zCock + 0.5, 0.06, bridgeMat));

  // Rodaje dorado detrás de la platina
  const giltMat = gilt();
  const wheels = (
    [
      [2.8, -3.6, 2.3, 40, 0.5],
      [5.6, -2.6, 1.4, 24, -1.1],
      [0.2, -6.0, 1.5, 26, 2.2],
    ] as const
  ).map(([x, y, rad, teeth, speed]) => {
    const m = new Mesh(gearGeometry(teeth, rad, 0.22, 4), giltMat);
    m.geometry.center();
    m.position.set(x, y, back - 0.2);
    g.add(m);
    return { m, speed };
  });
  // Rochete y rueda de corona de acero, sobre el puente
  const steel = polishedSteel();
  for (const [x, y, rad, teeth] of [
    [1.9, 2.9, 2.3, 44],
    [-4.0, 4.4, 1.3, 26],
  ] as const) {
    const m = new Mesh(gearGeometry(teeth, rad, 0.22, 0), steel);
    m.geometry.center();
    m.position.set(x, y, zBridge - 0.14);
    g.add(m);
  }

  // Volante
  const balance = new Group();
  balance.add(new Mesh(new TorusGeometry(2.1, 0.17, 10, 64), giltMat));
  const spoke = new Mesh(new BoxGeometry(4.2, 0.2, 0.1), giltMat);
  balance.add(spoke);
  balance.position.set(...bal, back - 0.65);
  g.add(balance);

  // Rubíes y tornillos
  const rubyMat = ruby();
  for (const [x, y, zz] of [
    [2.8, -3.6, back - 0.33],
    [5.6, -2.6, back - 0.33],
    [0.2, -6.0, back - 0.33],
    [bal[0], bal[1], zCock - 0.02],
    [-2.6, 1.7, zBridge - 0.02],
    [3.2, 0.6, zBridge - 0.02],
  ] as const) {
    const m = new Mesh(new CylinderGeometry(0.32, 0.32, 0.12, 20), rubyMat);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, zz);
    g.add(m);
  }
  const screw = polishedSteel();
  for (const [x, y, zz] of [
    [A[0], A[1], zBridge - 0.04],
    [B[0], B[1], zBridge - 0.04],
    [-0.6, -2.1, zCock - 0.04],
  ] as const) {
    const m = new Mesh(new CylinderGeometry(0.42, 0.42, 0.14, 20), screw);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, zz);
    g.add(m);
  }

  // Grabado "15 rubíes" a lo largo del puente, legible desde el fondo
  const theta = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const label = new Mesh(
    new PlaneGeometry(7.6, 0.95),
    new MeshPhysicalMaterial({ map: makeEngravingTexture('FIFTEEN 15 RUBIES · SWISS MADE', maxAnisotropy), transparent: true, depthWrite: false, metalness: 0.4, roughness: 0.5 }),
  );
  label.rotation.set(0, Math.PI, -theta);
  label.position.set((A[0] + B[0]) / 2 - 0.3, (A[1] + B[1]) / 2 - 1.2, zBridge - 0.01);
  g.add(label);

  const animate = (elapsed: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    balance.rotation.z = Math.sin(elapsed * TAU * 2.5) * 1.9;
    for (const { m, speed } of wheels) m.rotation.z = elapsed * speed;
  };
  return { movement: g, animate };
}

/** Correa: una cinta con espesor que sigue un recorrido (y, z), del pasador hacia la muñeca. */
function strapGeometry(path: readonly (readonly [number, number])[], sign: 1 | -1, n = 80): { geo: BufferGeometry; curve: CatmullRomCurve3 } {
  const { width, endWidth, thickness } = TANK.strap;
  const curve = new CatmullRomCurve3(path.map(([y, z]) => new Vector3(0, y * sign, z)));
  const len = curve.getLength();
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  // Cuatro caras (frente, lado, dorso, lado), cada una con su tira de vértices para aristas vivas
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
      const hw = (width + (endWidth - width) * t) / 2;
      for (const [cx, cn] of [c0, c1]) {
        const v = p.clone().addScaledVector(nrm, (cn * thickness) / 2);
        v.x += cx * hw;
        pos.push(v.x, v.y, v.z);
        uv.push(face % 2 === 0 ? (cx + 1) / 2 : 0.5 + cn * 0.05, (t * len) / 14);
      }
      if (i < n) {
        const a = start + i * 2;
        index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  }
  // Tapa del extremo
  const end = curve.getPointAt(1);
  const tgEnd = curve.getTangentAt(1);
  const nEnd = new Vector3(0, -tgEnd.z, tgEnd.y).normalize().multiplyScalar(sign);
  const capStart = pos.length / 3;
  for (const [cx, cn] of corners) {
    const v = end.clone().addScaledVector(nEnd, (cn * thickness) / 2);
    v.x += (cx * endWidth) / 2;
    pos.push(v.x, v.y, v.z);
    uv.push(0, 0);
  }
  index.push(capStart, capStart + 1, capStart + 2, capStart, capStart + 2, capStart + 3);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return { geo, curve };
}

const STRAP_PATH = [
  [TANK.springBarY, -1.1],
  [22.4, -1.8],
  [26.4, -4.0],
  [29.1, -8.2],
  [30.3, -14],
  [29.7, -20],
  [27.6, -25.2],
] as const;

function buildStrapSide(sign: 1 | -1, withBuckle: boolean, maxAnisotropy: number) {
  const group = new Group();
  group.name = 'correa';
  const leather = makeLeatherTexture(maxAnisotropy);
  const mat = new MeshPhysicalMaterial({
    color: '#ffffff',
    map: leather,
    bumpMap: leather,
    bumpScale: 2,
    roughness: 0.62,
    sheen: 0.4,
    sheenColor: '#3a3633',
    side: DoubleSide,
  });
  const path = withBuckle ? STRAP_PATH : [...STRAP_PATH, [24.0, -30.4] as const];
  const { geo, curve } = strapGeometry(path, sign);
  group.add(new Mesh(geo, mat));

  if (withBuckle) {
    // Hebilla clásica de acero más allá del extremo de la correa
    const t = curve.getTangentAt(1);
    const n = new Vector3(0, -t.z, t.y).normalize().multiplyScalar(sign);
    const buckle = new Group();
    // Satinada: la pulida espejo refleja el estudio oscuro y se pierde contra el fondo
    const steel = brushedSteel(0, 0.2);
    buckle.add(extrude(frame(8.6, 4.0, 1.6, 7.6, 3.0, 1.0, 0.12), -0.45, 0.45, 0.12, steel));
    const tongue = new Mesh(new BoxGeometry(0.7, 7.4, 0.5), steel);
    tongue.position.z = 0.35;
    buckle.add(tongue);
    buckle.add(barX(-7.6, 7.6, 0.4, -3.2, 0, steel));
    buckle.matrixAutoUpdate = true;
    buckle.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(1, 0, 0), t.clone(), n));
    buckle.position.copy(curve.getPointAt(1)).addScaledVector(t, 3.2);
    group.add(buckle);
  }
  return { group, labelPoint: curve.getPointAt(0.45) };
}

/* ---------- Armado ---------- */

/**
 * Reloj rectangular tipo Tank de los años veinte, con el mismo contrato que el cronógrafo redondo:
 * caja fija, piezas que se separan escalonadas y etiquetas por pieza.
 */
export function buildTankWatch(opts: { brand: string; maxAnisotropy: number; style: ModelStyle }): WatchModel {
  const inMetal = <T,>(build: () => T) => withMetal(opts.style.metal, build);
  const root = new Group();
  root.name = 'reloj';
  root.scale.setScalar(FRAME_SCALE);
  const nodes: ExplodeNode[] = [];
  const anchors: PartAnchor[] = [];

  const add = (object: Object3D, part: PartId, direction: [number, number, number], distance: number, range: [number, number], swingX?: number) => {
    tagPart(object, part);
    root.add(object);
    nodes.push({ object, part, base: object.position.clone(), offset: new Vector3(...direction).normalize().multiplyScalar(distance), range, swingX });
  };
  const anchor = (parent: Object3D, part: PartId, x: number, y: number, z: number) => {
    const o = new Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    anchors.push({ part, object: o });
  };

  const caseBody = inMetal(() => buildCase(opts.maxAnisotropy));
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -TANK.rail.xOut, -12, 0);
  // La tapa se abre sobre la bisagra de arriba y se aleja un poco hacia atrás: deja ver el grabado interior
  add(inMetal(() => buildCaseBack(opts.maxAnisotropy)), 'caja', [0, -0.15, -1], 12, [0.18, 0.72], 2.5);

  const mv = buildMovement(opts.maxAnisotropy);
  add(mv.movement, 'movimiento', [0, 0, -1], 15, [0.28, 0.84]);
  anchor(mv.movement, 'movimiento', -5.6, 3.2, -2.9);

  const dial = buildDial(opts.brand, opts.maxAnisotropy);
  add(dial.dial, 'esfera', [0, 0, 1], 10, [0.22, 0.76]);
  add(dial.hands, 'esfera', [0, 0, 1], 16, [0.16, 0.7]);
  anchor(dial.dial, 'esfera', 5.2, -9.4, 0.6);

  const bezel = inMetal(buildBezel);
  add(bezel, 'bisel', [0, 0, 1], 23, [0.07, 0.6]);
  anchor(bezel, 'bisel', -7.6, 13.6, 2.2);
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 31, [0, 0.55]);
  anchor(crystal, 'cristal', 4.8, 7.5, 2.4);

  const crown = inMetal(buildCrown);
  add(crown, 'corona', [1, 0, 0], 8, [0.18, 0.68]);
  anchor(crown, 'corona', TANK.crown.to + 0.3, 0, TANK.crown.z);

  const top = buildStrapSide(1, true, opts.maxAnisotropy);
  add(top.group, 'brazalete', [0, 1, -0.8], 18, [0.3, 1]);
  anchor(top.group, 'brazalete', top.labelPoint.x, top.labelPoint.y, top.labelPoint.z);
  add(buildStrapSide(-1, false, opts.maxAnisotropy).group, 'brazalete', [0, -1, -0.8], 18, [0.3, 1]);

  return {
    root,
    nodes,
    anchors,
    update: (s) => {
      dial.setTime(s.now, !s.reducedMotion);
      mv.animate(s.elapsed, s.reducedMotion);
    },
    dispose: () => disposeObject(root),
  };
}
