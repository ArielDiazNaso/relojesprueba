import {
  BoxGeometry,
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
  NoColorSpace,
  Object3D,
  Path,
  PlaneGeometry,
  RingGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
  type Texture,
} from 'three';
import type { PartId } from '../../config/watch';
import { brushedSteel, gilt, polishedSteel, ruby, withMetal } from '../materials';
import { disposeObject, gearGeometry, lathe, tagPart } from '../parts/helpers';
import type { ModelStyle } from '../style';
import { makePerlageTexture } from '../textures';
import type { ExplodeNode, PartAnchor, WatchModel } from '../types';
import {
  barX,
  capsule,
  disc,
  extrude,
  leverShape,
  lugGeometry,
  movementSteel,
  plexi,
  roundRect,
  strapGeometry,
} from '../vintage/buildVintageChrono';
import { makeRegulatorTexture } from '../vintage/textures';
import { OR } from './dimensions';
import { makeBrushedBridgeTexture, makeCircularBrushTexture, makeLeatherTexture, makeOrisDialTexture } from './textures';

/** La caja de 35 mm se agranda para ocupar el mismo encuadre que el cronógrafo de 43 mm. */
const FRAME_SCALE = 1.17;
const TAU = Math.PI * 2;
type XY = readonly [number, number];

/* ---------- Materiales propios ---------- */

/** Dorado aplicado: satinado con un brillo propio leve, para que no se vea negro contra el estudio oscuro. */
const appliedGold = () =>
  new MeshPhysicalMaterial({
    color: '#e4bd6c',
    metalness: 1,
    roughness: 0.24,
    clearcoat: 0.7,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.75,
    emissive: '#3d2b0c',
    emissiveIntensity: 0.4,
    side: DoubleSide,
  });

const brass = () =>
  new MeshPhysicalMaterial({ color: '#cfb07a', metalness: 1, roughness: 0.42, anisotropy: 0.4, envMapIntensity: 1.45 });

/** Texto blanco sobre negro para recortar un plano (firma aplicada o grabado). */
function lettersMask(text: string, w: number, h: number, font: string, weight = 700, spacing = 0): Texture {
  const W = 1024;
  const H = Math.max(32, Math.round((W * h) / w));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let px = H * 0.86;
  ctx.font = `${weight} ${px}px ${font}`;
  ctx.letterSpacing = `${spacing * px}px`;
  const width = ctx.measureText(text).width;
  if (width > W * 0.96) px *= (W * 0.96) / width;
  ctx.font = `${weight} ${px}px ${font}`;
  ctx.letterSpacing = `${spacing * px}px`;
  ctx.fillText(text, W / 2, H / 2 + px * 0.04);
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace;
  t.needsUpdate = true;
  return t;
}

const SERIF_NUM = '"Bodoni Moda", "Didot", Georgia, serif';
const LOGO_FONT = '"Century Gothic", Futura, "Avenir Next", Arial, sans-serif';
const ENGRAVE_FONT = 'Arial, "Helvetica Neue", sans-serif';

/** Pieza aplicada en relieve: dos planos dorados recortados y una sombra oscura debajo. */
function applied(text: string, w: number, h: number, font: string, weight = 700, spacing = 0): Group {
  const g = new Group();
  const mask = lettersMask(text, w, h, font, weight, spacing);
  const mat = appliedGold();
  mat.alphaMap = mask;
  mat.alphaTest = 0.45;
  for (const dz of [0, 0.06, 0.12]) {
    const m = new Mesh(new PlaneGeometry(w, h), mat);
    m.position.z = dz;
    g.add(m);
  }
  const shadow = new Mesh(new PlaneGeometry(w, h), new MeshPhysicalMaterial({ color: '#2a2418', alphaMap: mask, alphaTest: 0.45, roughness: 0.9 }));
  shadow.position.set(0.08, -0.08, -0.02);
  g.add(shadow);
  return g;
}

/** UV planas: la textura de la esfera cubre el diámetro completo aunque la malla sea un recorte. */
function planarUV(geo: BufferGeometry, R: number) {
  const pos = geo.attributes.position;
  const uv: number[] = [];
  for (let i = 0; i < pos.count; i++) uv.push(pos.getX(i) / (2 * R) + 0.5, pos.getY(i) / (2 * R) + 0.5);
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
}

/* ---------- Caja, tapa, bisel, cristal, corona ---------- */

