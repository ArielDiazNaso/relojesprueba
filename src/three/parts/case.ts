import { CircleGeometry, CylinderGeometry, Group, Mesh, Object3D } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CASE } from '../dimensions';
import { brushedSteel, polishedSteel, sapphire } from '../materials';
import { lathe } from './helpers';

/** Carrura con asas. Las superficies planas van cepilladas y los chaflanes, pulidos. */
export function buildCase() {
  const group = new Group();
  group.name = 'caja';
  const brushed = brushedSteel(Math.PI / 2);
  const polished = polishedSteel();

  // Flanco cepillado
  group.add(
    lathe(
      [
        [21.6, -3.7],
        [21.75, -1.4],
        [21.6, 1.5],
      ],
      brushed,
    ),
  );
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
  const lugGeo = new RoundedBoxGeometry(lug.width, length, lug.height, 4, 1.1);
  const lugEdgeGeo = new RoundedBoxGeometry(lug.width * 0.55, length * 0.98, 0.5, 2, 0.24);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const holder = new Object3D();
      holder.position.set(sx * lug.x, sy * (lug.yStart + length / 2), lug.z);
      holder.rotation.x = sy * -0.2;
      const body = new Mesh(lugGeo, brushed);
      const edge = new Mesh(lugEdgeGeo, polished);
      edge.position.set(sx * -0.55, 0, lug.height / 2 - 0.12);
      holder.add(body, edge);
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
