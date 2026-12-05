import { Group, Mesh, Vector2, LatheGeometry } from 'three';
import { BEZEL, CRYSTAL } from '../dimensions';
import { blackEnamel, brushedSteel, polishedSteel, sapphire } from '../materials';
import { makeBezelTexture } from '../textures';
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
