import { Box3, Group, Object3D, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { ExternalNodeRule } from '../config/model';
import { disposeObject, tagPart } from './parts/helpers';
import type { ExplodeNode, PartAnchor, WatchModel } from './types';

/** Diámetro al que se normaliza el modelo externo (igual que la caja del modelo en código, con asas). */
const TARGET_SIZE = 56;

/**
 * Carga un .glb/.gltf y lo convierte al mismo formato que el reloj hecho en código:
 * nodos de despiece por pieza y puntos para las etiquetas.
 *
 * Reglas: se recorre el árbol del archivo; el primer nodo cuyo nombre contenga alguna palabra
 * de una regla se asigna a esa pieza (sus hijos van con él).
 */
export async function loadExternalModel(
  url: string,
  rules: ExternalNodeRule[],
  rotation: [number, number, number],
): Promise<WatchModel> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);

  const root = new Group();
  root.name = 'reloj-externo';
  const scene = gltf.scene;
  scene.rotation.set(...rotation);

  // Normalizar tamaño y centrar
  const box = new Box3().setFromObject(scene);
  const size = box.getSize(new Vector3());
  const scale = TARGET_SIZE / Math.max(size.x, size.y, size.z || 1);
  scene.scale.multiplyScalar(scale);
  const center = new Box3().setFromObject(scene).getCenter(new Vector3());
  scene.position.sub(center);
  root.add(scene);
  root.updateMatrixWorld(true);

  const nodes: ExplodeNode[] = [];
  const anchors: PartAnchor[] = [];
  const assigned = new Set<Object3D>();
  const anchored = new Set<string>();

  const findRule = (name: string) => {
    const n = name.toLowerCase();
    return rules.find((r) => r.match.some((m) => n.includes(m.toLowerCase())));
  };

  const visit = (obj: Object3D) => {
    const rule = obj !== scene ? findRule(obj.name) : undefined;
    if (rule && !assigned.has(obj)) {
      assigned.add(obj);
      tagPart(obj, rule.part);
      const worldCenter = new Box3().setFromObject(obj).getCenter(new Vector3());
      const dir = new Vector3(...rule.direction);
      // Piezas simétricas (brazalete, pulsadores): cada mitad se separa hacia su propio lado
      if (dir.lengthSq() > 0 && worldCenter.dot(dir) < -0.5) dir.negate();
      nodes.push({
        object: obj,
        part: rule.part,
        base: obj.position.clone(),
        // El desplazamiento se aplica en el espacio del padre del nodo
        offset: toParentSpace(obj, dir.normalize().multiplyScalar(rule.distance)),
        range: [0.1, 0.9],
      });
      if (!anchored.has(rule.part)) {
        anchored.add(rule.part);
        const a = new Object3D();
        obj.add(a);
        a.position.copy(obj.worldToLocal(worldCenter.clone()));
        anchors.push({ part: rule.part, object: a });
      }
      return;
    }
    for (const child of [...obj.children]) visit(child);
  };
  visit(scene);

  if (nodes.length === 0) {
    console.warn(
      '[visor] El modelo cargó pero ningún nodo coincide con las reglas de src/config/model.ts. ' +
        'Se muestra sin despiece. Nombres encontrados:',
      collectNames(scene),
    );
  }

  return { root, nodes, anchors, dispose: () => disposeObject(root) };
}

function toParentSpace(obj: Object3D, worldVector: Vector3): Vector3 {
  const parent = obj.parent;
  if (!parent) return worldVector;
  const origin = parent.worldToLocal(new Vector3(0, 0, 0));
  const tip = parent.worldToLocal(worldVector.clone());
  return tip.sub(origin);
}

function collectNames(obj: Object3D): string[] {
  const names: string[] = [];
  obj.traverse((o) => {
    if (o.name) names.push(o.name);
  });
  return names.slice(0, 60);
}
