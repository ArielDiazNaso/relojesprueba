import { CircleGeometry, CylinderGeometry, Group, Mesh, MeshPhysicalMaterial, Object3D } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CASE } from '../dimensions';
import { brushedSteel, polishedSteel, sapphire } from '../materials';
import { makeCaseBackTexture } from '../textures';
import { lathe } from './helpers';

/**
 * Carrura con asas. Las superficies planas van cepilladas y los chaflanes, pulidos.
 * Con `lugScrews`, las asas del lado izquierdo muestran un perno estriado cada una.
 */
export function buildCase(opts: { lugScrews?: boolean; sideChannels?: boolean; crownGuard?: boolean } = {}) {
  const { lugScrews = false, sideChannels = false, crownGuard = false } = opts;
  const group = new Group();
  group.name = 'caja';
  const brushed = brushedSteel(Math.PI / 2);
  const polished = polishedSteel();

  // Flanco cepillado. Con canales: dos ranuras mecanizadas que recorren la carrura
  const channel = (z: number): [number, number][] => [
    [21.74, z - 0.42],
    [21.3, z - 0.28],
    [21.22, z],
    [21.3, z + 0.28],
    [21.74, z + 0.42],
  ];
  group.add(
    lathe(
      sideChannels
        ? [[21.6, -3.7], [21.72, -2.9], ...channel(-2.2), ...channel(-0.6), [21.72, 0.1], [21.6, 1.5]]
        : [
            [21.6, -3.7],
            [21.75, -1.4],
            [21.6, 1.5],
          ],
      brushed,
      sideChannels ? 220 : 160,
    ),
  );

  // Protectores de corona: dos hombros cepillados con arista pulida a cada lado de la corona
  if (crownGuard) {
    const guardGeo = new RoundedBoxGeometry(3.4, 2.6, 4.6, 4, 0.9);
    for (const sy of [-1, 1]) {
      const guard = new Mesh(guardGeo, brushed);
      guard.position.set(22.0, sy * 4.5, -1.4);
      const cap = new Mesh(new RoundedBoxGeometry(3.0, 2.2, 0.4, 2, 0.15), polished);
      cap.position.set(22.0, sy * 4.5, 1.0);
      group.add(guard, cap);
    }
  }
  // Chaflanes pulidos
  group.add(
    lathe(
      [
        [19.7, -5.6],
        [20.9, -5.15],
        [21.6, -3.7],
      ],
      polished,
    ),
  );
  group.add(
    lathe(
      [
        [21.6, 1.5],
        [21.2, 2.45],
        [20.4, 2.8],
      ],
      polished,
    ),
  );
  // Cara superior e interior
  group.add(
    lathe(
      [
        [20.4, 2.8],
        [CASE.innerR, 2.8],
        [CASE.innerR, CASE.zBottom],
        [19.7, CASE.zBottom],
      ],
      brushedSteel(0),
    ),
  );

  // Asas: cuerpo cepillado con arista superior pulida
  const { lug } = CASE;
  const length = lug.yEnd - lug.yStart;
  // Asas con más segmentos de redondeo: el chaflán pulido corre como un filo continuo
  const lugGeo = new RoundedBoxGeometry(lug.width, length, lug.height, 6, 1.1);
  const lugEdgeGeo = new RoundedBoxGeometry(lug.width * 0.55, length * 0.98, 0.5, 3, 0.24);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const holder = new Object3D();
      holder.position.set(sx * lug.x, sy * (lug.yStart + length / 2), lug.z);
      holder.rotation.x = sy * -0.2;
      const body = new Mesh(lugGeo, brushed);
      const edge = new Mesh(lugEdgeGeo, polished);
      edge.position.set(sx * -0.55, 0, lug.height / 2 - 0.12);
      holder.add(body, edge);
      if (lugScrews && sx < 0) holder.add(knurledScrew(-(lug.width / 2), length * 0.12, polished));
      group.add(holder);
    }
  }

  return group;
}

