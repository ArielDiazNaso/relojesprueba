import { CircleGeometry, CylinderGeometry, DoubleSide, Group, Matrix4, Mesh, MeshPhysicalMaterial, Path, PlaneGeometry, Shape, ShapeGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { strapGeometry } from '../baikal/buildBaikalChrono';
import { lume } from '../materials';
import { buildCrystal } from '../parts/bezelAndCrystal';
import { disposeObject, flatRing, lathe } from '../parts/helpers';
import { applique, assembler, digit, engravedBack, ext, poly, roundRect, satin, screw, sector, shiny, TAU, xCap, xCyl, zCyl, type XY } from '../parts/kit';
import { buildQuartzLayers } from '../parts/quartzLayers';
import type { ModelStyle } from '../style';
import type { WatchModel } from '../types';
import {
  drawJaguarLogo, JG, makeDateTexture, makeDualDiscTexture, makeJaguarBackTexture, makeJaguarCrownTexture,
  makeJaguarDialTexture, makeJaguarFlangeTexture, makeJaguarLeatherTexture, makeJaguarLiningTexture,
} from './textures';

/* ---------- Correa ---------- */

const STRAP = { width: 19.6, endWidth: 17, thickness: 3.2, tile: 26 };
const STRAP_PATH: XY[] = [[23.4, -2.6], [26.6, -3.2], [30.4, -5.6], [33.2, -10], [34.4, -16.4], [33.8, -23], [31.2, -29]];

/** Correa negra tipo cocodrilo. La mitad de las 12 lleva la hebilla; la de las 6, los agujeros. */
function buildStrap(sign: 1 | -1, buckled: boolean, an: number) {
  const group = new Group();
  group.name = 'correa';
  const tex = makeJaguarLeatherTexture(an);
  const leather = new MeshPhysicalMaterial({ map: tex.map, bumpMap: tex.bump, bumpScale: 2.4, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 1.1, side: DoubleSide });
  const inner = makeJaguarLiningTexture(buckled ? 'artesanal' : 'firma', an);
  const lining = new MeshPhysicalMaterial({ map: inner.map, bumpMap: inner.bump, bumpScale: 2, roughness: 0.8, side: DoubleSide });
  const path = buckled ? STRAP_PATH : [...STRAP_PATH, [26, -35.2] as XY, [18.4, -39.6] as XY];
  const { geo, curve } = strapGeometry(path, sign, 100, STRAP);
  group.add(new Mesh(geo, [leather, lining]));
  const frame = (t: number) => {
    const tg = curve.getTangentAt(t);
    const n = new Vector3(0, -tg.z, tg.y).normalize().multiplyScalar(sign);
    return { tg, n, p: curve.getPointAt(t), m: new Matrix4().makeBasis(new Vector3(1, 0, 0), tg.clone(), n) };
  };
  if (!buckled) {
    const hole = new MeshPhysicalMaterial({ color: '#050506', roughness: 0.9 });
    for (let k = 0; k < 6; k++) {
      const f = frame(0.48 + k * 0.085);
      for (const s of [1, -1]) {
        const h = new Mesh(new CircleGeometry(0.8, 24), hole);
        h.quaternion.setFromRotationMatrix(f.m);
        if (s < 0) h.rotateX(Math.PI);
        h.position.copy(f.p).addScaledVector(f.n, s * (STRAP.thickness / 2 + 0.03));
        group.add(h);
      }
    }
    return { group, label: curve.getPointAt(0.35) };
  }
  // Hebilla de acero, pivote y lengüeta
  const f = frame(1);
  const buckle = new Group();
  const metal = shiny();
  const ring = roundRect(new Shape(), 20.6, 8.4, 2);
  ring.holes.push(roundRect(new Path(), 17.4, 5.4, 1.1));
  const tongue = new Mesh(new RoundedBoxGeometry(1.2, 8.4, 0.7, 2, 0.3), satin(0.25));
  tongue.position.z = 0.8;
  const pivot = new Mesh(new CylinderGeometry(0.6, 0.6, 18.4, 20), metal);
  pivot.rotation.z = Math.PI / 2;
  pivot.position.y = -2.9;
  buckle.add(new Mesh(ext(ring, 1.0, 0.25), metal), tongue, pivot);
  buckle.quaternion.setFromRotationMatrix(f.m);
  buckle.position.copy(f.p).addScaledVector(f.tg, 3);
  group.add(buckle);
  // Dos pasadores de cuero
  const loop = roundRect(new Shape(), STRAP.endWidth + 1.6, STRAP.thickness + 1.2, 0.8);
  loop.holes.push(roundRect(new Path(), STRAP.endWidth + 0.3, STRAP.thickness + 0.1, 0.5));
  const loopGeo = ext(loop, 2.2, 0.1);
  loopGeo.translate(0, 0, -1.1);
  const loopMat = new MeshPhysicalMaterial({ color: '#17181b', roughness: 0.45, clearcoat: 0.4, side: DoubleSide });
  for (const t of [0.9, 0.74]) {
    const k = frame(t);
    const m = new Mesh(loopGeo, loopMat);
    m.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(1, 0, 0), k.n, k.tg.clone().negate()));
    m.position.copy(k.p);
    group.add(m);
  }
  return { group, label: curve.getPointAt(0.4) };
}

