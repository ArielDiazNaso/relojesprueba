import type { WatchData } from './types';

/**
 * Chronometre Vintage Bicompax, ca. 1945–1950.
 * Ficha armada con lo que pasó la tienda y lo que se ve en las fotos. Diámetro, calibre exacto,
 * material de la caja (oro macizo o plaqué) y estado: confirmalos con la pieza en el taller.
 * El 3D es una variante propia (`forma: 'vintage'`, src/three/vintage/).
 */
const DIR = '/relojes/chronometre-vintage-bicompax';
const GRABADO_TAPA = 'NICKEL CHROME · FOND ACIER · 131 · 152250';

export const chronometreVintageBicompax: WatchData = {
  slug: 'chronometre-vintage-bicompax',
  marca: 'Chronometre',
  modelo: 'Vintage Bicompax',
  referencia: 'Ca. 1945–1950',
  origen: { pais: 'Suiza', bandera: 'CH' },
  categoria: 'Cronógrafo mecánico de cuerda manual',
  modelo3d: {
    forma: 'vintage',
    firma: 'CHRONOMETRE',
    metal: 'oro',
    // En la variante vintage estos campos no se usan: esfera, correa y calibre son los propios
    esfera: 'clara-dos-contadores',
    bisel: 'liso',
    correa: 'cuero',
    movimiento: 'manual',
    pulsadores: 'rectangulares',
    fondoTexto: GRABADO_TAPA,
  },
  piezas: {
    cristal: {
      nombre: 'Cristal abombado',
      resumen: 'Plexiglás con la curva alta de los años cuarenta: deforma apenas el borde de la esfera al mirarlo de costado.',
      material: 'Acrílico (plexiglás) abombado',
    },
    bisel: {
      nombre: 'Bisel dorado pulido',
      resumen: 'Un aro fino y redondeado que sujeta el cristal. Sin escala: el taquímetro va impreso en la esfera.',
      material: 'Dorado pulido, a juego con la caja',
    },
    esfera: {
      nombre: 'Esfera taquimétrica bicompax',
      resumen:
        'Plateada champagne con firma CHRONOMETRE, romanos en XII-III-VI-IX, segundero a las 9, contador de 30 minutos a las 3 y taquímetro al borde.',
      material: 'Plateada patinada, índices aplicados dorados y agujas feuille',
    },
    movimiento: {
      nombre: 'Calibre de rueda de pilares',
      resumen:
        'La rueda de pilares ordena arranque, parada y vuelta a cero. Puente en "Y" cepillado, palancas de acero y tren dorado.',
      material: 'Cuerda manual, rubíes y regulador F/S',
    },
    corona: {
      nombre: 'Corona y pulsadores',
      resumen: 'La corona estriada da cuerda y pone en hora. Los pulsadores rectangulares manejan el cronógrafo.',
      material: 'Dorados, a juego con la caja',
    },
    caja: {
      nombre: 'Caja de asas facetadas',
      resumen: 'Asas esculpidas con aristas vivas y ranura lateral. Atrás, tapa de acero grabada a presión.',
      material: `Caja dorada (oro o plaqué: a confirmar) · tapa de acero «${GRABADO_TAPA}»`,
    },
    brazalete: {
      nombre: 'Correa de cuero',
      resumen: 'Cuero marrón oscuro con grabado tipo cocodrilo, costura en los bordes y hebilla metálica.',
      material: 'Cuero marrón texturado',
    },
  },
  resumen: 'Cronógrafo suizo de los años cuarenta: caja dorada de asas facetadas, esfera champagne bicompax y rueda de pilares.',
  historia: [
    'Cronógrafo mecánico suizo de mediados del siglo XX, con arquitectura clásica bicompax y escala taquimétrica perimetral.',
    'Su caja dorada de asas facetadas resguarda un calibre de carga manual con rueda de pilares, puente central esculpido y palancas de acero a la vista.',
    'Todo queda cerrado bajo una tapa de acero (Fond Acier) con su grabado original.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/chronometre-vintage-bicompax/catalogo.jpg', alt: 'Chronometre Vintage Bicompax: caja de oro con asas facetadas, esfera crema con dos contadores y correa de cocodrilo marrón', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/chronometre-vintage-bicompax/banner.jpg', alt: 'Chronometre Vintage Bicompax sobre pizarra junto al calibre abierto y la tapa de acero', ancho: 1344, alto: 756 },
  fotos: [
    {
      src: `${DIR}/chronometre-vintage-front.jpg`,
      alt: 'Cronógrafo Chronometre Vintage Bicompax de frente: caja dorada de asas facetadas, esfera champagne con romanos y dos contadores, correa de cuero marrón',
      ancho: 576,
      alto: 1024,
    },
    {
      src: `${DIR}/chronometre-vintage-movement.jpg`,
      alt: 'Calibre del Chronometre Vintage Bicompax a la vista: puente en Y cepillado, rubíes, volante con regulador F/S y palancas de acero del cronógrafo',
      ancho: 900,
      alto: 1600,
    },
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Calibre de cronógrafo con rueda de pilares',
      texto:
        'Cronógrafo mecánico suizo de cuerda manual con la arquitectura clásica de rueda de pilares: puente en "Y" cepillado, regulador F/S sobre el volante y tren de rodaje dorado.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Carga', valor: 'Manual' },
        { etiqueta: 'Mando', valor: 'Rueda de pilares' },
        { etiqueta: 'Regulador', valor: 'F/S (fast / slow)' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundero, cronógrafo 30 min' },
        { etiqueta: 'Calibre', valor: 'A confirmar en el taller' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja dorada y tapa de acero',
      texto:
        'Asas facetadas, pulsadores rectangulares y corona estriada. La tapa trasera de acero inoxidable lleva su grabado original.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Dorada (oro o plaqué: a confirmar)' },
        { etiqueta: 'Tapa', valor: 'Acero inoxidable (Fond Acier)' },
        { etiqueta: 'Grabado', valor: GRABADO_TAPA },
        { etiqueta: 'Pulsadores', valor: 'Rectangulares' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
        { etiqueta: 'Origen', valor: 'Suiza (Swiss Made)' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera champagne bicompax',
      texto:
        'Plateada con pátina champagne, firmada CHRONOMETRE. Romanos en XII, III, VI y IX con índices bastón dorados, taquímetro azul y negro al borde y dos contadores hundidos.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Plateada / champagne patinada' },
        { etiqueta: 'Contadores', valor: 'Segundero (9) y 30 min (3)' },
        { etiqueta: 'Escala', valor: 'Taquimétrica perimetral' },
        { etiqueta: 'Agujas', valor: 'Feuille doradas · contadores azuladas' },
      ],
    },
    {
      id: 'correa',
      titulo: 'Correa de cuero tipo cocodrilo',
      texto: 'Cuero marrón oscuro con grabado tipo cocodrilo de época y hebilla metálica.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Material', valor: 'Cuero marrón texturado' },
        { etiqueta: 'Cierre', valor: 'Hebilla metálica' },
      ],
    },
  ],
};
