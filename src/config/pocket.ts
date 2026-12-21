/**
 * Relojes de bolsillo y ampolletas (sección de la portada). Separado de src/watches y de militaria.
 *
 * Fotos: public/pocket-hourglasses/<slug>/<n>.jpg (original) y <n>-min.jpg (miniatura de 640 px).
 * La primera es la portada de la tarjeta. Para sumar una pieza: crear la carpeta con las fotos numeradas
 * desde 1 y agregar una entrada acá con `fotos` = cantidad de imágenes.
 * Tipos: `bolsillo` = marca la hora; `ampolleta` = cronómetros con pulsadores. La grilla los muestra por separado.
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
    texto: 'Relojes que marcan la hora: cuerda manual, cajas labradas o lisas, distintos calibres y épocas.',
  },
  {
    id: 'ampolleta',
    nombre: 'Ampolletas',
    singular: 'Ampolleta',
    texto: 'Cronómetros de bolsillo con pulsadores, para medir y cronometrar el tiempo.',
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

const TODAS: PiezaBolsillo[] = [
  {
    slug: 'nardin-plata-savonette',
    tipo: 'bolsillo',
    titulo: 'Ulysse Nardin de plata con tapa',
    epoca: 'Época a confirmar',
    origen: 'Suiza',
    descripcion: 'Esfera blanca con números arábigos y segundero a las 6. En la tapa interior, grabados de premios de cronometría.',
    detalles: [
      { label: 'Cuerda', valor: 'Manual, máquina firmada U. Nardin, con rubíes' },
      { label: 'Caja', valor: 'Plata 0,900, con tapa' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: 'Marcas de uso en la caja. Un golpe en el esmalte de la esfera, cerca del 4. Funcionamiento a confirmar' },
    ],
    marcas: ['U. Nardin · Locle & Genève', '0,900', 'Chronomètres Marine et Poche', 'Buenos-Aires 1910'],
    fotos: 12,
  },
  {
    slug: 'duplex-navegacion',
    tipo: 'ampolleta',
    titulo: 'Cronómetro Duplex «Navegación»',
    epoca: 'Época a confirmar',
    origen: 'Suiza',
    descripcion: 'Cronómetro de mano con dos agujas centrales y un pequeño contador de 30. Tapa grabada «Navegación».',
    detalles: [
      { label: 'Cuerda', valor: 'Manual. Puente con leyenda en español sobre piezas de recambio' },
      { label: 'Caja', valor: 'Metal plateado, con tapa lisa' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: 'Rayas en la esfera y el vidrio. Funcionamiento a confirmar' },
    ],
    marcas: ['Duplex', 'Suiza', 'Navegación 793226', 'Nº 3364 · D.R.P. 388992'],
    fotos: 8,
  },
  {
    slug: 'zenith-plata-savonette',
    tipo: 'bolsillo',
    titulo: 'Zenith de plata con tapa labrada',
    epoca: 'Época a confirmar',
    origen: 'Suiza',
    descripcion: 'Esfera blanca con números arábigos y escala de 24 horas en rojo. Tapa de plata con grabados florales.',
    detalles: [
      { label: 'Cuerda', valor: 'Manual' },
      { label: 'Caja', valor: 'Plata 0,900, con tapa' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: 'Marcas de uso en la caja y la tapa interior. Funcionamiento a confirmar' },
    ],
    marcas: ['Zenith (esfera)', '0,900', 'Swiss Made'],
    fotos: 6,
  },
  {
    slug: 'omega-plata-savonette',
    tipo: 'bolsillo',
    titulo: 'Omega de plata con tapa',
    epoca: 'Época a confirmar',
    origen: 'Suiza',
    descripcion: 'Esfera color crema con números romanos y segundero a las 6. Caja de plata con escudete para grabar.',
    detalles: [
      { label: 'Cuerda', valor: 'Manual' },
      { label: 'Caja', valor: 'Plata, con tapa. Ley a confirmar' },
      { label: 'Diámetro', valor: CONFIRMAR },
      { label: 'Estado', valor: 'Pátina en la tapa y vidrio con marcas. Funcionamiento a confirmar' },
    ],
    marcas: ['Omega (esfera y tapa interior)'],
    fotos: 4,
  },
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
    tipo: 'ampolleta',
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
    tipo: 'ampolleta',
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
    titulo: 'Longines monopulsante de plata',
    epoca: 'Época a confirmar',
    origen: 'Suiza',
    descripcion: 'Reloj de bolsillo con cronógrafo monopulsante y contador de minutos. Escala de 30 pulsaciones en la esfera. Incluye cadena.',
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
    tipo: 'ampolleta',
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
    tipo: 'ampolleta',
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

];

/** Primero los relojes de bolsillo (marcan la hora) y después las ampolletas (cronómetros con pulsadores), sin mezclar. */
export const PIEZAS_BOLSILLO: PiezaBolsillo[] = [...TODAS.filter((p) => p.tipo === 'bolsillo'), ...TODAS.filter((p) => p.tipo === 'ampolleta')];
