/**
 * Relojes de bolsillo y ampolletas (sección de la portada). Separado de src/watches y de militaria.
 *
 * Fotos: public/pocket-hourglasses/<slug>/<n>.jpg (original) y <n>-min.jpg (miniatura de 640 px).
 * La primera es la portada de la tarjeta. Para sumar una pieza: crear la carpeta con las fotos numeradas
 * desde 1 y agregar una entrada acá con `fotos` = cantidad de imágenes.
 * Con `fotos: 0` la tarjeta es un ejemplo a completar: muestra un dibujo y "Foto próximamente".
 *
 * Lo que dice "a confirmar" hay que validarlo con el dueño antes de publicarlo como dato firme.
 */
export type TipoId = 'bolsillo' | 'ampolleta';

export interface Tipo {
  id: TipoId;
  /** Nombre del filtro. */
  nombre: string;
  /** Etiqueta de la tarjeta. */
  singular: string;
  texto: string;
}

export const TIPOS: Tipo[] = [
  {
    id: 'bolsillo',
    nombre: 'Relojes de bolsillo',
    singular: 'Reloj de bolsillo',
    texto: 'Piezas vintage y antiguas: cuerda manual, cajas labradas o lisas, distintos calibres y épocas.',
  },
  {
    id: 'ampolleta',
    nombre: 'Ampolletas',
    singular: 'Ampolleta',
    texto: 'Relojes de arena e instrumentos clásicos de medición en vidrio, bronce y madera.',
  },
];

export interface PiezaBolsillo {
  slug: string;
  tipo: TipoId;
  titulo: string;
  epoca: string;
  origen: string;
  /** Una o dos líneas: se usa en la tarjeta y en el detalle. */
  descripcion: string;
  /** Material, estado, medidas, etc. */
  detalles: { label: string; valor: string }[];
  /** Marcas o leyendas visibles en las fotos. */
  marcas?: string[];
  fotos: number;
}

const BASE = '/pocket-hourglasses';
export const fotoSrc = (p: PiezaBolsillo, n: number) => `${BASE}/${p.slug}/${n}.jpg`;
export const fotoMin = (p: PiezaBolsillo, n: number) => `${BASE}/${p.slug}/${n}-min.jpg`;
export const tipoDe = (id: TipoId) => TIPOS.find((t) => t.id === id)!;
export const mensajePieza = (p: PiezaBolsillo) =>
  `Hola, vi en la página de La Máquina del Tiempo la pieza «${p.titulo}» y quería consultar por ella.`;

const CONFIRMAR = 'A confirmar en el local';

