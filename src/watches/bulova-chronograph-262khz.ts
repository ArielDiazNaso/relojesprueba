import type { WatchData } from './types';

/**
 * Bulova Chronograph 262 kHz (Lunar Pilot), de acero con correa de cuero marrón.
 * Ficha armada con lo que se ve en las fotos. Referencia, año, diámetro y calibre exacto: confirmalos con la pieza.
 * 3D propio (`forma: 'bulova'`, src/three/bulova/) con la firma real en esfera, corona, tapa y hebilla.
 */
const DIR = '/relojes/bulova-chronograph-262khz';

export const bulovaChronograph262: WatchData = {
  slug: 'bulova-chronograph-262khz',
  marca: 'Bulova',
  modelo: 'Lunar Pilot · Chronograph 262 kHz Acero & Cuero Marrón',
  origen: { pais: 'EE. UU. · Bulova', bandera: 'US' },
  categoria: 'Cronógrafo de cuarzo de alta frecuencia',
  modelo3d: {
    forma: 'bulova',
    firma: 'BULOVA',
    metal: 'acero',
    // En la variante bulova estos campos no se usan: caja, esfera, correa y calibre son los propios
    esfera: 'negra-tres-contadores',
    bisel: 'taquimetrico',
    correa: 'cuero',
    movimiento: 'cuarzo',
    pulsadores: 'redondos',
    fondo: 'cerrado',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal',
      resumen: 'Cubre la esfera y la escala taquimétrica sin deformar la lectura.',
      material: 'A confirmar',
    },
    bisel: {
      nombre: 'Bisel con escala TACHYMETER',
      resumen: 'Aro cepillado con una banda negra que lleva la escala taquimétrica de 60 a 500 y las marcas de segundos.',
      material: 'Acero inoxidable cepillado',
    },
    esfera: {
      nombre: 'Esfera negra con tres subesferas',
      resumen:
        'Negro mate con índices bastón luminosos, BULOVA a las 12, subesfera de 60 a las 9, escala 0–.8 a las 3, segundero con «262 kHz» a las 6 y fechador. Agujas luminosas y cronógrafo central.',
      material: 'Esfera mate · índices y agujas con lumen',
    },
    movimiento: {
      nombre: 'Calibre de alta frecuencia 262 kHz',
      resumen:
        'Al despiezar se abre en capas: calendario, ruedas de cronógrafo con levas de corazón y martillo, platina, tren de engranajes con motores paso a paso, circuito con el resonador de 262 kHz y la pila.',
      material: 'Platina granulada, ruedas de latón, resonador de cuarzo',
    },
    corona: {
      nombre: 'Corona y pulsadores',
      resumen: 'Corona moleteada a las 3 con el diapasón de Bulova en relieve, flanqueada por dos pulsadores anchos integrados a la caja.',
      material: 'Acero inoxidable',
    },
    caja: {
      nombre: 'Caja y tapa',
      resumen: 'Acero con acabado mate y protector lateral para la corona y los pulsadores. La tapa lleva grabadas las leyendas de Bulova.',
      material: 'Acero inoxidable',
    },
    brazalete: {
      nombre: 'Correa de cuero',
      resumen: 'Cuero marrón granulado con doble pespunte claro, agujeros con ojal y hebilla de acero firmada BULOVA.',
      material: 'Cuero · hebilla de acero',
    },
  },
  resumen: 'Cronógrafo de alta frecuencia 262 kHz con caja de acero, escala taquimétrica, tres subesferas y fechador, con correa de cuero marrón.',
  historia: [
    'Cronógrafo de inspiración histórica de Bulova, con caja de acero mate, bisel cepillado y escala taquimétrica perimetral.',
    'Su calibre de alta frecuencia de 262 kHz mueve tres subesferas y el fechador.',
    'Lleva correa de cuero marrón con doble pespunte claro.',
  ],
  estado: '',
  catalogImage: {
    src: `${DIR}/catalogo.jpg`,
    alt: 'Bulova Chronograph 262 kHz de frente sobre fondo negro: caja de acero, esfera negra con escala taquimétrica y correa de cuero marrón',
    ancho: 864,
    alto: 1152,
  },
  banner: {
    src: `${DIR}/banner.jpg`,
    alt: 'Bulova, Timeless Performance: tres vistas del cronógrafo con correa de cuero marrón sobre terciopelo negro',
    ancho: 1344,
    alto: 756,
  },
  fotos: [{ src: `${DIR}/catalogo.jpg`, alt: 'Bulova Chronograph 262 kHz de frente', ancho: 864, alto: 1152 }],
  realPhotos: [
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera negra en detalle: índices luminosos, tres subesferas, «262 kHz» y escala TACHYMETER', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-angulo.jpg`, alt: 'Bulova en ángulo: corona con el diapasón, pulsador ancho y correa de cuero con pespunte', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-perfil.jpg`, alt: 'Perfil de la caja: corona moleteada y los dos pulsadores anchos', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-frontal.jpg`, alt: 'Bulova de frente sobre pizarra oscura con correa de cuero marrón', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-hebilla.jpg`, alt: 'Hebilla de acero firmada BULOVA sobre el cuero con doble pespunte', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'linea',
      titulo: 'Marca y calibre',
      texto: 'Bulova, cronógrafo de alta frecuencia 262 kHz con fechador y tres subesferas. Referencia, año y calibre exacto: a confirmar con la pieza.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Marca', valor: 'Bulova' },
        { etiqueta: 'Frecuencia', valor: '262 kHz' },
        { etiqueta: 'Subesferas', valor: '60 a las 9 · 0–.8 a las 3 · segundero a las 6' },
        { etiqueta: 'Referencia', valor: 'A confirmar' },
        { etiqueta: 'Época', valor: 'A confirmar' },
      ],
    },
    {
      id: 'mecanismo',
      titulo: 'Mecanismo interno',
      texto:
        'Calibre de cuarzo de alta frecuencia con cronógrafo. En el 3D se despieza en capas: calendario, cronógrafo con levas y martillo, platina, tren de engranajes, circuito con el resonador de 262 kHz y la pila.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo de alta frecuencia' },
        { etiqueta: 'Funciones', valor: 'Cronógrafo y fecha' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja, bisel y pulsadores',
      texto: 'Caja de acero mate con bisel cepillado y escala TACHYMETER de 60 a 500. Corona moleteada a las 3 con el diapasón en relieve y dos pulsadores anchos.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable, acabado mate' },
        { etiqueta: 'Bisel', valor: 'Cepillado, escala TACHYMETER' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
        { etiqueta: 'Hermeticidad', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y correa',
      texto: 'Esfera negra mate con índices bastón luminosos y BULOVA a las 12. Correa de cuero marrón con doble pespunte claro y hebilla firmada.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Negra mate' },
        { etiqueta: 'Fecha', valor: 'Ventana entre las 4 y las 5' },
        { etiqueta: 'Correa', valor: 'Cuero marrón, doble pespunte' },
        { etiqueta: 'Hebilla', valor: 'Acero, firmada BULOVA' },
      ],
    },
  ],
};
