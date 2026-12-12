import type { WatchData } from './types';

/**
 * Radiant Sport Diver Cushion Case, Ref. RA10503.
 * Datos según lo que pasó la tienda. Diámetro, estado y service: confirmalos con la pieza.
 *
 * FOTOS PENDIENTES: hoy `fotos` apunta a placeholders oscuros (.svg) en
 * /public/relojes/radiant-sport-diver-ra10503/. Para poner las reales, guardá cada foto en esa carpeta
 * con el mismo nombre y extensión .jpg (estudio-frontal.jpg, estudio-perfil.jpg), cambiá `.svg` por
 * `.jpg` acá abajo y actualizá ancho y alto.
 *
 * 3D: la esfera y la tapa llevan el nombre RADIANT y la corona su inicial (pedido del dueño, 2026-12-10).
 */
const DIR = '/relojes/radiant-sport-diver-ra10503';

export const radiantSportDiver: WatchData = {
  slug: 'radiant-sport-diver-ra10503',
  marca: 'Radiant',
  modelo: 'Sport Diver Cushion Case',
  referencia: 'RA10503',
  origen: { pais: 'España', bandera: 'ES' },
  categoria: 'Deportivo de cuarzo, caja cojín',
  modelo3d: {
    forma: 'cojin',
    firma: 'RADIANT',
    metal: 'acero',
    esfera: 'azul-tres-agujas',
    bisel: 'liso',
    correa: 'caucho',
    movimiento: 'cuarzo',
    pulsadores: 'ninguno',
    fondo: 'cerrado',
    fondoTexto: 'RA10503 · WATER RESISTANT 10 ATM',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal',
      resumen: 'Cierra la caja sobre la esfera y deja leer la hora de frente y en ángulo.',
      material: 'Cristal mineral (a confirmar)',
    },
    bisel: {
      nombre: 'Bisel liso pulido',
      resumen: 'Aro redondo de acero pulido espejo sobre la caja cojín: contrasta con el cepillado.',
      material: 'Acero inoxidable pulido',
    },
    esfera: {
      nombre: 'Esfera azul y bisel interno',
      resumen:
        'Azul cobalto satinado con anillo graduado 05–60 y arco amarillo en los primeros 15 minutos, índices aplicados, números 12-6-9, anillo blanco de segundos y fecha a las 3.',
      material: 'Azul satinado, índices de acero con luminiscente',
    },
    movimiento: {
      nombre: 'Movimiento de cuarzo',
      resumen: 'Lo mueve una pila: el cuarzo vibra a ritmo fijo y el segundero avanza de a un salto. Con fechador a las 3.',
      material: 'Cuarzo analógico con fecha',
    },
    corona: {
      nombre: 'Corona estriada firmada',
      resumen: 'Corona a las 3 con estrías de agarre y el emblema de la casa en relieve en la punta.',
      material: 'Acero inoxidable',
    },
    caja: {
      nombre: 'Caja cojín y tapa roscada',
      resumen: 'Caja tipo cojín (tonneau) de acero cepillado con cantos biselados pulidos. La tapa va roscada y grabada.',
      material: 'Acero inoxidable · 10 ATM',
    },
    brazalete: {
      nombre: 'Correa de caucho integrada',
      resumen: 'Caucho negro mate que encastra en la caja, con dos canales longitudinales en relieve.',
      material: 'Caucho / silicona',
    },
  },
  resumen: 'Deportivo de inspiración setentosa: caja cojín de acero, esfera azul con arco amarillo y correa de caucho integrada.',
  historia: [
    'Reloj deportivo de estética retro de los años setenta creado por Radiant, histórica firma relojera fundada en 1948, de tradición hispano-suiza.',
    'Su caja de acero cepillado con perfil tipo cojín y corona firmada enmarca una esfera azul profundo con escala interna de inmersión en amarillo de alto contraste.',
    'Lo completa una correa de caucho integrada a la caja.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/radiant-sport-diver-ra10503/catalogo.jpg', alt: 'Radiant RA10503 de frente: caja cojín de acero cepillado, esfera azul con arco amarillo y correa de caucho negra', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/radiant-sport-diver-ra10503/banner.jpg', alt: 'Radiant RA10503 Automatic sobre pizarra junto a su tapa trasera', ancho: 1344, alto: 756 },
  fotos: [
    {
      src: `${DIR}/estudio-frontal.svg`,
      alt: 'Lugar reservado para la foto de estudio frontal del Radiant Sport Diver RA10503',
      ancho: 1200,
      alto: 1320,
    },
    {
      src: `${DIR}/estudio-perfil.svg`,
      alt: 'Lugar reservado para la foto de estudio de perfil del Radiant Sport Diver RA10503',
      ancho: 1200,
      alto: 1320,
    },
  ],
  realPhotos: [
    { src: `${DIR}/real-estudio.jpg`, alt: 'Radiant Sport Diver sobre pizarra: caja de acero cepillado, esfera azul con sector amarillo y correa de caucho negra', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera azul en detalle: índices aplicados, bisel azul con sector amarillo, fechador y segundero naranja', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-corona.jpg`, alt: 'Corona grabada con el logo de Radiant sobre el lateral de la caja', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Cuarzo con fecha',
      texto: 'Movimiento analógico de cuarzo, preciso y de bajo mantenimiento. Horas, minutos, segundero central y fecha.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Referencia', valor: 'RA10503' },
        { etiqueta: 'Tipo', valor: 'Cuarzo analógico' },
        { etiqueta: 'Fecha', valor: 'Ventana a las 3' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera azul con escala de inmersión',
      texto: 'Azul intenso satinado con anillo graduado de 05 a 60 y sector amarillo de 0 a 15 minutos para leer el tiempo de un vistazo.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Azul satinado' },
        { etiqueta: 'Bisel interno', valor: '05–60, sector amarillo 0–15' },
        { etiqueta: 'Índices', valor: 'Aplicados metálicos, números 12-6-9' },
        { etiqueta: 'Agujas', valor: 'Bastón luminiscentes, segundero naranja' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja cojín de acero, 10 ATM',
      texto: 'Acero inoxidable cepillado con geometría tipo cojín, bisel liso pulido, corona estriada firmada y tapa trasera roscada.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero cepillado, tipo cojín (tonneau)' },
        { etiqueta: 'Corona', valor: 'Estriada, firmada con el emblema Radiant' },
        { etiqueta: 'Tapa', valor: 'Roscada, grabada «RA10503 · Water Resistant 10 ATM»' },
        { etiqueta: 'Hermeticidad', valor: '10 ATM / 100 m' },
        { etiqueta: 'Correa', valor: 'Caucho negro integrado, doble canal' },
      ],
    },
  ],
};
