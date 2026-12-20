import { CatmullRomCurve3, CircleGeometry, CylinderGeometry, Group, Mesh, MeshPhysicalMaterial, Path, Shape, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { gilt, ruby } from '../materials';
import { makeCotesTexture, makeDateDiscTexture, makePerlageTexture } from '../textures';
import { flatRing, gearGeometry } from '../parts/helpers';
import { arcLegend } from '../parts/kitTextures';
import { ext, poly, roundRect, satin, screw, sector, shiny, TAU, zCyl, type XY } from '../parts/kit';
import type { MovementLayer } from '../parts/quartzLayers';

const R = 14;
/** Ejes del rodaje: cada rueda engrana con la siguiente. */
const BARREL: XY = [-5.7, 5.5];
const THIRD: XY = [2.9, -4.9];
const FOURTH: XY = [7.6, -4.2];
const ESCAPE: XY = [8.6, -0.6];
const BALANCE: XY = [6.9, 6.0];

function spiral(r0: number, r1: number, turns: number, thick: number, mat: MeshPhysicalMaterial) {
  const pts: Vector3[] = [];
  const n = Math.round(turns * 26);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns * TAU;
    const r = r0 + (r1 - r0) * t;
    pts.push(new Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
  }
  return new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), n * 2, thick, 5), mat);
}

/**
 * Calibre automático en cinco capas: calendario, platina, barrilete con su muelle y rodaje hasta el
 * escape, puentes con côtes de Genève y volante con espiral, y la masa oscilante grabada.
 */
