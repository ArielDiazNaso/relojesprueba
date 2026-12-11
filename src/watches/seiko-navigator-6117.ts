import type { WatchData } from './types';

/**
 * Seiko Navigator Timer GMT, Ref. 6117-6410, serial 071003 (julio de 1970).
 * Ficha e historia según lo que pasó la tienda. Diámetro exacto y estado/service: confirmalos con la pieza.
 *
 * Fotos de la tienda en /public/watches/ (macro de la esfera, frontal con brazalete y tapa trasera).
 *
 * 3D: esfera, tapa y rotor llevan SEIKO (pedido del dueño, 2026-12-10) junto a las leyendas de la pieza
 * (AUTOMATIC · NAVIGATOR TIMER · WATER 70m PROOF; tapa 6117-6410 · WATERPROOF · 071003).
 */
const DIR = '/watches';
const NOMBRE = 'Seiko Navigator Timer GMT';

export const seikoNavigator6117: WatchData = {
  slug: 'seiko-navigator-6117',
  marca: 'Seiko',
  modelo: 'Navigator Timer GMT (Ref. 6117-6410 · Julio 1970)',
  referencia: '6117-6410',
  origen: { pais: 'Japón · Suwa Seikosha', bandera: 'JP' },
  categoria: 'GMT automático de colección',
  modelo3d: {
    forma: 'navigator',
    firma: 'SEIKO',
    metal: 'acero',
    // El resto lo define la variante 'navigator'; estos valores quedan por compatibilidad.
    esfera: 'negra-tres-contadores',
    bisel: 'liso',
    correa: 'brazalete',
    movimiento: 'automatico',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal abombado',
      resumen: 'Cristal de época, levemente abombado sobre el bisel liso.',
      material: 'Cristal mineral (Hardlex)',
    },
    bisel: {
      nombre: 'Bisel interno GMT 24 h',
      resumen: 'Anillo giratorio bajo el cristal: rojo de 6 a 18 (día) y azul de 18 a 6 (noche). Con la aguja roja marca una segunda zona horaria.',
      material: 'Anillo impreso, se gira con la corona',
    },
    esfera: {
      nombre: 'Esfera negra y cuatro agujas',
      resumen: 'Negra mate con índices aplicados de lumen crema, fechador a las 3 y aguja GMT roja de 24 horas con punta triangular.',
      material: 'Esfera mate, índices aplicados',
    },
    movimiento: {
      nombre: 'Calibre 6117B',
      resumen: 'Automático de 17 rubíes a 21.600 alt/h, con función GMT de 24 horas y parada de segundero.',
      material: 'Calibre automático Seiko 6117B',
    },
    corona: {
      nombre: 'Corona a las 4',
      resumen: 'Corona estriada desplazada a las 4: pone en hora y hace girar el bisel interno de 24 horas.',
      material: 'Acero inoxidable',
    },
    caja: {
      nombre: 'Caja cojín y tapa roscada',
      resumen: 'Caja tonneau de acero cepillado con bisel liso pulido. Tapa roscada grabada con referencia y serie.',
      material: 'Acero inoxidable · Water 70m Proof',
    },
    brazalete: {
      nombre: 'Brazalete H original',
      resumen: 'Eslabones de acero tipo H articulados sobre pasadores, con cierre desplegable.',
      material: 'Acero inoxidable',
    },
  },
  resumen: 'GMT japonés de julio de 1970: caja cojín de acero, bisel interno de 24 h rojo y azul, calibre automático 6117B.',
  historia: [
    'Icónico reloj GMT japonés producido en julio de 1970, en la versión temprana "Water 70m Proof", pensado para viajeros y aviadores de la era del jet.',
    'Su caja tipo cojín en acero cepillado aloja el calibre automático Seiko 6117B, con aguja roja de 24 horas.',
    'El bisel interno giratorio, bicolor rojo y azul, permite seguir una segunda zona horaria de un vistazo.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/seiko-navigator-6117/catalogo.jpg', alt: 'Seiko Navigator Timer de frente: esfera negra con anillo GMT rojo y azul y brazalete de acero', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/seiko-navigator-6117/banner.jpg', alt: 'Seiko Navigator Timer sobre pizarra con su tapa trasera', ancho: 1344, alto: 756 },
  fotos: [
    {
      src: `${DIR}/seiko-navigator-6117-front.jpg`,
      alt: `${NOMBRE} 6117-6410 de frente, con su caja cojín de acero, esfera negra, bisel interno rojo y azul y brazalete H`,
      ancho: 756,
      alto: 1344,
    },
    {
      src: `${DIR}/seiko-navigator-6117-macro.jpg`,
      alt: `Detalle de la esfera del ${NOMBRE}: índices con pátina crema, aguja GMT roja, fechador y bisel interno de 24 horas`,
      ancho: 756,
      alto: 1344,
    },
    {
      src: `${DIR}/seiko-navigator-6117-back.jpg`,
      alt: `Tapa roscada del ${NOMBRE} grabada con referencia 6117-6410, serie 071003 y Japan`,
      ancho: 756,
      alto: 1344,
    },
  ],
  specs: [
    {
      id: 'referencia',
      titulo: 'Referencia y año',
      texto: 'Producción de julio de 1970, versión temprana "Water 70m Proof". Origen Japón, Suwa Seikosha ("Japan 6117-6410T" en la esfera).',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Referencia', valor: 'Ref. 6117-6410' },
        { etiqueta: 'Serie', valor: '071003 (julio de 1970)' },
        { etiqueta: 'Versión', valor: 'Water 70m Proof' },
        { etiqueta: 'Origen', valor: 'Japón · Suwa Seikosha' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Calibre automático 6117B',
      texto: 'Movimiento automático con función GMT de 24 horas y parada de segundero para poner en hora al segundo.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Calibre', valor: 'Seiko 6117B, automático' },
        { etiqueta: 'Rubíes', valor: '17' },
        { etiqueta: 'Frecuencia', valor: '21.600 alt/h' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundos, fecha, GMT 24 h, parada de segundero' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja cojín y corona a las 4',
      texto: 'Acero inoxidable cepillado con perfil tipo cojín (tonneau) y bisel liso pulido. La corona estriada a las 4 acciona la hora y el bisel interno.',
      pieza: 'corona',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable cepillado, tonneau' },
        { etiqueta: 'Bisel', valor: 'Liso, pulido' },
        { etiqueta: 'Corona', valor: 'Estriada, a las 4: hora y bisel interno' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y bisel interno',
      texto: 'Esfera negra mate firmada "SEIKO AUTOMATIC · NAVIGATOR TIMER · WATER 70m PROOF" con emblema Suwa.',
      pieza: 'bisel',
      datos: [
        { etiqueta: 'Esfera', valor: 'Negra mate, índices rectangulares aplicados con pátina cálida' },
        { etiqueta: 'Fecha', valor: 'Ventana a las 3' },
        { etiqueta: 'Aguja GMT', valor: 'Roja, punta triangular, 24 horas' },
        { etiqueta: 'Bisel interno', valor: 'Giratorio 24 h: rojo de 6 a 18 (día), azul de 18 a 6 (noche)' },
      ],
    },
    {
      id: 'fondo',
      titulo: 'Tapa trasera y brazalete',
      texto: 'Tapa roscada de acero grabada "STAINLESS STEEL 6117-6410 WATERPROOF · SEIKO · 071003 · JAPAN P".',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Tapa', valor: 'Roscada, acero inoxidable grabado' },
        { etiqueta: 'Brazalete', valor: 'Original de acero, eslabones H articulados' },
        { etiqueta: 'Cierre', valor: 'Desplegable' },
      ],
    },
  ],
};
