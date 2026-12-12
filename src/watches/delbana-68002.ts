import type { WatchData } from './types';

/**
 * Delbana, cronógrafo vintage Ref. 68002.
 * Lo confirmado por la tienda: suizo, cuerda manual, dos contadores, taquímetro, 17 rubíes e Incabloc.
 * Medidas, material exacto de la caja, calibre y estado: completalos al revisar la pieza en el taller.
 * Las fotos reales de taller (tapa, calibre) van en /public/relojes/delbana-68002/taller/ y se suman a `fotos`.
 */
export const delbana68002: WatchData = {
  slug: 'delbana-68002',
  marca: 'Delbana',
  modelo: 'Cronógrafo Vintage',
  referencia: '68002',
  origen: { pais: 'Suiza', bandera: 'CH' },
  categoria: 'Cronógrafo de cuerda manual',
  modelo3d: {
    firma: 'DELBANA',
    metal: 'oro',
    esfera: 'clara-dos-contadores',
    bisel: 'liso',
    correa: 'malla',
    movimiento: 'manual',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal abombado',
      resumen: 'Cubre la esfera con la curva típica de los relojes de época.',
      material: 'A confirmar en el taller (en esta época solía ser acrílico)',
    },
    bisel: {
      nombre: 'Bisel liso',
      resumen: 'Un aro dorado sin escala: el taquímetro de este reloj va impreso en el borde de la esfera.',
      material: 'Dorado con pátina de época',
    },
    esfera: {
      nombre: 'Esfera y contadores',
      resumen: 'Esfera clara con segundero a las 9, contador de 30 minutos a las 3 y taquímetro perimetral.',
      material: 'Plateada con índices aplicados y agujas doradas',
    },
    movimiento: {
      nombre: 'Calibre de cuerda manual',
      resumen: 'Se le da cuerda a mano con la corona. Sin rotor, el calibre se ve entero al abrir la tapa.',
      material: '17 rubíes y protección antigolpes Incabloc',
    },
    corona: {
      resumen: 'La corona da cuerda y pone en hora. Los pulsadores arrancan, detienen y vuelven a cero el cronógrafo.',
      material: 'Dorados, a juego con la caja',
    },
    caja: {
      nombre: 'Caja dorada',
      resumen: 'Protege el calibre. La pátina cuenta los años de uso de la pieza.',
      material: 'Dorada con pátina (oro o plaqué: a confirmar)',
    },
    brazalete: {
      nombre: 'Correa de malla tejida',
      resumen: 'Cuero oscuro trenzado en diagonal, con hebilla dorada.',
      material: 'Cuero tejido oscuro',
    },
  },
  resumen: 'Cronógrafo suizo de cuerda manual, caja dorada y esfera clara de dos contadores.',
  historia: [
    'Un cronógrafo suizo clásico, con la estética de mediados del siglo XX.',
    'La caja dorada conserva la pátina de época y la esfera clara reparte la lectura en dos contadores y una escala taquimétrica al borde.',
    'Adentro late un calibre mecánico de cuerda manual con rubíes y sistema antigolpes Incabloc.',
  ],
  estado: '',
  banner: { src: '/relojes/delbana-68002/banner.jpg', alt: 'Delbana 17 Jewels Swiss Made sobre pizarra, con caja dorada y correa tejida oscura', ancho: 1344, alto: 756 },
  realPhotos: [
    { src: '/relojes/delbana-68002/real-esfera.jpg', alt: 'Esfera crema con dos contadores, escalas taquimétricas y caja dorada', ancho: 756, alto: 1344 },
    { src: '/relojes/delbana-68002/real-hebilla.jpg', alt: 'Correa tejida de cuero oscuro con hebilla dorada', ancho: 756, alto: 1344 },
    { src: '/relojes/delbana-68002/real-correa-reverso.jpg', alt: 'Reverso de la correa, con la marca de cuero de Italia', ancho: 864, alto: 1152 },
  ],
  fotos: [
    {
      src: '/relojes/delbana-68002/frontal.jpg',
      alt: 'Vista frontal del cronógrafo Delbana Ref. 68002: caja dorada, esfera clara con dos contadores y correa tejida oscura',
      ancho: 1240,
      alto: 1268,
    },
    {
      src: '/relojes/delbana-68002/estudio.jpg',
      alt: 'El cronógrafo Delbana Ref. 68002 en una toma de estudio sobre fondo negro',
      ancho: 1199,
      alto: 1312,
    },
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Calibre mecánico de cuerda manual',
      texto:
        'Un cronógrafo para darle cuerda a mano cada día. Los rubíes reducen el desgaste y el Incabloc protege el eje del volante de los golpes.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Carga', valor: 'Manual' },
        { etiqueta: 'Rubíes', valor: '17' },
        { etiqueta: 'Antigolpes', valor: 'Incabloc' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundero, cronógrafo 30 min' },
        { etiqueta: 'Calibre', valor: 'A confirmar en el taller' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera clara de dos contadores',
      texto:
        'Segundero continuo a las 9 y contador de 30 minutos a las 3. La escala taquimétrica del borde convierte el tiempo medido en velocidad.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Plateada' },
        { etiqueta: 'Contadores', valor: 'Segundero y 30 min' },
        { etiqueta: 'Escala', valor: 'Taquimétrica perimetral' },
        { etiqueta: 'Agujas e índices', valor: 'Dorados' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja dorada y correa tejida',
      texto: 'Asas largas, pulsadores rectangulares y una pátina que muestra los años de la pieza.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Referencia', valor: '68002' },
        { etiqueta: 'Caja', valor: 'Dorada (oro o plaqué: a confirmar)' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
        { etiqueta: 'Correa', valor: 'Cuero tejido oscuro' },
        { etiqueta: 'Origen', valor: 'Suiza (Swiss Made)' },
      ],
    },
  ],
};
