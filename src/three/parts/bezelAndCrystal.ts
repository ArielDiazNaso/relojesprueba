import { Color, CylinderGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshPhysicalMaterial, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BEZEL, CRYSTAL } from '../dimensions';
import { blackEnamel, brushedSteel, polishedSteel, sapphire } from '../materials';
import { makeBezelTexture, makeDiverBezelTexture } from '../textures';
import { flatRing, lathe } from './helpers';

const INSERT = { innerR: 15.95, outerR: 20.75 };

/** Bisel de acero con inserto negro esmaltado y escala taquimétrica. */
export function buildBezel(maxAnisotropy: number) {
  const group = new Group();
  group.name = 'bisel';
  const polished = polishedSteel();

  // Aro de acero: flanco cepillado, aristas pulidas
  group.add(
    lathe(
      [
        [BEZEL.innerR, BEZEL.zBase],
        [BEZEL.outerR - 0.3, BEZEL.zBase],
        [BEZEL.outerR, BEZEL.zBase + 0.35],
      ],
      polished,
    ),
  );
  group.add(
    lathe(
      [
        [BEZEL.outerR, BEZEL.zBase + 0.35],
        [BEZEL.outerR + 0.05, BEZEL.zTop - 0.55],
      ],
      brushedSteel(Math.PI / 2),
    ),
  );
  group.add(
    lathe(
      [
        [BEZEL.outerR + 0.05, BEZEL.zTop - 0.55],
        [BEZEL.outerR - 0.35, BEZEL.zTop],
        [INSERT.outerR, BEZEL.zTop - 0.02],
        [INSERT.outerR, BEZEL.zTop - 0.12],
      ],
      polished,
    ),
  );
  group.add(
    lathe(
      [
        [INSERT.innerR, BEZEL.zTop - 0.12],
        [INSERT.innerR, BEZEL.zTop],
        [BEZEL.innerR + 0.15, BEZEL.zTop - 0.05],
        [BEZEL.innerR, BEZEL.zTop - 0.4],
        [BEZEL.innerR, BEZEL.zBase],
      ],
      polished,
    ),
  );

  // Inserto con la escala
  const insertMat = blackEnamel();
  insertMat.map = makeBezelTexture(INSERT.innerR / INSERT.outerR, maxAnisotropy);
  insertMat.color.set('#ffffff');
  insertMat.roughness = 0.3;
  const insert = flatRing(INSERT.innerR, INSERT.outerR, BEZEL.zTop - 0.1, BEZEL.zTop - 0.1, insertMat, 256);
  insert.name = 'escala-taquimetrica';
  group.add(insert);

  return group;
}

/** Bisel liso de los cronógrafos de época: un aro pulido y abombado, sin escala. */
export function buildPlainBezel() {
  const group = new Group();
  group.name = 'bisel';
  const profile: [number, number][] = [[BEZEL.innerR, BEZEL.zBase]];
  // Curva suave desde el cristal hasta el flanco, como un aro torneado
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const r = BEZEL.innerR + 0.2 + t * (BEZEL.outerR - BEZEL.innerR - 0.2);
    profile.push([r, BEZEL.zTop - 0.35 - 0.9 * t * t + 0.25 * Math.sin(t * Math.PI)]);
  }
  profile.push([BEZEL.outerR, BEZEL.zBase]);
  group.add(lathe(profile, polishedSteel()));
  return group;
}

/**
 * Bisel fijo de metal oscuro satinado: aro plano con 60 muescas en el flanco y cuatro puntos
 * cardinales claros (el de las 12, alargado).
 */
export function buildDarkBezel() {
  const group = new Group();
  group.name = 'bisel';
  // Gris pistola satinado: metal pleno con color medio, para que tome los reflejos del estudio y no quede negro
  const dark = new MeshPhysicalMaterial({
    color: '#4b4f56',
    metalness: 1,
    roughness: 0.3,
    anisotropy: 0.5,
    anisotropyRotation: Math.PI / 2,
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.45,
  });
  const edge = polishedSteel();
  edge.color.set('#868b94');
  const top = BEZEL.zTop - 0.15;
  // Cara superior satinada con chaflanes pulidos a ambos lados: el relieve se lee al girar
  group.add(
    lathe(
      // De afuera hacia adentro: así las normales de LatheGeometry miran hacia arriba y el aro toma luz
      [
        [BEZEL.outerR, BEZEL.zBase],
        [BEZEL.outerR, top - 0.45],
      ],
      dark,
    ),
    lathe(
      [
        [BEZEL.outerR, top - 0.45],
        [BEZEL.outerR - 0.45, top],
      ],
      edge,
    ),
    lathe(
      [
        [BEZEL.outerR - 0.45, top],
        [BEZEL.outerR - 1.1, top + 0.08],
        [BEZEL.innerR + 1.1, top + 0.08],
        [BEZEL.innerR + 0.45, top],
      ],
      dark,
    ),
    lathe(
      [
        [BEZEL.innerR + 0.45, top],
        [BEZEL.innerR, top - 0.4],
        [BEZEL.innerR, BEZEL.zBase],
      ],
      edge,
    ),
  );

  // Muescas: ranuras finas y profundas en el flanco, como en un bisel de agarre
  const notchGeo = new RoundedBoxGeometry(0.62, 0.36, top - BEZEL.zBase - 0.55, 2, 0.08);
  const notchMat = new MeshPhysicalMaterial({ color: '#121316', metalness: 0.8, roughness: 0.55 });
  const notches = new InstancedMesh(notchGeo, notchMat, 90);
  const m = new Matrix4();
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    m.makeRotationZ(a).setPosition(Math.cos(a) * (BEZEL.outerR - 0.1), Math.sin(a) * (BEZEL.outerR - 0.1), (BEZEL.zBase + top) / 2);
    notches.setMatrixAt(i, m);
  }
  notches.instanceMatrix.needsUpdate = true;
  notches.computeBoundingSphere();
  group.add(notches);

  // Puntos cardinales, apenas elevados sobre la cara satinada
  const dotMat = new MeshPhysicalMaterial({ color: '#f1eee6', metalness: 0.1, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 });
  const rDot = (BEZEL.innerR + BEZEL.outerR) / 2;
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 2 - (k * Math.PI) / 2;
    const mark =
      k === 0
        ? new Mesh(new RoundedBoxGeometry(0.9, 2.2, 0.3, 1, 0.12), dotMat)
        : new Mesh(new CylinderGeometry(0.55, 0.55, 0.3, 24).rotateX(Math.PI / 2), dotMat);
    mark.position.set(Math.cos(a) * rDot, Math.sin(a) * rDot, top + 0.14);
    group.add(mark);
  }
  return group;
}

