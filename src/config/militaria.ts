/**
 * Catálogo de Militaria y Antigüedades. Separado de la relojería: no comparte datos con src/watches.
 *
 * Fotos: public/images/militaria-antiguedades/<slug>/<n>.jpg (original) y <n>-min.jpg (miniatura de 640 px).
 * La primera foto es la portada de la tarjeta (o la primera de «orden», si la pieza lo define). Para sumar una pieza: crear la carpeta con las fotos
 * numeradas desde 1 y agregar una entrada acá con `fotos` = cantidad de imágenes.
 *
 * Las épocas, medidas y atribuciones son estimaciones a partir de las fotos. Lo que dice
 * "a confirmar" hay que validarlo con el dueño antes de publicarlo como dato firme.
 */
export type CategoriaId = 'militaria' | 'armas' | 'nautica' | 'antiguedades';

export interface Categoria {
  id: CategoriaId;
  /** Nombre completo, para títulos y etiquetas. */
  nombre: string;
  /** Nombre corto para los filtros. */
  corto: string;
}

export const CATEGORIAS: Categoria[] = [
  { id: 'militaria', nombre: 'Militaria y Uniformología', corto: 'Militaria' },
  { id: 'armas', nombre: 'Armas Blancas y Cuchillería', corto: 'Armas Blancas' },
  { id: 'nautica', nombre: 'Náutica e Instrumentos', corto: 'Náutica e Instrumentos' },
  { id: 'antiguedades', nombre: 'Antigüedades y Coleccionables', corto: 'Antigüedades' },
];

export interface Pieza {
  slug: string;
  categoria: CategoriaId;
  titulo: string;
  /** Época u origen estimado, corto (va en la etiqueta de la tarjeta). */
  epoca: string;
  origen: string;
  /** Una línea para la tarjeta. */
  resumen: string;
  descripcion: string;
  /** Ficha técnica: material, medidas, estado, etc. */
  detalles: { label: string; valor: string }[];
  /** Marcas, sellos o leyendas visibles en las fotos. */
  marcas?: string[];
  /** Cantidad de fotos en la carpeta (1.jpg … n.jpg). */
  fotos: number;
  /** Orden de las fotos si la portada no es la 1.jpg: el primero es la portada. Ej.: [2, 3, 1]. */
  orden?: number[];
}

const BASE = '/images/militaria-antiguedades';
const nro = (p: Pieza, n: number) => p.orden?.[n - 1] ?? n;
export const fotoSrc = (p: Pieza, n: number) => `${BASE}/${p.slug}/${nro(p, n)}.jpg`;
export const fotoMin = (p: Pieza, n: number) => `${BASE}/${p.slug}/${nro(p, n)}-min.jpg`;
export const categoriaDe = (id: CategoriaId) => CATEGORIAS.find((c) => c.id === id)!;
export const mensajePieza = (p: Pieza) =>
  `Hola, vi en la página de La Máquina del Tiempo la pieza «${p.titulo}» y quería consultar por ella.`;

const CONFIRMAR = 'A confirmar en el local';

