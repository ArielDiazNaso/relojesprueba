import { CircleGeometry, Group, Mesh, MeshPhysicalMaterial, Path, PlaneGeometry, Shape, SphereGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { disposeObject, flatRing, lathe } from '../parts/helpers';
import { applique, assembler, engravedBack, ext, linkBracelet, loft, poly, roundRect, satin, shiny, superR, TAU, xCap, xCyl, zCyl, type XY } from '../parts/kit';
import { brushedTexture } from '../parts/kitTextures';
import { makeClaspTexture } from '../textures';
import type { ModelStyle } from '../style';
import type { WatchModel } from '../types';
import { buildLonginesMovement } from '../longines/movement';
import {
  drawOrientCrest, KING, makeKingBackTexture, makeKingDialTexture, makeKingRingTexture, makeOrientCaseTopTexture, makeOrientCrownTexture,
  makeWorldBackTexture, makeWorldDialTexture, makeWorldRingTexture, WORLD,
} from './textures';

type Opts = { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle };
type Win = { x: number; y: number; w: number; h: number };

/**
 * Orient King Diver y Orient World Diver (automáticos de 21 rubíes, doble corona), modelados según las fotos de las piezas.
 * Comparten calibre en cinco capas (el de src/three/longines con la leyenda de Orient), agujas, coronas y cierre del brazalete.
 */

/** Ventana con marco pulido para el día o la fecha. */
function windowFrame(w: Win, z: number, mat: MeshPhysicalMaterial) {
  const frame = roundRect(new Shape(), w.w + 0.9, w.h + 0.9, 0.15);
  frame.holes.push(roundRect(new Path(), w.w, w.h, 0.08));
  const m = new Mesh(ext(frame, 0.22, 0.1), mat);
  m.position.set(w.x, w.y, z + 0.1);
  return m;
}

/** Aguja tipo espada con filete luminoso. Devuelve el grupo ya ubicado a la altura `z`. */
function sword(len: number, w: number, z: number, steel: MeshPhysicalMaterial, lume: MeshPhysicalMaterial) {
  const g = new Group();
  g.add(new Mesh(ext(poly(new Shape(), [[-w * 0.55, -2.3], [w * 0.55, -2.3], [w, len * 0.6], [0, len], [-w, len * 0.6]]), 0.14, 0.05), steel));
  const inlay = new Mesh(ext(poly(new Shape(), [[-w * 0.36, 0.6], [w * 0.36, 0.6], [w * 0.62, len * 0.6], [0, len - 0.9], [-w * 0.62, len * 0.6]]), 0.05, 0), lume);
  inlay.position.z = 0.17;
  g.add(inlay);
  g.position.z = z;
  return g;
}

/** Corona estriada sobre el eje X, a `angle` radianes y con la caja a `r` mm del centro. */
function crownAt(angle: number, r: number, head: number, mat: MeshPhysicalMaterial, capMat: MeshPhysicalMaterial) {
  const g = new Group();
  g.name = 'corona';
  g.add(xCyl(r - 2.6, r + 0.4, 1.05, mat), xCyl(r - 0.9, r + 2.5, head, mat, 24, 0.09), xCap(r + 2.52, head * 0.97, capMat));
  g.rotation.z = angle;
  g.position.z = -1.1;
  return g;
}

/** Cierre desplegable con la firma ORIENT y el resto de los eslabones de cada lado. */
function claspCover(an: number, linkMat: MeshPhysicalMaterial, black: MeshPhysicalMaterial) {
  const clasp = new Group();
  clasp.add(new Mesh(new RoundedBoxGeometry(17.4, 15, 2.2, 4, 0.6), linkMat));
  const plate = new Mesh(new PlaneGeometry(10.5, 3.9), new MeshPhysicalMaterial({ map: makeClaspTexture('ORIENT', an), metalness: 0.9, roughness: 0.3, envMapIntensity: 1.5 }));
  plate.position.set(0, 0.8, 1.13);
  clasp.add(plate);
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const pin = new Mesh(new RoundedBoxGeometry(0.2, 0.7, 0.7, 1, 0.1), black);
    pin.position.set(s * 8.7, -5 + i * 2.6, 0.1);
    clasp.add(pin);
  }
  return clasp;
}

/* ============================ King Diver ============================ */

