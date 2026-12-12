import type { WatchData } from './types';

/**
 * Tissot PRC 200 Automatic Chronograph, Ref. T055.427.A.
 * Datos según lo que pasó la tienda (calibre ETA C01.211 confirmado). Diámetro, estado y service: confirmalos con la pieza.
 * Fotos en /public/relojes/tissot-prc200-t055427a/. Si cambian las medidas de una foto, actualizá ancho y alto.
 */
const DIR = '/relojes/tissot-prc200-t055427a';

export const tissotPrc200: WatchData = {
  slug: 'tissot-prc200-t055427a',
  marca: 'Tissot',
  modelo: 'PRC 200 Automatic Chronograph',
  referencia: 'T055.427.A',
  origen: { pais: 'Suiza · Le Locle', bandera: 'CH' },
  categoria: 'Cronógrafo deportivo automático',
  modelo3d: {
    firma: 'TISSOT',
    metal: 'acero',
    esfera: 'blanca-tres-contadores',
    bisel: 'liso',
    correa: 'cuero',
    movimiento: 'automatico',
    rotor: 'negro',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal de zafiro',
      resumen: 'Plano y muy duro: resiste las rayas del uso diario.',
      material: 'Zafiro sintético',
    },
    bisel: {
      nombre: 'Bisel pulido',
      resumen: 'Un aro de acero delgado y pulido. El taquímetro va en el borde interno de la esfera.',
      material: 'Acero inoxidable 316L pulido',
    },
    esfera: {
      nombre: 'Esfera blanca y contadores',
      resumen: 'Números 12, 6 y 9, tres contadores, escala taquimétrica y fecha a las 3.',
      material: 'Blanca, con índices y agujas de acero luminiscentes',
    },
    movimiento: {
      nombre: 'Cronógrafo automático',
      resumen: 'Se carga solo con el movimiento de la muñeca gracias al rotor negro, visible por el fondo.',
      material: 'Calibre ETA C01.211, automático suizo',
    },
    corona: {
      nombre: 'Corona roscada y pulsadores',
      resumen: 'La corona se enrosca para sellar la caja. Los pulsadores arrancan, detienen y vuelven a cero el cronógrafo.',
      material: 'Acero, corona firmada con la T',
    },
    caja: {
      nombre: 'Caja y fondo visto',
      resumen: 'Caja de acero con fondo transparente para ver el rotor y la maquinaria.',
      material: 'Acero inoxidable 316L · 200 m',
    },
    brazalete: {
      nombre: 'Correa de cuero',
      resumen: 'Cuero oscuro con cierre desplegable de acero.',
      material: 'Cuero oscuro',
    },
  },
  resumen: 'Cronógrafo automático suizo de acero, esfera blanca de tres contadores y correa de cuero.',
  historia: [
    'Tissot nació en 1853 en Le Locle, en el corazón relojero de Suiza. La línea PRC 200 es su clásico deportivo.',
    'Esta versión automática suma un cronógrafo mecánico al equilibrio que hizo conocida a la línea: precisión, robustez y una estética entre clásica y deportiva.',
    'Por el fondo transparente se ve el rotor negro firmado, y adelante lo protege un cristal de zafiro.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/tissot-prc200-t055427a/catalogo.jpg', alt: 'Tissot PRC 200 Automatic Chronograph de frente: esfera blanca con tres contadores y correa de cuero marrón', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/tissot-prc200-t055427a/banner.jpg', alt: 'Tissot Couturier Automatic Chronograph con la tapa de fondo transparente a la vista, sobre pizarra oscura', ancho: 1493, alto: 640 },
  fotos: [
    {
      src: `${DIR}/estudio-frontal.jpg`,
      alt: 'Tissot PRC 200 Automatic Chronograph en foto de estudio sobre fondo negro: caja de acero, esfera blanca con tres contadores y correa de cuero',
      ancho: 1198,
      alto: 1312,
    },
    {
      src: `${DIR}/estudio-marmol.jpg`,
      alt: 'El Tissot PRC 200 apoyado sobre mármol, con la correa de cuero extendida',
      ancho: 1199,
      alto: 1312,
    },
  ],
  realPhotos: [
    { src: `${DIR}/real-fondo-rotor.jpg`, alt: 'Fondo visto con el rotor negro firmado', ancho: 900, alto: 1600 },
    { src: `${DIR}/real-fondo-caja.jpg`, alt: 'Detalle del fondo transparente y la caja de acero', ancho: 900, alto: 1600 },
    { src: `${DIR}/real-corona.jpg`, alt: 'Corona roscada firmada con la T y pulsadores', ancho: 1600, alto: 900 },
    { src: `${DIR}/real-esfera-angulo.jpg`, alt: 'La esfera blanca vista en ángulo', ancho: 720, alto: 1280 },
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Cronógrafo mecánico automático',
      texto:
        'Movimiento suizo de carga automática: el rotor gira con la muñeca y da cuerda solo. Se ve entero por el fondo transparente.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Carga', valor: 'Automática' },
        { etiqueta: 'Rotor', valor: 'Negro, firmado Tissot 1853' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundero, cronógrafo y fecha' },
        { etiqueta: 'Calibre', valor: 'ETA C01.211' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera blanca de tres contadores',
      texto: 'Números 12, 6 y 9, escala taquimétrica para medir velocidad y fecha a las 3. Arriba, cristal de zafiro.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Blanca' },
        { etiqueta: 'Contadores', valor: 'Tres' },
        { etiqueta: 'Escala', valor: 'Taquimétrica' },
        { etiqueta: 'Calendario', valor: 'Fecha a las 3' },
        { etiqueta: 'Cristal', valor: 'Zafiro' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja de acero, 200 metros',
      texto: 'Acero 316L con bisel pulido y corona roscada firmada con la T, que sella la caja hasta 20 bar.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Referencia', valor: 'T055427A' },
        { etiqueta: 'Caja', valor: 'Acero inoxidable 316L' },
        { etiqueta: 'Hermeticidad', valor: '20 bar / 200 m' },
        { etiqueta: 'Fondo', valor: 'Transparente' },
        { etiqueta: 'Correa', valor: 'Cuero oscuro, cierre desplegable' },
        { etiqueta: 'Origen', valor: 'Swiss Made · Le Locle, Suiza' },
      ],
    },
  ],
};