export const PIEZAS: Pieza[] = [
  /* ---------------- Militaria y Uniformología ---------------- */
  {
    slug: 'charreteras-navales-canelon-dorado',
    categoria: 'militaria',
    titulo: 'Par de charreteras navales de canelón dorado con ancla',
    epoca: 'Siglo XX',
    origen: 'Armada (atribución a confirmar)',
    resumen: 'Pala de galón dorado, media luna de cordoncillo y flecos de canelón, con ancla aplicada.',
    descripcion:
      'Par de charreteras de gala de oficial naval. La pala está forrada en galón metálico dorado y remata en una media luna de cordoncillo trenzado, de la que cae el fleco de canelón. Sobre cada pala, un ancla con cable en metal dorado. Es la pieza más vistosa del uniforme de gala y se conserva como par completo.',
    detalles: [
      { label: 'Tipo', valor: 'Charreteras de gala (par)' },
      { label: 'Materiales', valor: 'Galón y canelón metálico dorado, ancla aplicada en metal' },
      { label: 'Botón de sujeción', valor: 'En el extremo de cada pala' },
      { label: 'Estado', valor: 'Pátina pareja en el dorado. ' + CONFIRMAR },
    ],
    marcas: ['Ancla con cable aplicada'],
    fotos: 10,
  },
  {
    slug: 'gorra-oficial-armada-blanca',
    categoria: 'militaria',
    titulo: 'Gorra de oficial de la Armada Argentina, funda blanca',
    epoca: 'Segunda mitad del siglo XX',
    origen: 'Argentina',
    resumen: 'Escudo bordado en canelón dorado con ancla, sol y laureles, sobre banda negra.',
    descripcion:
      'Gorra de plato de oficial con funda blanca de verano, banda de tela negra trabajada y visera de charol. El distintivo está bordado a mano en hilo metálico dorado: ancla al centro sobre fondo azul noche, sol naciente arriba y ramas de laurel a los costados, el diseño de la Armada Argentina.',
    detalles: [
      { label: 'Tipo', valor: 'Gorra de plato de oficial' },
      { label: 'Funda', valor: 'Blanca (uniforme de verano)' },
      { label: 'Distintivo', valor: 'Bordado en hilo metálico dorado' },
      { label: 'Visera', valor: 'Charol negro' },
      { label: 'Talle', valor: CONFIRMAR },
    ],
    marcas: ['Ancla, sol naciente y laureles'],
    fotos: 4,
  },
  {
    slug: 'gorra-de-plato-azul-escudo-nacional',
    categoria: 'militaria',
    titulo: 'Gorra de plato azul con Escudo Nacional y doble cordón dorado',
    epoca: 'Siglo XX',
    origen: 'Argentina',
    resumen: 'Escudo Nacional en metal plateado con sol de rayos, barbijo de doble cordón dorado.',
    descripcion:
      'Gorra de plato en paño azul con visera de charol. Al frente lleva el Escudo Nacional argentino en metal plateado rodeado por un sol de rayos, y el barbijo es de doble cordón dorado y negro. La fuerza o el cuerpo al que perteneció está por confirmar.',
    detalles: [
      { label: 'Tipo', valor: 'Gorra de plato' },
      { label: 'Material', valor: 'Paño azul, visera de charol' },
      { label: 'Distintivo', valor: 'Escudo Nacional en metal plateado' },
      { label: 'Fuerza', valor: CONFIRMAR },
    ],
    marcas: ['Escudo Nacional argentino'],
    fotos: 2,
  },
  {
    slug: 'gorra-fajina-negra-escarapela',
    categoria: 'militaria',
    titulo: 'Gorra de fajina negra con escarapela argentina',
    epoca: 'Siglo XX',
    origen: 'Argentina',
    resumen: 'Copa alta de paño negro, visera corta y escarapela celeste y blanca esmaltada.',
    descripcion:
      'Gorra de fajina de copa recta en paño negro, con visera corta del mismo material. Al frente, escarapela nacional en metal esmaltado celeste y blanco. Por dentro conserva el forro y la banda de sudor de cuero claro.',
    detalles: [
      { label: 'Tipo', valor: 'Gorra de fajina' },
      { label: 'Material', valor: 'Paño negro, banda interior de cuero' },
      { label: 'Distintivo', valor: 'Escarapela esmaltada' },
      { label: 'Talle', valor: CONFIRMAR },
    ],
    fotos: 3,
  },
  {
    slug: 'gorra-fajina-verde-oliva-escarapela',
    categoria: 'militaria',
    titulo: 'Gorra de fajina verde oliva con escarapela plisada',
    epoca: 'Siglo XX',
    origen: 'Argentina',
    resumen: 'Gabardina verde oliva con escarapela celeste y blanca de cinta plisada.',
    descripcion:
      'Gorra de fajina de campaña en gabardina verde oliva, con costuras a la vista y visera rígida. Lleva al frente una escarapela de cinta plisada celeste y blanca. Forro interior gris en buen estado.',
    detalles: [
      { label: 'Tipo', valor: 'Gorra de fajina de campaña' },
      { label: 'Material', valor: 'Gabardina verde oliva' },
      { label: 'Distintivo', valor: 'Escarapela de cinta plisada' },
      { label: 'Talle', valor: CONFIRMAR },
    ],
    fotos: 3,
  },
  {
    slug: 'gorra-campana-nva-ddr',
    categoria: 'militaria',
    titulo: 'Gorra de campaña NVA con cubrenuca, Alemania Oriental',
    epoca: 'Guerra Fría',
    origen: 'República Democrática Alemana',
    resumen: 'Gorra de verano del Ejército Popular Nacional (NVA) con escarapela de la RDA.',
    descripcion:
      'Gorra de campaña de verano de la Nationale Volksarmee, el ejército de la República Democrática Alemana. Gabardina verde oliva con cubrenuca rebatible y escarapela esmaltada con el emblema estatal: martillo y compás dentro de la corona de espigas. En el interior conserva el sello «NVA» en tinta azul, con los datos de fabricación y el talle.',
    detalles: [
      { label: 'Tipo', valor: 'Gorra de campaña de verano con cubrenuca' },
      { label: 'Material', valor: 'Gabardina verde oliva' },
      { label: 'Distintivo', valor: 'Escarapela metálica esmaltada de la RDA' },
      { label: 'Sellos', valor: 'Tinta «NVA» con datos de lote en el forro' },
    ],
    marcas: ['NVA', 'Emblema de la RDA'],
    fotos: 6,
  },
  {
    slug: 'gorra-invierno-nva-ddr',
    categoria: 'militaria',
    titulo: 'Gorra de invierno NVA con orejeras, talle 55',
    epoca: 'Guerra Fría',
    origen: 'República Democrática Alemana',
    resumen: 'Gorra de invierno con orejeras de piel sintética y etiqueta «NVA … S55».',
    descripcion:
      'Gorra de invierno reglamentaria del ejército de Alemania Oriental, con copa de tela verde oliva y frente, orejeras y nuca de piel sintética gris. Lleva la escarapela esmaltada de la RDA. Por dentro tiene la etiqueta impresa «NVA» con el talle 55 y una etiqueta de talle aparte.',
    detalles: [
      { label: 'Tipo', valor: 'Gorra de invierno con orejeras' },
      { label: 'Materiales', valor: 'Tela verde oliva y piel sintética gris' },
      { label: 'Talle', valor: '55 (según etiqueta)' },
      { label: 'Distintivo', valor: 'Escarapela metálica esmaltada de la RDA' },
    ],
    marcas: ['NVA', 'S 55'],
    fotos: 4,
  },
  {
    slug: 'banderin-armada-esti-infanteria-marina',
    categoria: 'militaria',
    titulo: 'Banderín de la Armada Argentina, E.S.T.I. Infantería de Marina',
    epoca: 'Segunda mitad del siglo XX',
    origen: 'Argentina',
    resumen: 'Escudo con cañones cruzados, ancla y corona naval sobre tela blanca.',
    descripcion:
      'Banderín de tela impresa de la Escuela de Suboficiales de Infantería de Marina. Lleva la leyenda «Armada Argentina» en arco, un escudo rojo con ancla y espada, cañones cruzados, ancla y corona naval, y debajo «E.S.T.I. Infantería de Marina». Montado en su varilla original para colgar.',
    detalles: [
      { label: 'Tipo', valor: 'Banderín de unidad' },
      { label: 'Técnica', valor: 'Tela impresa en color' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    marcas: ['Armada Argentina', 'E.S.T.I.', 'Infantería de Marina'],
    fotos: 1,
  },
  {
    slug: 'banderin-arsenal-esteban-de-luca',
    categoria: 'militaria',
    titulo: 'Banderín del Ejército Argentino, Arsenal «Esteban de Luca»',
    epoca: 'Siglo XX',
    origen: 'Argentina',
    resumen: 'Fieltro rojo con franja celeste y blanca y la granada flamígera de Arsenales.',
    descripcion:
      'Banderín triangular de fieltro rojo con la leyenda «Ejército Argentino» en la vaina y «Arsenal Esteban de Luca» en letra cursiva. Al centro, la granada flamígera dorada, emblema del servicio de Arsenales, sobre una franja celeste y blanca.',
    detalles: [
      { label: 'Tipo', valor: 'Banderín triangular' },
      { label: 'Material', valor: 'Fieltro con aplicaciones' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    marcas: ['Ejército Argentino', 'Arsenal Esteban de Luca'],
    fotos: 2,
    orden: [2, 1],
  },
  {
    slug: 'banderin-de-honor-dgef',
    categoria: 'militaria',
    titulo: 'Banderín de Honor D.G.E.F., Provincia de Buenos Aires',
    epoca: 'Siglo XX',
    origen: 'Provincia de Buenos Aires',
    resumen: 'Fieltro bordó con cruz celeste y blanca y escudo provincial.',
    descripcion:
      'Banderín de honor en fieltro bordó con remate en cola. Lleva una cruz celeste y blanca y, al centro, un escudo con las siglas «D.G.E.F.» y la leyenda «Prov. de Bs. Aires». En la vaina se lee «Banderín de Honor». Pieza de premiación institucional.',
    detalles: [
      { label: 'Tipo', valor: 'Banderín de honor' },
      { label: 'Material', valor: 'Fieltro con aplicaciones impresas' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    marcas: ['Banderín de Honor', 'D.G.E.F.', 'Prov. de Bs. Aires'],
    fotos: 2,
    orden: [2, 1],
  },
  {
    slug: 'jinetas-palas-armada',
    categoria: 'militaria',
    titulo: 'Lote de jinetas y palas de la Armada Argentina',
    epoca: 'Segunda mitad del siglo XX',
    origen: 'Argentina',
    resumen: 'Jinetas blancas con galón dorado y especialidad bordada, varias en su bolsa original.',
    descripcion:
      'Conjunto de insignias de grado de suboficiales de la Armada. Incluye palas blancas de uniforme de verano con galones dorados en ángulo y distintivos de especialidad bordados, varias todavía en su envoltorio original sin uso, y palas azul marino con galones, estrella y especialidad. Suma una pala negra de oficial con sol bordado en canelón y botón dorado.',
    detalles: [
      { label: 'Contenido', valor: 'Jinetas y palas de distintos grados y especialidades' },
      { label: 'Materiales', valor: 'Tela, galón e hilo dorado bordado' },
      { label: 'Estado', valor: 'Varias sin uso, en su bolsa original' },
      { label: 'Cantidad exacta', valor: CONFIRMAR },
    ],
    fotos: 10,
  },
  {
    slug: 'jinetas-palas-ejercito',
    categoria: 'militaria',
    titulo: 'Lote de palas y jinetas del Ejército Argentino',
    epoca: 'Segunda mitad del siglo XX',
    origen: 'Argentina',
    resumen: 'Palas negras con fusiles cruzados de Infantería y cañones de Artillería, nuevas.',
    descripcion:
      'Conjunto de palas de grado en paño negro con galones amarillos bordados y distintivo de arma: fusiles cruzados de Infantería y cañones cruzados de Artillería. Incluye jinetas bordó y blancas. La mayoría se conservan nuevas, dentro de su bolsa de fábrica.',
    detalles: [
      { label: 'Contenido', valor: 'Palas y jinetas de distintos grados' },
      { label: 'Armas', valor: 'Infantería y Artillería' },
      { label: 'Estado', valor: 'Nuevas, en su bolsa original' },
      { label: 'Cantidad exacta', valor: CONFIRMAR },
    ],
    fotos: 6,
  },
  {
    slug: 'cinturon-blanco-hebilla-naval',
    categoria: 'militaria',
    titulo: 'Cinturón de gala blanco con hebilla naval de ancla',
    epoca: 'Siglo XX',
    origen: 'Armada (atribución a confirmar)',
    resumen: 'Cinta blanca tejida y hebilla de bronce de dos piezas con ancla y cabo grabados.',
    descripcion:
      'Cinturón de cinta blanca tejida para uniforme de verano, con hebilla de bronce de dos piezas: un medallón con ancla y cabo en relieve que encastra en un aro. Mecanismo completo y cierre firme.',
    detalles: [
      { label: 'Tipo', valor: 'Cinturón de gala' },
      { label: 'Cinta', valor: 'Algodón tejido blanco' },
      { label: 'Hebilla', valor: 'Bronce, dos piezas con ancla en relieve' },
      { label: 'Largo', valor: CONFIRMAR },
    ],
    marcas: ['Ancla con cabo'],
    fotos: 4,
  },
  {
    slug: 'cinturon-gala-dorado',
    categoria: 'militaria',
    titulo: 'Cinturón de gala de oficial en galón dorado',
    epoca: 'Siglo XX',
    origen: 'Argentina (atribución a confirmar)',
    resumen: 'Galón dorado sobre azul, botón con Escudo Nacional y aro de laureles.',
    descripcion:
      'Cinturón de parada de oficial en galón metálico dorado con forro azul. La hebilla combina un botón dorado con el Escudo Nacional y un aro oval de laureles cincelados. Pieza de uniforme de gala, con el brillo del galón bien conservado.',
    detalles: [
      { label: 'Tipo', valor: 'Cinturón de gala o de parada' },
      { label: 'Materiales', valor: 'Galón metálico dorado, forro azul, metal dorado' },
      { label: 'Hebilla', valor: 'Botón con escudo y aro de laureles' },
      { label: 'Largo', valor: CONFIRMAR },
    ],
    fotos: 7,
  },
  {
    slug: 'hebilla-torre-almenada',
    categoria: 'militaria',
    titulo: 'Hebilla militar con torre almenada y laureles',
    epoca: 'Siglo XX',
    origen: 'A confirmar',
    resumen: 'Hebilla rectangular de metal con torre almenada en relieve dentro de corona de laureles.',
    descripcion:
      'Hebilla de cinturón rectangular, de metal plateado, con una torre almenada en relieve rodeada por una corona de laureles. La torre es el emblema habitual de las armas de Ingenieros. Conserva el pasador trasero.',
    detalles: [
      { label: 'Tipo', valor: 'Hebilla de cinturón' },
      { label: 'Material', valor: 'Metal plateado' },
      { label: 'Emblema', valor: 'Torre almenada y laureles' },
      { label: 'Procedencia', valor: CONFIRMAR },
    ],
    fotos: 2,
  },

  /* ---------------- Armas Blancas y Cuchillería ---------------- */
  {
    slug: 'daga-guarda-bronce-vaina-cuero',
    categoria: 'armas',
    titulo: 'Daga con guarda de bronce y vaina de cuero',
    epoca: 'Fines del siglo XIX o principios del XX',
    origen: 'A confirmar',
    resumen: 'Hoja recta de doble filo, guarda en S de bronce y cabo de asta con virolas.',
    descripcion:
      'Daga de hoja recta y larga con punta aguda, guarda de bronce con gavilanes curvados en S y cabo oscuro de asta o madera con virolas de bronce y hueso. Se acompaña de su vaina de cuero con contera ancha. La hoja muestra la pátina propia de su edad.',
    detalles: [
      { label: 'Hoja', valor: 'Acero, recta, punta aguda' },
      { label: 'Guarda', valor: 'Bronce, gavilanes en S' },
      { label: 'Cabo', valor: 'Asta o madera oscura con virolas' },
      { label: 'Vaina', valor: 'Cuero' },
      { label: 'Largo total', valor: CONFIRMAR },
    ],
    fotos: 4,
    orden: [2, 3, 4, 1],
  },
  {
    slug: 'daga-gala-empunadura-acanalada',
    categoria: 'armas',
    titulo: 'Daga de gala de oficial con empuñadura acanalada',
    epoca: 'Siglo XX',
    origen: 'A confirmar',
    resumen: 'Empuñadura plateada en espiral, pomo zoomorfo y guarda con remates en voluta.',
    descripcion:
      'Daga de ceremonia con hoja recta de doble filo y vaceo central. La empuñadura plateada es acanalada en espiral y remata en un pomo con cabeza de animal cincelada. La guarda recta termina en volutas. Es una pieza de uniforme de gala, más ornamental que de combate.',
    detalles: [
      { label: 'Hoja', valor: 'Recta, doble filo, con vaceo' },
      { label: 'Empuñadura', valor: 'Metal plateado acanalado en espiral' },
      { label: 'Pomo', valor: 'Zoomorfo cincelado' },
      { label: 'Largo total', valor: CONFIRMAR },
    ],
    fotos: 1,
  },
  {
    slug: 'bayoneta-sable-solingen-3821',
    categoria: 'armas',
    titulo: 'Bayoneta sable de Solingen con gavilán en gancho, n.º 3821',
    epoca: 'Fines del siglo XIX o principios del XX',
    origen: 'Solingen, Alemania',
    resumen: 'Cabo metálico estriado, gavilán en gancho y vaina de acero. Número 3821 en el recazo.',
    descripcion:
      'Bayoneta sable de hoja ancha con vaceo, cabo metálico estriado y gavilán terminado en gancho. En el recazo lleva el número 3821 y un sello circular; del otro lado, la marca de fábrica de Solingen. Se acompaña de su vaina de acero.',
    detalles: [
      { label: 'Hoja', valor: 'Acero con vaceo, un filo' },
      { label: 'Cabo', valor: 'Metálico estriado, con remaches' },
      { label: 'Gavilán', valor: 'En gancho' },
      { label: 'Vaina', valor: 'Acero' },
      { label: 'Fabricante', valor: 'Solingen, Alemania (según marca)' },
    ],
    marcas: ['3821', 'Solingen'],
    fotos: 3,
  },
  {
    slug: 'bayoneta-cachas-madera',
    categoria: 'armas',
    titulo: 'Bayoneta con cachas de madera y tahalí de cuero',
    epoca: 'Primera mitad del siglo XX',
    origen: 'A confirmar',
    resumen: 'Cachas de madera remachadas, gavilán en gancho y número de serie en la cruz.',
    descripcion:
      'Bayoneta de hoja recta con cachas de madera remachadas, gavilán terminado en gancho y anilla para el cañón. La cruz tiene número de serie estampado. Se presenta con su vaina y el tahalí de cuero para colgar del cinturón.',
    detalles: [
      { label: 'Hoja', valor: 'Acero, recta' },
      { label: 'Cachas', valor: 'Madera con remaches' },
      { label: 'Gavilán', valor: 'En gancho' },
      { label: 'Accesorios', valor: 'Vaina y tahalí de cuero' },
      { label: 'Modelo', valor: CONFIRMAR },
    ],
    marcas: ['Número de serie en la cruz'],
    fotos: 2,
  },
  {
    slug: 'cuchillo-criollo-plata-20cm',
    categoria: 'armas',
    titulo: 'Cuchillo criollo con cabo de plata cincelada, 20 cm',
    epoca: 'Primera mitad del siglo XX',
    origen: 'Argentina',
    resumen: 'Cabo de plata cincelada con motivos florales y vaina de cuero con apliques.',
    descripcion:
      'Cuchillo criollo de hoja de acero al carbono, con cabo de plata cincelada a mano con motivos florales y remate en bronce. Acompaña una vaina de cuero con boca y contera de plata trabajada. Medidas tomadas sobre la pieza.',
    detalles: [
      { label: 'Largo total', valor: '20 cm' },
      { label: 'Hoja', valor: '11,5 cm, acero al carbono' },
      { label: 'Cabo', valor: '8,5 cm, plata cincelada' },
      { label: 'Vaina', valor: 'Cuero con apliques de plata' },
      { label: 'Ley de la plata', valor: CONFIRMAR },
    ],
    fotos: 3,
  },
  {
    slug: 'cuchillo-criollo-vaina-cincelada',
    categoria: 'armas',
    titulo: 'Verijero criollo con vaina de plata cincelada',
    epoca: 'Primera mitad del siglo XX',
    origen: 'Argentina',
    resumen: 'Cabo de plata en rombos, vaina con boca y contera en volutas. Marca en la hoja.',
    descripcion:
      'Cuchillo criollo de hoja corta, con cabo de plata trabajado en rombos y vaina con boca y contera de plata cincelada en volutas y flores. La hoja lleva una marca de fábrica estampada dentro de un óvalo.',
    detalles: [
      { label: 'Hoja', valor: 'Acero, corta, con marca de fábrica' },
      { label: 'Cabo', valor: 'Plata trabajada en rombos' },
      { label: 'Vaina', valor: 'Cuero con boca y contera de plata cincelada' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    marcas: ['Marca de fábrica en óvalo sobre la hoja'],
    fotos: 3,
  },
  {
    slug: 'navaja-antigua-cabo-hueso',
    categoria: 'armas',
    titulo: 'Navaja antigua con cachas de hueso, 23,5 cm',
    epoca: 'Principios del siglo XX',
    origen: 'A confirmar',
    resumen: 'Navaja plegable con cachas de hueso, virolas de metal y hoja de 10 cm.',
    descripcion:
      'Navaja plegable de cachas de hueso con tono miel y virolas metálicas en ambos extremos. La hoja abre con firmeza. Medidas tomadas con la navaja abierta.',
    detalles: [
      { label: 'Largo abierta', valor: '23,5 cm' },
      { label: 'Hoja', valor: '10 cm' },
      { label: 'Mango', valor: '13,5 cm, cachas de hueso' },
    ],
    fotos: 1,
  },
  {
    slug: 'cuchillo-de-monte-vaina-cuero',
    categoria: 'armas',
    titulo: 'Cuchillo de monte con vaina de cuero repujado',
    epoca: 'Siglo XX',
    origen: 'A confirmar',
    resumen: 'Hoja de punta recortada, guarda metálica y cabo de anillos, con vaina repujada.',
    descripcion:
      'Cuchillo de caza de hoja con punta recortada, guarda metálica y cabo de anillos de cuero y metal. Se acompaña de su vaina de cuero repujado con broche de presión.',
    detalles: [
      { label: 'Hoja', valor: 'Acero, punta recortada' },
      { label: 'Cabo', valor: 'Anillos de cuero y metal' },
      { label: 'Vaina', valor: 'Cuero repujado' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    fotos: 1,
  },
  {
    slug: 'baston-madera-torneada-portabaston',
    categoria: 'armas',
    titulo: 'Bastón de madera torneada con portabastón de cuero',
    epoca: 'Siglo XX',
    origen: 'A confirmar',
    resumen: 'Madera oscura con empuñadura torneada en anillos, tiento y portabastón.',
    descripcion:
      'Bastón de madera dura teñida de negro, con la empuñadura torneada en anillos para el agarre y tiento de cuero en el extremo. Se acompaña del portabastón de cuero para el cinturón.',
    detalles: [
      { label: 'Material', valor: 'Madera dura teñida' },
      { label: 'Empuñadura', valor: 'Torneada en anillos, con tiento' },
      { label: 'Accesorio', valor: 'Portabastón de cuero' },
      { label: 'Largo', valor: CONFIRMAR },
    ],
    fotos: 2,
  },
  {
    slug: 'estoque-madera-torneada',
    categoria: 'armas',
    titulo: 'Estoque con mango y vaina de madera torneada',
    epoca: 'A confirmar',
    origen: 'A confirmar',
    resumen: 'Hoja fina de acero que se guarda dentro de una vaina de madera torneada.',
    descripcion:
      'Estoque de hoja fina y larga, de sección delgada, con mango de madera torneada en anillos. Se guarda dentro de una vaina de madera que, cerrada, forma una sola pieza torneada.',
    detalles: [
      { label: 'Hoja', valor: 'Acero fino' },
      { label: 'Mango y vaina', valor: 'Madera torneada' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    fotos: 1,
  },

  /* ---------------- Náutica e Instrumentos ---------------- */
  {
    slug: 'timon-madera-bronce',
    categoria: 'nautica',
    titulo: 'Rueda de Cabillas con rulemán central',
    epoca: 'Siglo XX',
    origen: 'A confirmar',
    resumen: 'Original, no réplica. Madera maciza, maza de bronce y rulemán central.',
    descripcion:
      'Rueda de Cabillas de barco, original, no réplica. Madera maciza con cabillas torneadas, maza de bronce y rulemán central.',
    detalles: [
      { label: 'Materiales', valor: 'Madera maciza y bronce' },
      { label: 'Cabillas', valor: 'Torneadas' },
      { label: 'Centro', valor: 'Rulemán central' },
      { label: 'Autenticidad', valor: 'Original, no réplica' },
      // COMPLETAR: reemplazar CONFIRMAR por la medida, por ejemplo '80 cm'
      { label: 'Diámetro', valor: CONFIRMAR },
    ],
    fotos: 4,
  },
  {
    slug: 'matafuegos-armada-argentina',
    categoria: 'nautica',
    titulo: 'Matafuegos antiguo de cobre y bronce de la Armada Argentina',
    epoca: 'Primera mitad del siglo XX',
    origen: 'Argentina',
    resumen: 'Cilindro de cobre con placa de bronce «Armada Argentina» e instrucciones de uso.',
    descripcion:
      'Matafuegos de cobre con tapa, asa y pico de bronce. Lleva una placa de bronce con la leyenda «Armada Argentina» y las instrucciones grabadas: «Para funcionar invertir el matafuego». La tapa también tiene la inscripción en relieve. Restos del rojo original en la parte superior.',
    detalles: [
      { label: 'Materiales', valor: 'Cobre y bronce' },
      { label: 'Placa', valor: 'Bronce con instrucciones grabadas' },
      { label: 'Altura', valor: CONFIRMAR },
    ],
    marcas: ['Armada Argentina', 'Para funcionar invertir el matafuego'],
    fotos: 4,
    orden: [2, 3, 4, 1],
  },
  {
    slug: 'binoculares-militares-estuche-negro',
    categoria: 'nautica',
    titulo: 'Binoculares militares con estuche de cuero negro',
    epoca: 'Primera mitad del siglo XX',
    origen: 'A confirmar',
    resumen: 'Prismáticos de cuerpo negro con correa y estuche rígido de cuero.',
    descripcion:
      'Binoculares prismáticos de cuerpo metálico negro con revestimiento texturado, enfoque central y correa de cuero. Se guardan en su estuche rígido de cuero negro con tapa y correa.',
    detalles: [
      { label: 'Tipo', valor: 'Prismáticos de enfoque central' },
      { label: 'Estuche', valor: 'Cuero negro rígido' },
      { label: 'Aumentos', valor: CONFIRMAR },
    ],
    fotos: 3,
  },
  {
    slug: 'binoculares-militares-estuche-marron',
    categoria: 'nautica',
    titulo: 'Binoculares militares con anillos de bronce y estuche marrón',
    epoca: 'Primera mitad del siglo XX',
    origen: 'A confirmar',
    resumen: 'Prismáticos con oculares de bronce y estuche de cuero marrón.',
    descripcion:
      'Binoculares prismáticos de cuerpo negro con anillos de bronce en los objetivos y correa de cuero. Se acompañan de un estuche rígido de cuero marrón con tapa y presilla.',
    detalles: [
      { label: 'Tipo', valor: 'Prismáticos' },
      { label: 'Detalles', valor: 'Anillos de bronce en los objetivos' },
      { label: 'Estuche', valor: 'Cuero marrón rígido' },
      { label: 'Aumentos', valor: CONFIRMAR },
    ],
    fotos: 4,
  },
  {
    slug: 'brujula-militar-lensatica',
    categoria: 'nautica',
    titulo: 'Brújula militar de tapa con funda de cuero',
    epoca: 'Siglo XX',
    origen: 'A confirmar',
    resumen: 'Brújula de tapa con visor y escala, con funda de cuero y cordón.',
    descripcion:
      'Brújula militar de campaña con tapa abatible, visor de puntería y escala graduada para tomar rumbos. Se acompaña de su funda de cuero marrón con broche y cordón para llevarla colgada.',
    detalles: [
      { label: 'Tipo', valor: 'Brújula de tapa con visor' },
      { label: 'Funda', valor: 'Cuero marrón con broche' },
      { label: 'Funcionamiento', valor: CONFIRMAR },
    ],
    fotos: 3,
  },
  {
    slug: 'instrumento-bolsillo-direction',
    categoria: 'nautica',
    titulo: 'Instrumento de bolsillo «Direction» con regla graduada',
    epoca: 'Siglo XX',
    origen: 'A confirmar',
    resumen: 'Cuerpo metálico con flecha «Direction», regla en mm y ventana de lectura.',
    descripcion:
      'Instrumento de bolsillo de cuerpo metálico satinado, con la leyenda «Direction» y una flecha grabadas, regla milimetrada en el borde inferior y una ventana de lectura. El reverso conserva su etiqueta original. Se lleva con cordón.',
    detalles: [
      { label: 'Material', valor: 'Metal satinado' },
      { label: 'Uso', valor: CONFIRMAR },
    ],
    marcas: ['Direction'],
    fotos: 2,
  },
  {
    slug: 'reloj-antiguo-con-mango',
    categoria: 'nautica',
    titulo: 'Reloj antiguo de esfera blanca con mango de bronce',
    epoca: 'Principios del siglo XX',
    origen: 'A confirmar',
    resumen: 'Caja redonda con esfera de números arábigos y mango de bronce con remate esférico.',
    descripcion:
      'Reloj de caja redonda con esfera blanca de números arábigos y agujas de acero, montado sobre un mango de bronce que termina en una esfera. Por la forma puede ser un reloj de tablero o de carruaje; el uso original está por confirmar.',
    detalles: [
      { label: 'Esfera', valor: 'Blanca, números arábigos' },
      { label: 'Montaje', valor: 'Mango de bronce' },
      { label: 'Funcionamiento', valor: CONFIRMAR },
    ],
    fotos: 1,
  },

  /* ---------------- Antigüedades y Coleccionables ---------------- */
  {
    slug: 'jaula-pajaro-cantor-automata',
    categoria: 'antiguedades',
    titulo: 'Autómata de pájaro cantor en jaula de bronce',
    epoca: 'Estilo de fines del siglo XIX',
    origen: 'Europa (a confirmar)',
    resumen: 'Pájaro de plumas naturales sobre rama, en jaula de bronce con base cincelada.',
    descripcion:
      'Jaula cantora de bronce dorado con un pájaro de plumas sobre una rama con hojas. La base cilíndrica, cincelada con guirnaldas, aloja el mecanismo que hace cantar y mover al pájaro. Es una de las piezas más buscadas de la mecánica decorativa.',
    detalles: [
      { label: 'Materiales', valor: 'Bronce dorado, plumas, mecanismo interior' },
      { label: 'Base', valor: 'Cilíndrica, cincelada con guirnaldas' },
      // COMPLETAR: reemplazar CONFIRMAR por el dato, por ejemplo 'A cuerda, funcionando' y '30 cm'
      { label: 'Mecanismo', valor: CONFIRMAR },
      { label: 'Altura', valor: CONFIRMAR },
    ],
    fotos: 4,
    orden: [2, 3, 4, 1],
  },
  {
    slug: 'licorera-cristal-garzas-esmaltadas',
    categoria: 'antiguedades',
    titulo: 'Jarra de cristal esmerilado con garzas esmaltadas',
    epoca: 'Mediados del siglo XX',
    origen: 'A confirmar',
    resumen: 'Cristal escarchado con garzas doradas y flores, cuello y asa de metal plateado.',
    descripcion:
      'Jarra de cristal con superficie escarchada decorada a mano con un par de garzas en dorado y flores esmaltadas en colores. Cuello y asa de metal plateado y tapón de cristal tallado.',
    detalles: [
      { label: 'Material', valor: 'Cristal esmerilado esmaltado' },
      { label: 'Montura', valor: 'Metal plateado' },
      { label: 'Tapón', valor: 'Cristal' },
      { label: 'Altura', valor: CONFIRMAR },
    ],
    fotos: 4,
    orden: [2, 3, 4, 1],
  },
  {
    slug: 'cafetera-porcelana-azul-y-blanca',
    categoria: 'antiguedades',
    titulo: 'Cafetera de loza inglesa azul y blanca con escena de diligencia',
    epoca: 'Siglo XX',
    origen: 'Inglaterra (a confirmar)',
    resumen: 'Estampado azul con escena de diligencia, cuerpo gallonado y tapa con remate.',
    descripcion:
      'Cafetera de cuerpo gallonado con decoración estampada en azul cobalto sobre fondo blanco: una escena de diligencia con caballos al frente, flores en la tapa y el asa. Tapa con remate en botón. Estilo clásico de la loza inglesa.',
    detalles: [
      { label: 'Material', valor: 'Loza o porcelana estampada' },
      { label: 'Decoración', valor: 'Escena de diligencia en azul' },
      { label: 'Sello de fábrica', valor: CONFIRMAR },
    ],
    fotos: 5,
    orden: [2, 3, 4, 5, 1],
  },
  {
    slug: 'jarron-porcelana-canton-rosa',
    categoria: 'antiguedades',
    titulo: 'Jarrón de porcelana china Familia Rosa estilo Cantón',
    epoca: 'Siglo XX',
    origen: 'China',
    resumen: 'Policromía con flores, aves y mariposas, asas de dragón doradas en relieve.',
    descripcion:
      'Jarrón balaustre de porcelana con decoración policroma en el estilo Familia Rosa de Cantón: reservas con flores, aves y mariposas sobre fondo blanco, guardas en dorado y asas en relieve con forma de dragón.',
    detalles: [
      { label: 'Material', valor: 'Porcelana esmaltada' },
      { label: 'Decoración', valor: 'Familia Rosa, reservas florales' },
      { label: 'Asas', valor: 'Dragones en relieve dorados' },
      { label: 'Altura', valor: CONFIRMAR },
    ],
    fotos: 3,
    orden: [3, 1, 2],
  },
  {
    slug: 'juego-cristaleria-filete-dorado',
    categoria: 'antiguedades',
    titulo: 'Juego de copas y jarra de cristal con filete dorado',
    epoca: 'Mediados del siglo XX',
    origen: 'A confirmar',
    resumen: 'Copas de tallo ámbar con flores esmaltadas y filete de oro.',
    descripcion:
      'Juego de copas de cristal esmerilado con flores de muguet esmaltadas, borde con filete y guarda dorados y tallo alto de cristal ámbar. Se acompaña de la jarra al tono.',
    detalles: [
      { label: 'Contenido', valor: 'Copas y jarra (cantidad a confirmar)' },
      { label: 'Material', valor: 'Cristal esmerilado y ámbar' },
      { label: 'Decoración', valor: 'Flores esmaltadas y filete dorado' },
    ],
    fotos: 4,
    orden: [2, 3, 4, 1],
  },
  {
    slug: 'cigarrera-mapa-argentina',
    categoria: 'antiguedades',
    titulo: 'Cigarrera metálica con mapa de Argentina en dorado',
    epoca: 'Mediados del siglo XX',
    origen: 'Argentina',
    resumen: 'Tapa oscura con el mapa de la República Argentina aplicado en dorado.',
    descripcion:
      'Cigarrera de bolsillo con tapa de tono oscuro y el mapa de la República Argentina aplicado en dorado. Interior de metal con bisagra completa y cierre que calza bien.',
    detalles: [
      { label: 'Material', valor: 'Metal con aplicación dorada' },
      { label: 'Interior', valor: 'Metal, sin elásticos' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    fotos: 2,
  },
  {
    slug: 'cigarrera-cobre-industria-argentina',
    categoria: 'antiguedades',
    titulo: 'Cigarrera de cobre repujado «Industria Argentina»',
    epoca: 'Mediados del siglo XX',
    origen: 'Argentina',
    resumen: 'Cobre con relieve geométrico en damero y leyenda «Industria Argentina».',
    descripcion:
      'Cigarrera de cobre con la tapa repujada en un patrón geométrico de cuadros, bordes recortados y la leyenda «Industria Argentina» estampada en el lateral. Un objeto de diseño nacional muy representativo de su época.',
    detalles: [
      { label: 'Material', valor: 'Cobre repujado' },
      { label: 'Decoración', valor: 'Relieve geométrico en damero' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    marcas: ['Industria Argentina'],
    fotos: 2,
  },
  {
    slug: 'alhajero-art-nouveau',
    categoria: 'antiguedades',
    titulo: 'Alhajero Art Nouveau de metal dorado sobre patas',
    epoca: 'Principios del siglo XX',
    origen: 'A confirmar',
    resumen: 'Cofre de metal dorado con volutas, patas curvas e interior de raso celeste.',
    descripcion:
      'Pequeño alhajero de metal dorado en estilo Art Nouveau, con tapa abombada, volutas y motivos vegetales en relieve, apoyado sobre cuatro patas curvas. El interior está acolchado en raso celeste.',
    detalles: [
      { label: 'Estilo', valor: 'Art Nouveau' },
      { label: 'Material', valor: 'Metal dorado, interior de raso' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    fotos: 3,
  },
  {
    slug: 'lata-faber-castell-auto-de-carrera',
    categoria: 'antiguedades',
    titulo: 'Lata de lápices Faber-Castell con auto de carrera',
    epoca: 'Mediados del siglo XX',
    origen: 'Alemania',
    resumen: 'Tapa litografiada con un auto de carrera plateado, n.º 19, en plena curva.',
    descripcion:
      'Lata de lápices Faber-Castell con la tapa litografiada: un auto de carrera plateado con el número 19 tomando una curva, enmarcado en dorado. Por dentro conserva el logo de la marca y la bandeja con relieve original.',
    detalles: [
      { label: 'Material', valor: 'Hojalata litografiada' },
      { label: 'Interior', valor: 'Bandeja con relieve y logo' },
      { label: 'Medidas', valor: CONFIRMAR },
    ],
    marcas: ['Faber-Castell'],
    fotos: 5,
  },
  {
    slug: 'colgante-nacar-cordon',
    categoria: 'antiguedades',
    titulo: 'Colgante de nácar con cordón trenzado',
    epoca: 'A confirmar',
    origen: 'A confirmar',
    resumen: 'Cabujón de nácar con reflejos rosados en engaste dorado.',
    descripcion:
      'Colgante con un cabujón oval de nácar o ágata de tonos rosados, montado en un engaste dorado y con su cordón trenzado.',
    detalles: [
      { label: 'Piedra', valor: 'Nácar o ágata (a confirmar)' },
      { label: 'Engaste', valor: 'Metal dorado' },
    ],
    fotos: 1,
  },
];
