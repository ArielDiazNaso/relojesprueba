import type { PartId, PartInfo, SpecGroup } from '../config/watch';
import type { ModelStyle } from '../three/style';

/** Foto de la pieza. Las rutas son relativas a /public. */
export interface WatchPhoto {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
  /** Encuadre al recortar (object-position), por ejemplo '50% 75%'. Si falta, el centro. */
  foco?: string;
}

/**
 * Todo lo que define la página de un reloj. Para sumar otro reloj:
 * 1. Copiá `carrera-calibre-16.ts` con otro nombre y cambiá los datos.
 * 2. Poné sus fotos en /public/relojes/<slug>/: catalogo.jpg (grilla), banner.jpg (cabecera) y las reales.
 * 3. Agregalo a la lista de `index.ts`.
 */
export interface WatchData {
  /** Identificador para la dirección: ?reloj=<slug>. Solo minúsculas, números y guiones. */
  slug: string;
  marca: string;
  modelo: string;
  /** Referencia del fabricante, si se conoce. */
  referencia?: string;
  /** País de origen. `bandera` se dibuja chiquita junto al nombre: Suiza, España, Japón, Alemania o Italia. */
  origen: { pais: string; bandera: 'CH' | 'ES' | 'JP' | 'DE' | 'IT' | 'US' | null };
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
  /** Foto limpia de catálogo (vertical 3:4 recomendado): es lo único que se ve en la grilla de la vitrina. Si falta, se usa `fotos[0]`. */
  catalogImage?: WatchPhoto;
  /** Banner horizontal (16:9 recomendado) que abre la ficha del reloj. Si falta, la ficha arranca con el texto. */
  banner?: WatchPhoto;
  /** Muestra la imagen de catálogo como primer bloque de la ficha, arriba del banner. */
  catalogoEnFicha?: boolean;
  /** Fotos de estudio o de archivo. La primera es el respaldo de `catalogImage`. */
  fotos: WatchPhoto[];
  /**
   * Fotos reales de la pieza (galería "La pieza real"). Si falta, se usan las de `fotos` que no sean
   * la imagen de catálogo ni un .svg de relleno. Con `[]` la sección no se muestra.
   */
  realPhotos?: WatchPhoto[];
  specs: SpecGroup[];
}