function buildCase(): Group {
  const g = new Group();
  g.name = 'caja';
  const { outerR: R, innerR, zBack, zFront } = OR.case;
  // Carrura delgada de flanco redondeado, pulida espejo
  g.add(
    lathe(
      [
        [innerR, zBack],
        [R - 0.8, zBack],
        [R - 0.3, zBack + 0.25],
        [R - 0.02, zBack + 1.0],
        [R + 0.05, -1.0],
        [R - 0.05, 0.2],
        [R - 0.35, 0.8],
        [R - 0.7, zFront],
        [innerR + 0.1, zFront],
        [innerR, zFront - 0.3],
        [innerR, zBack],
      ],
      polishedSteel(),
      192,
    ),
  );
  // Asas rectas largas, facetadas y pulidas
  const lugMat = polishedSteel();
  lugMat.side = DoubleSide;
  const lug = lugGeometry(OR.lug);
  for (const sx of [1, -1]) {
    for (const sy of [1, -1]) {
      const m = new Mesh(lug, lugMat);
      m.position.x = sx * OR.lug.x;
      m.scale.y = sy;
      g.add(m);
    }
  }
  const pin = new MeshPhysicalMaterial({ color: '#b8bbbf', metalness: 1, roughness: 0.3 });
  for (const sy of [1, -1]) g.add(barX(-OR.lug.x - 0.4, OR.lug.x + 0.4, OR.springBar.r, sy * OR.springBar.y, OR.springBar.z, pin));
  g.add(barX(R - 0.4, OR.crown.tubeFrom + 0.6, 1.0, 0, OR.crown.z, polishedSteel()));
  return g;
}

/** Tapa a presión con cepillado circular y cúpula baja. */
function buildCaseBack(maxAnisotropy: number): Group {
  const g = new Group();
  g.name = 'fondo';
  const { r, zFront, zBack, dome } = OR.back;
  const rd = r - 0.8;
  const steel = new MeshPhysicalMaterial({ color: '#cdd1d6', metalness: 1, roughness: 0.18, envMapIntensity: 1.5 });
  g.add(
    lathe(
      [
        [OR.case.innerR + 0.2, zFront],
        [r, zFront],
        [r, zFront - 0.25],
        [r - 0.3, zBack + 0.1],
        [rd, zBack],
      ],
      steel,
      160,
    ),
  );
  const geo = new CircleGeometry(rd, 128);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, dome * (1 - (pos.getX(i) ** 2 + pos.getY(i) ** 2) / (rd * rd)));
  geo.computeVertexNormals();
  const outside = new Mesh(
    geo,
    new MeshPhysicalMaterial({ color: '#ffffff', map: makeCircularBrushTexture(maxAnisotropy), metalness: 1, roughness: 0.28, anisotropy: 0.5, envMapIntensity: 1.5 }),
  );
  outside.rotation.y = Math.PI;
  outside.position.z = zBack;
  g.add(outside);
  const inside = new Mesh(new CircleGeometry(r - 0.1, 96), new MeshPhysicalMaterial({ color: '#b3b8be', metalness: 1, roughness: 0.4 }));
  inside.position.z = zFront + 0.01;
  g.add(inside);
  return g;
}

function buildBezel(): Mesh {
  const { innerR, outerR, zBase, zTop } = OR.bezel;
  const m = lathe(
    [
      [innerR, zBase],
      [outerR - 0.2, zBase],
      [outerR, zBase + 0.25],
      [outerR - 0.15, zBase + 0.6],
      [outerR - 0.7, zTop],
      [innerR + 0.2, zTop - 0.02],
      [innerR, zTop - 0.2],
      [innerR, zBase],
    ],
    polishedSteel(),
    192,
  );
  m.name = 'bisel';
  return m;
}

function buildCrystal(): Mesh {
  const { r, zEdge, zWall, dome } = OR.crystal;
  const pts: [number, number][] = [];
  for (let k = 0; k <= 40; k++) {
    const rr = (r * k) / 40;
    pts.push([rr, zWall + dome * Math.pow(1 - (rr / r) ** 2, 0.75)]);
  }
  pts.push([r, zEdge]);
  const m = lathe(pts, plexi(), 160);
  m.name = 'cristal';
  return m;
}

