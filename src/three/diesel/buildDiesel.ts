import { BufferGeometry, CircleGeometry, Group, Mesh, MeshPhysicalMaterial, RingGeometry, Shape, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { disposeObject, flatRing, lathe } from '../parts/helpers';
import {
  applique, assembler, digit, engravedBack, ext, linkBracelet, loft, poly, roundRect, satin, screw, shiny, superR, TAU, xCap, xCyl, zCyl, type XY,
} from '../parts/kit';
import { brushedTexture } from '../parts/kitTextures';
import { buildQuartzLayers } from '../parts/quartzLayers';
import type { ModelStyle } from '../style';
import { makeClaspTexture } from '../textures';
import type { WatchModel } from '../types';
import { drawDieselLogo, DZ, makeDieselBackTexture, makeDieselChapterTexture, makeDieselCrownTexture, makeDieselDialTexture, makeDieselGuardTexture } from './textures';

/** Semiángulo de la guarda azul y posición de los pulsadores. */
const GUARD = 0.74;
const PUSHER = Math.PI / 6;

/** Sector de anillo inclinado, con UV planas referidas al radio exterior. */
function guardFace(r0: number, r1: number, z0: number, z1: number, half: number): BufferGeometry {
  const geo = new RingGeometry(r0, r1, 96, 2, -half, half * 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, z0 + ((Math.hypot(p.getX(i), p.getY(i)) - r0) / (r1 - r0)) * (z1 - z0));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Diesel DZ-4412, modelado según las fotos de la pieza: caja con cuatro placas atornilladas, aro y guarda
 * lateral azules con escala, esfera azul multicapa con trama piramidal, tres subesferas, corona con la "D",
 * brazalete de tres eslabones, tapa ONLY THE BRAVE y calibre de cuarzo cronógrafo en cinco capas.
 */
export function buildDiesel(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
  const an = opts.maxAnisotropy;
  const { root, nodes, anchors, add, anchor } = assembler();
  const steel = satin(0.36);
  const bright = shiny();
  const slot = new MeshPhysicalMaterial({ color: '#2a2d32', metalness: 0.5, roughness: 0.6 });
  const blue = () => new MeshPhysicalMaterial({ color: '#0b4297', metalness: 0.7, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.25 });

  /* ---------- Caja: cuerpo, cuatro placas en las esquinas y sus tornillos ---------- */
  const caseBody = new Group();
  caseBody.name = 'caja';
  const body = superR(21.5, 21.8, 2.1);
  const at = (k: number) => (t: number) => body(t) * k;
  caseBody.add(
    loft([{ r: at(0.9), z: -5.6 }, { r: at(1), z: -4.4 }, { r: at(1.012), z: -1.4 }, { r: at(1), z: 1.5 }], steel),
    loft([{ r: at(1), z: 1.5 }, { r: at(0.955), z: 2.5 }, { r: 16.2, z: 2.6 }], bright),
    loft([{ r: 16.2, z: 2.6 }, { r: 16.2, z: -5.6 }, { r: at(0.9), z: -5.6 }], satin(0.4)),
  );
  // Arriba a la derecha termina recta contra la guarda azul; a la izquierda abraza más el bisel
  const right: XY[] = [[9.9, 15.6], [9.9, 22.4], [11.2, 23.4], [13.6, 22.2], [17.9, 17.2], [18.2, 15.4], [14.0, 13.2]];
  const left: XY[] = [[9.9, 15.6], [9.9, 22.4], [11.2, 23.4], [13.6, 22.2], [18.2, 16.6], [20.6, 11.6], [16.2, 10.4]];
  for (const sx of [1, -1]) {
    for (const sy of [1, -1]) {
      const pts = (sx > 0 ? right : left).map(([x, y]): XY => [x * sx, y * sy]);
      if (sx * sy < 0) pts.reverse();
      const lug = new Mesh(ext(poly(new Shape(), pts), 5.6, 0.55), steel);
      lug.position.z = -3.5;
      const [px, py] = [Math.cos(0.93) * 21.4 * sx, Math.sin(0.93) * 21.4 * sy];
      const sink = new Mesh(new TorusGeometry(1.62, 0.16, 8, 40), slot);
      sink.position.set(px, py, 2.68);
      caseBody.add(lug, sink, screw(1.45, px, py, 3.35, 0.5 + sx * sy * 0.5, bright, slot, { h: 0.9 }));
    }
    // Barra entre las placas, donde entra el brazalete
    const bar = new Mesh(new RoundedBoxGeometry(20.2, 2.2, 3.4, 2, 0.7), bright);
    bar.position.set(0, sx * 21.4, -1.4);
    caseBody.add(bar);
  }
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -20.6, -14, 1.6);

  const backTex = makeDieselBackTexture(an);
  const caseBack = engravedBack({ r: 19.2, plateR: 17.4, z: -5.6, map: backTex.map, roughnessMap: backTex.rough, notches: 6, roughness: 0.62 });
  add(caseBack, 'caja', [0, 0, -1], 47, [0.08, 0.6]);

  /* ---------- Calibre ---------- */
  const subs = [DZ.sub.h24, DZ.sub.sec, DZ.sub.min].map(({ x, y }): XY => [x, y]);
  const mv = buildQuartzLayers({ an, subs, chrono: true, r: 14.6, legend: 'CHRONOGRAPH · QUARTZ' });
  for (const l of mv.layers) add(l.group, 'movimiento', [0, 0, -1], l.distance, l.range);
  anchor(mv.label.parent, 'movimiento', ...mv.label.at);

  /* ---------- Esfera ---------- */
  const z = 0.9;
  const dial = new Group();
  dial.name = 'esfera';
  const tex = makeDieselDialTexture(opts.date ?? new Date(), an);
  const face = new Mesh(
    new CircleGeometry(DZ.dialR, 160),
    new MeshPhysicalMaterial({ map: tex.map, bumpMap: tex.bump, bumpScale: 3, metalness: 0.6, roughness: 0.36, clearcoat: 0.15, clearcoatRoughness: 0.2, envMapIntensity: 0.95 }),
  );
  face.position.z = z;
  const chapter = flatRing(DZ.chapterR, DZ.dialR, z + 0.5, z + 1.0, new MeshPhysicalMaterial({ map: makeDieselChapterTexture(DZ.dialR, an), metalness: 0.4, roughness: 0.42, clearcoat: 0.2, envMapIntensity: 0.85 }), 160);
  dial.add(face, chapter, lathe([[DZ.chapterR, z], [DZ.chapterR, z + 0.5]], new MeshPhysicalMaterial({ color: '#16305f', metalness: 0.4, roughness: 0.4 })));
  dial.add(zCyl(DZ.dialR, 0.4, steel, 0, 0, z - 0.22, 120));
  const white = new MeshPhysicalMaterial({ color: '#f6f8f6', roughness: 0.35, emissive: '#cfe6d6', emissiveIntensity: 0.2 });
  // Índices aplicados con centro blanco; el de las 3 es más corto por el fechador
  for (let h = 1; h < 12; h++) {
    if (h === 6) continue;
    const a = -(h / 12) * TAU;
    const r0 = h === 3 ? 12.3 : 11.1;
    const len = 15.0 - r0;
    const g = new Group();
    const bar = new Mesh(new RoundedBoxGeometry(1.35, len, 0.8, 2, 0.12), satin(0.22, '#aab0ba'));
    const core = new Mesh(new RoundedBoxGeometry(0.46, len * 0.62, 0.12, 1, 0.04), white);
    core.position.set(0, 0.1, 0.4);
    g.add(bar, core);
    g.rotation.z = a;
    g.position.set(-Math.sin(a) * (r0 + len / 2), Math.cos(a) * (r0 + len / 2), z + 0.75);
    dial.add(g);
  }
  // Numerales 12 y 6 macizos, cepillados
  const num = satin(0.26, '#dfe2e6');
  const numeral = (shapes: Shape[]) => {
    const m = new Mesh(ext(shapes, 0.5, 0.1), num);
    m.position.z = z + 0.12;
    dial.add(m);
  };
  numeral([...digit(1, 2.6, 4.0, 1.0, -2.0, 11.5), ...digit(2, 3.5, 4.0, 1.0, 1.35, 11.5)]);
  numeral(digit(6, 3.6, 4.0, 1.0, 0, -11.5));
  // Logo en relieve y marco biselado del fechador
  const logo = applique(8, 2.4, an, drawDieselLogo, ['#0b0f1c', '#aeb5c2'], 0.14);
  logo.position.set(6.1, 1.35, z + 0.06);
  dial.add(logo);
  const frame = roundRect(new Shape(), DZ.date.w + 0.9, DZ.date.h + 0.9, 0.25);
  frame.holes.push(roundRect(new Shape(), DZ.date.w, DZ.date.h, 0.1));
  const dateFrame = new Mesh(ext(frame, 0.2, 0.07), satin(0.2, '#8f97a6'));
  dateFrame.position.set(DZ.date.x, DZ.date.y, z + 0.08);
  dial.add(dateFrame);
  add(dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  anchor(dial, 'esfera', 7.4, -8.6, 1.4);

  /* ---------- Agujas ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  const dark = satin(0.2, '#7f8794');
  const baton = (len: number, w: number, lumeLen: number, zPos: number) => {
    const g = new Group();
    g.add(new Mesh(ext(poly(new Shape(), [[-w / 2, -2.2], [w / 2, -2.2], [w / 2, len], [-w / 2, len]]), 0.16, 0.06), dark));
    const tip = new Mesh(ext(roundRect(new Shape(), w * 0.62, lumeLen, 0.1, 0, len - lumeLen / 2 - 0.35), 0.06, 0.01), white);
    tip.position.z = 0.22;
    const spine = new Mesh(new RoundedBoxGeometry(0.1, len - lumeLen - 1.4, 0.05, 1, 0.02), slot);
    spine.position.set(0, (len - lumeLen) / 2, 0.23);
    g.add(tip, spine);
    g.position.z = z + zPos;
    hands.add(g);
    return g;
  };
  const hour = baton(8.2, 1.5, 2.2, 1.0);
  const minute = baton(12.4, 1.4, 2.0, 1.35);
  const chrono = new Group();
  chrono.add(
    new Mesh(ext(poly(new Shape(), [[-0.28, -4], [0.28, -4], [0.07, 13.6], [-0.07, 13.6]]), 0.07, 0.02), white),
    zCyl(0.75, 0.22, white, 0, 0, 0.1, 28),
    zCyl(0.28, 0.12, bright, 0, 0, 0.26, 16),
  );
  chrono.position.z = z + 1.75;
  hands.add(chrono);
  const subHand = (p: { x: number; y: number }, len: number, mat: MeshPhysicalMaterial, w = 0.18) => {
    const g = new Group();
    g.add(new Mesh(ext(poly(new Shape(), [[-w, -0.8], [w, -0.8], [w * 0.5, len], [-w * 0.5, len]]), 0.07, 0.02), mat), zCyl(0.42, 0.16, mat, 0, 0, 0.06, 20));
    g.position.set(p.x, p.y, z + 0.55);
    hands.add(g);
    return g;
  };
  const sub24 = subHand(DZ.sub.h24, 2.6, dark);
  const subSec = subHand(DZ.sub.sec, 2.9, dark);
  const subMin = subHand(DZ.sub.min, 2.0, white, 0.24);
  add(hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);

  /* ---------- Aro azul y guarda lateral con la escala ---------- */
  const bezel = new Group();
  bezel.name = 'bisel';
  bezel.add(
    lathe([[15.6, 2.0], [15.6, 3.4], [16.3, 4.15], [17.7, 4.1], [18.4, 3.3], [18.5, 2.6]], blue(), 200),
    lathe([[18.5, 2.6], [18.6, 3.25], [19.1, 3.3], [19.5, 2.7]], bright, 200),
  );
  const guardTex = makeDieselGuardTexture(22.4, GUARD, an);
  const top = blue();
  top.color.set('#ffffff');
  top.map = guardTex;
  top.metalness = 0.35;
  bezel.add(new Mesh(guardFace(18.2, 22.4, 4.05, 3.05, GUARD), top));
  const guardBody = new Shape();
  guardBody.absarc(0, 0, 22.4, -GUARD, GUARD, false);
  guardBody.absarc(0, 0, 18.4, GUARD, -GUARD, true);
  const solid = new Mesh(ext(guardBody, 1.1, 0.04, 64), blue());
  solid.position.z = 1.75;
  bezel.add(solid);
  // Cantos laterales que cierran la cuña entre la cara inclinada y el cuerpo
  for (const s of [1, -1]) {
    const end = new Mesh(ext(poly(new Shape(), [[18.4, 1.75], [22.4, 1.75], [22.4, 3.05], [18.4, 4.02]]), 0.05, 0), blue());
    end.rotation.x = Math.PI / 2;
    const holder = new Group();
    holder.add(end);
    holder.rotation.z = s * GUARD;
    bezel.add(holder);
  }
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', 19.5, 8.6, 4.2);

  const crystal = buildCrystal();
  crystal.scale.set(1.04, 1.04, 1);
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', -6.5, 8.5, 5.0);

  /* ---------- Corona con la "D" y pulsadores acanalados ---------- */
  const crown = new Group();
  crown.name = 'corona';
  const grit = satin(0.62, '#a9aeb5');
  crown.add(
    xCyl(21, 23.4, 2.2, bright),
    xCyl(23.2, 25.6, 3.5, grit, 12, 0.1),
    xCyl(25.6, 26.3, 3.3, bright),
    xCyl(26.3, 27.2, 3.1, steel),
    xCap(27.22, 3.05, new MeshPhysicalMaterial({ map: makeDieselCrownTexture(an), metalness: 0.75, roughness: 0.42, envMapIntensity: 1.6 })),
  );
  crown.position.z = -1.2;
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', 27.6, 0, 0);
  for (const a of [PUSHER, -PUSHER]) {
    const p = new Group();
    p.add(xCyl(20.5, 24.0, 1.5, bright), xCyl(22.6, 24.9, 2.35, bright, 12, 0.1), xCyl(24.9, 25.4, 1.6, steel), xCyl(25.4, 27.4, 1.95, bright));
    p.rotation.z = a;
    p.position.z = -1.2;
    add(p, 'corona', [Math.cos(a), Math.sin(a), 0], 10, [0.22, 0.72]);
  }

  /* ---------- Brazalete de tres eslabones con cierre ---------- */
  const pitch = 6.4;
  const linkMat = new MeshPhysicalMaterial({ color: '#cfd3d9', map: brushedTexture(an), metalness: 0.92, roughness: 0.34, envMapIntensity: 1.6 });
  linkMat.map!.repeat.set(1, 1);
  const side = (sign: 1 | -1, endCap?: Group) =>
    linkBracelet({
      sign, pitch, taper: 0.86, endCap,
      parts: [
        { geo: new RoundedBoxGeometry(9.6, pitch - 0.3, 3.1, 3, 0.75), mat: linkMat, at: [0, 0, -1] },
        // Los laterales van corridos medio paso, como en las fotos
        { geo: new RoundedBoxGeometry(4.7, pitch - 0.3, 3.0, 3, 1.0), mat: satin(0.2), at: [-7.35, pitch * 0.32, -1.1] },
        { geo: new RoundedBoxGeometry(4.7, pitch - 0.3, 3.0, 3, 1.0), mat: satin(0.2), at: [7.35, pitch * 0.32, -1.1] },
      ],
    });
  const clasp = new Group();
  const plateMat = satin(0.34);
  plateMat.map = makeClaspTexture(opts.style.firma ?? opts.brand, an);
  const label = new Mesh(new RoundedBoxGeometry(12.6, 7.4, 0.2, 2, 0.08), plateMat);
  label.position.z = 1.25;
  clasp.add(new Mesh(new RoundedBoxGeometry(17.2, 12, 2.4, 4, 0.8), steel), label);
  const up = side(1);
  add(up.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(up.group, 'brazalete', up.labelPoint.x, up.labelPoint.y, up.labelPoint.z);
  add(side(-1, clasp).group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

  return {
    root, nodes, anchors,
    update: (s) => {
      const sec = s.now.getSeconds();
      const m = s.now.getMinutes() + sec / 60;
      const h = s.now.getHours() + m / 60;
      hour.rotation.z = -(h / 12) * TAU;
      minute.rotation.z = -(m / 60) * TAU;
      sub24.rotation.z = -(h / 24) * TAU;
      subSec.rotation.z = -(sec / 60) * TAU;
      chrono.rotation.z = -(s.chrono / 60) * TAU;
      subMin.rotation.z = -(s.chrono / 1800) * TAU;
      if (!s.reducedMotion) mv.animate(s.elapsed);
    },
    dispose: () => disposeObject(root),
  };
}
