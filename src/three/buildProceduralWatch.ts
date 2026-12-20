import { Group, Object3D, Vector3 } from 'three';
import type { PartId } from '../config/watch';
import { CROWN } from './dimensions';
import { buildBezel, buildCrystal, buildDarkBezel, buildDiverBezel, buildPlainBezel } from './parts/bezelAndCrystal';
import { buildCase, buildCaseBack, buildClosedCaseBack } from './parts/case';
import { buildBraceletSide, buildCrown, buildPushers, buildStrapSide } from './parts/crownAndBracelet';
import { buildDial } from './parts/dial';
import { disposeObject, tagPart } from './parts/helpers';
import { buildMovement } from './parts/movement';
import { buildQuartzMovement } from './parts/quartzMovement';
import { withMetal } from './materials';
import { DEFAULT_STYLE, type ModelStyle } from './style';
import { buildTankWatch } from './tank/buildTankWatch';
import { buildVintageChrono } from './vintage/buildVintageChrono';
import { buildNavigatorWatch } from './navigator/buildNavigatorWatch';
import { buildCushionWatch } from './cojin/buildCushionWatch';
import { buildCronoCojinWatch } from './cronoCojin/buildCronoCojin';
import { buildPandaChrono } from './panda/buildPandaChrono';
import { buildBullheadChrono } from './bullhead/buildBullheadChrono';
import { buildOrisDress } from './oris/buildOrisDress';
import { buildBaikalChrono } from './baikal/buildBaikalChrono';
import { buildTag1500 } from './tag1500/buildTag1500';
import { buildCitizenTonneau } from './citizenTonneau/buildCitizenTonneau';
import { buildBulova } from './bulova/buildBulova';
import { buildFestina } from './festina/buildFestina';
import { buildAtomik } from './atomik/buildAtomik';
import { buildTagSel } from './tagsel/buildTagSel';
import { buildHilfigerWatch } from './hilfiger/buildHilfigerWatch';
import { buildDiesel } from './diesel/buildDiesel';
import { buildJaguar } from './jaguar/buildJaguar';
import { buildLongines } from './longines/buildLongines';
import { buildKingDiver, buildWorldDiver } from './orient/buildOrient';
import type { ExplodeNode, PartAnchor, WatchModel } from './types';

/**
 * Arma el cronógrafo completo a partir de piezas generadas en código.
 * Cada capa se registra como nodo de despiece con su dirección, distancia y tramo de animación.
 */