function buildCrown(): Group {
  const g = new Group();
  g.name = 'corona';
  const { z, tubeFrom, stemTo, to, r, flutes } = OR.crown;
  g.add(barX(tubeFrom, stemTo + 0.1, 0.55, 0, z, polishedSteel()));
  const geo = new CylinderGeometry(r, r, to - stemTo, flutes * 6, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    const k = 1 - 0.11 * Math.pow(0.5 + 0.5 * Math.cos(a * flutes), 2);
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  const crown = new Mesh(geo, polishedSteel());
  crown.rotation.z = -Math.PI / 2;
  crown.position.set((stemTo + to) / 2, 0, z);
  const cap = new Mesh(new SphereGeometry(r * 0.86, 48, 16, 0, TAU, 0, Math.PI / 2), polishedSteel());
  cap.rotation.z = -Math.PI / 2;
  cap.scale.set(1, 0.3, 1);
  cap.position.set(to, 0, z);
  g.add(crown, cap);
  return g;
}

/* ---------- Esfera bitono y agujas ---------- */

/** Rombo facetado: pirámide baja de cuatro caras, cada una toma la luz distinto. */
function diamondGeometry(L: number, W: number, h: number): BufferGeometry {
  const top = [0, L / 2, 0];
  const right = [W / 2, 0, 0];
  const bottom = [0, -L / 2, 0];
  const left = [-W / 2, 0, 0];
  const apex = [0, 0, h];
  const tri = [top, left, apex, left, bottom, apex, bottom, right, apex, right, top, apex, top, right, bottom, top, bottom, left];
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(tri.flat(), 3));
  geo.computeVertexNormals();
  return geo;
}

/** Aguja dauphine/lanza: dos caras inclinadas con lomo central, más ancha cerca del centro. */
function dauphineHand(length: number, width: number, material: Material): Group {
  const keys: [number, number][] = [
    [-0.16, 0.16],
    [-0.02, 0.3],
    [0.09, 0.5],
    [1, 0],
  ];
  const halfW = (t: number) => {
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const [t0, w0] = keys[i - 1];
        const [t1, w1] = keys[i];
        return (w0 + ((w1 - w0) * (t - t0)) / (t1 - t0)) * width;
      }
    }
    return 0;
  };
  const N = 40;
  const ridge = width * 0.22;
  const pos: number[] = [];
  const v = (x: number, y: number, z: number) => pos.push(x, y, z);
  for (let i = 0; i < N; i++) {
    const t0 = -0.16 + (1.16 * i) / N;
    const t1 = -0.16 + (1.16 * (i + 1)) / N;
    const [y0, y1] = [t0 * length, t1 * length];
    const [w0, w1] = [halfW(t0), halfW(t1)];
    const [h0, h1] = [w0 > 0 ? ridge : 0, w1 > 0 ? ridge : 0];
    v(0, y0, h0); v(-w0, y0, 0); v(-w1, y1, 0);
    v(0, y0, h0); v(-w1, y1, 0); v(0, y1, h1);
    v(0, y0, h0); v(w1, y1, 0); v(w0, y0, 0);
    v(0, y0, h0); v(0, y1, h1); v(w1, y1, 0);
    v(-w0, y0, 0); v(w0, y0, 0); v(w1, y1, 0);
    v(-w0, y0, 0); v(w1, y1, 0); v(-w1, y1, 0);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  const g = new Group();
  g.add(new Mesh(geo, material));
  // Centro circular: aro con su canuto
  const hub = new Mesh(new TorusGeometry(0.62, 0.2, 12, 40), material);
  hub.position.z = 0.1;
  g.add(hub, disc(0.5, 0, 0, 0, 0.18, material, 32));
  return g;
}