/* ---------- Armado ---------- */

/**
 * Jaguar J628 Dual Time, modelado según las fotos de la pieza: caja de acero con asas curvas, esfera negra
 * con trama geométrica y numerales luminosos, ventana arqueada con un disco de 24 horas que funciona,
 * corona con el felino sobre fondo claro, correa de cuero con pespunte blanco y calibre suizo en capas.
 */
export function buildJaguar(opts: { brand: string; maxAnisotropy: number; date?: Date; style: ModelStyle }): WatchModel {
  const an = opts.maxAnisotropy;
  const now = opts.date ?? new Date();
  const { root, nodes, anchors, add, anchor } = assembler();
  const steel = satin(0.34);
  const bright = shiny();
  const slot = new MeshPhysicalMaterial({ color: '#24272b', metalness: 0.5, roughness: 0.6 });

  /* ---------- Caja: carrura, asas curvas y orejas de la tapa ---------- */
  const caseBody = new Group();
  caseBody.name = 'caja';
  caseBody.add(
    lathe([[19.6, -5.4], [20.8, -4.6], [21.3, -2.6], [21.3, 0.8]], steel),
    lathe([[21.3, 0.8], [21.0, 1.9], [20.2, 2.5]], bright),
    lathe([[20.2, 2.5], [16.2, 2.5], [16.2, -5.4], [19.6, -5.4]], satin(0.4)),
  );
  // Perfil del asa en (y, z): nace al ras de la caja y cae hacia la muñeca
  const profile = new Shape();
  profile.moveTo(14, 1.9);
  profile.bezierCurveTo(19, 2.2, 23.6, 1.0, 26.6, -3.6);
  profile.quadraticCurveTo(27.2, -5.6, 25.6, -5.9);
  profile.bezierCurveTo(22.6, -5.6, 21.0, -4.8, 18.8, -5.0);
  profile.lineTo(14, -5.0);
  profile.closePath();
  const lugGeo = ext(profile, 2.9, 0.5, 20);
  // El perfil está en XY: se lleva a YZ, con el espesor sobre X y centrado
  lugGeo.applyMatrix4(new Matrix4().makeBasis(new Vector3(0, 1, 0), new Vector3(0, 0, 1), new Vector3(1, 0, 0)));
  lugGeo.translate(-1.45, 0, 0);
  for (const sx of [1, -1]) {
    for (const sy of [1, -1]) {
      const lug = new Mesh(lugGeo, steel);
      const g = new Group();
      g.add(lug);
      // Filete pulido en el canto exterior del asa
      const line = new Mesh(new RoundedBoxGeometry(0.5, 7.4, 0.5, 2, 0.2), bright);
      line.position.set(1.7, 21.8, 0.55);
      line.rotation.x = -0.34;
      g.add(line);
      g.position.x = sx * 12.1;
      if (sx < 0) g.rotation.y = 0;
      g.scale.set(sx, sy, 1);
      caseBody.add(g);
    }
  }
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -18.4, -11.6, 0.4);

  const backTex = makeJaguarBackTexture(an);
  const caseBack = engravedBack({ r: 19.2, plateR: 17.8, z: -5.4, map: backTex.map, roughnessMap: backTex.rough, notches: 0, roughness: 0.55 });
  for (const a of [0.88, Math.PI - 0.88, Math.PI + 0.88, -0.88]) {
    const [x, y] = [Math.cos(a) * 19.9, Math.sin(a) * 19.9];
    caseBack.add(zCyl(1.75, 1.0, steel, x, y, -5.9, 36), screw(1.2, x, y, -6.75, a * 2, bright, slot, { back: true, h: 0.5 }));
  }
  add(caseBack, 'caja', [0, 0, -1], 47, [0.08, 0.6]);

  /* ---------- Calibre suizo ---------- */
  const mv = buildQuartzLayers({ an, subs: [[0, -5.3]], r: 13.8, goldPlate: true, legend: 'SWISS MADE · DUAL TIME · J628' });
  for (const l of mv.layers) add(l.group, 'movimiento', [0, 0, -1], l.distance, l.range);
  anchor(mv.label.parent, 'movimiento', ...mv.label.at);

  // Disco de 24 horas del segundo huso: queda entre el calendario y la esfera
  const z = 0.9;
  const dual = new Group();
  dual.name = 'disco-24h';
  const discR = 7.0;
  const disc = new Mesh(new CircleGeometry(discR, 96), new MeshPhysicalMaterial({ map: makeDualDiscTexture(discR, an), roughness: 0.45, clearcoat: 0.3 }));
  dual.add(disc, zCyl(discR, 0.12, bright, 0, 0, -0.08, 96), zCyl(0.8, 0.5, bright, 0, 0, -0.2, 24));
  dual.position.z = z - 0.22;
  add(dual, 'movimiento', [0, 0, 1], 6, [0.26, 0.8]);

  /* ---------- Esfera con las dos ventanas caladas ---------- */
  const dial = new Group();
  dial.name = 'esfera';
  const { date: dw, dual: du } = JG;
  const [w0, w1] = [-Math.PI / 2 - du.half, -Math.PI / 2 + du.half];
  const plate = new Shape();
  plate.absarc(0, 0, JG.dialR, 0, TAU, false);
  plate.holes.push(roundRect(new Path(), dw.w, dw.h, 0.1, dw.x, dw.y), sector(new Path(), du.r0, du.r1, w0, w1));
  const faceGeo = new ShapeGeometry(plate, 96);
  const uv = faceGeo.attributes.uv;
  const ps = faceGeo.attributes.position;
  for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i) / (2 * JG.dialR) + 0.5, ps.getY(i) / (2 * JG.dialR) + 0.5);
  const tex = makeJaguarDialTexture(an);
  const face = new Mesh(faceGeo, new MeshPhysicalMaterial({ map: tex.map, bumpMap: tex.bump, bumpScale: 2.6, metalness: 0.45, roughness: 0.42, clearcoat: 0.15, clearcoatRoughness: 0.25, envMapIntensity: 0.8, side: DoubleSide }));
  face.position.z = z;
  dial.add(face, lathe([[JG.dialR, z], [JG.dialR, z - 0.3]], steel));
  const dateDisc = new Mesh(new PlaneGeometry(dw.w + 0.2, dw.h + 0.2), new MeshPhysicalMaterial({ map: makeDateTexture(now, an), roughness: 0.5 }));
  dateDisc.position.set(dw.x, dw.y, z - 0.12);
  // Marcos de acero: rectangular para la fecha y arqueado para el segundo huso
  const dateFrame = roundRect(new Shape(), dw.w + 1.1, dw.h + 1.1, 0.35);
  dateFrame.holes.push(roundRect(new Path(), dw.w + 0.1, dw.h + 0.1, 0.1));
  const df = new Mesh(ext(dateFrame, 0.22, 0.07), bright);
  df.position.set(dw.x, dw.y, z + 0.08);
  const arcFrame = sector(new Shape(), du.r0 - 0.32, du.r1 + 0.32, w0 - 0.06, w1 + 0.06);
  arcFrame.holes.push(sector(new Path(), du.r0, du.r1, w0, w1));
  const af = new Mesh(ext(arcFrame, 0.18, 0.06, 48), bright);
  af.position.z = z + 0.07;
  const pointer = new Mesh(ext(poly(new Shape(), [[-0.85, -3.5], [0, -5.1], [0.85, -3.5]]), 0.14, 0.05), satin(0.22, '#aeb4bd'));
  pointer.position.z = z + 0.3;
  dial.add(dateDisc, df, af, pointer);

  // Índices en cuña y numerales 12, 9 y 6: base de acero y relleno luminoso
  const rim = satin(0.16, '#d4d9df');
  const glow = lume();
  glow.color.set('#e3f0e2');
  const raise = (shape: Shape | Shape[], fill: Shape | Shape[], into = dial, rot = 0) => {
    const g = new Group();
    const a = new Mesh(ext(shape, 0.4, 0.09), rim);
    const b = new Mesh(ext(fill, 0.1, 0.02), glow);
    b.position.z = 0.46;
    g.add(a, b);
    g.rotation.z = rot;
    g.position.z = z + 0.1;
    into.add(g);
  };
  const wedge = (r0: number, r1: number, a: number, b: number): XY[] => [[-a / 2, r0], [a / 2, r0], [b / 2, r1], [-b / 2, r1]];
  for (let h = 1; h < 12; h++) {
    if (h === 6 || h === 9) continue;
    const r0 = h === 3 ? 11.3 : 8.9;
    const a0 = h === 3 ? 0.95 : 0.62;
    raise(poly(new Shape(), wedge(r0, 12.8, a0, 1.35)), poly(new Shape(), wedge(r0 + 0.35, 12.5, a0 * 0.5, 0.82)), dial, -(h / 12) * TAU);
  }
  const num = (grow: number) => [...digit(1, 2.6, 3.9, 1.05, -1.95, 10.7, grow), ...digit(2, 3.3, 3.9, 1.05, 1.3, 10.7, grow)];
  raise(num(0), num(-0.4));
  raise(digit(9, 3.4, 3.9, 1.05, -10.6, 0), digit(9, 3.4, 3.9, 1.05, -10.6, 0, -0.4));
  raise(digit(6, 3.4, 3.9, 1.05, 0, -10.55), digit(6, 3.4, 3.9, 1.05, 0, -10.55, -0.4));
  const logo = applique(6.4, 4.4, an, drawJaguarLogo, ['#1b1d21', '#eef1f5'], 0.1);
  logo.position.set(0, 5.6, z + 0.06);
  dial.add(logo);
  add(dial, 'esfera', [0, 0, 1], 14, [0.22, 0.76]);
  anchor(dial, 'esfera', -6.6, -6.6, 1.0);

  // Realce minutero perimetral
  const flange = new Group();
  flange.add(flatRing(JG.dialR - 0.1, 16.0, z + 0.25, 2.9, new MeshPhysicalMaterial({ map: makeJaguarFlangeTexture(16.0, an), metalness: 0.2, roughness: 0.45, clearcoat: 0.15, envMapIntensity: 0.6, side: DoubleSide }), 192));
  add(flange, 'esfera', [0, 0, 1], 30, [0.12, 0.66]);

  /* ---------- Agujas caladas con punta luminosa ---------- */
  const hands = new Group();
  hands.name = 'agujas';
  const arrow = (len: number, w: number, zPos: number) => {
    const g = new Group();
    const s = poly(new Shape(), [[-0.42, -2.2], [0, -2.7], [0.42, -2.2], [w * 0.5, len - 3.0], [0, len], [-w * 0.5, len - 3.0]]);
    s.holes.push(poly(new Path(), [[-w * 0.2, len * 0.36], [w * 0.2, len * 0.36], [w * 0.29, len * 0.56], [-w * 0.29, len * 0.56]]));
    const tip = new Mesh(ext(poly(new Shape(), [[-w * 0.3, len * 0.61], [w * 0.3, len * 0.61], [w * 0.36, len - 3.05], [0, len - 0.75], [-w * 0.36, len - 3.05]]), 0.07, 0.01), glow);
    tip.position.z = 0.2;
    g.add(new Mesh(ext(s, 0.15, 0.06), bright), tip);
    g.position.z = z + zPos;
    hands.add(g);
    return g;
  };
  const hour = arrow(8.4, 2.1, 0.95);
  const minute = arrow(12.7, 1.9, 1.3);
  const seconds = new Group();
  seconds.add(new Mesh(ext(poly(new Shape(), [[-0.2, -3.4], [0.2, -3.4], [0.06, 13.2], [-0.06, 13.2]]), 0.07, 0.02), bright), zCyl(0.85, 0.24, bright, 0, 0, 0.1, 32), zCyl(0.3, 0.12, steel, 0, 0, 0.28, 16));
  seconds.position.z = z + 1.65;
  hands.add(seconds);
  add(hands, 'esfera', [0, 0, 1], 23, [0.16, 0.7]);

  /* ---------- Bisel pulido fino y cristal ---------- */
  const bezel = new Group();
  bezel.name = 'bisel';
  bezel.add(
    lathe([[16.0, 2.4], [16.0, 3.8], [16.35, 4.15], [17.3, 4.05], [18.0, 3.5], [18.1, 2.95]], bright, 200),
    lathe([[18.1, 2.95], [18.35, 2.8], [20.0, 2.6]], satin(0.3, '#b4bac2'), 200),
    lathe([[20.0, 2.6], [20.6, 2.2], [20.7, 1.8]], bright, 200),
  );
  add(bezel, 'bisel', [0, 0, 1], 39, [0.07, 0.6]);
  anchor(bezel, 'bisel', -13.2, 13.2, 3.8);
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

  /* ---------- Corona estriada con el felino ---------- */
  const crown = new Group();
  crown.name = 'corona';
  crown.add(
    xCyl(20.6, 22.6, 1.6, bright),
    xCyl(22.4, 25.4, 3.1, bright, 22, 0.08),
    xCyl(25.4, 25.9, 2.95, bright),
    xCap(25.92, 2.55, new MeshPhysicalMaterial({ map: makeJaguarCrownTexture(an), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 })),
  );
  crown.position.z = -1.4;
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', 26.3, 0, 0);

  /* ---------- Correa ---------- */
  const up = buildStrap(1, true, an);
  add(up.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(up.group, 'brazalete', up.label.x, up.label.y, up.label.z);
  add(buildStrap(-1, false, an).group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

  // El segundo huso muestra la hora de Suiza
  const swiss = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Zurich' }).format(now));
  const offset = swiss - now.getHours();

  return {
    root, nodes, anchors,
    update: (s) => {
      const sec = s.now.getSeconds(); // cuarzo: el segundero avanza a saltos
      const m = s.now.getMinutes() + sec / 60;
      const h = s.now.getHours() + m / 60;
      hour.rotation.z = -(h / 12) * TAU;
      minute.rotation.z = -(m / 60) * TAU;
      seconds.rotation.z = -(sec / 60) * TAU;
      dual.rotation.z = -((h + offset) / 24) * TAU;
      if (!s.reducedMotion) mv.animate(s.elapsed);
    },
    dispose: () => disposeObject(root),
  };
}
