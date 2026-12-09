import {
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Color,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BRACELET, CROWN, STRAP } from '../dimensions';
import { makeClaspTexture, makeRubberTexture, makeWovenTexture, RUBBER_TILE, WOVEN_CELLS } from '../textures';
import { brushedSteel, polishedSteel, redLacquer } from '../materials';

/* ------------------------------------------------------------------ */
/* Corona y pulsadores                                                  */
/* ------------------------------------------------------------------ */

/** Cilindro a lo largo del eje X entre `from` y `to`. */
function xCylinder(from: number, to: number, r: number, radial = 48) {
  const geo = new CylinderGeometry(r, r, to - from, radial, 1);
  geo.rotateZ(-Math.PI / 2);
  geo.translate((from + to) / 2, 0, 0);
  return geo;
}

export function buildCrown() {
  const group = new Group();
  group.name = 'corona';
  const polished = polishedSteel();
  const { tube, crown, z } = CROWN;

  group.add(new Mesh(xCylinder(tube.from, tube.to, tube.r), polished));

  // Corona estriada: se desplazan los vértices del flanco para formar 30 estrías
  const geo = xCylinder(crown.from, crown.to, crown.r, 240);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const zz = pos.getZ(i);
    const r = Math.hypot(y, zz);
    if (r < crown.r * 0.98) continue;
    const a = Math.atan2(zz, y);
    const k = 1 + 0.045 * Math.cos(a * 30);
    pos.setY(i, y * k);
    pos.setZ(i, zz * k);
  }
  geo.computeVertexNormals();
  group.add(new Mesh(geo, polished));

  // Cara de la corona con un punto rojo (indica corona a rosca)
  const dot = new Mesh(xCylinder(crown.to, crown.to + 0.05, 0.55, 24), redLacquer());
  group.add(dot);

  group.position.z = z;
  return group;
}

/**
 * Pulsadores a las 2 y a las 4. Cada uno es un grupo propio para que se separe en su dirección radial.
 * Redondos (vástago y botón) o rectangulares (bloque cepillado de cantos pulidos).
 */
export function buildPushers(rectangular = false) {
  const polished = polishedSteel();
  const brushed = brushedSteel(0);
  const { pushers, z } = CROWN;
  return pushers.angles.map((angle, i) => {
    const g = new Group();
    g.name = i === 0 ? 'pulsador-inicio' : 'pulsador-cero';
    if (rectangular) {
      g.add(new Mesh(xCylinder(pushers.from, pushers.from + 1.4, pushers.r), polished));
      const len = pushers.to - pushers.from - 1.2;
      const block = new Mesh(new RoundedBoxGeometry(len, 2.4, 3.4, 3, 0.45), brushed);
      block.position.x = pushers.from + 1.2 + len / 2;
      g.add(block);
    } else {
      g.add(new Mesh(xCylinder(pushers.from, pushers.to - 1.6, pushers.r), brushed));
      g.add(new Mesh(xCylinder(pushers.to - 1.6, pushers.to, pushers.capR, 48), polished));
    }
    g.rotation.z = angle;
    g.position.z = z;
    return { group: g, angle };
  });
}

/* ------------------------------------------------------------------ */
/* Brazalete                                                           */
/* ------------------------------------------------------------------ */

export interface BraceletSide {
  group: Group;
  /** Punto aproximado del tercer eslabón, para la etiqueta. */
  labelPoint: Vector3;
}

/**
 * Cada mitad del brazalete sigue una curva que rodea la muñeca.
 * Los eslabones se orientan con la tangente de la curva y se dibujan con InstancedMesh
 * (un solo draw call por tipo de eslabón).
 */