export function buildProceduralWatch(opts: {
  brand: string;
  maxAnisotropy: number;
  date?: Date;
  style?: ModelStyle;
}): WatchModel {
  const style = opts.style ?? DEFAULT_STYLE;
  if (style.forma === 'tank') return buildTankWatch({ ...opts, style });
  if (style.forma === 'vintage') return buildVintageChrono({ maxAnisotropy: opts.maxAnisotropy, style });
  if (style.forma === 'navigator') return buildNavigatorWatch({ ...opts, style });
  if (style.forma === 'cojin') return buildCushionWatch({ ...opts, style });
  if (style.forma === 'crono-cojin') return buildCronoCojinWatch({ ...opts, style });
  if (style.forma === 'panda') return buildPandaChrono({ ...opts, style });
  if (style.forma === 'bullhead') return buildBullheadChrono({ ...opts, style });
  if (style.forma === 'oris') return buildOrisDress({ ...opts, style });
  if (style.forma === 'baikal') return buildBaikalChrono({ maxAnisotropy: opts.maxAnisotropy, style });
  if (style.forma === 'tag1500') return buildTag1500({ ...opts, style });
  if (style.forma === 'citizenTonneau') return buildCitizenTonneau({ ...opts, style });
  if (style.forma === 'bulova') return buildBulova({ ...opts, style });
  if (style.forma === 'festina') return buildFestina({ ...opts, style });
  if (style.forma === 'atomik') return buildAtomik({ ...opts, style });
  if (style.forma === 'tagsel') return buildTagSel({ ...opts, style });
  if (style.forma === 'hilfiger') return buildHilfigerWatch({ ...opts, style });
  if (style.forma === 'diesel') return buildDiesel({ ...opts, style });
  if (style.forma === 'jaguar') return buildJaguar({ ...opts, style });
  if (style.forma === 'longines') return buildLongines({ ...opts, style });
  if (style.forma === 'orientKing') return buildKingDiver({ ...opts, style });
  if (style.forma === 'orientWorld') return buildWorldDiver({ ...opts, style });
  const inMetal = <T,>(build: () => T) => withMetal(style.metal, build);
  const root = new Group();
  root.name = 'reloj';
  const nodes: ExplodeNode[] = [];
  const anchors: PartAnchor[] = [];

  const add = (
    object: Object3D,
    part: PartId,
    direction: [number, number, number],
    distance: number,
    range: [number, number],
  ) => {
    tagPart(object, part);
    root.add(object);
    nodes.push({
      object,
      part,
      base: object.position.clone(),
      offset: new Vector3(...direction).normalize().multiplyScalar(distance),
      range,
    });
  };

  const anchor = (parent: Object3D, part: PartId, x: number, y: number, z: number) => {
    const o = new Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    anchors.push({ part, object: o });
  };

  /* Caja (queda fija) y fondo (sale hacia atrás) */
  const caseBody = inMetal(() =>
    buildCase({ lugScrews: style.tornillosAsas, sideChannels: style.canalesLaterales, crownGuard: style.guardacorona }),
  );
  add(caseBody, 'caja', [0, 0, 0], 0, [0, 1]);
  anchor(caseBody, 'caja', -18.6, -11.2, 0.4);
  const caseBack = inMetal(() =>
    style.fondo === 'cerrado'
      ? buildClosedCaseBack(
          style.fondoTexto ?? 'SWISS MOVEMENT · 100 METERS WATER RESISTANT',
          opts.brand,
          opts.maxAnisotropy,
        )
      : buildCaseBack(),
  );
  add(caseBack, 'caja', [0, 0, -1], 40, [0.18, 0.72]);

  /* Movimiento y rotor (hacia atrás) */
  const mv =
    style.movimiento === 'cuarzo'
      ? buildQuartzMovement({ maxAnisotropy: opts.maxAnisotropy })
      : buildMovement({ brand: opts.brand, maxAnisotropy: opts.maxAnisotropy, darkRotor: style.rotor === 'negro' });
  add(mv.movement, 'movimiento', [0, 0, -1], 17, [0.28, 0.84]);
  // Un calibre de cuerda manual no tiene rotor: se ve el puente del volante directo
  if (style.movimiento === 'automatico') add(mv.rotor, 'movimiento', [0, 0, -1], 27, [0.32, 0.9]);
  anchor(mv.movement, 'movimiento', -9.5, 6.5, -4.4);

  /* Esfera, agujas y rehaut (hacia adelante) */
  const dial = inMetal(() =>
    buildDial({
      brand: opts.brand,
      date: opts.date ?? new Date(),
      maxAnisotropy: opts.maxAnisotropy,
      variant:
        style.esfera === 'clara-dos-contadores'
          ? 'vintage'
          : style.esfera === 'blanca-tres-contadores'
            ? 'blanca'
            : style.esfera === 'naranja-tres-contadores'
              ? 'naranja'
              : style.esfera === 'azul-tres-agujas'
                ? 'azul'
                : 'negra',
    }),
  );
  add(dial.dial, 'esfera', [0, 0, 1], 13, [0.22, 0.76]);
  add(dial.hands, 'esfera', [0, 0, 1], 22, [0.16, 0.7]);
  add(dial.flange, 'esfera', [0, 0, 1], 29, [0.12, 0.66]);
  anchor(dial.dial, 'esfera', 7.4, -9.2, 1.0);

  /* Bisel y cristal (hacia adelante, más lejos) */
  const bezel = inMetal(() =>
    style.bisel === 'liso'
      ? buildPlainBezel()
      : style.bisel === 'oscuro'
        ? buildDarkBezel()
        : style.bisel === 'buceo-metalico'
          ? buildDiverBezel(opts.maxAnisotropy)
          : buildBezel(opts.maxAnisotropy),
  );
  add(bezel, 'bisel', [0, 0, 1], 38, [0.07, 0.6]);
  anchor(bezel, 'bisel', -13.2, 13.2, 4.3);
  const crystal = buildCrystal();
  add(crystal, 'cristal', [0, 0, 1], 50, [0, 0.55]);
  anchor(crystal, 'cristal', 6.5, 8.5, 5.0);

  /* Corona y pulsadores (hacia afuera, en su eje) */
  const crown = inMetal(buildCrown);
  add(crown, 'corona', [1, 0, 0], 11, [0.18, 0.68]);
  anchor(crown, 'corona', CROWN.crown.to + 0.4, 0, 0);
  const pushers = style.pulsadores === 'ninguno' ? [] : inMetal(() => buildPushers(style.pulsadores === 'rectangulares'));
  for (const { group, angle } of pushers) {
    add(group, 'corona', [Math.cos(angle), Math.sin(angle), 0], 9, [0.22, 0.72]);
  }

  /* Brazalete: cada mitad se abre hacia su lado */
  const strap = style.correa;
  const side = (sign: 1 | -1, end: boolean) =>
    strap !== 'brazalete'
      ? // Sin hebilla a la vista: en este encuadre quedaba flotando junto a la corona
        inMetal(() => buildStrapSide(sign, false, opts.maxAnisotropy, strap))
      : buildBraceletSide(sign, end, style.cierreGrabado, opts.maxAnisotropy);
  const top = side(1, false);
  add(top.group, 'brazalete', [0, 1, -0.8], 24, [0.3, 1]);
  anchor(top.group, 'brazalete', top.labelPoint.x, top.labelPoint.y, top.labelPoint.z);
  const bottom = side(-1, true);
  add(bottom.group, 'brazalete', [0, -1, -0.8], 24, [0.3, 1]);

  return {
    root,
    nodes,
    anchors,
    update: (s) => {
      dial.setTime(s.now, s.chrono, !s.reducedMotion);
      mv.animate(s.elapsed, s.rotorAngle, s.reducedMotion);
    },
    dispose: () => {
      disposeObject(root);
      if (!mv.rotor.parent) disposeObject(mv.rotor);
    },
  };
}
