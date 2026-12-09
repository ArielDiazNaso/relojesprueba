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
import { blackEnamel, lume, orangeLacquer, polishedSteel, redLacquer } from '../materials';
import {
  makeBlueDialTexture,
  makeDialTexture,
  makeFlangeTexture,
  makeOrangeDialTexture,
  makeVintageDialTexture,
  makeWhiteDialTexture,
} from '../textures';
import { flatRing } from './helpers';

export interface DialBuild {
  dial: Group;
  flange: Group;
  hands: Group;
  /** Mueve agujas según la hora real y el cronógrafo. */
  setTime: (now: Date, chronoSeconds: number, smoothSeconds: boolean) => void;
}

/** negra: tres contadores y día/fecha · vintage: clara de dos contadores · blanca: tres contadores, 12-6-9 y fecha. */
export type DialVariant = 'negra' | 'vintage' | 'blanca' | 'naranja' | 'azul';

export function buildDial(opts: { brand: string; date: Date; maxAnisotropy: number; variant?: DialVariant }): DialBuild {
  const vintage = opts.variant === 'vintage';
  const blanca = opts.variant === 'blanca';
  const naranja = opts.variant === 'naranja';
  // Azul de tres agujas: sin contadores, segundero central naranja y fecha a las 3
  const azul = opts.variant === 'azul';
  const subdials: readonly Subdial[] = azul ? [] : vintage ? VINTAGE_SUBDIALS : naranja ? ORANGE_SUBDIALS : DIAL.subdials;
  /* ---------- Esfera ---------- */
  const dial = new Group();
  dial.name = 'esfera';

  const makeFace = vintage
    ? makeVintageDialTexture
    : blanca
      ? makeWhiteDialTexture
      : naranja
        ? makeOrangeDialTexture
        : azul
          ? makeBlueDialTexture
          : makeDialTexture;
  const faceMat = new MeshPhysicalMaterial({
    map: makeFace({ date: opts.date, brand: opts.brand, maxAnisotropy: opts.maxAnisotropy }),
    metalness: 0.35,
    roughness: 0.42,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.8,
  });
  // Soleil de color (naranja y azul): poco metal para que el entorno oscuro no lo apague,
  // laca brillante encima y un poco de emisión para conservar la saturación del color
  if (naranja || azul) {
    faceMat.metalness = naranja ? 0.12 : 0.3;
    faceMat.roughness = 0.24;
    faceMat.clearcoat = 1;
    faceMat.clearcoatRoughness = 0.05;
    faceMat.envMapIntensity = 1.15;
    faceMat.emissiveMap = faceMat.map;
    faceMat.emissive.set('#ffffff');
    faceMat.emissiveIntensity = naranja ? 0.34 : 0.2;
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
  if (vintage || blanca || naranja || azul) body.material = polished;
  // Negro laqueado: relleno de los índices y agujas negras de la esfera naranja
  const blackLacquer = new MeshPhysicalMaterial({
    color: '#0d0e11',
    metalness: 0.3,
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.2,
  });
  // Esfera naranja: índices de acero pulido con relleno negro, así brillan y contrastan con el soleil
  const indexMat = polished;
  const indexInsert = naranja ? blackLacquer : lumeMat;

  // Aros pulidos de las subesferas, con escalón interior para que se lean hundidas
  const subRingGeo = new TorusGeometry(DIAL.subRadius + 0.05, 0.11, 10, 128);
  const subStepGeo = new TorusGeometry(DIAL.subRadius - 0.12, 0.05, 6, 128);
  for (const sub of subdials) {
    const ring = new Mesh(subRingGeo, polished);
    ring.position.set(sub.x, sub.y, DIAL.zFace + 0.05);
    const step = new Mesh(subStepGeo, polished);
    step.position.set(sub.x, sub.y, DIAL.zFace + 0.01);
    dial.add(ring, step);
  }

  // Marco de la ventana de día y fecha
  const w = blanca || azul ? DATE_WINDOW : naranja ? ORANGE_DATE_WINDOW : DIAL.window;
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
  // Índices facetados: más segmentos de redondeo para que el canto pulido tome un filo de luz
  const wide = azul ? 1.05 : 0.78;
  const idxGeo = new RoundedBoxGeometry(wide, len, 0.46, 4, 0.14);
  const idxLumeGeo = new RoundedBoxGeometry(wide * 0.44, len * 0.74, 0.1, 2, 0.04);
  const addIndex = (angle: number, dx = 0) => {
    const holder = new Group();
    holder.rotation.z = -angle;
    const idx = new Mesh(idxGeo, indexMat);
    idx.position.set(dx, rInner + len / 2, DIAL.zFace + 0.23);
    const insert = new Mesh(idxLumeGeo, indexInsert);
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
          : azul
            ? { base: '#0a2350', ink: '#eef3fb', soft: 'rgba(238, 243, 251, 0.55)' }
            : undefined,
      blanca,
    ),
    metalness: 0.2,
    roughness: 0.32,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1,
  });
  flange.add(flatRing(FLANGE.innerR, FLANGE.outerR, FLANGE.zInner, FLANGE.zOuter, flangeMat, 192));

  /* ---------- Agujas ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  // Las agujas del cronógrafo vintage son doradas, sin laca roja
  // En la esfera blanca, el segundero del cronógrafo y las agujas de los contadores son de acero
  // En la naranja, la trotadora y las agujas de los contadores van en negro
  // En la azul, el segundero central es naranja laqueado
  const red = naranja ? blackLacquer : azul ? orangeLacquer() : vintage || blanca ? polished : redLacquer();

  // Las agujas de la azul son más anchas (lectura rápida de reloj deportivo)
  const hour = buildBatonHand(8.0, azul ? 1.6 : 1.25, polished, lumeMat);
  hour.position.z = DIAL.zFace + 0.5;
  const minute = buildBatonHand(12.6, azul ? 1.3 : 1.0, polished, lumeMat);
  minute.position.z = DIAL.zFace + 0.78;
  const chrono = buildNeedleHand(13.9, 3.4, azul ? 0.26 : 0.22, red);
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
    // Sin cronógrafo, la aguja central marca los segundos de la hora real
    chrono.rotation.z = -(((azul ? (smooth ? s : Math.floor(s)) : cs) % 60) / 60) * TAU;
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
  // Biselado de 3 pasos: el canto redondeado devuelve un filo de luz como una aguja diamantada
  const geo = new ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 3 });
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
  const geo = new ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 2 });
  const g = new Group();
  g.add(new Mesh(geo, material));
  return g;
}
