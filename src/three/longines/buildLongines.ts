import { CircleGeometry, Group, Mesh, MeshPhysicalMaterial, Path, Shape } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { disposeObject, flatRing, lathe } from '../parts/helpers';
import { applique, assembler, engravedBack, ext, linkBracelet, loft, poly, roundRect, satin, shiny, superR, TAU, xCap, xCyl, zCyl, type XY } from '../parts/kit';
import { brushedTexture } from '../parts/kitTextures';
import type { ModelStyle } from '../style';
import type { WatchModel } from '../types';
import { buildLonginesMovement } from './movement';
import { drawLonginesLogo, LG, makeCaseTopTexture, makeLonginesBackTexture, makeLonginesCrownTexture, makeLonginesDialTexture, wingedHourglass } from './textures';

/** Silueta tonneau: óvalo ancho cortado recto arriba y abajo, donde entra el brazalete. */
const tonneau = superR(20.6, 25, 2.2);
const outline = (k = 1) => (t: number) => Math.min(tonneau(t), 21.8 / Math.max(1e-6, Math.abs(Math.sin(t)))) * k;

/**
 * Longines Conquest Automatic de los setenta, modelado según las fotos de la pieza: caja tonneau con
 * cepillado radial, esfera plateada vertical con aplique alado, índices bastón con filete negro, corona
 * firmada, brazalete integrado con cierre alado en relieve, tapa numerada y calibre automático completo.
 */
