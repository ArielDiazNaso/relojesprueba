import type { PartId, PartInfo, SpecGroup } from '../config/watch';
import type { ModelStyle } from '../three/style';

/** Foto de la pieza. Las rutas son relativas a /public. */
export interface WatchPhoto {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
}

/**
 * Todo lo que define la página de un reloj. Para sumar otro reloj:
 * 1. Copiá `carrera-calibre-16.ts` con otro nombre y cambiá los datos.
 * 2. Poné sus fotos en /public/relojes/<slug>/.
 * 3. Agregalo a la lista de `index.ts`.
 */
export interface WatchData {
  /** Identificador para la dirección: ?reloj=<slug>. Solo minúsculas, números y guiones. */
  slug: string;
  marca: string;
  modelo: string;
  /** Referencia del fabricante, si se conoce. */
  referencia?: string;
  /** País de origen. `bandera` se dibuja chiquita junto al nombre: Suiza, España, Japón o Alemania. */
  origen: { pais: string; bandera: 'CH' | 'ES' | 'JP' | 'DE' | null };
  /** Tipo de reloj en pocas palabras, por ejemplo "Cronógrafo automático". */
  categoria: string;
  /** Variante del modelo 3D. Si falta, se usa el cronógrafo de acero. */
  modelo3d?: ModelStyle;
  /** Textos de las etiquetas del 3D que cambian para esta pieza (el resto sale de config/watch.ts). */
  piezas?: Partial<Record<PartId, Partial<Omit<PartInfo, 'id'>>>>;
  /** Una línea para la tarjeta del catálogo. */
  resumen: string;
  /** Historia breve: 3 o 4 líneas en total. */
  historia: string[];
  /** Estado y trabajo de taller. Si está vacío no se muestra. */
  estado?: string;
  /** La primera es la principal (tarjeta del catálogo y primera vista). */
  fotos: WatchPhoto[];
  /** Tomas reales sin editar (fondo, corona, esfera en ángulo). Se muestran en "La pieza real". */
  fotosReales?: WatchPhoto[];
  specs: SpecGroup[];
  /** Mensaje con el que se abre WhatsApp desde la página de este reloj. */
  mensajeWhatsapp: string;
}
