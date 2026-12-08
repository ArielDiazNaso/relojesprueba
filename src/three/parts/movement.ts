import {
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshPhysicalMaterial,
  Shape,
  TorusGeometry,
  Vector3,
} from 'three';
import { MOVEMENT } from '../dimensions';
import { brushedSteel, gilt, polishedSteel, ruby } from '../materials';
import { makeCotesTexture, makeDateDiscTexture, makePerlageTexture, makeRotorTexture } from '../textures';
import { flatRing, gearGeometry } from './helpers';

export interface MovementBuild {
  movement: Group;
  rotor: Group;
  /** Volante, rodaje y rotor. */
  animate: (elapsed: number, rotorAngle: number, reducedMotion: boolean) => void;
}

/**
 * Calibre automático con módulo cronógrafo.
 * Lado esfera (+Z): disco de fechas y ruedas del calendario.
 * Lado fondo (−Z): puentes con côtes de Genève, rodaje dorado, rubíes, volante y rotor.
 */
export function buildMovement(opts: { brand: string; maxAnisotropy: number; darkRotor?: boolean }): MovementBuild {
  const movement = new Group();
  movement.name = 'movimiento';
  const { plateR, plateFront, plateBack, bridgeDepth } = MOVEMENT;

  /* ---------- Platina ---------- */
  const perlage = makePerlageTexture(opts.maxAnisotropy);
  perlage.repeat.set(3, 3);
  const plateMat = new MeshPhysicalMaterial({ color: '#d6d9de', map: perlage, metalness: 0.9, roughness: 0.42 });
  const plate = new Mesh(new CylinderGeometry(plateR, plateR, plateFront - plateBack, 128), plateMat);
  plate.rotation.x = Math.PI / 2;
  plate.position.z = (plateFront + plateBack) / 2;
  movement.add(plate);

  /* ---------- Lado esfera: disco de fechas y calendario ---------- */
  const dd = MOVEMENT.dateDisc;
  const dateMat = new MeshPhysicalMaterial({
    map: makeDateDiscTexture(dd.innerR / dd.outerR, opts.maxAnisotropy),
    metalness: 0,
    roughness: 0.55,
  });
  movement.add(flatRing(dd.innerR, dd.outerR, dd.z, dd.z, dateMat, 160));

  const giltMat = gilt();
  const rubyMat = ruby();
  const steel = polishedSteel();
  const frontGears: [number, number, number, number][] = [
    // x, y, radio, dientes
    [4.6, 3.8, 3.2, 31],
    [-3.2, -4.6, 2.6, 24],
    [-5.2, 4.4, 2.0, 18],
  ];
  for (const [x, y, r, t] of frontGears) {
    const g = new Mesh(gearGeometry(t, r, 0.3), giltMat);
    g.position.set(x, y, plateFront + 0.02);
    movement.add(g);
  }

  /* ---------- Lado fondo: rodaje ---------- */
  const backZ = plateBack - 0.36;
  const train: { x: number; y: number; r: number; t: number; speed: number }[] = [
    { x: 0, y: 0, r: 4.4, t: 60, speed: 0.02 }, // rueda central
    { x: -5.6, y: 3.4, r: 3.4, t: 48, speed: -0.06 }, // tercera
    { x: -2.4, y: 7.8, r: 2.9, t: 40, speed: 0.18 }, // cuarta
    { x: 3.4, y: 8.4, r: 2.6, t: 15, speed: -0.55 }, // escape
    { x: -8.2, y: -4.8, r: 3.0, t: 36, speed: 0.04 }, // rueda de pilares (crono)
    { x: 6.8, y: 1.4, r: 3.6, t: 54, speed: -0.01 }, // barrilete
  ];
  const trainMeshes = train.map((w) => {
    const m = new Mesh(gearGeometry(w.t, w.r, 0.32), giltMat);
    m.position.set(w.x, w.y, backZ);
    movement.add(m);
    return { mesh: m, speed: w.speed };
  });

  /* ---------- Puentes con côtes de Genève ---------- */
  const cotes = makeCotesTexture(opts.maxAnisotropy);
  cotes.map.repeat.set(0.16, 0.16);
  cotes.roughness.repeat.set(0.16, 0.16);
  cotes.map.rotation = cotes.roughness.rotation = 0.5;
  const bridgeMat = new MeshPhysicalMaterial({
    color: '#e6e8eb',
    map: cotes.map,
    roughnessMap: cotes.roughness,
    roughness: 0.6,
    metalness: 1,
    envMapIntensity: 1.1,
  });

  const bridgeShapes: Shape[] = [];
  // Puente de rodaje: arco amplio que cubre parte de las ruedas
  const b1 = new Shape();
  b1.absarc(0, 0, plateR - 0.6, Math.PI * 0.55, Math.PI * 1.05, false);
  b1.absarc(0, 0, 6.2, Math.PI * 1.05, Math.PI * 0.55, true);
  b1.closePath();
  bridgeShapes.push(b1);
  // Puente del barrilete
  const b2 = new Shape();
  b2.absarc(0, 0, plateR - 0.6, -Math.PI * 0.18, Math.PI * 0.3, false);
  b2.absarc(0, 0, 5.2, Math.PI * 0.3, -Math.PI * 0.18, true);
  b2.closePath();
  bridgeShapes.push(b2);
  // Puente del cronógrafo
  const b3 = new Shape();
  b3.absarc(0, 0, plateR - 0.6, Math.PI * 1.12, Math.PI * 1.42, false);
  b3.absarc(0, 0, 4.8, Math.PI * 1.42, Math.PI * 1.12, true);
  b3.closePath();
  bridgeShapes.push(b3);
  for (const shape of bridgeShapes) {
    const geo = new ExtrudeGeometry(shape, {
      depth: bridgeDepth,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.12,
      bevelSegments: 2,
      curveSegments: 48,
    });
    const bridge = new Mesh(geo, bridgeMat);
    bridge.position.z = plateBack - bridgeDepth - 0.4;
    movement.add(bridge);
  }

  // Rubíes en sus chatones
  const jewelGeo = new CylinderGeometry(0.42, 0.42, 0.22, 20);
  const chatonGeo = new TorusGeometry(0.55, 0.14, 8, 24);
  const jewelSpots: [number, number][] = [
    [-5.6, 3.4], [-2.4, 7.8], [3.4, 8.4], [-8.2, -4.8], [6.8, 1.4],
    [-9.6, 6.2], [9.6, -5.2], [-6.4, -9.8], [10.6, 4.4], [6.8, -9.4],
  ];
  const jewelZ = plateBack - bridgeDepth - 0.52;
  for (const [x, y] of jewelSpots) {
    const j = new Mesh(jewelGeo, rubyMat);
    j.rotation.x = Math.PI / 2;
    j.position.set(x, y, jewelZ);
    const c = new Mesh(chatonGeo, steel);
    c.position.set(x, y, jewelZ + 0.02);
    movement.add(j, c);
  }

  /* ---------- Volante y espiral ---------- */
  const balance = new Group();
  balance.position.set(6.2, -6.4, plateBack - 0.6);
  const rim = new Mesh(new TorusGeometry(2.7, 0.22, 12, 72), giltMat);
  balance.add(rim);
  for (let i = 0; i < 3; i++) {
    const arm = new Mesh(new CylinderGeometry(0.12, 0.12, 2.7, 8), giltMat);
    arm.rotation.z = (i / 3) * Math.PI * 2;
    arm.position.set(Math.sin(-arm.rotation.z) * 1.35, Math.cos(arm.rotation.z) * 1.35, 0);
    balance.add(arm);
  }
  const spiralPts: Vector3[] = [];
  for (let i = 0; i <= 360; i++) {
    const t = (i / 360) * Math.PI * 2 * 9;
    const r = 0.45 + (i / 360) * 1.75;
    spiralPts.push(new Vector3(Math.cos(t) * r, Math.sin(t) * r, -0.25));
  }
  const spiral = new Line(new BufferGeometry().setFromPoints(spiralPts), new LineBasicMaterial({ color: '#7f8aa0' }));
  balance.add(spiral);
  movement.add(balance);

  // Coq (puente del volante) con un rubí
  const cock = new Shape();
  cock.absarc(6.2, -6.4, 1.3, 0, Math.PI * 2, false);
  const cockArm = new Shape();
  cockArm.moveTo(5.6, -6.6);
  cockArm.lineTo(10.8, -9.6);
  cockArm.lineTo(11.8, -7.8);
  cockArm.lineTo(6.8, -5.6);
  cockArm.closePath();
  for (const sh of [cock, cockArm]) {
    const geo = new ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.08, bevelSegments: 2, curveSegments: 32 });
    const m = new Mesh(geo, bridgeMat);
    m.position.z = plateBack - 1.35;
    movement.add(m);
  }
  const cockJewel = new Mesh(jewelGeo, rubyMat);
  cockJewel.rotation.x = Math.PI / 2;
  cockJewel.position.set(6.2, -6.4, plateBack - 1.32);
  movement.add(cockJewel);

  /* ---------- Rotor oscilante ---------- */
  const rotor = new Group();
  rotor.name = 'rotor';
  const rotorShape = new Shape();
  const R = MOVEMENT.rotorR;
  rotorShape.absarc(0, 0, R, Math.PI * 0.05, Math.PI * 0.95, false);
  rotorShape.absarc(0, 0, 2.4, Math.PI * 0.95, Math.PI * 0.05, true);
  rotorShape.closePath();
  const rotorTex = makeRotorTexture(opts.brand, opts.maxAnisotropy);
  // Las UV de ExtrudeGeometry son las coordenadas x/y en mm: se escalan para cubrir el disco
  rotorTex.repeat.set(1 / (2 * R), 1 / (2 * R));
  rotorTex.offset.set(0.5, 0.5);
  const rotorMat = brushedSteel(0);
  rotorMat.map = rotorTex;
  rotorMat.roughness = 0.24;
  if (opts.darkRotor) {
    // Rotor con acabado negro (PVD): el grabado queda como un brillo apenas más claro
    rotorMat.color.set('#2a2c31');
    rotorMat.roughness = 0.3;
  }
  const rotorMesh = new Mesh(
    new ExtrudeGeometry(rotorShape, { depth: 0.55, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.14, bevelSegments: 2, curveSegments: 72 }),
    rotorMat,
  );
  rotorMesh.rotation.y = Math.PI; // la cara grabada mira al fondo
  rotorMesh.position.z = MOVEMENT.rotorZ - 0.35;
  rotor.add(rotorMesh);
  // Masa periférica pulida
  const weight = new Shape();
  weight.absarc(0, 0, R, Math.PI * 0.05, Math.PI * 0.95, false);
  weight.absarc(0, 0, R - 2.0, Math.PI * 0.95, Math.PI * 0.05, true);
  weight.closePath();
  const weightMesh = new Mesh(
    new ExtrudeGeometry(weight, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 2, curveSegments: 72 }),
    steel,
  );
  weightMesh.rotation.y = Math.PI;
  weightMesh.position.z = MOVEMENT.rotorZ - 0.65;
  rotor.add(weightMesh);
  const hub = new Mesh(new CylinderGeometry(1.4, 1.4, 1.2, 32), steel);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = MOVEMENT.rotorZ - 0.5;
  rotor.add(hub);
  const hubJewel = new Mesh(new CircleGeometry(0.5, 20), rubyMat);
  hubJewel.rotation.y = Math.PI;
  hubJewel.position.z = MOVEMENT.rotorZ - 1.11;
  rotor.add(hubJewel);

  const animate = (elapsed: number, rotorAngle: number, reducedMotion: boolean) => {
    rotor.rotation.z = rotorAngle;
    if (reducedMotion) return;
    // 4 Hz: el volante oscila ±230° ocho veces por segundo (se muestra más lento para que se lea)
    balance.rotation.z = Math.sin(elapsed * Math.PI * 2 * 1.2) * 2.2;
    for (const { mesh, speed } of trainMeshes) mesh.rotation.z = elapsed * speed;
  };

  return { movement, rotor, animate };
}
