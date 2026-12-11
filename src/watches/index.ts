import { PARTS, type PartInfo } from '../config/watch';
import { carreraCalibre16 } from './carrera-calibre-16';
import { carreraSportOrange } from './carrera-sport-orange';
import { chronometreVintageBicompax } from './chronometre-vintage-bicompax';
import { delbana68002 } from './delbana-68002';
import { sector330 } from './sector-330';
import { seikoNavigator6117 } from './seiko-navigator-6117';
import { seiko61396012 } from './seiko-6139-6012';
import { seiko61388020Panda } from './seiko-6138-8020-panda';
import { citizenBullhead679038 } from './citizen-bullhead-67-9038';
import { marconiStandardTank } from './marconi-standard-tank';
import { radiantSportDiver } from './radiant-sport-diver-ra10503';
import { tissotPrc200 } from './tissot-prc200-t055427a';
import { orisCal641 } from './oris-cal641';
import { poljotBaikal } from './poljot-baikal';
import type { WatchData } from './types';

/** Relojes de la vitrina, en el orden en que se muestran. El primero es el destacado. */
export const WATCHES: WatchData[] = [carreraCalibre16, delbana68002, tissotPrc200, carreraSportOrange, marconiStandardTank, sector330, chronometreVintageBicompax, radiantSportDiver, seikoNavigator6117, seiko61396012, seiko61388020Panda, citizenBullhead679038, orisCal641, poljotBaikal];

export function findWatch(slug: string | null): WatchData | undefined {
  return slug ? WATCHES.find((w) => w.slug === slug) : undefined;
}

export const watchName = (w: WatchData) => `${w.marca} ${w.modelo}`;

/** Nombre con la referencia entre paréntesis, tal como se nombra en la consulta. */
export const watchFullName = (w: WatchData) => (w.referencia && !w.modelo.includes(w.referencia) ? `${watchName(w)} (${w.referencia})` : watchName(w));

/** Mensaje prearmado de WhatsApp: el mismo formato para todos los relojes. */
export const consultaWhatsapp = (w: WatchData) =>
  `Hola, quiero consultar por el reloj ${watchFullName(w)} que vi en la web de La Máquina del Tiempo.`;

/** Fichas de las piezas del 3D para este reloj: las generales con los cambios propios de la pieza. */
export const partsFor = (w: WatchData): PartInfo[] => PARTS.map((p) => ({ ...p, ...w.piezas?.[p.id] }));
