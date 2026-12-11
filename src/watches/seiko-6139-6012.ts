import type { WatchData } from './types';

/**
 * Seiko Chronograph Automatic, Ref. 6139-6012, marzo de 1974 (serial 433257).
 * Ficha e historia según lo que pasó la tienda. Diámetro, estado y service: confirmalos con la pieza.
 *
 * 3D: `forma: 'crono-cojin'` (src/three/cronoCojin/). Con `firma: 'SEIKO'` (pedido del dueño, 2026-12-10)
 * la marca aparece en esfera, rotor y tapa, como en la pieza.
 */
const DIR = '/watches';

export const seiko61396012: WatchData = {
  slug: 'seiko-6139-6012',
  marca: 'Seiko',
  modelo: 'Chronograph Automatic',
  referencia: '6139-6012 · Marzo 1974',
  origen: { pais: 'Japón · Suwa Seikosha', bandera: 'JP' },
  categoria: 'Cronógrafo automático de colección',
  modelo3d: {
    forma: 'crono-cojin',
    firma: 'SEIKO',
    metal: 'acero',
    esfera: 'clara-dos-contadores',
    bisel: 'liso',
    correa: 'malla',
    movimiento: 'automatico',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal abombado',
      resumen: 'Cristal acrílico abombado de época, que deja leer la esfera desde cualquier ángulo.',
      material: 'Hesalita (acrílico)',
    },
    bisel: {
      nombre: 'Bisel liso y taquímetro interno',
      resumen: 'Aro pulido de perfil redondeado. Por dentro, un anillo negro inclinado con la escala TACHYMETER de 500 a 60.',
      material: 'Acero pulido · anillo negro satinado',
    },
    esfera: {
      nombre: 'Esfera champagne con taquímetro',
      resumen: 'Dorada con rayos soleil, índices aplicados con lumen, día y fecha bilingües a las 3 y contador de 30 minutos hundido a las 6.',
      material: 'Champagne soleil · trotadora amarilla',
    },
    movimiento: {
      nombre: 'Calibre 6139B: rueda de pilares y embrague vertical',
      resumen:
        'La rueda de pilares ordena arranque, parada y puesta a cero; el embrague vertical acopla el cronógrafo sin saltos. Carga automática con Magic Lever.',
      material: '17 rubíes · 21.600 alt/h',
    },
    corona: {
      nombre: 'Corona y pulsadores bomba',
      resumen: 'Corona estriada semi-embutida a las 3. Pulsadores redondos tipo bomba: a las 2 arranca y frena, a las 4 vuelve a cero.',
      material: 'Acero inoxidable',
    },
    caja: {
      nombre: 'Caja cojín y tapa roscada',
      resumen: 'Caja de acero cepillado con asas integradas. Tapa roscada con el grabado de la pieza y el serial 433257.',
      material: 'Acero inoxidable · Water Resistant',
    },
    brazalete: {
      nombre: 'Correa NATO',
      resumen: 'Nylon tejido negro con dos franjas amarillas, pasadores y hebilla de acero pulido.',
      material: 'Nylon tejido · acero',
    },
  },
  resumen: 'Cronógrafo automático japonés de 1974 con calibre 6139B, caja cojín y esfera champagne con taquímetro.',
  historia: [
    'Cronógrafo automático japonés de marzo de 1974, impulsado por el histórico calibre Seiko 6139B, pionero mundial en combinar rueda de pilares y embrague vertical en un cronógrafo automático integrado.',
    'Su caja tipo cojín de acero cepillado enmarca una esfera champagne radial con taquímetro negro, contador de 30 minutos a las 6 y doble calendario bilingüe.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/seiko-6139-6012/catalogo.jpg', alt: 'Seiko Chronograph Automatic 6139 de frente: esfera champagne, contadores azules y correa NATO amarilla y negra', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/seiko-6139-6012/banner.jpg', alt: 'Seiko Chronograph Automatic 6139 sobre pizarra con correa NATO', ancho: 1344, alto: 756 },
  fotos: [
    {
      src: `${DIR}/seiko-6139-6012-front.jpg`,
      alt: 'Seiko 6139-6012 de frente: esfera champagne, anillo taquimétrico negro, día y fecha MAR 31 y correa NATO negra y amarilla',
      ancho: 756,
      alto: 1344,
    },
    {
      src: `${DIR}/seiko-6139-6012-back.jpg`,
      alt: 'Tapa trasera roscada del Seiko 6139-6012 con el grabado Water Resistant, serial 433257, Japan A, Stainless Steel 6139-6012',
      ancho: 900,
      alto: 1600,
    },
  ],
  specs: [
    {
      id: 'referencia',
      titulo: 'Referencia y año',
      texto: 'Pieza fechada por su número de serie: marzo de 1974, fabricada por Suwa Seikosha en Japón.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Referencia', valor: '6139-6012' },
        { etiqueta: 'Serial', valor: '433257 (marzo de 1974)' },
        { etiqueta: 'Origen', valor: 'Japón · Suwa Seikosha (Japan A)' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Calibre automático 6139B',
      texto: 'Cronógrafo integrado con rueda de pilares y embrague vertical, carga automática con Magic Lever y doble calendario.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Calibre', valor: 'Seiko 6139B, automático' },
        { etiqueta: 'Rubíes', valor: '17' },
        { etiqueta: 'Frecuencia', valor: '21.600 alt/h' },
        { etiqueta: 'Cronógrafo', valor: 'Rueda de pilares y embrague vertical, 30 minutos' },
        { etiqueta: 'Carga', valor: 'Automática, sistema Magic Lever' },
        { etiqueta: 'Calendario', valor: 'Día y fecha, pase rápido presionando la corona' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja y pulsadores',
      texto: 'Perfil cojín de acero cepillado, bisel liso pulido, corona estriada semi-embutida a las 3 y pulsadores bomba a las 2 y a las 4.',
      pieza: 'corona',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable cepillado, tipo cojín' },
        { etiqueta: 'Bisel', valor: 'Liso, pulido' },
        { etiqueta: 'Corona', valor: 'Estriada, semi-embutida a las 3' },
        { etiqueta: 'Pulsadores', valor: 'Redondos tipo bomba, a las 2 y a las 4' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto: 'Champagne soleil firmada «SEIKO · CHRONOGRAPH · AUTOMATIC» con emblema Suwa y anillo taquimétrico interno negro.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Champagne/dorada, textura sunburst' },
        { etiqueta: 'Taquímetro', valor: 'Anillo interno negro, 60–500' },
        { etiqueta: 'Índices', valor: 'Aplicados, con lumen vintage' },
        { etiqueta: 'Calendario', valor: 'Día y fecha a las 3 (MAR 31)' },
        { etiqueta: 'Contador', valor: '30 minutos a las 6, negro y hundido' },
        { etiqueta: 'Agujas', valor: 'Bastón metálicas, trotadora central amarilla' },
      ],
    },
    {
      id: 'tapa',
      titulo: 'Tapa trasera',
      texto: 'Tapa roscada de acero inoxidable con su grabado original.',
      pieza: 'caja',
      datos: [{ etiqueta: 'Grabado', valor: 'SEIKO · WATER RESISTANT · 433257 · JAPAN A · STAINLESS STEEL · 6139-6012' }],
    },
    {
      id: 'correa',
      titulo: 'Correa',
      texto: 'NATO de nylon tejido negro con dos franjas longitudinales amarillas.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Material', valor: 'Nylon tejido' },
        { etiqueta: 'Hebilla y pasadores', valor: 'Acero pulido' },
      ],
    },
  ],
};