function buildDial(firma: string, maxAnisotropy: number) {
  const D = OR.dial;
  const dial = new Group();
  dial.name = 'esfera';
  const tex = makeOrisDialTexture(maxAnisotropy);
  // Aro plateado satinado y centro crema un poco más brillante, apenas levantado
  const ringMat = new MeshPhysicalMaterial({ map: tex, metalness: 0.35, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.3, envMapIntensity: 1.15 });
  const centerMat = new MeshPhysicalMaterial({ map: tex, metalness: 0.22, roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.12, envMapIntensity: 1.2 });
  const ringGeo = new RingGeometry(D.ringR, D.r, 160, 2);
  planarUV(ringGeo, D.r);
  const ring = new Mesh(ringGeo, ringMat);
  ring.position.z = D.z;
  const centerGeo = new CircleGeometry(D.ringR, 160);
  planarUV(centerGeo, D.r);
  const center = new Mesh(centerGeo, centerMat);
  center.position.z = D.z + 0.05;
  const step = new Mesh(new CylinderGeometry(D.ringR, D.ringR, 0.05, 160, 1, true), new MeshPhysicalMaterial({ color: '#d8ccb0', metalness: 0.3, roughness: 0.5 }));
  step.rotation.x = Math.PI / 2;
  step.position.z = D.z + 0.025;
  dial.add(ring, center, step, disc(D.r, 0, 0, D.z - 0.35, D.z - 0.01, new MeshPhysicalMaterial({ color: '#cfc9b8', metalness: 0.4, roughness: 0.5 }), 128));

  const gold = appliedGold();
  // Pista interior: 60 puntos dorados en relieve
  const dotGeo = new SphereGeometry(0.2, 14, 6, 0, TAU, 0, Math.PI / 2);
  dotGeo.rotateX(Math.PI / 2);
  dotGeo.scale(1, 1, 0.75);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    const m = new Mesh(dotGeo, gold);
    m.position.set(Math.sin(a) * D.dotsR, Math.cos(a) * D.dotsR, D.z + 0.02);
    dial.add(m);
  }
  // Rombos facetados en las horas sin número
  const diamond = diamondGeometry(2.55, 1.3, 0.38);
  for (let h = 1; h < 12; h++) {
    if (h % 3 === 0) continue;
    const a = (h / 12) * TAU;
    const m = new Mesh(diamond, gold);
    m.rotation.z = -a;
    m.position.set(Math.sin(a) * D.hourR, Math.cos(a) * D.hourR, D.z + 0.01);
    dial.add(m);
  }
  // Arábigos en relieve a las 12, 3, 6 y 9, derechos
  for (const [label, h] of [
    ['12', 0],
    ['3', 3],
    ['6', 6],
    ['9', 9],
  ] as const) {
    const a = (h / 12) * TAU;
    const n = applied(label, label.length > 1 ? 3.3 : 1.9, 2.6, SERIF_NUM, 700);
    const rr = D.hourR - 0.15;
    n.position.set(Math.sin(a) * rr, Math.cos(a) * rr, D.z + 0.02);
    dial.add(n);
  }
  // Firma aplicada bajo las 12, dentro de la pista de puntos
  const logo = applied(firma.toUpperCase(), firma.length > 5 ? 6.2 : 4.8, 1.3, LOGO_FONT, 700, 0.14);
  logo.position.set(0, 5.3, D.z + 0.07);
  dial.add(logo);

  // Agujas doradas: dauphine de horas y minutos, segundero fino a las 6
  const handMat = appliedGold();
  const hands = new Group();
  hands.name = 'agujas';
  const hour = dauphineHand(7.6, 1.2, handMat);
  hour.position.z = D.z + 0.3;
  const minute = dauphineHand(12.2, 0.98, handMat);
  minute.position.z = D.z + 0.55;
  const small = new Group();
  const needle = new Mesh(new BoxGeometry(0.11, 3.5, 0.05), handMat);
  needle.position.y = 0.95;
  small.add(needle, disc(0.3, 0, 0, -0.03, 0.1, handMat, 24));
  small.position.set(0, -D.subY, D.z + 0.12);
  const cap = disc(0.3, 0, 0, D.z + 0.78, D.z + 0.92, handMat, 24);
  hands.add(hour, minute, small, cap);

  const setTime = (now: Date, smooth: boolean) => {
    const s = now.getSeconds() + (smooth ? now.getMilliseconds() / 1000 : 0);
    const m = now.getMinutes() + s / 60;
    const hr = (now.getHours() % 12) + m / 60;
    hour.rotation.z = -(hr / 12) * TAU;
    minute.rotation.z = -(m / 60) * TAU;
    // Calibre de 18 000 A/h: el segundero avanza en cinco saltitos por segundo
    small.rotation.z = -((smooth ? Math.floor(s * 5) / 5 : Math.floor(s)) / 60) * TAU;
  };
  return { dial, hands, setTime };
}

/* ---------- Calibre Oris 641 ---------- */

/** Contorno poligonal con agujeros redondos (las perforaciones de los puentes). */
function plateShape(pts: XY[], holes: [number, number, number][] = []): Shape {
  const s = new Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) s.lineTo(x, y);
  s.closePath();
  for (const [x, y, r] of holes) {
    const h = new Path();
    h.absarc(x, y, r, 0, TAU, true);
    s.holes.push(h);
  }
  return s;
}

/**
 * Calibre de cuerda manual en cinco capas que se separan al despiezar: aro de latón, platina perlada,
 * tren dorado, puentes cepillados grabados y el gallo con el volante. Todo mira hacia atrás (−Z).
 */