export function buildLongines(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
  const an = opts.maxAnisotropy;
  const { root, nodes, anchors, add, anchor } = assembler();
  const bright = shiny();
  const flank = satin(0.36);
  const black = new MeshPhysicalMaterial({ color: '#101114', roughness: 0.35, clearcoat: 0.6 });

  /* ---------- Caja tonneau ---------- */
  const caseBody = new Group();
  caseBody.name = 'caja';
  const topMat = new MeshPhysicalMaterial({ color: '#e2e5ea', map: makeCaseTopTexture(an), metalness: 0.92, roughness: 0.33, envMapIntensity: 1.6 });
  caseBody.add(
    loft([{ r: 16.6, z: 2.5 }, { r: outline(0.985), z: 1.0 }], topMat, 26, 320),
    loft([{ r: outline(0.985), z: 1.0 }, { r: outline(), z: 0.75 }], bright, 26, 320),
    loft([{ r: outline(), z: 0.75 }, { r: outline(), z: -3.9 }], flank, 26, 320),
    loft([{ r: outline(), z: -3.9 }, { r: 18.4, z: -5.2 }, { r: 16.4, z: -5.2 }, { r: 16.4, z: 2.5 }], satin(0.42), 26, 320),
  );
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -18.2, -8.5, 1.2);

  const backTex = makeLonginesBackTexture('17510784', an);
  const caseBack = engravedBack({ r: 17.9, plateR: 13.6, z: -5.2, map: backTex.map, bumpMap: backTex.bump, notches: 6, roughness: 0.3 });
  add(caseBack, 'caja', [0, 0, -1], 49, [0.08, 0.6]);

  /* ---------- Calibre automático ---------- */
  const mv = buildLonginesMovement(an);
  for (const l of mv.layers) add(l.group, 'movimiento', [0, 0, -1], l.distance, l.range);
  anchor(mv.label.parent, 'movimiento', ...mv.label.at);

  /* ---------- Esfera ---------- */
  const z = 0.9;
  const dial = new Group();
  dial.name = 'esfera';
  const face = new Mesh(
    new CircleGeometry(LG.dialR, 160),
    new MeshPhysicalMaterial({ map: makeLonginesDialTexture(opts.date ?? new Date(), an), metalness: 0.55, roughness: 0.36, envMapIntensity: 1.3, clearcoat: 0.15 }),
  );
  face.position.z = z;
  dial.add(face, zCyl(LG.dialR, 0.4, flank, 0, 0, z - 0.22, 120));
  const facet = satin(0.14, '#d7dbe1');
  const tritium = new MeshPhysicalMaterial({ color: '#e0d9a8', roughness: 0.55, emissive: '#a3ad7c', emissiveIntensity: 0.15 });
  // Índices bastón con filete negro al centro; dobles a las 12 y con punto de tritio a las 12, 6 y 9
  const baton = (a: number, dx: number, w: number, r0: number, r1: number) => {
    const g = new Group();
    const bar = new Mesh(new RoundedBoxGeometry(w, r1 - r0, 0.62, 2, 0.08), facet);
    const line = new Mesh(new RoundedBoxGeometry(w * 0.36, r1 - r0 - 0.05, 0.06, 1, 0.02), black);
    line.position.z = 0.31;
    const holder = new Group();
    holder.add(bar, line);
    holder.position.set(dx, (r0 + r1) / 2, z + 0.36);
    g.add(holder);
    g.rotation.z = a;
    dial.add(g);
  };
  for (let h = 0; h < 12; h++) {
    const a = -(h / 12) * TAU;
    if (h === 0) for (const s of [1, -1]) baton(a, s * 0.62, 0.95, 9.9, 13.2);
    else if (h !== 3) baton(a, 0, h % 3 === 0 ? 1.7 : 1.1, 9.9, 13.2); // a las 3 va el fechador
    if (h === 0 || h === 6 || h === 9) {
      const dot = new Mesh(ext(roundRect(new Shape(), 0.55, 0.85, 0.22), 0.1, 0.03), tritium);
      dot.position.set(-Math.sin(a) * 9.1, Math.cos(a) * 9.1, z + 0.04);
      dot.rotation.z = a;
      dial.add(dot);
    }
  }
  const logo = applique(8, 1.8, an, drawLonginesLogo, ['#4b4d52', '#8d9199'], 0.12);
  logo.position.set(0, 7.2, z + 0.06);
  const wings = new Mesh(ext(wingedHourglass(5.4), 0.16, 0.03), satin(0.2, '#a9adb5'));
  wings.position.set(0, 5.5, z + 0.08);
  dial.add(logo, wings);
  const frame = roundRect(new Shape(), LG.date.w + 1.0, LG.date.h + 1.0, 0.15);
  frame.holes.push(roundRect(new Path(), LG.date.w, LG.date.h, 0.08));
  const df = new Mesh(ext(frame, 0.22, 0.1), bright);
  df.position.set(LG.date.x, LG.date.y, z + 0.1);
  dial.add(df);
  add(dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  anchor(dial, 'esfera', 7.0, -7.4, 1.0);
  const flange = new Group();
  flange.add(flatRing(LG.dialR - 0.1, 15.7, z + 0.1, 2.7, satin(0.2), 160));
  add(flange, 'esfera', [0, 0, 1], 29, [0.12, 0.66]);

  /* ---------- Agujas bastón con filete negro y tritio ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  const hand = (len: number, w: number, zPos: number) => {
    const g = new Group();
    g.add(new Mesh(ext(poly(new Shape(), [[-w / 2, -2.4], [w / 2, -2.4], [w / 2, len], [-w / 2, len]]), 0.14, 0.05), facet));
    for (const [y0, y1, mat, k] of [[1.6, len * 0.58, black, 0.36], [len * 0.63, len - 0.5, tritium, 0.42]] as const) {
      const strip = new Mesh(ext(poly(new Shape(), [[-w * k, y0], [w * k, y0], [w * k, y1], [-w * k, y1]] as XY[]), 0.04, 0), mat);
      strip.position.z = 0.19;
      g.add(strip);
    }
    g.position.z = z + zPos;
    hands.add(g);
    return g;
  };
  const hour = hand(8.6, 1.15, 0.95);
  const minute = hand(12.6, 0.95, 1.25);
  const seconds = new Group();
  seconds.add(
    new Mesh(ext(poly(new Shape(), [[-0.42, -4.2], [0.42, -4.2], [0.05, 13.6], [-0.05, 13.6]]), 0.07, 0.02), facet),
    zCyl(0.62, 0.2, bright, 0, 0, 0.1, 28), zCyl(0.2, 0.1, black, 0, 0, 0.22, 14),
  );
  seconds.position.z = z + 1.55;
  hands.add(seconds);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

  /* ---------- Aro pulido y cristal abombado ---------- */
  const bezel = new Group();
  bezel.name = 'bisel';
  bezel.add(lathe([[15.7, 2.4], [15.7, 3.9], [16.1, 4.05], [16.6, 3.5], [17.1, 2.45]], bright, 200));
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -11.6, 11.6, 4.0);
  const crystal = buildCrystal();
  crystal.scale.z = 1.12;
  crystal.position.z = -0.35;
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

  /* ---------- Corona estriada y firmada ---------- */
  const crown = new Group();
  crown.name = 'corona';
  const holder = new Group();
  holder.add(new Mesh(ext(wingedHourglass(3.5), 0.12, 0.03), satin(0.2, '#8f949c')));
  holder.rotation.y = Math.PI / 2;
  holder.position.set(23.5, -0.55, 0);
  crown.add(
    xCyl(18, 20.8, 1.5, bright),
    xCyl(20.3, 23.2, 2.9, bright, 26, 0.09),
    xCyl(23.2, 23.45, 2.7, bright),
    xCap(23.48, 2.66, new MeshPhysicalMaterial({ map: makeLonginesCrownTexture(an), metalness: 0.9, roughness: 0.28, envMapIntensity: 1.7 })),
    holder,
  );
  crown.position.z = -1.4;
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', 23.9, 0, 0);

  /* ---------- Brazalete integrado: placas cepilladas con muesca y cierre alado ---------- */
  const pitch = 7.6;
  const linkMat = new MeshPhysicalMaterial({ color: '#d2d6dc', map: brushedTexture(an), metalness: 0.92, roughness: 0.32, envMapIntensity: 1.6 });
  linkMat.map!.repeat.set(1, 1);
  const side = (sign: 1 | -1, endCap?: Group) =>
    linkBracelet({
      sign, pitch, taper: 0.76, endCap,
      path: [[21.6, -1.4], [26.6, -2.8], [31.8, -7.0], [34.8, -15], [35.2, -26], [31.6, -37], [23.4, -45.2], [12.4, -50.2], [1.6, -51.6]],
      parts: [
        { geo: new RoundedBoxGeometry(21.6, pitch * 0.66, 2.5, 3, 0.35), mat: linkMat, at: [0, -pitch * 0.16, -0.9] },
        { geo: new RoundedBoxGeometry(14.2, pitch * 0.36, 2.4, 3, 0.35), mat: linkMat, at: [0, pitch * 0.34, -0.9] },
        // Articulación pulida que asoma en las muescas laterales
        { geo: new RoundedBoxGeometry(20.2, pitch * 0.22, 1.5, 2, 0.5), mat: bright, at: [0, pitch * 0.34, -1.4] },
      ],
    });
  const clasp = new Group();
  const cover = new Mesh(new RoundedBoxGeometry(17.4, 15, 2.2, 4, 0.6), linkMat);
  const relief = new Mesh(ext(wingedHourglass(13), 0.3, 0.14), bright);
  relief.position.set(0, 0.6, 1.12);
  clasp.add(cover, relief);
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const pin = new Mesh(new RoundedBoxGeometry(0.2, 0.7, 0.7, 1, 0.1), black);
    pin.position.set(s * 8.7, -5 + i * 2.6, 0.1);
    clasp.add(pin);
  }
  const up = side(1);
  add(up.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(up.group, 'brazalete', up.labelPoint.x, up.labelPoint.y, up.labelPoint.z);
  add(side(-1, clasp).group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

  return {
    root, nodes, anchors,
    update: (s) => {
      const sec = s.now.getSeconds() + (s.reducedMotion ? 0 : s.now.getMilliseconds() / 1000); // automático: barrido continuo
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
