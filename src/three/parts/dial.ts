import {
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  Shape,
  TorusGeometry,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DATE_WINDOW, DIAL, FLANGE, ORANGE_DATE_WINDOW, ORANGE_SUBDIALS, VINTAGE_SUBDIALS, type Subdial } from '../dimensions';
import { blackEnamel, lume, polishedSteel, redLacquer } from '../materials';
import { makeDialTexture, makeFlangeTexture, makeOrangeDialTexture, makeVintageDialTexture, makeWhiteDialTexture } from '../textures';
import { flatRing } from './helpers';

export interface DialBuild {
  dial: Group;
  flange: Group;
  hands: Group;
  /** Mueve agujas según la hora real y el cronógrafo. */
  setTime: (now: Date, chronoSeconds: number, smoothSeconds: boolean) => void;
}

/** negra: tres contadores y día/fecha · vintage: clara de dos contadores · blanca: tres contadores, 12-6-9 y fecha. */
export type DialVariant = 'negra' | 'vintage' | 'blanca' | 'naranja';

export function buildDial(opts: { brand: string; date: Date; maxAnisotropy: number; variant?: DialVariant }): DialBuild {
  const vintage = opts.variant === 'vintage';
  const blanca = opts.variant === 'blanca';
  const naranja = opts.variant === 'naranja';
  const subdials: readonly Subdial[] = vintage ? VINTAGE_SUBDIALS : naranja ? ORANGE_SUBDIALS : DIAL.subdials;
  /* ---------- Esfera ---------- */
  const dial = new Group();
  dial.name = 'esfera';

  const faceMat = new MeshPhysicalMaterial({
    map: (vintage ? makeVintageDialTexture : blanca ? makeWhiteDialTexture : naranja ? makeOrangeDialTexture : makeDialTexture)({ date: opts.date, brand: opts.brand, maxAnisotropy: opts.maxAnisotropy }),
    metalness: 0.35,
    roughness: 0.42,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.8,
  });
  // La naranja va menos metálica: con mucho metal el entorno oscuro la apaga y se ve marrón
  if (naranja) {
    faceMat.metalness = 0.08;
    faceMat.roughness = 0.36;
    faceMat.emissiveMap = faceMat.map;
    faceMat.emissive.set('#ffffff');
    faceMat.emissiveIntensity = 0.22;
  }
  const face = new Mesh(new CircleGeometry(DIAL.radius, 160), faceMat);
  face.position.z = DIAL.zFace;
  dial.add(face);

  const body = new Mesh(new CylinderGeometry(DIAL.radius, DIAL.radius, DIAL.thickness, 120, 1, true), blackEnamel());
  body.rotation.x = Math.PI / 2;
  body.position.z = DIAL.zFace - DIAL.thickness / 2;
  dial.add(body);
  const back = new Mesh(new CircleGeometry(DIAL.radius, 64), new MeshPhysicalMaterial({ color: '#b9bcc0', metalness: 0.8, roughness: 0.5 }));
  back.rotation.y = Math.PI;
  back.position.z = DIAL.zFace - DIAL.thickness;
  dial.add(back);

  // En la esfera clara, el oro espejo refleja el estudio oscuro y se ve negro: va satinado
  const polished = vintage
    ? new MeshPhysicalMaterial({ color: '#d9b06a', metalness: 1, roughness: 0.34, envMapIntensity: 1.5 })
    : polishedSteel();
  // En la esfera vintage no hay luminiscente: índices y agujas son de metal macizo
  const lumeMat = vintage ? polished : lume();
  if (vintage || blanca || naranja) body.material = polished;
  // Esfera naranja: índices aplicados negros satinados, para que contrasten con el soleil
  const indexMat = naranja
    ? new MeshPhysicalMaterial({ color: '#141416', metalness: 0.6, roughness: 0.32, clearcoat: 0.8 })
    : polished;

  // Aros pulidos de las subesferas
  const subRingGeo = new TorusGeometry(DIAL.subRadius + 0.05, 0.09, 8, 96);
  for (const sub of subdials) {
    const ring = new Mesh(subRingGeo, polished);
    ring.position.set(sub.x, sub.y, DIAL.zFace + 0.04);
    dial.add(ring);
  }

  // Marco de la ventana de día y fecha
  const w = blanca ? DATE_WINDOW : naranja ? ORANGE_DATE_WINDOW : DIAL.window;
  const frameT = 0.28;
  const frameH = 0.22;
  const frameBars: [number, number, number, number][] = [
    [w.x, w.y + w.height / 2 + frameT / 2, w.width + frameT * 2, frameT],
    [w.x, w.y - w.height / 2 - frameT / 2, w.width + frameT * 2, frameT],
    [w.x - w.width / 2 - frameT / 2, w.y, frameT, w.height],
    [w.x + w.width / 2 + frameT / 2, w.y, frameT, w.height],
  ];
  for (const [x, y, bw, bh] of vintage ? [] : frameBars) {
    const bar = new Mesh(new RoundedBoxGeometry(bw, bh, frameH, 2, 0.06), polished);
    bar.position.set(x, y, DIAL.zFace + frameH / 2);
    dial.add(bar);
  }

  // Índices aplicados con inserto luminiscente (no hay índice a las 3: ahí va la ventana)
  const { rInner, rOuter } = DIAL.indices;
  const len = rOuter - rInner;
  const idxGeo = new RoundedBoxGeometry(0.78, len, 0.42, 2, 0.12);
  const idxLumeGeo = new RoundedBoxGeometry(0.3, len * 0.72, 0.1, 1, 0.04);
  const addIndex = (angle: number, dx = 0) => {
    const holder = new Group();
    holder.rotation.z = -angle;
    const idx = new Mesh(idxGeo, indexMat);
    idx.position.set(dx, rInner + len / 2, DIAL.zFace + 0.21);
    const insert = new Mesh(idxLumeGeo, lumeMat);
    insert.position.set(dx, rInner + len / 2, DIAL.zFace + 0.44);
    holder.add(idx, insert);
    dial.add(holder);
  };
  for (let h = 0; h < 12; h++) {
    if ((h === 3 && !naranja) || (vintage && h === 9) || (blanca && h % 3 === 0)) continue;
    const a = (h / 12) * Math.PI * 2;
    if (h === 0 && !vintage) {
      addIndex(a, -0.6);
      addIndex(a, 0.6);
    } else addIndex(a);
  }

  /* ---------- Rehaut ---------- */
  const flange = new Group();
  flange.name = 'rehaut';
  const flangeMat = new MeshPhysicalMaterial({
    map: makeFlangeTexture(
      FLANGE.innerR / FLANGE.outerR,
      opts.maxAnisotropy,
      1024,
      vintage
        ? { base: '#d6cdb9', ink: '#2a2722', soft: 'rgba(42, 39, 34, 0.5)' }
        : blanca
          ? { base: '#eeeeeb', ink: '#17191d', soft: 'rgba(23, 25, 29, 0.55)' }
          : undefined,
      blanca,
    ),
    metalness: 0.2,
    roughness: 0.45,
  });
  flange.add(flatRing(FLANGE.innerR, FLANGE.outerR, FLANGE.zInner, FLANGE.zOuter, flangeMat, 192));

  /* ---------- Agujas ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  // Las agujas del cronógrafo vintage son doradas, sin laca roja
  // En la esfera blanca, el segundero del cronógrafo y las agujas de los contadores son de acero
  // En la naranja, la trotadora y las agujas de los contadores van en negro
  const red = naranja ? indexMat : vintage || blanca ? polished : redLacquer();

  const hour = buildBatonHand(8.0, 1.25, polished, lumeMat);
  hour.position.z = DIAL.zFace + 0.5;
  const minute = buildBatonHand(12.6, 1.0, polished, lumeMat);
  minute.position.z = DIAL.zFace + 0.78;
  const chrono = buildNeedleHand(13.9, 3.4, 0.22, red);
  chrono.position.z = DIAL.zFace + 1.06;
  hands.add(hour, minute, chrono);

  // Tapa central
  const cap = new Mesh(new CylinderGeometry(0.75, 0.75, 0.5, 32), red);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = DIAL.zFace + 1.25;
  hands.add(cap);

  // Agujas de subesferas
  const subHands = subdials.map((sub) => {
    const hand = buildNeedleHand(DIAL.subRadius * 0.9, 0.9, 0.16, sub.name === 'segundos' ? polished : red);
    hand.position.set(sub.x, sub.y, DIAL.zFace + 0.3);
    const hub = new Mesh(new CylinderGeometry(0.34, 0.34, 0.26, 20), polished);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(sub.x, sub.y, DIAL.zFace + 0.42);
    hands.add(hand, hub);
    return { name: sub.name, hand };
  });

  const TAU = Math.PI * 2;
  const setTime = (now: Date, chronoSeconds: number, smooth: boolean) => {
    const ms = now.getMilliseconds();
    const s = now.getSeconds() + (smooth ? ms / 1000 : 0);
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    hour.rotation.z = -(h / 12) * TAU;
    minute.rotation.z = -(m / 60) * TAU;
    // Cronógrafo: aguja central = segundos, subesfera 12 = 30 min, subesfera 6 = 12 h
    const cs = smooth ? chronoSeconds : Math.floor(chronoSeconds * 8) / 8;
    chrono.rotation.z = -((cs % 60) / 60) * TAU;
    for (const { name, hand } of subHands) {
      if (name === 'segundos') hand.rotation.z = -((smooth ? s : Math.floor(s)) / 60) * TAU;
      if (name === 'minutos') hand.rotation.z = -(((cs / 60) % 30) / 30) * TAU;
      if (name === 'horas') hand.rotation.z = -(((cs / 3600) % 12) / 12) * TAU;
      if (name === 'dia') hand.rotation.z = -(now.getDay() / 7) * TAU;
    }
  };

  return { dial, flange, hands, setTime };
}

/** Aguja tipo bastón facetada con inserto luminiscente. Apunta a +Y desde el eje. */
function buildBatonHand(length: number, width: number, metal: Material, lumeMat: Material) {
  const g = new Group();
  const s = new Shape();
  const tail = 1.6;
  s.moveTo(-width * 0.32, -tail);
  s.lineTo(width * 0.32, -tail);
  s.lineTo(width / 2, 0.6);
  s.lineTo(width / 2, length - width * 0.8);
  s.lineTo(0, length);
  s.lineTo(-width / 2, length - width * 0.8);
  s.lineTo(-width / 2, 0.6);
  s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 });
  g.add(new Mesh(geo, metal));

  const l = new Shape();
  const lw = width * 0.26;
  l.moveTo(-lw, 1.6);
  l.lineTo(lw, 1.6);
  l.lineTo(lw, length - width * 1.1);
  l.lineTo(-lw, length - width * 1.1);
  l.closePath();
  const lumeMesh = new Mesh(new ExtrudeGeometry(l, { depth: 0.06, bevelEnabled: false }), lumeMat);
  lumeMesh.position.z = 0.2;
  g.add(lumeMesh);
  return g;
}

/** Aguja fina con contrapeso (cronógrafo y subesferas). */
function buildNeedleHand(length: number, tail: number, width: number, material: Material) {
  const s = new Shape();
  s.moveTo(-width * 1.6, -tail);
  s.lineTo(width * 1.6, -tail);
  s.lineTo(width * 0.8, -tail * 0.35);
  s.lineTo(width * 0.5, length - 0.6);
  s.lineTo(0, length);
  s.lineTo(-width * 0.5, length - 0.6);
  s.lineTo(-width * 0.8, -tail * 0.35);
  s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
  const g = new Group();
  g.add(new Mesh(geo, material));
  return g;
}