export function buildBraceletSide(
  sign: 1 | -1,
  withClasp: boolean,
  /** Grabado de la tapa del cierre desplegable, por ejemplo "MARCA · 12345". */
  claspLabel?: string,
  maxAnisotropy = 4,
): BraceletSide {
  const group = new Group();
  group.name = sign > 0 ? 'brazalete-12' : 'brazalete-6';
  const curve = new CatmullRomCurve3(
    BRACELET.path.map(([y, z]) => new Vector3(0, sign * y, z)),
    false,
    'centripetal',
  );
  const length = curve.getLength();
  const count = Math.floor((length - (withClasp ? 2 : 0.5)) / BRACELET.pitch);

  const centerW = 7.2;
  const outerW = (BRACELET.width - centerW) / 2 - 0.25;
  const linkL = BRACELET.pitch - 0.35;
  const centerGeo = new RoundedBoxGeometry(centerW, linkL, BRACELET.thickness, 3, 0.7);
  const outerGeo = new RoundedBoxGeometry(outerW, linkL, BRACELET.thickness * 0.94, 3, 0.75);
  // Eslabones centrales pulidos, pero no espejo total: así toman las luces del estudio
  const centerMat = polishedSteel();
  centerMat.roughness = 0.17;
  const centers = new InstancedMesh(centerGeo, centerMat, count);
  // Sin anisotropía: con matrices de instancia la dirección del cepillado no es confiable
  const outers = new InstancedMesh(outerGeo, brushedSteel(0, 0), count * 2);

  const X = new Vector3(sign, 0, 0);
  const T = new Vector3();
  const N = new Vector3();
  const P = new Vector3();
  const basis = new Matrix4();
  const local = new Matrix4();
  const m = new Matrix4();
  const outerOffset = centerW / 2 + 0.25 + outerW / 2;

  const labelPoint = new Vector3();
  for (let i = 0; i < count; i++) {
    const u = Math.min(1, (BRACELET.pitch * (i + 0.5)) / length);
    curve.getPointAt(u, P);
    curve.getTangentAt(u, T);
    N.crossVectors(X, T).normalize(); // normal hacia afuera de la muñeca
    basis.makeBasis(X, T, N).setPosition(P);
    // El brazalete apoya hacia adentro de la curva: se corre medio espesor
    local.makeTranslation(0, 0, -BRACELET.thickness * 0.35);
    m.multiplyMatrices(basis, local);
    centers.setMatrixAt(i, m);
    for (const side of [-1, 1]) {
      local.makeTranslation(side * outerOffset, 0, -BRACELET.thickness * 0.35);
      m.multiplyMatrices(basis, local);
      outers.setMatrixAt(i * 2 + (side > 0 ? 1 : 0), m);
    }
    if (i === 2) labelPoint.copy(P).addScaledVector(N, BRACELET.thickness);
  }
  centers.instanceMatrix.needsUpdate = true;
  outers.instanceMatrix.needsUpdate = true;
  centers.computeBoundingSphere();
  outers.computeBoundingSphere();
  group.add(centers, outers);

  if (withClasp) {
    // Cierre desplegable al final del recorrido
    const clasp = new Group();
    const end = curve.getPointAt(1);
    const t = curve.getTangentAt(1);
    const n = new Vector3().crossVectors(X, t).normalize();
    const cover = new Mesh(new RoundedBoxGeometry(BRACELET.width - 1.6, 12, 2.6, 4, 0.9), polishedSteel());
    clasp.add(cover);
    for (const side of [-1, 1]) {
      const btn = new Mesh(new RoundedBoxGeometry(1.4, 3.2, 1.6, 2, 0.5), polishedSteel());
      btn.position.set(side * (BRACELET.width / 2 - 0.2), 0, 0);
      clasp.add(btn);
    }
    if (claspLabel) {
      // Placa cepillada con el grabado, apoyada sobre la tapa del cierre
      const plateMat = brushedSteel(0, 0);
      plateMat.map = makeClaspTexture(claspLabel, maxAnisotropy);
      const plate = new Mesh(new RoundedBoxGeometry(BRACELET.width - 4.2, 8.4, 0.3, 2, 0.12), plateMat);
      plate.position.z = 1.3;
      // El texto corre a lo ancho del brazalete, como en un cierre real
      if (sign < 0) plate.rotation.z = Math.PI;
      clasp.add(plate);
    }
    basis.makeBasis(X, t, n).setPosition(end);
    clasp.applyMatrix4(basis);
    clasp.translateZ(-BRACELET.thickness * 0.2);
    clasp.translateY(-sign * 2.5);
    group.add(clasp);
  }

  return { group, labelPoint };
}

/* ------------------------------------------------------------------ */
/* Correa de malla tejida                                               */
/* ------------------------------------------------------------------ */

/**
 * Correa de cuero tejido que sigue el mismo recorrido que el brazalete. Se arma con tramos
 * instanciados que se afinan hacia la punta; cada tramo lleva un mosaico entero del tejido.
 * La mitad de las 12 termina en una hebilla del mismo metal que la caja.
 */