function buildMovement(maxAnisotropy: number) {
  const { r: R, front, back, ringR } = OR.movement;
  const BAL: XY = [-7.0, 2.2];
  const zT = back - 0.25; // tren de rodaje
  const zBr = [back - 0.55, back - 1.2] as const; // puentes: de −1,30 a −1,95
  const zCock = [back - 0.65, back - 1.5] as const; // gallo: de −1,40 a −2,25

  const steel = movementSteel(0.18);
  const slot = new MeshPhysicalMaterial({ color: '#16181b', roughness: 0.6 });
  const rubyMat = ruby();
  const giltMat = gilt();
  const anglage = movementSteel(0.05);
  const brushed = makeBrushedBridgeTexture(maxAnisotropy);
  brushed.repeat.set(0.07, 0.07);
  const bridgeMat = new MeshPhysicalMaterial({
    color: '#f1f3f5',
    map: brushed,
    metalness: 0.9,
    roughness: 0.32,
    anisotropy: 0.8,
    anisotropyRotation: 0.62,
    envMapIntensity: 1.5,
  });

  const screw = (parent: Group, x: number, y: number, z: number, r = 0.55) => {
    parent.add(disc(r, x, y, z, z - 0.22, steel, 28));
    const s = new Mesh(new BoxGeometry(r * 1.8, r * 0.28, 0.1), slot);
    s.position.set(x, y, z - 0.2);
    s.rotation.z = ((x * 7 + y * 13) % 10) * 0.3;
    parent.add(s);
  };
  const jewel = (parent: Group, x: number, y: number, z: number, r = 0.34) => {
    const chaton = new Mesh(new TorusGeometry(r + 0.12, 0.09, 8, 32), anglage);
    chaton.position.set(x, y, z - 0.02);
    parent.add(chaton, disc(r, x, y, z, z - 0.08, rubyMat, 24));
  };
  /** Buje de latón en los pivotes del tren (en un calibre de 7 rubíes no llevan piedra). */
  const bushing = (parent: Group, x: number, y: number, z: number) => {
    parent.add(disc(0.42, x, y, z, z - 0.06, giltMat, 24), disc(0.13, x, y, z - 0.06, z - 0.08, slot, 12));
  };
  const gear = (parent: Group, x: number, y: number, z: number, teeth: number, radius: number, material: Material, depth = 0.2, holes = 5) => {
    const geo = gearGeometry(teeth, radius, depth, holes);
    geo.center();
    const m = new Mesh(geo, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  /* Capa 1: aro separador de latón satinado */
  const ring = new Group();
  ring.name = 'aro';
  ring.add(lathe([[R + 0.15, front - 0.05], [ringR, front - 0.05], [ringR, zCock[1] + 0.2], [R + 0.15, zCock[1] + 0.2], [R + 0.15, front - 0.05]], brass(), 160));

  /* Capa 2: platina perlada con el tallo de cuerda */
  const plate = new Group();
  plate.name = 'platina';
  const perlage = makePerlageTexture(maxAnisotropy);
  perlage.repeat.set(3, 3);
  const plateFace = new MeshPhysicalMaterial({ color: '#e6e3dc', map: perlage, metalness: 0.78, roughness: 0.34, envMapIntensity: 1.5 });
  plate.add(disc(R, 0, 0, front, back, [anglage, plateFace, plateFace], 128));
  plate.add(barX(R - 1.2, OR.crown.tubeFrom, 0.42, 0, OR.crown.z, steel));

  /* Capa 3: tren de rodaje dorado y barrilete */
  const train = new Group();
  train.name = 'tren';
  const BARREL: XY = [5.4, 6.3];
  train.add(disc(4.0, ...BARREL, back - 0.05, zT + 0.05, giltMat, 64));
  const escape = gear(train, -3.9, -3.6, zT - 0.05, 15, 1.5, steel, 0.16, 0);
  const wheels = [
    { m: gear(train, ...BARREL, zT - 0.05, 84, 4.25, giltMat, 0.3, 0), speed: 0.004 },
    { m: gear(train, 0, 0, zT, 80, 3.6, giltMat, 0.2, 5), speed: 0.03 },
    { m: gear(train, 5.2, 0.4, zT - 0.08, 66, 2.7, giltMat, 0.18, 5), speed: -0.25 },
    { m: gear(train, 0, -OR.dial.subY, zT, 64, 2.6, giltMat, 0.18, 4), speed: TAU / 60 },
  ];
  for (const [x, y] of [[0, 0], [5.2, 0.4], [0, -OR.dial.subY], [-3.9, -3.6]] as XY[]) train.add(disc(0.42, x, y, back + 0.02, zT - 0.12, steel, 20));
  const fork = new Mesh(new ExtrudeGeometry(leverShape([[-4.3, -2.3], [-5.3, -0.6], [-6.3, 0.9]], [0.7, 0.42, 0.3]), { depth: 0.14, bevelEnabled: false }), steel);
  fork.position.z = zT - 0.3;
  train.add(fork);

  /* Capa 4: puentes de barrilete y de rodaje, cepillados, con grabados */
  const bridges = new Group();
  bridges.name = 'puentes';
  const barrelBridge = plateShape(
    [[-3.0, 12.6], [4.5, 12.4], [9.8, 8.0], [12.6, 2.0], [12.4, -0.6], [-1.2, 5.2], [-4.6, 8.2]],
    [[1.0, 9.6, 0.7], [8.6, 5.6, 0.6]],
  );
  const trainBridge = plateShape(
    [[12.2, -2.2], [11.0, -7.2], [5.5, -11.8], [-3.2, -12.8], [-5.2, -9.4], [-2.6, -5.6], [-2.4, -1.0], [-1.9, 3.6]],
    [[6.6, -5.4, 0.7], [-1.0, -10.9, 0.65]],
  );
  for (const s of [barrelBridge, trainBridge]) bridges.add(extrude(s, zBr[1], zBr[0], 0.1, [bridgeMat, anglage], 2));
  for (const [x, y] of [[-2.4, 10.8], [10.8, 4.2], [9.8, -6.6], [-2.6, -10.6]] as XY[]) screw(bridges, x, y, zBr[1]);
  for (const [x, y] of [[0, 0], [5.2, 0.4], [0, -OR.dial.subY]] as XY[]) bushing(bridges, x, y, zBr[1]);
  // Puente de escape con su rubí
  bridges.add(extrude(capsule([-3.9, -3.6], [-6.4, -7.8], 1.0), zBr[1] + 0.15, zBr[0], 0.07, [bridgeMat, anglage]));
  jewel(bridges, -3.9, -3.6, zBr[1] + 0.15, 0.26);
  screw(bridges, -6.4, -7.8, zBr[1] + 0.15, 0.45);
  // Rochete y rueda de corona de acero sobre el puente de barrilete
  const ratchet = gear(bridges, ...BARREL, zBr[1] - 0.12, 52, 3.3, movementSteel(0.12), 0.24, 0);
  screw(bridges, ...BARREL, zBr[1] - 0.24, 0.8);
  const crownWheel = gear(bridges, 10.3, 3.0, zBr[1] - 0.12, 24, 1.45, movementSteel(0.12), 0.22, 0);
  screw(bridges, 10.3, 3.0, zBr[1] - 0.24, 0.38);
  // Grabados hundidos, legibles desde atrás
  const engraveMat = (mask: Texture) =>
    new MeshPhysicalMaterial({ color: '#2a2c30', alphaMap: mask, alphaTest: 0.4, metalness: 0.6, roughness: 0.6 });
  const engrave = (text: string, x: number, y: number, axis: number, w: number, h = 0.82) => {
    // El plano mira hacia −Z: el giro se corrige para que el texto quede derecho al dar vuelta el reloj
    let rot = Math.PI - axis;
    while (rot > Math.PI / 2) rot -= Math.PI;
    while (rot <= -Math.PI / 2) rot += Math.PI;
    const holder = new Group();
    holder.rotation.y = Math.PI;
    holder.position.set(x, y, zBr[1] - 0.012);
    const m = new Mesh(new PlaneGeometry(w, h), engraveMat(lettersMask(text, w, h, ENGRAVE_FONT, 600, 0.08)));
    m.rotation.z = rot;
    holder.add(m);
    bridges.add(holder);
  };
  const vertical = (-80 * Math.PI) / 180;
  engrave('ORIS WATCH Co', 9.4, -4.4, vertical, 5.0);
  engrave('SWISS', 8.25, -4.6, vertical, 2.3);
  engrave('SEVEN 7 JEWELS', 2.6, -8.2, -0.3, 5.4, 0.78);
  engrave('CAL. 641', 3.2, -9.55, -0.3, 3.1, 0.78);

  /* Capa 5: gallo con raqueta micrométrica, volante dorado y espiral */
  const cock = new Group();
  cock.name = 'gallo';
  cock.add(extrude(capsule(BAL, [-11.0, -2.8], 1.45), zCock[1], zCock[0], 0.08, [bridgeMat, anglage]));
  cock.add(disc(1.85, ...BAL, zCock[0], zCock[1] + 0.02, bridgeMat, 48));
  screw(cock, -11.0, -2.8, zCock[1]);
  jewel(cock, ...BAL, zCock[1], 0.3);
  const regScale = new Mesh(
    new CircleGeometry(1.8, 48),
    new MeshPhysicalMaterial({ map: makeRegulatorTexture(maxAnisotropy), transparent: true, depthWrite: false, metalness: 0.4, roughness: 0.5 }),
  );
  regScale.rotation.y = Math.PI;
  regScale.position.set(...BAL, zCock[1] - 0.005);
  cock.add(regScale);
  // Raqueta: palanca larga hacia las 12 con resorte cuello de cisne y tornillo de ajuste fino
  const regulator = new Mesh(new ExtrudeGeometry(leverShape([BAL, [-4.8, 5.4], [-3.4, 7.2]], [0.9, 0.38, 0.22]), { depth: 0.1, bevelEnabled: false }), anglage);
  regulator.position.z = zCock[1] - 0.12;
  cock.add(regulator);
  const swan = new CatmullRomCurve3([[-2.4, 8.6], [-3.0, 9.4], [-4.1, 9.2], [-4.2, 8.1], [-3.5, 7.5]].map(([x, y]) => new Vector3(x, y, zCock[1] - 0.18)));
  cock.add(new Mesh(new TubeGeometry(swan, 48, 0.1, 6, false), movementSteel(0.06)));
  screw(cock, -2.4, 8.6, zCock[1] - 0.05, 0.4);
  // Volante dorado con tornillos de compensación y espiral
  const balance = new Group();
  balance.add(new Mesh(new TorusGeometry(2.85, 0.19, 12, 96), giltMat));
  for (const a of [0, Math.PI / 2]) {
    const arm = new Mesh(new BoxGeometry(5.7, 0.26, 0.12), giltMat);
    arm.rotation.z = a;
    balance.add(arm);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const s = new Mesh(new CylinderGeometry(0.13, 0.13, 0.34, 10), giltMat);
    s.rotation.z = a - Math.PI / 2;
    s.position.set(Math.cos(a) * 3.12, Math.sin(a) * 3.12, 0);
    balance.add(s);
  }
  const spiral: Vector3[] = [];
  for (let i = 0; i <= 420; i++) {
    const t = i / 420;
    const a = t * TAU * 9;
    const rr = 0.5 + t * 1.8;
    spiral.push(new Vector3(Math.cos(a) * rr, Math.sin(a) * rr, -0.22));
  }
  balance.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(spiral), 840, 0.028, 3, false), new MeshPhysicalMaterial({ color: '#c3cad4', metalness: 1, roughness: 0.2 })));
  balance.position.set(...BAL, back - 0.45);
  cock.add(balance);

  const animate = (elapsed: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    // 18 000 alternancias por hora: 2,5 oscilaciones por segundo
    balance.rotation.z = Math.sin(elapsed * TAU * 2.5) * 2.2;
    for (const { m, speed } of wheels) m.rotation.z = elapsed * speed;
    escape.rotation.z = -(Math.floor(elapsed * 5) / 5) * 1.6;
    ratchet.rotation.z = elapsed * 0.004;
    crownWheel.rotation.z = -elapsed * 0.01;
  };

  return {
    layers: [
      { group: ring, distance: 6, range: [0.28, 0.8] as [number, number] },
      { group: plate, distance: 10, range: [0.3, 0.84] as [number, number] },
      { group: train, distance: 15, range: [0.32, 0.88] as [number, number] },
      { group: bridges, distance: 21, range: [0.34, 0.92] as [number, number] },
      { group: cock, distance: 27, range: [0.36, 0.96] as [number, number] },
    ],
    /** La etiqueta del calibre apunta a los grabados del puente de rodaje. */
    labelPoint: new Vector3(6.2, -7.4, zBr[1] - 0.1),
    animate,
  };
}

