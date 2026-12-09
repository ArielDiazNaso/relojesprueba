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
  Shape,
  Vector3,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../config/watch';
import { brushedSteel, lume, polishedSteel, redLacquer, withMetal } from '../materials';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { disposeObject, flatRing, lathe, tagPart } from '../parts/helpers';
import { buildMovement } from '../parts/movement';
import type { ModelStyle } from '../style';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import { NAV } from './dimensions';
import { makeGmtRingTexture, makeNavBackTexture, makeNavDialTexture } from './textures';

/** La caja cojín mide unos 40 mm: se agranda un poco para ocupar el encuadre del cronógrafo de 43 mm. */
const FRAME_SCALE = 1.06;
const TAU = Math.PI * 2;

/* ---------- Caja cojín ---------- */

/** Contorno cojín con esquinas amplias y un entrante recto arriba y abajo donde calza el brazalete. */
function cushionShape(): Shape {
  const { hw, hh, r, notchHw, notchD } = NAV.case;
  const s = new Shape();
  // Esquinas amplias que nacen en el borde del entrante y bajan hasta los flancos
  const k = 0.55;
  s.moveTo(-notchHw, -hh);
  s.lineTo(-notchHw, -hh + notchD);
  s.lineTo(notchHw, -hh + notchD);
  s.lineTo(notchHw, -hh);
  s.bezierCurveTo(notchHw + (hw - notchHw) * k, -hh, hw, -hh + r * (1 - k), hw, -hh + r);
  // Flancos levemente abombados: el perfil tonneau de la pieza
  s.quadraticCurveTo(hw + 2.2, 0, hw, hh - r);
  s.bezierCurveTo(hw, hh - r * (1 - k), notchHw + (hw - notchHw) * k, hh, notchHw, hh);
  s.lineTo(notchHw, hh - notchD);
  s.lineTo(-notchHw, hh - notchD);
  s.lineTo(-notchHw, hh);
  s.bezierCurveTo(-notchHw - (hw - notchHw) * k, hh, -hw, hh - r * (1 - k), -hw, hh - r);
  s.quadraticCurveTo(-hw - 2.2, 0, -hw, -hh + r);
  s.bezierCurveTo(-hw, -hh + r * (1 - k), -notchHw - (hw - notchHw) * k, -hh, -notchHw, -hh);
  return s;
}

function shell(holeR: number, z0: number, z1: number, bevel: number, material: Material, bevelSize = bevel): Mesh {
  const s = cushionShape();
  const hole = new Path();
  hole.absarc(0, 0, holeR, 0, TAU, true);
  s.holes.push(hole);
  const geo = new ExtrudeGeometry(s, {
    depth: z1 - z0 - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize,
    bevelSegments: 5,
    curveSegments: 48,
  });
  geo.translate(0, 0, z0 + bevel);
  return new Mesh(geo, material);
}

function buildCase(): Group {
  const g = new Group();
  g.name = 'caja';
  const c = NAV.case;
  // Frente cepillado (veta a lo ancho, como el satinado de la pieza) y cuerpo trasero
  // Chaflán ancho: el frente cae redondeado hacia los flancos y toma la luz del estudio
  const face = brushedSteel(0, 0.8);
  face.roughness = 0.4; // satinado claro: la cara plana no debe espejar el fondo oscuro
  g.add(shell(c.hole + 0.7, c.zMid, c.zFront, 1.2, face, 1.8));
  g.add(shell(c.holeBack, c.zBack, c.zMid + 0.2, 0.7, brushedSteel(Math.PI / 2, 0.5)));
  // Bisel fijo liso y pulido, levemente abombado
  const b = NAV.bezel;
  g.add(
    lathe(
      [
        [b.innerR, b.zTop - 0.25],
        [b.innerR + 0.5, b.zTop],
        [(b.innerR + b.outerR) / 2 + 0.4, b.zTop - 0.12],
        [b.outerR - 0.3, b.zBase + 0.35],
        [b.outerR, b.zBase],
      ],
      polishedSteel(),
    ),
  );
  // Rehaut oscuro detrás del bisel interno, para que no se vea el interior de la caja
  const inner = lathe(
    [
      [NAV.ring.outerR, NAV.ring.zOuter],
      [c.hole, NAV.ring.zOuter],
      [c.hole, NAV.dial.z - 0.4],
    ],
    new MeshPhysicalMaterial({ color: '#0b0c0f', roughness: 0.7 }),
  );
  g.add(inner);
  // Pasadores del brazalete dentro de cada entrante
  const pin = polishedSteel();
  for (const sign of [1, -1]) {
    const m = new Mesh(new CylinderGeometry(0.55, 0.55, NAV.bracelet.width + 0.4, 20), pin);
    m.rotation.z = Math.PI / 2;
    m.position.set(0, sign * (c.hh - c.notchD + 2.4), -1.4);
    g.add(m);
  }
  return g;
}