export function buildKingDiver(opts: Opts): WatchModel {
  const an = opts.maxAnisotropy;
  const { root, nodes, anchors, add, anchor } = assembler();
  const bright = shiny();
  const flank = satin(0.36);
  const black = new MeshPhysicalMaterial({ color: '#101114', roughness: 0.35, clearcoat: 0.6 });
  const lume = new MeshPhysicalMaterial({ color: '#dfe8c8', roughness: 0.55, emissive: '#a8b98a', emissiveIntensity: 0.18 });

  /* Caja redonda de acero cepillado con cuatro asas */
  const caseBody = new Group();
  caseBody.name = 'caja';
  const topMat = new MeshPhysicalMaterial({ color: '#e2e5ea', map: makeOrientCaseTopTexture(an), metalness: 0.92, roughness: 0.34, envMapIntensity: 1.6 });
  caseBody.add(
    loft([{ r: 16.8, z: 1.9 }, { r: 20.4, z: 1.3 }], topMat, 26, 220),
    loft([{ r: 20.4, z: 1.3 }, { r: 20.4, z: -4.0 }], flank, 26, 220),
    loft([{ r: 20.4, z: -4.0 }, { r: 18.2, z: -5.2 }, { r: 16.2, z: -5.2 }, { r: 16.2, z: 1.9 }], satin(0.42), 26, 220),
  );
  for (const sx of [1, -1]) for (const sy of [1, -1]) {
    const lug = new Mesh(new RoundedBoxGeometry(4.6, 8.4, 5.2, 3, 0.9), flank);
    lug.position.set(sx * 10.9, sy * 20.8, -1.4);
    caseBody.add(lug);
  }
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -16, -11, 1.0);
  const backTex = makeKingBackTexture(an);
  add(engravedBack({ r: 17.0, plateR: 13.0, z: -5.2, map: backTex.map, bumpMap: backTex.bump, notches: 6, roughness: 0.3 }), 'caja', [0, 0, -1], 49, [0.08, 0.6]);

  /* Calibre automático de 21 rubíes */
  const mv = buildLonginesMovement(an, 'ORIENT · AUTOMATIC · 21 JEWELS · JAPAN');
  for (const l of mv.layers) add(l.group, 'movimiento', [0, 0, -1], l.distance, l.range);
  anchor(mv.label.parent, 'movimiento', ...mv.label.at);

  /* Esfera antracita, índices de bloque con lumen y ventanas */
  const z = 0.9;
  const dial = new Group();
  dial.name = 'esfera';
  const face = new Mesh(
    new CircleGeometry(KING.dialR, 160),
    new MeshPhysicalMaterial({ map: makeKingDialTexture(opts.date ?? new Date(), an), metalness: 0.5, roughness: 0.4, envMapIntensity: 1.2, clearcoat: 0.12 }),
  );
  face.position.z = z;
  dial.add(face, zCyl(KING.dialR, 0.4, flank, 0, 0, z - 0.22, 120));
  const facet = satin(0.18, '#cfd3d9');
  for (let h = 0; h < 12; h++) {
    if (h === 3 || h === 9) continue; // ventanas de fecha y día
    const a = -(h / 12) * TAU;
    const g = new Group();
    const block = new Mesh(new RoundedBoxGeometry(1.35, 1.35, 0.6, 2, 0.1), facet);
    const inset = new Mesh(new RoundedBoxGeometry(0.8, 0.8, 0.1, 1, 0.04), lume);
    inset.position.z = 0.3;
    const holder = new Group();
    holder.add(block, inset);
    holder.position.set(0, 11.7, z + 0.34);
    g.add(holder);
    g.rotation.z = a;
    dial.add(g);
  }
  dial.add(windowFrame(KING.day, z, bright), windowFrame(KING.date, z, bright));
  add(dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  anchor(dial, 'esfera', 7.0, -7.4, 1.0);
  const ring = new Group();
  const ringMat = new MeshPhysicalMaterial({ map: makeKingRingTexture(14.7, 17.5, an), metalness: 0.4, roughness: 0.42, envMapIntensity: 1.1 });
  ring.add(flatRing(KING.dialR - 0.1, 17.5, z + 0.25, z + 0.55, ringMat, 160));
  add(ring, 'esfera', [0, 0, 1], 29, [0.12, 0.66]);

  /* Agujas: espadas con lumen y segundero naranja con contrapeso */
  const hands = new Group();
  hands.name = 'agujas';
  const hour = sword(8.4, 1.45, z + 0.95, facet, lume);
  const minute = sword(12.8, 1.15, z + 1.25, facet, lume);
  const orange = new MeshPhysicalMaterial({ color: '#f26a1e', roughness: 0.4, clearcoat: 0.4 });
  const seconds = new Group();
  seconds.add(
    new Mesh(ext(poly(new Shape(), [[-0.17, -4.6], [0.17, -4.6], [0.1, 13.3], [-0.1, 13.3]]), 0.07, 0.02), orange),
    zCyl(0.62, 0.2, orange, 0, 0, 0.1, 28), zCyl(0.2, 0.1, black, 0, 0, 0.22, 14), zCyl(0.5, 0.2, orange, 0, -3.8, 0.1, 20),
  );
  seconds.position.z = z + 1.55;
  hands.add(hour, minute, seconds);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

  /* Bisel pulido liso y cristal */
  const bezel = new Group();
  bezel.name = 'bisel';
  bezel.add(lathe([[17.5, 1.5], [17.5, 3.0], [18.2, 3.45], [19.5, 3.2], [20.2, 1.9]], bright, 200));
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -12.6, 12.6, 3.6);
  const crystal = buildCrystal();
  crystal.scale.z = 1.08;
  crystal.position.z = -0.3;
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

  /* Doble corona: la de las 3 da cuerda y pone la hora, la de las 4 mueve el anillo interno */
  const capMat = new MeshPhysicalMaterial({ map: makeOrientCrownTexture(an), metalness: 0.9, roughness: 0.28, envMapIntensity: 1.7 });
  const up = crownAt(0.06, 20.4, 2.4, bright, capMat);
  const down = crownAt(-0.5, 20.4, 2.0, bright, capMat);
  add(up, 'corona', [Math.cos(0.06), Math.sin(0.06), 0], 11, [0.18, 0.68]);
  add(down, 'corona', [Math.cos(-0.5), Math.sin(-0.5), 0], 15, [0.18, 0.68]);
  anchor(up, 'corona', 24.0, 0, 0);

  /* Brazalete de tres eslabones con cierre firmado ORIENT */
  const pitch = 6.4;
  const linkMat = new MeshPhysicalMaterial({ color: '#d2d6dc', map: brushedTexture(an), metalness: 0.92, roughness: 0.32, envMapIntensity: 1.6 });
  linkMat.map!.repeat.set(1, 1);
  const side = (sign: 1 | -1, endCap?: Group) =>
    linkBracelet({
      sign, pitch, taper: 0.76, endCap,
      parts: [
        { geo: new RoundedBoxGeometry(8.2, pitch * 0.9, 2.6, 3, 0.4), mat: linkMat, at: [0, 0, -0.9] },
        { geo: new RoundedBoxGeometry(5.3, pitch * 0.9, 2.5, 3, 0.4), mat: linkMat, at: [7.4, pitch * 0.45, -0.9] },
        { geo: new RoundedBoxGeometry(5.3, pitch * 0.9, 2.5, 3, 0.4), mat: linkMat, at: [-7.4, pitch * 0.45, -0.9] },
      ],
    });
  const upSide = side(1);
  add(upSide.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(upSide.group, 'brazalete', upSide.labelPoint.x, upSide.labelPoint.y, upSide.labelPoint.z);
  add(side(-1, claspCover(an, linkMat, black)).group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

  return {
    root, nodes, anchors,
    update: (s) => {
      const sec = s.now.getSeconds() + (s.reducedMotion ? 0 : s.now.getMilliseconds() / 1000);
      const m = s.now.getMinutes() + sec / 60;
      const h = (s.now.getHours() % 12) + m / 60;
      hour.rotation.z = -(h / 12) * TAU;
      minute.rotation.z = -(m / 60) * TAU;
      seconds.rotation.z = -(sec / 60) * TAU;
      mv.animate(s.elapsed, s.rotorAngle, s.reducedMotion);
    },
    dispose: () => disposeObject(root),
  };
}

/* ============================ World Diver ============================ */

/** Silueta tonneau: ancha en el medio y recta arriba y abajo, donde entra el brazalete. */
const tonneau = superR(21.4, 24, 2.4);
const outline = (k = 1) => (t: number) => Math.min(tonneau(t), 21.6 / Math.max(1e-6, Math.abs(Math.sin(t)))) * k;

export function buildWorldDiver(opts: Opts): WatchModel {
  const an = opts.maxAnisotropy;
  const { root, nodes, anchors, add, anchor } = assembler();
  const bright = shiny();
  const flank = satin(0.36);
  const black = new MeshPhysicalMaterial({ color: '#101114', roughness: 0.35, clearcoat: 0.6 });
  const lume = new MeshPhysicalMaterial({ color: '#e4ecd0', roughness: 0.55, emissive: '#a8b98a', emissiveIntensity: 0.2 });

  /* Caja tonneau cepillada */
  const caseBody = new Group();
  caseBody.name = 'caja';
  const topMat = new MeshPhysicalMaterial({ color: '#e2e5ea', map: makeOrientCaseTopTexture(an), metalness: 0.92, roughness: 0.34, envMapIntensity: 1.6 });
  caseBody.add(
    loft([{ r: 15.2, z: 2.3 }, { r: outline(0.985), z: 1.0 }], topMat, 26, 320),
    loft([{ r: outline(0.985), z: 1.0 }, { r: outline(), z: 0.75 }], bright, 26, 320),
    loft([{ r: outline(), z: 0.75 }, { r: outline(), z: -4.0 }], flank, 26, 320),
    loft([{ r: outline(), z: -4.0 }, { r: 18.6, z: -5.2 }, { r: 16.4, z: -5.2 }, { r: 16.4, z: 2.3 }], satin(0.42), 26, 320),
  );
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -18.2, -8.5, 1.2);
  const backTex = makeWorldBackTexture(an);
  add(engravedBack({ r: 17.9, plateR: 13.6, z: -5.2, map: backTex.map, bumpMap: backTex.bump, notches: 6, roughness: 0.3 }), 'caja', [0, 0, -1], 49, [0.08, 0.6]);

  /* Calibre automático de 21 rubíes */
  const mv = buildLonginesMovement(an, 'ORIENT · AUTOMATIC · 21 JEWELS · JAPAN');
  for (const l of mv.layers) add(l.group, 'movimiento', [0, 0, -1], l.distance, l.range);
  anchor(mv.label.parent, 'movimiento', ...mv.label.at);

  /* Esfera negra con ciudades, anillo de 24 horas con lumen y fechador con lupa */
  const z = 0.9;
  const dial = new Group();
  dial.name = 'esfera';
  const face = new Mesh(
    new CircleGeometry(WORLD.dialR, 160),
    new MeshPhysicalMaterial({ map: makeWorldDialTexture(opts.date ?? new Date(), an), metalness: 0.5, roughness: 0.4, envMapIntensity: 1.2, clearcoat: 0.12 }),
  );
  face.position.z = z;
  dial.add(face, zCyl(WORLD.dialR, 0.4, flank, 0, 0, z - 0.22, 120));
  const facet = satin(0.18, '#cfd3d9');
  for (let k = 0; k < 4; k++) {
    // Puntos de aplique del escudo y de las cuatro esquinas, como en la foto
    const a = (k / 4) * TAU + Math.PI / 4;
    dial.add(zCyl(0.32, 0.24, facet, Math.cos(a) * 6.4, Math.sin(a) * 6.4, z + 0.1, 16));
  }
  const crestPlate = applique(5, 3, an, drawOrientCrest, ['#c8ccd2', '#8f949c'], 0.1);
  crestPlate.position.set(0, 6.4, z + 0.06);
  dial.add(crestPlate, windowFrame(WORLD.day, z, bright), windowFrame(WORLD.date, z, bright));
  add(dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  anchor(dial, 'esfera', 7.0, -7.4, 1.0);
  const ring = new Group();
  const ringMat = new MeshPhysicalMaterial({ map: makeWorldRingTexture(16.0, an), metalness: 0.4, roughness: 0.42, envMapIntensity: 1.1 });
  ring.add(flatRing(12.4, 16.0, z + 0.3, z + 0.6, ringMat, 180));
  add(ring, 'esfera', [0, 0, 1], 29, [0.12, 0.66]);

  /* Agujas con lumen y segundero fino */
  const hands = new Group();
  hands.name = 'agujas';
  const hour = sword(8.2, 1.35, z + 0.95, facet, lume);
  const minute = sword(12.4, 1.1, z + 1.25, facet, lume);
  const seconds = new Group();
  seconds.add(
    new Mesh(ext(poly(new Shape(), [[-0.2, -4.4], [0.2, -4.4], [0.07, 13.6], [-0.07, 13.6]]), 0.07, 0.02), facet),
    zCyl(0.6, 0.2, bright, 0, 0, 0.1, 28), zCyl(0.2, 0.1, black, 0, 0, 0.22, 14),
  );
  seconds.position.z = z + 1.55;
  hands.add(hour, minute, seconds);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

  /* Bisel acanalado: aro de dientes redondos y escalón pulido */
  const bezel = new Group();
  bezel.name = 'bisel';
  const teeth = new Shape();
  const N = 84;
  for (let i = 0; i < N * 2; i++) {
    const a = (i / (N * 2)) * TAU;
    const r = i % 2 ? 17.9 : 17.2;
    const p: XY = [Math.cos(a) * r, Math.sin(a) * r];
    if (i === 0) teeth.moveTo(...p);
    else teeth.lineTo(...p);
  }
  teeth.closePath();
  teeth.holes.push(new Path().absarc(0, 0, 15.3, 0, TAU, true) as Path);
  const toothRing = new Mesh(ext(teeth, 1.5, 0.12, 64), satin(0.3, '#d3d7dd'));
  toothRing.position.z = 1.9;
  bezel.add(toothRing, lathe([[15.3, 1.9], [15.3, 3.7], [15.75, 3.75]], bright, 180));
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -12.0, 12.0, 3.8);
  const crystal = buildCrystal();
  crystal.scale.z = 1.12;
  crystal.position.z = -0.35;
  // Lupa ciclope sobre el fechador
  const lens = new Mesh(
    new SphereGeometry(2.7, 40, 20, 0, TAU, 0, 0.7),
    new MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, roughness: 0.04, clearcoat: 1, envMapIntensity: 2.2 }),
  );
  lens.rotation.x = Math.PI / 2;
  lens.scale.set(1.08, 0.42, 0.92);
  lens.position.set(WORLD.date.x, 0, 1.5);
  crystal.add(lens);
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

  /* Doble corona con el escudo de Orient */
  const capMat = new MeshPhysicalMaterial({ map: makeOrientCrownTexture(an), metalness: 0.9, roughness: 0.28, envMapIntensity: 1.7 });
  const rUp = outline()(0.17);
  const rDown = outline()(-0.32);
  const up = crownAt(0.17, rUp, 2.5, bright, capMat);
  const down = crownAt(-0.32, rDown, 2.2, bright, capMat);
  add(up, 'corona', [Math.cos(0.17), Math.sin(0.17), 0], 11, [0.18, 0.68]);
  add(down, 'corona', [Math.cos(-0.32), Math.sin(-0.32), 0], 15, [0.18, 0.68]);
  anchor(up, 'corona', rUp + 3.2, 0, 0);

  /* Brazalete de placas anchas con ranuras y cierre firmado ORIENT */
  const pitch = 7.2;
  const linkMat = new MeshPhysicalMaterial({ color: '#d2d6dc', map: brushedTexture(an), metalness: 0.92, roughness: 0.32, envMapIntensity: 1.6 });
  linkMat.map!.repeat.set(1, 1);
  const side = (sign: 1 | -1, endCap?: Group) =>
    linkBracelet({
      sign, pitch, taper: 0.78, endCap,
      path: [[21.6, -1.4], [26.6, -2.8], [31.8, -7.0], [34.8, -15], [35.2, -26], [31.6, -37], [23.4, -45.2], [12.4, -50.2], [1.6, -51.6]],
      parts: [
        { geo: new RoundedBoxGeometry(21.4, pitch * 0.84, 2.6, 3, 0.45), mat: linkMat, at: [0, 0, -0.9] },
        { geo: new RoundedBoxGeometry(21.4, 0.32, 0.5, 1, 0.1), mat: black, at: [0, -pitch * 0.46, -0.2] },
      ],
    });
  const upSide = side(1);
  add(upSide.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(upSide.group, 'brazalete', upSide.labelPoint.x, upSide.labelPoint.y, upSide.labelPoint.z);
  add(side(-1, claspCover(an, linkMat, black)).group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

  return {
    root, nodes, anchors,
    update: (s) => {
      const sec = s.now.getSeconds() + (s.reducedMotion ? 0 : s.now.getMilliseconds() / 1000);
      const m = s.now.getMinutes() + sec / 60;
      const h = (s.now.getHours() % 12) + m / 60;
      hour.rotation.z = -(h / 12) * TAU;
      minute.rotation.z = -(m / 60) * TAU;
      seconds.rotation.z = -(sec / 60) * TAU;
      mv.animate(s.elapsed, s.rotorAngle, s.reducedMotion);
    },
    dispose: () => disposeObject(root),
  };
}
