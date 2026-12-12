import type { WatchData } from './types';

/**
 * Tommy Hilfiger multifunción de cuarzo, esfera azul y correa de cuero marrón.
 * Ficha armada con lo que se ve en las fotos y en la tapa trasera. Referencia, año, diámetro
 * exacto, calibre y estado: confirmalos con la pieza en el taller.
 * 3D propio (`forma: 'hilfiger'`, src/three/hilfiger/) con la firma real en esfera, tapa y hebilla.
 */
const DIR = '/relojes/tommy-hilfiger-multifuncion';

export const tommyHilfigerMultifuncion: WatchData = {
  slug: 'tommy-hilfiger-multifuncion',
  marca: 'Tommy Hilfiger',
  modelo: 'Multifunción de cuarzo, esfera azul y correa de cuero',
  origen: { pais: 'A confirmar', bandera: null },
  categoria: 'Reloj multifunción de cuarzo',
  modelo3d: {
    forma: 'hilfiger',
    firma: 'TOMMY HILFIGER',
    metal: 'acero',
    // En la variante hilfiger estos campos no se usan: esfera, bisel, correa y calibre son los propios
    esfera: 'azul-tres-agujas',
    bisel: 'liso',
    correa: 'cuero',
    movimiento: 'cuarzo',
    pulsadores: 'ninguno',
    fondo: 'cerrado',
    guardacorona: false,
  },
  piezas: {
    cristal: {
      nombre: 'Cristal plano',
      resumen: 'Cubre la esfera y las tres subesferas sin deformar la lectura.',
      material: 'A confirmar',
    },
    bisel: {
      nombre: 'Bisel fijo de acero',
      resumen: 'Aro plano de acero cepillado con los minutos 05 a 60 grabados en negro, de cinco en cinco.',
      material: 'Acero inoxidable cepillado',
    },
    esfera: {
      nombre: 'Esfera azul y tres subesferas',
      resumen:
        'Azul profundo con efecto sunray, numerales grandes en relieve con material luminoso, la bandera de la marca y HILFIGER a las 12. Tres subesferas: 24 horas a las 9, día de la semana a las 3 y fecha a las 6.',
      material: 'Azul sunray · numerales aplicados · agujas luminosas',
    },
    movimiento: {
      nombre: 'Calibre de cuarzo multifunción',
      resumen:
        'Al despiezar se abre en capas: calendario, platina, tren de engranajes con los motores paso a paso, circuito con cristal de cuarzo y bobina, y la pila con su fleje y tornillos.',
      material: 'Platina graneada, ruedas de latón, bobina de cobre',
    },
    corona: {
      nombre: 'Corona y pulsadores',
      resumen: 'Corona estriada con aro azul y la bandera, pulsador rojo a las 2 y pulsador de acero a las 4.',
      material: 'Acero y aluminio anodizado rojo',
    },
    caja: {
      nombre: 'Caja de acero y tapa grabada',
      resumen:
        'Acero cepillado. Atrás, tapa lisa con la bandera grabada, «STEEL WATER RESISTANT 50M / 5ATM», «100% STAINLESS» y marca CE.',
      material: 'Acero inoxidable · 50 m / 5 ATM',
    },
    brazalete: {
      nombre: 'Correa de cuero y hebilla',
      resumen:
        'Cuero marrón granulado de 22 mm con costura clara. Por dentro, gamuza color arena con «1739 · TOMMY HILFIGER · GENUINE LEATHER». Hebilla de acero con la bandera grabada.',
      material: 'Cuero genuino · hebilla de acero',
    },
  },
  resumen: 'Multifunción de cuarzo con esfera azul sunray, tres subesferas, pulsador rojo y correa de cuero marrón.',
  historia: [
    'Reloj de cuarzo de Tommy Hilfiger con aire de cronógrafo deportivo: caja de acero, bisel fijo con los minutos grabados y esfera azul con numerales grandes.',
    'Las tres subesferas muestran las 24 horas, el día de la semana y la fecha; el pulsador rojo y la bandera de la marca marcan el carácter.',
    'Viene con su caja azul original y la correa de cuero genuino con hebilla de acero.',
  ],
  estado: '',
  catalogImage: {
    src: `${DIR}/catalogo.jpg`,
    alt: 'Tommy Hilfiger multifunción de frente: esfera azul con tres subesferas, caja de acero y correa de cuero marrón',
    ancho: 864,
    alto: 1152,
  },
  banner: {
    src: `${DIR}/banner.jpg`,
    alt: 'Tommy Hilfiger relojes: el reloj con su caja azul sobre fondo de pizarra',
    ancho: 1344,
    alto: 756,
  },
  fotos: [
    {
      src: `${DIR}/catalogo.jpg`,
      alt: 'Tommy Hilfiger multifunción de frente',
      ancho: 864,
      alto: 1152,
    },
  ],
  realPhotos: [
    { src: `${DIR}/real-caja.jpg`, alt: 'Caja azul cerrada de Tommy Hilfiger', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-caja-abierta.jpg`, alt: 'El reloj en su caja abierta, con etiqueta y folleto', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-en-caja.jpg`, alt: 'El reloj dentro de la caja, visto desde arriba', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera azul en detalle: numerales en relieve, subesferas y pulsador rojo', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-hebilla.jpg`, alt: 'Hebilla de acero con la bandera de la marca grabada', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-fondo.jpg`, alt: 'Tapa trasera de acero con la bandera grabada, STEEL WATER RESISTANT 50M/5ATM y 100% STAINLESS', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-correa-1739.jpg`, alt: 'Reverso de la correa en gamuza con la marca 1739 Tommy Hilfiger', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-correa-cuero.jpg`, alt: 'Reverso de la correa con GENUINE LEATHER y el ancho 22', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'linea',
      titulo: 'Modelo',
      texto: 'Tommy Hilfiger multifunción de cuarzo con esfera azul. Referencia, año y origen: a confirmar con la pieza.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Marca', valor: 'Tommy Hilfiger' },
        { etiqueta: 'Referencia', valor: 'A confirmar' },
        { etiqueta: 'Época', valor: 'A confirmar' },
        { etiqueta: 'Origen', valor: 'A confirmar' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Movimiento y mecanismo',
      texto:
        'Cuarzo con tres subesferas: 24 horas, día de la semana y fecha. En el 3D se despieza en capas: calendario, platina, tren de engranajes con motores paso a paso, circuito con bobina y cristal de cuarzo, y la pila.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundos, 24 horas, día y fecha' },
        { etiqueta: 'Calibre exacto', valor: 'A confirmar' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja y bisel',
      texto: 'Caja de acero inoxidable con bisel fijo plano, minutos 05 a 60 grabados, y tapa lisa con la bandera grabada.',
      pieza: 'bisel',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable 100%' },
        { etiqueta: 'Bisel', valor: 'Fijo, minutos grabados' },
        { etiqueta: 'Hermeticidad', valor: '50 metros / 5 ATM' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto:
        'Esfera azul sunray con numerales grandes en relieve y material luminoso, bandera y HILFIGER a las 12, agujas luminosas y segundero con punta roja.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Azul sunray' },
        { etiqueta: 'Numerales', valor: 'Arábigos en relieve, luminosos' },
        { etiqueta: 'Subesferas', valor: '24 h (9) · día (3) · fecha (6)' },
      ],
    },
    {
      id: 'correa',
      titulo: 'Correa y hebilla',
      texto: 'Correa de cuero genuino marrón, de 22 mm, con costura clara y gamuza por dentro. Hebilla de acero con la bandera grabada.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Correa', valor: 'Cuero genuino, 22 mm' },
        { etiqueta: 'Cierre', valor: 'Hebilla de acero' },
        { etiqueta: 'Caja original', valor: 'Sí, con etiqueta y folleto' },
      ],
    },
  ],
};