export const PIEZAS_BOLSILLO: PiezaBolsillo[] = [
  {
    slug: 'howard-savonette-17-rubies',
    tipo: 'bolsillo',
    titulo: 'Howard de bolsillo con tapa labrada',
    epoca: 'Época a confirmar',
    origen: 'Origen a confirmar',
    descripcion: 'Esfera blanca con números romanos y segundero a las 6. Tapas labradas, con golondrina y escudo.',
    detalles: [
      { label: 'Cuerda', valor: 'Manual, 17 rubíes' },
      { label: 'Caja', valor: 'Con tapa, metal dorado. Material a confirmar' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: 'Marcas de uso en la caja. Funcionamiento a confirmar' },
    ],
    marcas: ['Howard (esfera)', '17 Jewels (máquina)'],
    fotos: 6,
  },
  {
    slug: 'slava-cronometro-estuche',
    tipo: 'bolsillo',
    titulo: 'Cronómetro Slava con estuche de madera',
    epoca: 'Período soviético',
    origen: 'URSS',
    descripcion: 'Cronómetro de mano con agujas centrales superpuestas y contador de 30. Estuche con terciopelo bordó.',
    detalles: [
      { label: 'Cuerda', valor: 'Manual, 20 rubíes' },
      { label: 'Incluye', valor: 'Estuche de madera y pieza metálica' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: CONFIRMAR },
    ],
    marcas: ['Slava', '20 jewels', 'Made in USSR'],
    fotos: 7,
  },
  {
    slug: 'aureole-cronometro',
    tipo: 'bolsillo',
    titulo: 'Cronómetro Aureole de dos pulsadores',
    epoca: 'Época a confirmar',
    origen: 'Suiza',
    descripcion: 'Cronómetro de mano con doble escala en negro y rojo, hasta 60 segundos, y contador de 15 minutos.',
    detalles: [
      { label: 'Cuerda', valor: CONFIRMAR },
      { label: 'Caja', valor: 'Metal plateado, tapa cepillada' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: CONFIRMAR },
    ],
    marcas: ['Aureole', 'Swiss Made'],
    fotos: 5,
  },
  {
    slug: 'longines-cronometro-medical',
    tipo: 'bolsillo',
    titulo: 'Longines Cronómetro-Médical de plata',
    epoca: 'Época a confirmar',
    origen: 'Suiza',
    descripcion: 'Cronógrafo de bolsillo para médicos, con escala para medir el pulso cada 30 pulsaciones. Incluye cadena.',
    detalles: [
      { label: 'Cuerda', valor: 'Manual, máquina firmada Longines' },
      { label: 'Caja', valor: 'Plata 0,900, con doble tapa trasera' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: 'Líneas finas en la esfera y marcas en el vidrio. Funcionamiento a confirmar' },
    ],
    marcas: ['Longines', 'Gradué pour 30 pulsations', '7 Grands Prix', '0.900'],
    fotos: 7,
  },
  {
    slug: 'esercito-italiano-bengasi',
    tipo: 'bolsillo',
    titulo: 'Reloj del Ejército Italiano, Bengasi',
    epoca: 'Circa 1911, a confirmar',
    origen: 'Origen a confirmar',
    descripcion: 'Esfera blanca con el águila y el escudo de Saboya. Bisel en relieve con banderas y leyendas militares.',
    detalles: [
      { label: 'Cuerda', valor: CONFIRMAR },
      { label: 'Caja', valor: 'Metal plateado con relieves. Material a confirmar' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: 'Pátina en el bisel. Funcionamiento a confirmar' },
    ],
    marcas: ['Esercito Italiano', 'Per la Patria e per il Re', 'Bengasi', 'Breveté'],
    fotos: 2,
  },
  {
    slug: 'breitling-cronometro',
    tipo: 'bolsillo',
    titulo: 'Cronómetro Breitling con estuche',
    epoca: 'Época a confirmar',
    origen: 'Suiza',
    descripcion: 'Cronómetro de mano a 1/5 de segundo, con contador de 30 minutos. Conserva la etiqueta amarilla en la tapa.',
    detalles: [
      { label: 'Referencia', valor: '1501 (manuscrita en la etiqueta, a confirmar)' },
      { label: 'Incluye', valor: 'Estuche azul' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: CONFIRMAR },
    ],
    marcas: ['Breitling Genève', '1/5', 'Swiss'],
    fotos: 11,
  },
  {
    slug: 'heuer-cronometro-regularidad',
    tipo: 'bolsillo',
    titulo: 'Cronómetro Heuer «Regularidad N.º 2»',
    epoca: 'Época a confirmar',
    origen: 'Suiza',
    descripcion: 'Cronómetro de mano con dos pulsadores, contador de 30 minutos y segundero. Tapa grabada «Regularidad N.º 2».',
    detalles: [
      { label: 'Cuerda', valor: CONFIRMAR },
      { label: 'Caja', valor: 'Metal plateado' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: 'Marcas de uso en la tapa y el borde. Funcionamiento a confirmar' },
    ],
    marcas: ['Heuer', 'Made in Switzerland', 'Regularidad N.º 2'],
    fotos: 4,
  },

  /* COMPLETAR: ejemplos. Reemplazar título, datos y `fotos` cuando lleguen las piezas reales. */
  {
    slug: 'ampolleta-bronce',
    tipo: 'ampolleta',
    titulo: 'Ampolleta de bronce',
    epoca: 'Época a confirmar',
    origen: 'Origen a confirmar',
    descripcion: 'Reloj de arena con ampollas de vidrio y estructura de bronce.',
    detalles: [
      { label: 'Materiales', valor: 'Vidrio y bronce' },
      { label: 'Duración', valor: CONFIRMAR },
      { label: 'Altura', valor: CONFIRMAR },
      { label: 'Estado', valor: CONFIRMAR },
    ],
    fotos: 0,
  },
  {
    slug: 'ampolleta-madera',
    tipo: 'ampolleta',
    titulo: 'Ampolleta de madera',
    epoca: 'Época a confirmar',
    origen: 'Origen a confirmar',
    descripcion: 'Reloj de arena con ampollas de vidrio y columnas de madera.',
    detalles: [
      { label: 'Materiales', valor: 'Vidrio y madera' },
      { label: 'Duración', valor: CONFIRMAR },
      { label: 'Altura', valor: CONFIRMAR },
      { label: 'Estado', valor: CONFIRMAR },
    ],
    fotos: 0,
  },
  {
    slug: 'ampolleta-bronce-madera',
    tipo: 'ampolleta',
    titulo: 'Ampolleta de bronce y madera',
    epoca: 'Época a confirmar',
    origen: 'Origen a confirmar',
    descripcion: 'Reloj de arena con bases de madera y herrajes de bronce.',
    detalles: [
      { label: 'Materiales', valor: 'Vidrio, bronce y madera' },
      { label: 'Duración', valor: CONFIRMAR },
      { label: 'Altura', valor: CONFIRMAR },
      { label: 'Estado', valor: CONFIRMAR },
    ],
    fotos: 0,
  },
];