/* ---------- Correa de cuero con pespunte ---------- */

const STRAP_PATH: XY[] = [
  [OR.springBar.y, OR.springBar.z],
  [25.0, -2.2],
  [28.6, -4.6],
  [31.2, -8.8],
  [32.3, -15.0],
  [31.6, -21.4],
  [29.2, -26.8],
];

function buildStrapSide(sign: 1 | -1, withBuckle: boolean, maxAnisotropy: number) {
  const group = new Group();
  group.name = 'correa';
  const leather = makeLeatherTexture(maxAnisotropy);
  const mat = new MeshPhysicalMaterial({
    color: '#ffffff',
    map: leather.map,
    bumpMap: leather.bump,
    bumpScale: 1.2,
    roughness: 0.5,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
    sheen: 0.3,
    sheenColor: '#5a2e14',
    side: DoubleSide,
  });
  const path = withBuckle ? STRAP_PATH : [...STRAP_PATH, [25.8, -32.4] as XY];
  const { geo, curve } = strapGeometry(path, sign, 90, OR.strap);
  group.add(new Mesh(geo, mat));

  const t = curve.getTangentAt(1);
  const n = new Vector3(0, -t.z, t.y).normalize().multiplyScalar(sign);
  if (withBuckle) {
    // Hebilla clásica pulida de varilla redondeada
    const basis = new Matrix4().makeBasis(new Vector3(1, 0, 0), t.clone(), n);
    const buckle = new Group();
    const metal = polishedSteel();
    const outer = roundRect(new Shape(), 8.9, 4.2, 2.0);
    outer.holes.push(roundRect(new Path(), 7.9, 3.2, 1.3));
    buckle.add(extrude(outer, -0.5, 0.5, 0.22, metal, 3));
    const tongue = new Mesh(new BoxGeometry(0.75, 7.8, 0.5), brushedSteel(0, 0.4));
    tongue.position.z = 0.4;
    buckle.add(tongue, barX(-7.9, 7.9, 0.42, -3.3, 0, metal));
    buckle.quaternion.setFromRotationMatrix(basis);
    buckle.position.copy(curve.getPointAt(1)).addScaledVector(t, 3.4);
    // Pasador de cuero
    const keeper = new Shape();
    roundRect(keeper, OR.strap.endWidth / 2 + 0.5, OR.strap.thickness / 2 + 0.45, 0.6);
    keeper.holes.push(roundRect(new Path(), OR.strap.endWidth / 2 + 0.05, OR.strap.thickness / 2 + 0.05, 0.4));
    const loopGroup = new Group();
    loopGroup.add(extrude(keeper, -1.2, 1.2, 0.15, mat, 2));
    loopGroup.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(1, 0, 0), n, t.clone().negate()));
    loopGroup.position.copy(curve.getPointAt(0.93));
    group.add(buckle, loopGroup);
  } else {
    // Agujeros de la hebilla sobre el tramo largo
    const holeMat = new MeshPhysicalMaterial({ color: '#2a160b', roughness: 0.9 });
    for (const u of [0.8, 0.85, 0.9, 0.95]) {
      const p = curve.getPointAt(u);
      const tu = curve.getTangentAt(u);
      const nu = new Vector3(0, -tu.z, tu.y).normalize().multiplyScalar(sign);
      for (const face of [1, -1]) {
        const h = new Mesh(new CircleGeometry(0.55, 20), holeMat);
        h.position.copy(p).addScaledVector(nu, face * (OR.strap.thickness / 2 + 0.02));
        h.lookAt(h.position.clone().addScaledVector(nu, face));
        group.add(h);
      }
    }
  }
  return { group, labelPoint: curve.getPointAt(0.45) };
}