export function buildLonginesMovement(an: number, legendText = 'LONGINES · AUTOMATIC · SWISS') {
  const steel = shiny();
  const brushed = satin(0.3);
  const brass = gilt();
  const jewelMat = ruby();
  const slot = new MeshPhysicalMaterial({ color: '#1b1d21', roughness: 0.55, metalness: 0.5 });
  const blued = new MeshPhysicalMaterial({ color: '#2c4c9a', metalness: 0.9, roughness: 0.22, envMapIntensity: 1.6 });
  const jewel = (g: Group, [x, y]: XY, z: number, r = 0.5) => {
    const ring = new Mesh(new TorusGeometry(r * 1.3, r * 0.28, 8, 28), brass);
    ring.position.set(x, y, z);
    g.add(zCyl(r, 0.24, jewelMat, x, y, z, 24), ring);
  };

  /* 1 · Calendario */
  const calendar = new Group();
  calendar.name = 'calendario';
  const hourWheel = new Mesh(gearGeometry(44, 3.0, 0.25), brass);
  hourWheel.position.z = -0.5;
  const driver = new Mesh(gearGeometry(36, 2.6, 0.25), brass);
  driver.position.set(-4.4, -3.1, -0.5);
  const jumper = new Mesh(ext(roundRect(new Shape(), 6.6, 0.55, 0.25), 0.2, 0.03), steel);
  jumper.position.set(6.0, -6.6, -0.35);
  jumper.rotation.z = -0.7;
  calendar.add(
    flatRing(R - 3.4, R - 0.4, 0.05, 0.05, new MeshPhysicalMaterial({ map: makeDateDiscTexture((R - 3.4) / (R - 0.4), an), roughness: 0.5 }), 160),
    hourWheel, driver, jumper, zCyl(0.6, 1.5, steel, 0, 0, -0.2, 24),
  );

  /* 2 · Platina perlada con rubíes, tija de remontuar y tirete */
  const plate = new Group();
  plate.name = 'platina';
  const perlage = makePerlageTexture(an);
  perlage.repeat.set(2.4, 2.4);
  const pm = new MeshPhysicalMaterial({ color: '#f0e2c4', map: perlage, metalness: 0.92, roughness: 0.34, envMapIntensity: 1.5 });
  for (const [z, flip] of [[-1.58, false], [-2.62, true]] as const) {
    const f = new Mesh(new CircleGeometry(R - 0.1, 128), pm);
    f.position.z = z;
    if (flip) f.rotation.y = Math.PI;
    plate.add(f);
  }
  const stem = new Mesh(new CylinderGeometry(0.34, 0.34, 8.6, 16), steel);
  stem.rotation.z = Math.PI / 2;
  stem.position.set(R + 1.4, 0, -1.4);
  const lever = new Mesh(ext(roundRect(new Shape(), 5.2, 1.2, 0.55), 0.25, 0.05), brushed);
  lever.position.set(11, -2.4, -1.5);
  lever.rotation.z = -0.7;
  plate.add(zCyl(R, 1, brushed, 0, 0, -2.1, 128), stem, lever);
  for (const p of [[0, 0] as XY, THIRD, FOURTH, ESCAPE, BALANCE]) {
    jewel(plate, p, -2.68, 0.42);
    jewel(plate, p, -1.54, 0.42);
  }

  /* 3 · Barrilete, ruedas doradas, escape y áncora con sus paletas de rubí */
  const train = new Group();
  train.name = 'tren';
  const wheels: { mesh: Mesh | Group; speed: number }[] = [];
  const wheel = ([x, y]: XY, r: number, teeth: number, speed: number, z: number, mat = brass) => {
    const m = new Mesh(gearGeometry(teeth, r, 0.3, 5), mat);
    m.position.set(x, y, z);
    train.add(m, zCyl(0.45, 1.1, steel, x, y, z + 0.15, 16));
    wheels.push({ mesh: m, speed });
  };
  const barrel = new Group();
  barrel.position.set(BARREL[0], BARREL[1], -3.1);
  const drum = new Shape().absarc(0, 0, 4.15, 0, TAU, false) as Shape;
  drum.holes.push(new Path().absarc(0, 0, 3.75, 0, TAU, true) as Path);
  const wall = new Mesh(ext(drum, 0.85, 0.04, 64), brass);
  wall.position.z = -0.75;
  const spring = spiral(0.9, 3.6, 8, 0.1, blued);
  spring.position.z = -0.45;
  barrel.add(new Mesh(gearGeometry(72, 4.6, 0.3, 0), brass), wall, spring, zCyl(0.8, 1.1, steel, 0, 0, -0.3, 24));
  train.add(barrel);
  wheels.push({ mesh: barrel, speed: 0.01 });
  wheel([0, 0], 3.6, 64, -0.03, -3.05);
  wheel(THIRD, 2.8, 56, 0.12, -3.3);
  wheel(FOURTH, 2.3, 50, -0.35, -3.05);
  wheel(ESCAPE, 1.7, 15, 1.1, -3.35, steel);
  const fork = new Group();
  fork.position.set(8.2, 2.1, -3.3);
  fork.add(new Mesh(ext(poly(new Shape(), [[-0.3, 2.2], [-0.2, 0.3], [-1.5, -0.3], [-1.4, -0.75], [0, -0.35], [1.4, -0.75], [1.5, -0.3], [0.2, 0.3], [0.3, 2.2]]), 0.2, 0.04), steel));
  for (const s of [1, -1]) {
    const pallet = new Mesh(ext(roundRect(new Shape(), 0.35, 0.8, 0.05), 0.24, 0.02), jewelMat);
    pallet.position.set(s * 1.4, -0.85, 0);
    fork.add(pallet);
  }
  train.add(fork);

  /* 4 · Puentes, rueda de trinquete, volante con espiral y antichoque */
  const bridges = new Group();
  bridges.name = 'puentes';
  const cotes = makeCotesTexture(an);
  for (const t of [cotes.map, cotes.roughness]) {
    t.repeat.set(0.13, 0.13);
    t.rotation = 0.7;
  }
  const bm = new MeshPhysicalMaterial({ color: '#f3ead6', map: cotes.map, roughnessMap: cotes.roughness, roughness: 0.6, metalness: 0.95, envMapIntensity: 1.5 });
  const bridge = (s: Shape) => {
    const m = new Mesh(ext(s, 0.7, 0.12, 48), bm);
    m.position.z = -4.75;
    bridges.add(m);
  };
  // Puente del barrilete, calado sobre el muelle; puente de rodaje abajo
  const b1 = new Shape();
  b1.absarc(0, 0, R - 0.5, 1.5, 3.65, false);
  b1.lineTo(-2.2, -1.8);
  b1.quadraticCurveTo(1.6, 0.6, 0.9, 4.4);
  b1.closePath();
  b1.holes.push(new Path().absarc(BARREL[0], BARREL[1], 2.5, 0, TAU, true) as Path);
  bridge(b1);
  const b2 = new Shape();
  b2.absarc(0, 0, R - 0.5, 3.85, 6.15, false);
  b2.quadraticCurveTo(8.2, 1.4, 6.6, -1.2);
  b2.quadraticCurveTo(2.0, -0.8, -1.8, -3.2);
  b2.closePath();
  b2.holes.push(new Path().absarc(5.4, -7.4, 1.3, 0, TAU, true) as Path);
  bridge(b2);
  const ratchet = new Mesh(gearGeometry(46, 3.2, 0.25, 0), brushed);
  ratchet.position.set(BARREL[0], BARREL[1], -5.15);
  const crownWheel = new Mesh(gearGeometry(30, 2.0, 0.25, 0), brushed);
  crownWheel.position.set(-0.8, 8.9, -5.15);
  bridges.add(ratchet, crownWheel, screw(0.95, BARREL[0], BARREL[1], -5.3, 0.4, steel, slot, { back: true, h: 0.4 }), screw(0.7, -0.8, 8.9, -5.3, 1.2, steel, slot, { back: true, h: 0.4 }));
  for (const p of [THIRD, FOURTH, ESCAPE] as XY[]) jewel(bridges, p, -4.95);
  jewel(bridges, [-3.4, 0.4], -4.95);

  const balance = new Group();
  balance.position.set(BALANCE[0], BALANCE[1], -3.9);
  const rim = new Mesh(new TorusGeometry(3.5, 0.26, 12, 80), brass);
  balance.add(rim, zCyl(0.5, 1.2, steel, 0, 0, 0, 20));
  for (let i = 0; i < 3; i++) {
    const arm = new Mesh(ext(roundRect(new Shape(), 0.42, 3.4, 0.1, 0, 1.75), 0.18, 0.03), brass);
    arm.rotation.z = (i / 3) * TAU;
    balance.add(arm);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.2;
    const w = new Mesh(new CylinderGeometry(0.2, 0.2, 0.4, 12), brass);
    w.position.set(Math.cos(a) * 3.85, Math.sin(a) * 3.85, 0);
    w.rotation.z = a - Math.PI / 2;
    balance.add(w);
  }
  const hair = spiral(0.6, 2.5, 9, 0.035, blued);
  hair.position.z = -0.45;
  balance.add(hair);
  bridges.add(balance);
  // Puente del volante ("gallo") con rubí antichoque y su resorte de lira
  const cock = new Shape();
  cock.absarc(BALANCE[0], BALANCE[1], 1.5, Math.PI * 1.05, Math.PI * 1.95, false);
  cock.lineTo(11.9, 5.2);
  cock.absarc(0, 0, R - 0.5, 0.41, 0.72, false);
  cock.lineTo(6.6, 7.6);
  cock.closePath();
  bridge(cock);
  jewel(bridges, BALANCE, -4.98, 0.62);
  const lyre = new Mesh(new TorusGeometry(0.95, 0.07, 6, 30, TAU * 0.8), brass);
  lyre.position.set(BALANCE[0], BALANCE[1], -5.08);
  bridges.add(lyre);
  for (const [x, y] of [[11.4, 6.5], [-12.2, 2.6], [-3.2, 12.2], [-10.6, -4.2], [-7.6, -10.2], [2.4, -12.2], [11.2, -6.2]] as XY[]) {
    bridges.add(screw(0.72, x, y, -4.95, x * y, blued, slot, { back: true, h: 0.4 }));
  }

  /* 5 · Masa oscilante: sector calado, contrapeso dorado y rodamiento central */
  const rotor = new Group();
  rotor.name = 'rotor';
  const web = sector(new Shape(), 2.2, R - 1.9, 0.12, Math.PI - 0.12);
  for (const a of [0.5, 1.28, 2.06]) web.holes.push(sector(new Path(), 4.6, 7.2, a, a + 0.58));
  const webMesh = new Mesh(ext(web, 0.35, 0.07, 64), brushed);
  webMesh.position.z = -5.75;
  const mass = new Mesh(ext(sector(new Shape(), R - 3.4, R - 0.3, 0.06, Math.PI - 0.06), 0.75, 0.12, 64), new MeshPhysicalMaterial({ color: '#dcb66c', metalness: 1, roughness: 0.22, envMapIntensity: 1.5 }));
  mass.position.z = -6.05;
  const legend = new Mesh(
    new CircleGeometry(R, 96),
    new MeshPhysicalMaterial({ map: arcLegend(legendText, 0.865, an, { size: 62, weight: 700, color: '#4a3210' }), transparent: true, alphaTest: 0.2, roughness: 0.5, metalness: 0.3 }),
  );
  legend.rotation.y = Math.PI;
  legend.position.z = -6.2;
  rotor.add(webMesh, mass, legend, zCyl(2.7, 0.7, steel, 0, 0, -5.65, 48), zCyl(1.5, 0.3, brass, 0, 0, -6.1, 36));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    rotor.add(zCyl(0.24, 0.12, steel, Math.cos(a) * 2.1, Math.sin(a) * 2.1, -6.02, 14));
  }
  rotor.add(screw(0.75, 0, 0, -6.3, 0.6, blued, slot, { back: true, h: 0.3 }));

  return {
    layers: [
      { group: calendar, distance: 5, range: [0.42, 0.94] },
      { group: plate, distance: 12, range: [0.36, 0.9] },
      { group: train, distance: 20, range: [0.3, 0.84] },
      { group: bridges, distance: 29, range: [0.24, 0.78] },
      { group: rotor, distance: 39, range: [0.16, 0.7] },
    ] as MovementLayer[],
    label: { parent: bridges, at: [BALANCE[0], BALANCE[1], -5.2] as [number, number, number] },
    animate: (elapsed: number, rotorAngle: number, reducedMotion: boolean) => {
      rotor.rotation.z = rotorAngle;
      if (reducedMotion) return;
      const swing = Math.sin(elapsed * TAU * 1.2); // más lento que el real, para que se lea
      balance.rotation.z = swing * 2.3;
      fork.rotation.z = Math.sign(swing) * 0.12;
      for (const w of wheels) w.mesh.rotation.z = elapsed * w.speed;
    },
  };
}
