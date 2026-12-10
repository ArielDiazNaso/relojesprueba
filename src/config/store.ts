/**
 * Sección "Nuestro local" de la página principal: presentación, respaldo y fotos reales.
 * Las fotos van en /public/store. Para sumar una, agregala a STORE_PHOTOS (la grilla se acomoda sola a 2 o 3).
 */
export interface StorePhoto {
  src: string;
  alt: string;
  /** Texto corto que se lee sobre la foto. */
  pie: string;
}

export const STORE_INTRO = {
  bajada:
    'Atendemos en el Local 8 de la Galería Luro, en Mar del Plata, con taller propio y respaldo directo de un taller de alta relojería en CABA. Así resolvemos acá trabajos de restauración que en la zona no se hacen.',
};

/** Pilares del negocio, de un vistazo. */
export const STORE_PILLARS: { titulo: string; texto: string }[] = [
  {
    titulo: 'Mostrador en Mar del Plata',
    texto: 'Recibís, consultás y retirás en el local, con el trabajo explicado a la vista.',
  },
  {
    titulo: 'Taller de respaldo en CABA',
    texto: 'Las restauraciones complejas y los cuadrantes viajan a un taller de alta relojería con el que trabajamos en forma directa.',
  },
  {
    titulo: 'Piezas que no se consiguen',
    texto: 'Buscamos repuestos originales y fornituras específicas para relojes antiguos y modernos.',
  },
];

export const STORE_PHOTOS: StorePhoto[] = [
  {
    src: '/store/local-galeria.jpg',
    alt: 'Entrada del Local 8 en el pasillo de la Galería Luro, con el cartel de La Máquina del Tiempo y la vitrina de relojes',
    pie: 'Galería Luro · Local 8',
  },
  {
    src: '/store/local-vidriera.jpg',
    alt: 'Vidriera del local con relojes, alhajas y antigüedades, y carteles de compra de oro',
    pie: 'Relojes, alhajas y antigüedades',
  },
  // Cuando llegue la foto del interior:
  // { src: '/store/local-interior.jpg', alt: 'Interior del local y mesa de taller', pie: 'Mesa de taller' },
];
