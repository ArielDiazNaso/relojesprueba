import { CylinderGeometry, Group, Mesh, MeshPhysicalMaterial, Shape, ExtrudeGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MOVEMENT } from '../dimensions';
import { brushedSteel, gilt, polishedSteel, ruby } from '../materials';
import { makeDateDiscTexture } from '../textures';
import { flatRing, gearGeometry } from './helpers';
import type { MovementBuild } from './movement';

/**
 * Calibre de cuarzo con módulo cronógrafo, visto con la tapa afuera.
 * Lado esfera (+Z): disco de fechas, como en el automático.
 * Lado fondo (−Z): pila, bobina del motor paso a paso, diapasón de cuarzo, circuito y rodaje.
 * No tiene volante ni rotor: el `rotor` que devuelve es un grupo vacío.
 */
export function buildQuartzMovement(opts: { maxAnisotropy: number }): MovementBuild {
  const movement = new Group();
  movement.name = 'movimiento';
  const { plateR, plateFront, plateBack } = MOVEMENT;

  // Platina de latón niquelado
  const plate = new Mesh(
    new CylinderGeometry(plateR, plateR, plateFront - plateBack, 128),
    new MeshPhysicalMaterial({ color: '#cfd2d6', metalness: 0.9, roughness: 0.4 }),
  );
  plate.rotation.x = Math.PI / 2;
  plate.position.z = (plateFront + plateBack) / 2;
  movement.add(plate);

  // Disco de fechas del lado esfera
  const dd = MOVEMENT.dateDisc;
  const dateMat = new MeshPhysicalMaterial({
    map: makeDateDiscTexture(dd.innerR / dd.outerR, opts.maxAnisotropy),
    metalness: 0,
    roughness: 0.55,
  });
  movement.add(flatRing(dd.innerR, dd.outerR, dd.z, dd.z, dateMat, 160));

  const back = plateBack - 0.05;

  // Puente de plástico técnico negro que cubre medio calibre
  const bridgeShape = new Shape();
  bridgeShape.absarc(0, 0, plateR - 0.5, Math.PI * 0.7, Math.PI * 1.1, false);
  bridgeShape.absarc(0, 0, 3.2, Math.PI * 1.1, Math.PI * 0.7, true);
  bridgeShape.closePath();
  const bridge = new Mesh(
    new ExtrudeGeometry(bridgeShape, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.08, bevelSegments: 1, curveSegments: 48 }),
    new MeshPhysicalMaterial({ color: '#1b1c1f', metalness: 0.05, roughness: 0.55 }),
  );
  bridge.position.z = back - 0.75;
  movement.add(bridge);

  // Pila de botón: la pieza que se cambia en el service
  const battery = new Group();
  const cell = new Mesh(new CylinderGeometry(5.6, 5.6, 1.6, 96), polishedSteel());
  cell.rotation.x = Math.PI / 2;
  battery.add(cell);
  const rim = new Mesh(new CylinderGeometry(5.0, 5.0, 0.12, 96), brushedSteel(0, 0));
  rim.rotation.x = Math.PI / 2;
  rim.position.z = -0.85;
  battery.add(rim);
  battery.position.set(5.6, -3.6, back - 0.8);
  movement.add(battery);

  // Bobina del motor: alambre de cobre sobre un núcleo
  const copper = new MeshPhysicalMaterial({ color: '#b8692f', metalness: 1, roughness: 0.3, clearcoat: 0.6 });
  const coil = new Mesh(new CylinderGeometry(1.05, 1.05, 6.4, 48), copper);
  coil.rotation.z = Math.PI / 2 - 0.5;
  coil.position.set(-6.4, -6.2, back - 1.0);
  movement.add(coil);
  const core = new Mesh(new RoundedBoxGeometry(9.2, 1.0, 0.5, 2, 0.15), polishedSteel());
  core.rotation.z = -0.5;
  core.position.set(-6.4, -6.2, back - 0.35);
  movement.add(core);

  // Diapasón de cuarzo en su cápsula (32.768 Hz)
  const crystal = new Mesh(new CylinderGeometry(0.75, 0.75, 4.6, 32), polishedSteel());
  crystal.rotation.z = Math.PI / 2;
  crystal.position.set(4.6, 7.4, back - 0.9);
  movement.add(crystal);

  // Circuito con el integrado
  const board = new Mesh(
    new RoundedBoxGeometry(6.4, 3.6, 0.3, 2, 0.2),
    new MeshPhysicalMaterial({ color: '#1f3b2c', metalness: 0.2, roughness: 0.45, clearcoat: 0.7 }),
  );
  board.position.set(7.6, 3.4, back - 0.2);
  board.rotation.z = 0.35;
  movement.add(board);
  const chip = new Mesh(new RoundedBoxGeometry(1.8, 1.8, 0.4, 1, 0.1), new MeshPhysicalMaterial({ color: '#0c0d0f', roughness: 0.6 }));
  chip.position.set(7.6, 3.4, back - 0.55);
  movement.add(chip);

  // Rodaje del motor paso a paso y del cronógrafo, con un par de rubíes
  const giltMat = gilt();
  const wheels = [
    { x: -2.2, y: 6.2, r: 2.2, t: 30, speed: 0 },
    { x: 1.0, y: 3.2, r: 1.5, t: 20, speed: 0 },
    { x: -1.4, y: -1.2, r: 2.8, t: 40, speed: 0 },
  ].map((w, i) => {
    const m = new Mesh(gearGeometry(w.t, w.r, 0.3), giltMat);
    m.position.set(w.x, w.y, back - 0.2);
    movement.add(m);
    return { mesh: m, step: i === 0 ? Math.PI / 15 : i === 1 ? -Math.PI / 10 : 0.002 };
  });
  const rubyMat = ruby();
  for (const [x, y] of [[-2.2, 6.2], [1.0, 3.2], [-1.4, -1.2]]) {
    const j = new Mesh(new CylinderGeometry(0.38, 0.38, 0.2, 20), rubyMat);
    j.rotation.x = Math.PI / 2;
    j.position.set(x, y, back - 0.55);
    movement.add(j);
  }

  const rotor = new Group();
  rotor.name = 'rotor';

  const animate = (elapsed: number, _rotorAngle: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    // El motor avanza de a un paso por segundo, como el segundero de un cuarzo
    const steps = Math.floor(elapsed);
    for (const { mesh, step } of wheels) mesh.rotation.z = steps * step;
  };

  return { movement, rotor, animate };
}