/* ---------- Armado ---------- */

/**
 * Reloj de vestir Oris de los años cincuenta, con el mismo contrato que los demás:
 * caja fija, piezas que se separan escalonadas y etiquetas por pieza. Al despiezar, el calibre 641
 * se abre en cinco capas hacia atrás para que puentes grabados, tren y volante queden a la vista.
 */
export function buildOrisDress(opts: { brand: string; maxAnisotropy: number; style: ModelStyle }): WatchModel {
  const { maxAnisotropy, style } = opts;
  const inSteel = <T,>(build: () => T) => withMetal(style.metal, build);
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

  const caseBody = inSteel(buildCase);
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -OR.lug.x - 1.2, -22.4, -1.5);
  add(inSteel(() => buildCaseBack(maxAnisotropy)), 'caja', [0.6, 0.35, -1], 40, [0.14, 0.7]);

  const mv = buildMovement(maxAnisotropy);
  for (const { group, distance, range } of mv.layers) add(group, 'movimiento', [0.22, 0.1, -1], distance, range);
  anchor(mv.layers[3].group, 'movimiento', mv.labelPoint.x, mv.labelPoint.y, mv.labelPoint.z);

  const dial = buildDial(style.firma ?? opts.brand, maxAnisotropy);
  add(dial.dial, 'esfera', [0, 0, 1], 11, [0.22, 0.76]);
  add(dial.hands, 'esfera', [0, 0, 1], 18, [0.16, 0.7]);
  // La etiqueta de la esfera señala el segundero en cruz de las 6
  anchor(dial.dial, 'esfera', 2.4, -OR.dial.subY - 2.0, OR.dial.z + 0.05);

  const bezel = inSteel(buildBezel);
  add(bezel, 'bisel', [0, 0, 1], 25, [0.07, 0.6]);
  anchor(bezel, 'bisel', -11.8, 11.8, OR.bezel.zTop);
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 33, [0, 0.55]);
  anchor(crystal, 'cristal', 4.5, 6.5, OR.crystal.zWall + 1.2);

  const crown = inSteel(buildCrown);
  add(crown, 'corona', [1, 0, 0], 9, [0.18, 0.68]);
  anchor(crown, 'corona', OR.crown.to + 0.3, 0, OR.crown.z);

  const top = inSteel(() => buildStrapSide(1, true, maxAnisotropy));
  add(top.group, 'brazalete', [0, 1, -0.8], 20, [0.3, 1]);
  anchor(top.group, 'brazalete', top.labelPoint.x, top.labelPoint.y, top.labelPoint.z);
  add(inSteel(() => buildStrapSide(-1, false, maxAnisotropy)).group, 'brazalete', [0, -1, -0.8], 20, [0.3, 1]);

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