/**
 * Bisel metálico de buceo/sport: aro de acero con escala de 60 minutos y números grabados en la
 * cara superior (textura + relieve), canto con 120 muescas de agarre y punto luminiscente a las 12.
 */
export function buildDiverBezel(maxAnisotropy: number) {
  const group = new Group();
  group.name = 'bisel';
  const polished = polishedSteel();
  const top = BEZEL.zTop - 0.05;
  // Flanco cepillado vertical
  group.add(
    lathe(
      [
        [BEZEL.outerR, BEZEL.zBase],
        [BEZEL.outerR + 0.05, top - 0.5],
      ],
      brushedSteel(Math.PI / 2),
    ),
    lathe(
      [
        [BEZEL.outerR + 0.05, top - 0.5],
        [BEZEL.outerR - 0.35, top],
        [INSERT.outerR, top],
      ],
      polished,
    ),
    lathe(
      [
        [INSERT.innerR, top],
        [BEZEL.innerR + 0.2, top - 0.1],
        [BEZEL.innerR, top - 0.5],
        [BEZEL.innerR, BEZEL.zBase],
      ],
      polished,
    ),
  );

  // Cara grabada: acero satinado con la escala; el mismo mapa da el relieve (bumpMap)
  const scale = makeDiverBezelTexture(INSERT.innerR / INSERT.outerR, maxAnisotropy);
  const face = new MeshPhysicalMaterial({
    map: scale,
    bumpMap: scale,
    bumpScale: 3,
    metalness: 0.9,
    roughness: 0.3,
    clearcoat: 0.4,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.4,
  });
  group.add(flatRing(INSERT.innerR, INSERT.outerR, top, top, face, 256));

  // Muescas de agarre en el canto
  const notchGeo = new RoundedBoxGeometry(0.4, 0.34, top - BEZEL.zBase - 0.7, 1, 0.08);
  const notches = new InstancedMesh(notchGeo, new MeshPhysicalMaterial({ color: '#2a2d32', metalness: 0.9, roughness: 0.45 }), 120);
  const m = new Matrix4();
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    m.makeRotationZ(a).setPosition(Math.cos(a) * (BEZEL.outerR - 0.05), Math.sin(a) * (BEZEL.outerR - 0.05), (BEZEL.zBase + top) / 2 - 0.2);
    notches.setMatrixAt(i, m);
  }
  notches.instanceMatrix.needsUpdate = true;
  notches.computeBoundingSphere();
  group.add(notches);

  // Punto luminiscente engarzado en el triángulo de las 12
  const pip = new Mesh(
    new CylinderGeometry(0.42, 0.42, 0.22, 24).rotateX(Math.PI / 2),
    new MeshPhysicalMaterial({ color: '#ff6a14', roughness: 0.3, clearcoat: 1, emissive: new Color('#c63c00'), emissiveIntensity: 0.4 }),
  );
  const rPip = INSERT.innerR + (INSERT.outerR - INSERT.innerR) * 0.56;
  pip.position.set(0, rPip, top + 0.08);
  group.add(pip);
  return group;
}

/** Cristal de zafiro levemente abombado. */
export function buildCrystal() {
  const group = new Group();
  group.name = 'cristal';
  const { radius: r, zBase: z, dome } = CRYSTAL;
  const profile: Vector2[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rr = t * r;
    profile.push(new Vector2(rr, z + 0.55 + dome * (1 - t * t)));
  }
  profile.push(new Vector2(r, z));
  profile.push(new Vector2(0.001, z));
  const geo = new LatheGeometry(profile, 128);
  geo.rotateX(Math.PI / 2);
  const crystal = new Mesh(geo, sapphire());
  crystal.renderOrder = 2;
  group.add(crystal);
  return group;
}