export function buildStrapSide(
  sign: 1 | -1,
  withBuckle: boolean,
  maxAnisotropy: number,
  kind: 'malla' | 'cuero' | 'caucho' = 'malla',
): BraceletSide {
  const smooth = kind !== 'malla';
  const rubber = kind === 'caucho';
  const group = new Group();
  group.name = sign > 0 ? 'correa-12' : 'correa-6';
  const curve = new CatmullRomCurve3(
    BRACELET.path.map(([y, z]) => new Vector3(0, sign * y, z)),
    false,
    'centripetal',
  );
  const length = curve.getLength();
  const segL = rubber ? RUBBER_TILE : (STRAP.width / WOVEN_CELLS.across) * WOVEN_CELLS.along;
  const count = Math.floor((length - 1) / segL);

  // Cuero liso: mismo recorrido que la malla, sin tejido y con los tramos pegados
  // Caucho: gris antracita mate con relieve y pespunte naranja dibujados en la textura
  const weave = rubber ? makeRubberTexture(STRAP.width, maxAnisotropy) : smooth ? null : makeWovenTexture(maxAnisotropy);
  const mat = new MeshPhysicalMaterial({
    color: smooth && !rubber ? '#2b211b' : '#ffffff',
    map: weave,
    bumpMap: weave,
    bumpScale: 2.2,
    roughness: rubber ? 0.55 : smooth ? 0.42 : 0.62,
    sheen: rubber ? 0.12 : 0.4,
    sheenColor: new Color(rubber ? '#6c717a' : '#5a4636'),
    clearcoat: smooth && !rubber ? 0.35 : 0,
    clearcoatRoughness: 0.4,
    envMapIntensity: rubber ? 0.5 : 0.7,
  });
  const geo = new RoundedBoxGeometry(STRAP.width, segL + (smooth ? 0.3 : -0.06), STRAP.thickness, 3, 0.7);
  const segs = new InstancedMesh(geo, mat, count);
  // Caucho: pespunte en relieve, cuatro hileras por tramo y tres puntadas por hilera,
  // en el mismo lugar donde la textura dibuja el hilo (un solo draw call)
  const STITCH_U = [0.056, 0.112, 0.888, 0.944];
  const stitches = rubber
    ? new InstancedMesh(
        new RoundedBoxGeometry(STRAP.width * 0.02, (segL / 3) * 0.6, 0.32, 1, 0.1),
        new MeshPhysicalMaterial({
          color: '#ff6a14',
          roughness: 0.5,
          sheen: 1,
          sheenColor: new Color('#ffb070'),
          emissive: new Color('#c63c00'),
          emissiveIntensity: 0.35,
        }),
        count * STITCH_U.length * 3,
      )
    : null;

  const X = new Vector3(sign, 0, 0);
  const T = new Vector3();
  const N = new Vector3();
  const P = new Vector3();
  const basis = new Matrix4();
  const local = new Matrix4();
  const m = new Matrix4();
  const labelPoint = new Vector3();
  for (let i = 0; i < count; i++) {
    const u = Math.min(1, (segL * (i + 0.5)) / length);
    curve.getPointAt(u, P);
    curve.getTangentAt(u, T);
    N.crossVectors(X, T).normalize();
    basis.makeBasis(X, T, N).setPosition(P);
    const taper = (STRAP.width + (STRAP.endWidth - STRAP.width) * u) / STRAP.width;
    local.makeScale(taper, 1, 1).setPosition(0, 0, -STRAP.thickness * 0.4);
    m.multiplyMatrices(basis, local);
    segs.setMatrixAt(i, m);
    if (stitches) {
      STITCH_U.forEach((u, row) => {
        for (let k = 0; k < 3; k++) {
          // Centro de cada puntada: mismo cálculo que el canvas (de arriba hacia abajo del tramo)
          local
            .makeScale(1, 1, 1)
            .setPosition((u - 0.5) * STRAP.width * taper, segL / 2 - (segL / 3) * (0.47 + k), STRAP.thickness * 0.1 + 0.08);
          m.multiplyMatrices(basis, local);
          stitches.setMatrixAt((i * STITCH_U.length + row) * 3 + k, m);
        }
      });
    }
    if (i === 1) labelPoint.copy(P).addScaledVector(N, STRAP.thickness);
  }
  segs.instanceMatrix.needsUpdate = true;
  segs.computeBoundingSphere();
  group.add(segs);
  if (stitches) {
    stitches.instanceMatrix.needsUpdate = true;
    stitches.computeBoundingSphere();
    group.add(stitches);
  }

  if (withBuckle) {
    const buckle = new Group();
    const end = curve.getPointAt(1);
    const t = curve.getTangentAt(1);
    const n = new Vector3().crossVectors(X, t).normalize();
    const metal = polishedSteel();
    const w = STRAP.endWidth + 2.4;
    const frame: [number, number, number, number][] = [
      [0, 3.2, w, 1.1],
      [0, -3.2, w, 1.1],
      [-w / 2 + 0.55, 0, 1.1, 7.4],
      [w / 2 - 0.55, 0, 1.1, 7.4],
    ];
    for (const [x, y, bw, bh] of frame) {
      const bar = new Mesh(new RoundedBoxGeometry(bw, bh, 1.1, 2, 0.4), metal);
      bar.position.set(x, y, 0);
      buckle.add(bar);
    }
    const tongue = new Mesh(new RoundedBoxGeometry(0.8, 7, 0.7, 2, 0.3), metal);
    tongue.position.z = 0.5;
    buckle.add(tongue);
    basis.makeBasis(X, t, n).setPosition(end);
    buckle.applyMatrix4(basis);
    buckle.translateY(sign * 2);
    group.add(buckle);
  }

  return { group, labelPoint };
}
