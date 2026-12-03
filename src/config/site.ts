/**
 * Datos de la tienda. Todo lo que hay que personalizar antes de publicar está acá.
 * Los campos vacíos ('') no se muestran en la página.
 */
export interface SiteConfig {
  nombre: string;
  bajada: string;
  whatsapp: string;
  mensajeWhatsapp: string;
  direccion: string;
  horario: string;
  email: string;
  /** Usuario sin @ o con @, por ejemplo 'lamaquinadeltiempo'. */
  instagram: string;
}

export const site: SiteConfig = {
  nombre: 'La Máquina del Tiempo',
  bajada: 'Relojería, reparación y antigüedades',

  /** Número de WhatsApp en formato internacional, solo dígitos (ej. Argentina: 549 + área + número). */
  whatsapp: '5491100000000',
  /** Mensaje con el que se abre el chat desde los botones generales. */
  mensajeWhatsapp: 'Hola, vi el cronógrafo de acero en la web y quería hacer una consulta.',

  direccion: '',
  horario: '',
  email: '',
  instagram: '',
};

/**
 * Fotos de la sección "Foto de estudio". Van en la carpeta /public.
 * - original: tu foto tal como salió (fondo real).
 * - editada: la versión retocada, idealmente recortada sin fondo (.webp o .png con transparencia).
 * Si `editada` es null, la página aplica un tratamiento de estudio a la original.
 * Si `original` también es null (o el archivo no está), la sección muestra dónde poner las fotos.
 */
export const studioPhoto: { original: string | null; editada: string | null; alt: string } = {
  original: '/watch-raw.jpg',
  /** Poné la ruta cuando tengas la foto editada, por ejemplo '/watch-edit.webp'. */
  editada: null,
  alt: 'Cronógrafo de acero con bisel taquimétrico negro, esfera negra y brazalete metálico',
};

export function whatsappUrl(texto: string = site.mensajeWhatsapp): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(texto)}`;
}