/** Fondo atornillado con ventana de zafiro (se separa hacia atrás). */
export function buildCaseBack() {
  const group = new Group();
  group.name = 'fondo';
  const { back } = CASE;
  const zTop = back.zTop;
  const zBottom = back.zTop - back.thickness;
  const brushed = brushedSteel(0);
  const polished = polishedSteel();

  group.add(
    lathe(
      [
        [back.innerR, zBottom + 0.3],
        [back.innerR + 0.8, zBottom],
        [back.outerR - 0.9, zBottom],
        [back.outerR, zBottom + 0.5],
        [back.outerR, zTop],
      ],
      brushed,
    ),
  );
  group.add(
    lathe(
      [
        [back.innerR, zTop],
        [back.innerR, zBottom + 0.3],
      ],
      polished,
    ),
  );

  const glass = new Mesh(new CylinderGeometry(back.innerR, back.innerR, 0.8, 96), sapphire());
  glass.rotation.x = Math.PI / 2;
  glass.position.z = zBottom + 0.55;
  group.add(glass);

  // Tornillos del fondo
  const screwGeo = new CylinderGeometry(0.62, 0.62, 0.35, 24);
  const slotGeo = new CircleGeometry(0.6, 24);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const r = (back.innerR + back.outerR) / 2;
    const screw = new Mesh(screwGeo, polished);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(Math.cos(a) * r, Math.sin(a) * r, zBottom - 0.12);
    group.add(screw);
    const slot = new Mesh(slotGeo, polished);
    slot.rotation.y = Math.PI;
    slot.position.set(Math.cos(a) * r, Math.sin(a) * r, zBottom - 0.3);
    group.add(slot);
  }
  return group;
}

/** Perno estriado que asoma del flanco de un asa, a lo largo del eje X (hacia afuera de la caja). */
function knurledScrew(x: number, y: number, material: MeshPhysicalMaterial) {
  const geo = new CylinderGeometry(1.05, 1.05, 0.9, 72, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const pz = pos.getZ(i);
    const r = Math.hypot(px, pz);
    if (r < 1.0) continue;
    const k = 1 + 0.07 * Math.cos(Math.atan2(pz, px) * 18);
    pos.setX(i, px * k);
    pos.setZ(i, pz * k);
  }
  geo.computeVertexNormals();
  geo.rotateZ(Math.PI / 2);
  const screw = new Mesh(geo, material);
  screw.position.set(x - 0.3, y, 0.2);
  return screw;
}

/**
 * Tapa trasera cerrada y roscada, de acero cepillado con grabado. Ocupa el mismo lugar que el
 * fondo con ventana, así el despiece no cambia.
 */
export function buildClosedCaseBack(legend: string, brand: string, maxAnisotropy: number) {
  const group = new Group();
  group.name = 'fondo';
  const { back } = CASE;
  const zTop = back.zTop;
  const zBottom = back.zTop - back.thickness;
  const polished = polishedSteel();

  group.add(
    lathe(
      [
        [back.outerR - 0.9, zBottom],
        [back.outerR, zBottom + 0.5],
        [back.outerR, zTop],
      ],
      brushedSteel(0),
    ),
  );
  // Escalón pulido y plato central grabado
  group.add(
    lathe(
      [
        [back.outerR - 2.0, zBottom - 0.35],
        [back.outerR - 1.4, zBottom - 0.35],
        [back.outerR - 0.9, zBottom],
      ],
      polished,
    ),
  );
  const plateMat = brushedSteel(0, 0);
  plateMat.map = makeCaseBackTexture(legend, brand, maxAnisotropy);
  const plate = new Mesh(new CircleGeometry(back.outerR - 2.0, 128), plateMat);
  plate.rotation.y = Math.PI; // mira hacia atrás; el grabado se lee derecho al dar vuelta el reloj
  plate.position.z = zBottom - 0.35;
  group.add(plate);

  // Muescas para la llave de la tapa roscada
  const notchGeo = new CylinderGeometry(0.5, 0.5, 0.5, 16);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = back.outerR - 0.55;
    const n = new Mesh(notchGeo, new MeshPhysicalMaterial({ color: '#2a2c30', metalness: 0.8, roughness: 0.6 }));
    n.rotation.x = Math.PI / 2;
    n.position.set(Math.cos(a) * r, Math.sin(a) * r, zBottom + 0.2);
    group.add(n);
  }
  return group;
}