/** Tapa roscada: acero cepillado con muescas para la llave y leyenda en aro. */
function buildCaseBack(brand: string, maxAnisotropy: number): Group {
  const g = new Group();
  g.name = 'fondo';
  const { r, zFront, zBack } = NAV.back;
  g.add(
    lathe(
      [
        [NAV.case.holeBack - 0.3, zFront],
        [r, zFront],
        [r, zBack + 0.5],
        [r - 0.6, zBack],
      ],
      brushedSteel(0, 0.4),
    ),
  );
  const plateMat = brushedSteel(0, 0);
  plateMat.map = makeNavBackTexture(brand, 'STAINLESS STEEL · 6117-6410 · WATERPROOF', '071003 · JAPAN', maxAnisotropy);
  const plate = new Mesh(new CircleGeometry(r - 0.6, 128), plateMat);
  plate.rotation.y = Math.PI;
  plate.position.z = zBack;
  g.add(plate);
  // Seis muescas rectangulares al borde
  const notchMat = new MeshPhysicalMaterial({ color: '#2a2c30', metalness: 0.8, roughness: 0.6 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + Math.PI / 6;
    const n = new Mesh(new BoxGeometry(1.4, 0.9, 0.5), notchMat);
    n.rotation.z = a;
    n.position.set(Math.cos(a) * (r - 1.2), Math.sin(a) * (r - 1.2), zBack - 0.02);
    g.add(n);
  }
  return g;
}

/* ---------- Bisel interno, esfera y agujas ---------- */

function buildInnerRing(maxAnisotropy: number): Mesh {
  const { innerR, outerR, zInner, zOuter } = NAV.ring;
  const m = flatRing(
    innerR,
    outerR,
    zInner,
    zOuter,
    new MeshPhysicalMaterial({ map: makeGmtRingTexture(maxAnisotropy), roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
  );
  m.name = 'bisel-24h';
  return m;
}

/** Aguja de bastón facetada con relleno luminiscente. */
function batonHand(length: number, width: number, metal: Material): Group {
  const g = new Group();
  const body = new Mesh(new BoxGeometry(width, length * 1.18, 0.1), metal);
  body.position.y = length * 0.41;
  const ridge = new Mesh(new BoxGeometry(width * 0.16, length * 1.12, 0.05), metal);
  ridge.position.set(0, length * 0.42, 0.07);
  const fill = new Mesh(new BoxGeometry(width * 0.46, length * 0.6, 0.06), lume());
  fill.position.set(0, length * 0.55, 0.06);
  // Punta en flecha
  const tip = new Shape();
  tip.moveTo(-width / 2, 0);
  tip.lineTo(0, width * 0.9);
  tip.lineTo(width / 2, 0);
  tip.closePath();
  const tipMesh = new Mesh(new ExtrudeGeometry(tip, { depth: 0.1, bevelEnabled: false }), metal);
  tipMesh.position.set(0, length - 0.12, -0.05);
  g.add(body, ridge, fill, tipMesh);
  return g;
}

/** Aguja GMT roja con punta triangular grande. */
function gmtHand(length: number): Group {
  const g = new Group();
  const red = redLacquer();
  const stem = new Mesh(new BoxGeometry(0.26, length * 0.95, 0.06), red);
  stem.position.y = length * 0.4;
  const tri = new Shape();
  tri.moveTo(-0.85, 0);
  tri.lineTo(0, 1.5);
  tri.lineTo(0.85, 0);
  tri.closePath();
  const head = new Mesh(new ExtrudeGeometry(tri, { depth: 0.07, bevelEnabled: false }), red);
  head.position.set(0, length - 1.4, -0.03);
  g.add(stem, head);
  return g;
}

function buildDial(brand: string, date: Date, maxAnisotropy: number) {
  const { radius, z, indices } = NAV.dial;
  const dial = new Group();
  dial.name = 'esfera';
  const base = new Mesh(new CylinderGeometry(radius, radius, 0.4, 96), new MeshPhysicalMaterial({ color: '#0d0e11', roughness: 0.6 }));
  base.rotation.x = Math.PI / 2;
  base.position.z = z - 0.201;
  const face = new Mesh(
    new CircleGeometry(radius, 128),
    new MeshPhysicalMaterial({ map: makeNavDialTexture(brand, date, maxAnisotropy), roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  );
  face.position.z = z;
  dial.add(base, face);
  // Índices aplicados: marco de acero con lumen crema envejecido (sin índice a las 3, va el fechador)
  const frameMat = polishedSteel();
  const lumeMat = lume();
  lumeMat.color.set('#e3d6b0');
  const len = indices.rOuter - indices.rInner;
  for (let h = 0; h < 12; h++) {
    if (h === 3) continue;
    const a = (h / 12) * TAU;
    const w = h === 0 ? 1.5 : 1.0;
    const holder = new Object3D();
    holder.rotation.z = -a;
    const frame = new Mesh(new RoundedBoxGeometry(w, len, 0.4, 2, 0.12), frameMat);
    frame.position.set(0, (indices.rInner + indices.rOuter) / 2, z + 0.2);
    const fill = new Mesh(new RoundedBoxGeometry(w * 0.68, len * 0.86, 0.2, 2, 0.08), lumeMat);
    fill.position.set(0, (indices.rInner + indices.rOuter) / 2, z + 0.34);
    holder.add(frame, fill);
    dial.add(holder);
  }

  const steel = polishedSteel();
  const hands = new Group();
  hands.name = 'agujas';
  const gmt = gmtHand(10.6);
  gmt.position.z = z + 0.5;
  const hour = batonHand(6.9, 1.05, steel);
  hour.position.z = z + 0.68;
  const minute = batonHand(10.4, 0.85, steel);
  minute.position.z = z + 0.86;
  const second = new Group();
  const needle = new Mesh(new BoxGeometry(0.12, 13.4, 0.05), steel);
  needle.position.y = 3.6;
  const hub = new Mesh(new CylinderGeometry(0.45, 0.45, 0.24, 24), steel);
  hub.rotation.x = Math.PI / 2;
  second.add(needle, hub);
  second.position.z = z + 1.02;
  hands.add(gmt, hour, minute, second);

  const setTime = (now: Date, smooth: boolean) => {
    const s = now.getSeconds() + (smooth ? now.getMilliseconds() / 1000 : 0);
    const m = now.getMinutes() + s / 60;
    const h24 = now.getHours() + m / 60;
    hour.rotation.z = -((h24 % 12) / 12) * TAU;
    minute.rotation.z = -(m / 60) * TAU;
    second.rotation.z = -(s / 60) * TAU;
    // Una vuelta cada 24 horas: con el anillo girado se lee una segunda zona horaria
    gmt.rotation.z = -(h24 / 24) * TAU;
  };
  return { dial, hands, setTime };
}

/* ---------- Corona a las 4 ---------- */

function buildCrown(): Group {
  const g = new Group();
  g.name = 'corona';
  const { angle, z, from, stemTo, to, r } = NAV.crown;
  const stem = new Mesh(new CylinderGeometry(0.7, 0.7, stemTo - from, 20), polishedSteel());
  stem.rotation.z = -Math.PI / 2;
  stem.position.set((from + stemTo) / 2, 0, z);
  const geo = new CylinderGeometry(r, r, to - stemTo, 120, 1);
  const pos = geo.attributes.position;
  // Estrías profundas para tomarla con los dedos
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    const k = 1 - 0.09 * (0.5 + 0.5 * Math.cos(a * 30));
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  const crown = new Mesh(geo, polishedSteel());
  crown.rotation.z = -Math.PI / 2;
  crown.position.set((stemTo + to) / 2, 0, z);
  g.add(stem, crown);
  g.rotation.z = angle;
  return g;
}

/* ---------- Brazalete de eslabones H ---------- */

function buildBraceletSide(sign: 1 | -1, withClasp: boolean) {
  const { width, pitch, thickness, path } = NAV.bracelet;
  const group = new Group();
  group.name = sign > 0 ? 'brazalete-12' : 'brazalete-6';
  const curve = new CatmullRomCurve3(path.map(([y, z]) => new Vector3(0, sign * y, z)), false, 'centripetal');
  const length = curve.getLength();
  const count = Math.floor((length - (withClasp ? 6 : 0.5)) / pitch);
  // Placa ancha cepillada, puente central pulido (la "H") y pasador visible en cada articulación
  const plates = new InstancedMesh(new RoundedBoxGeometry(width, pitch * 0.62, thickness, 3, 0.6), brushedSteel(0, 0), count);
  const bridges = new InstancedMesh(new RoundedBoxGeometry(width * 0.36, pitch * 0.7, thickness * 0.8, 3, 0.5), polishedSteel(), count);
  const pins = new InstancedMesh(new CylinderGeometry(0.62, 0.62, width - 0.8, 16), polishedSteel(), count);
  const X = new Vector3(sign, 0, 0);
  const T = new Vector3();
  const N = new Vector3();
  const P = new Vector3();
  const basis = new Matrix4();
  const local = new Matrix4();
  const m = new Matrix4();
  const pinRot = new Matrix4().makeRotationZ(Math.PI / 2);
  const labelPoint = new Vector3();
  for (let i = 0; i < count; i++) {
    curve.getPointAt(Math.min(1, (pitch * (i + 0.5)) / length), P);
    curve.getTangentAt(Math.min(1, (pitch * (i + 0.5)) / length), T);
    N.crossVectors(X, T).normalize();
    basis.makeBasis(X, T, N).setPosition(P);
    local.makeTranslation(0, -pitch * 0.19, -thickness * 0.35);
    plates.setMatrixAt(i, m.multiplyMatrices(basis, local));
    local.makeTranslation(0, pitch * 0.31, -thickness * 0.4);
    bridges.setMatrixAt(i, m.multiplyMatrices(basis, local));
    local.makeTranslation(0, pitch * 0.31, -thickness * 0.35).multiply(pinRot);
    pins.setMatrixAt(i, m.multiplyMatrices(basis, local));
    if (i === 2) labelPoint.copy(P).addScaledVector(N, thickness);
  }
  for (const im of [plates, bridges, pins]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }
  if (withClasp) {
    // Cierre desplegable pulido al final del recorrido
    const end = curve.getPointAt(1);
    const t = curve.getTangentAt(1);
    const n = new Vector3().crossVectors(X, t).normalize();
    const clasp = new Mesh(new RoundedBoxGeometry(width - 1.4, 11, 2.4, 4, 0.8), polishedSteel());
    clasp.applyMatrix4(basis.makeBasis(X, t, n).setPosition(end));
    clasp.translateZ(-thickness * 0.2);
    clasp.translateY(-sign * 2.5);
    group.add(clasp);
  }
  return { group, labelPoint };
}

/* ---------- Armado ---------- */

/**
 * GMT automático de caja cojín con bisel interno de 24 horas, con el mismo contrato que el cronógrafo:
 * caja fija, piezas que se separan escalonadas y etiquetas por pieza. El bisel interno sale solo.
 */
export function buildNavigatorWatch(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
  const inMetal = <T,>(build: () => T) => withMetal(opts.style.metal, build);
  const root = new Group();
  root.name = 'reloj';
  root.scale.setScalar(FRAME_SCALE);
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
  anchor(caseBody, 'caja', -NAV.case.hw, -10, 0);
  add(inMetal(() => buildCaseBack(opts.brand, opts.maxAnisotropy)), 'caja', [0, 0, -1], 38, [0.18, 0.72]);

  const mv = buildMovement({ brand: opts.brand, maxAnisotropy: opts.maxAnisotropy });
  add(mv.movement, 'movimiento', [0, 0, -1], 17, [0.28, 0.84]);
  add(mv.rotor, 'movimiento', [0, 0, -1], 27, [0.32, 0.9]);
  anchor(mv.movement, 'movimiento', -9.5, 6.5, -4.4);

  const dial = inMetal(() => buildDial(opts.brand, opts.date ?? new Date(), opts.maxAnisotropy));
  add(dial.dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  add(dial.hands, 'esfera', [0, 0, 1], 21, [0.16, 0.7]);
  anchor(dial.dial, 'esfera', 6.2, -6.6, 1.2);

  const ring = buildInnerRing(opts.maxAnisotropy);
  add(ring, 'bisel', [0, 0, 1], 31, [0.08, 0.62]);
  anchor(ring, 'bisel', -9.9, 9.9, 2.4);

  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 44, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 4.8);

  const crown = inMetal(buildCrown);
  add(crown, 'corona', [Math.cos(NAV.crown.angle), Math.sin(NAV.crown.angle), 0], 10, [0.18, 0.68]);
  anchor(crown, 'corona', NAV.crown.to + 0.4, 0, NAV.crown.z);

  const top = inMetal(() => buildBraceletSide(1, false));
  add(top.group, 'brazalete', [0, 1, -0.8], 22, [0.3, 1]);
  anchor(top.group, 'brazalete', top.labelPoint.x, top.labelPoint.y, top.labelPoint.z);
  add(inMetal(() => buildBraceletSide(-1, true)).group, 'brazalete', [0, -1, -0.8], 22, [0.3, 1]);

  return {
    root,
    nodes,
    anchors,
    update: (s) => {
      dial.setTime(s.now, !s.reducedMotion);
      mv.animate(s.elapsed, s.rotorAngle, s.reducedMotion);
    },
    dispose: () => disposeObject(root),
  };
}
