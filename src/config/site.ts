/**
 * Datos de la tienda. Todo lo que hay que personalizar antes de publicar está acá.
 * Los campos vacíos ('') no se muestran en la página.
 */
export interface SiteConfig {
  /** Dirección pública del sitio, sin barra al final. La usan Google y las redes. */
  url: string;
  nombre: string;
  bajada: string;
  whatsapp: string;
  mensajeWhatsapp: string;
  direccion: string;
  horario: string;
  /** Celular como se lee en la página. El enlace para llamar usa el número de `whatsapp`. */
  telefono: string;
  email: string;
  /** Usuario sin @ o con @, por ejemplo 'lamaquinadeltiempo'. */
  instagram: string;
  /** Enlace "Cómo llegar". */
  mapa: string;
  /** Línea corta de reputación, por ejemplo la nota de Google. Revisala cada tanto. */
  reputacion: string;
}

export const site: SiteConfig = {
  url: 'https://lamaquinadeltiempomdq.com',
  nombre: 'La Máquina del Tiempo',
  bajada: 'Relojería y Antigüedades',

  /** Número de WhatsApp en formato internacional, solo dígitos (ej. Argentina: 549 + área + número). */
  // Datos tomados del sitio publicado (la-maquina-del-tiempo.vercel.app)
  whatsapp: '5492235997500',
  /** Mensaje con el que se abre el chat desde los botones generales. */
  mensajeWhatsapp: 'Hola Gustavo, vi la página de La Máquina del Tiempo y quería hacerte una consulta.',

  direccion: 'Galería Luro, Av. Pedro Luro 3050, Local 8, Mar del Plata',
  horario: 'Lunes a Viernes de 9.30 a 18 hs. Sábados: de 9.30 a 13 hs.',
  telefono: '(223) 599-7500',
  email: '',
  instagram: 'lamaquinadeltiempo_mdp',
  mapa: 'https://www.google.com/maps/search/?api=1&query=La+M%C3%A1quina+del+Tiempo+Galer%C3%ADa+Luro+Av.+Pedro+Luro+3050+Mar+del+Plata',
  reputacion: '4,9 en Google, con casi 200 opiniones',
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

/** Enlace para llamar al celular del local. */
export const telefonoUrl = `tel:+${site.whatsapp}`;

export function whatsappUrl(texto: string = site.mensajeWhatsapp): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(texto)}`;
}
