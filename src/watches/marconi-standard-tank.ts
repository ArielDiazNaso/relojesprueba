import type { WatchData } from './types';

/**
 * Marconi Standard Tank Vintage, ca. 1925–1930.
 * Datos según lo que pasó la tienda. Medidas, estado y service: confirmalos con la pieza.
 *
 * FOTOS: hoy son placeholders oscuros (.svg). Para cambiarlas, copiá las fotos de estudio a
 * /public/relojes/marconi-standard-tank/ (por ejemplo estudio-frontal.jpg y estudio-fondo.jpg),
 * cambiá la extensión en `src` y poné el ancho y alto reales de cada foto.
 */
const DIR = '/relojes/marconi-standard-tank';

export const marconiStandardTank: WatchData = {
  slug: 'marconi-standard-tank',
  marca: 'Marconi Standard',
  modelo: 'Tank Vintage',
  referencia: 'Ca. 1925–1930',
  origen: { pais: 'Suiza', bandera: 'CH' },
  categoria: 'Reloj de vestir rectangular de colección',
  modelo3d: {
    forma: 'tank',
    firma: 'MARCONI STANDARD',
    metal: 'oro',
    // En la silueta Tank estos campos no se usan: esfera, correa y calibre son los propios del Tank
    esfera: 'clara-dos-contadores',
    bisel: 'liso',
    correa: 'cuero',
    movimiento: 'manual',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal abombado',
      resumen: 'Rectangular y levemente abombado de lado a lado, como en los relojes de los años veinte.',
      material: 'Cristal mineral',
    },
    bisel: {
      nombre: 'Marco frontal',
      resumen: 'El marco dorado que sostiene el cristal, con las aristas suavizadas.',
      material: 'Laminado de oro',
    },
    esfera: {
      nombre: 'Esfera Art Déco',
      resumen: 'Crema envejecida, números arábigos Art Déco, carril de minutos y segundero cuadrado a las 6. Agujas Breguet de acero azulado.',
      material: 'Esfera crema, agujas de acero azulado',
    },
    movimiento: {
      nombre: 'Calibre de cuerda manual',
      resumen: 'Mecánico suizo de 15 rubíes. Se le da cuerda a mano con la corona.',
      material: 'Mecánico suizo, 15 rubíes',
    },
    corona: {
      nombre: 'Corona estriada',
      resumen: 'A las 3, para dar cuerda y poner en hora.',
      material: 'Laminado de oro',
    },
    caja: {
      nombre: 'Caja Tank y tapa con bisagra',
      resumen: 'Caja rectangular con asas integradas y laterales grabados. La tapa trasera se abre con bisagra.',
      material: 'Laminado de oro · Rolled Gold',
    },
    brazalete: {
      nombre: 'Correa de cuero',
      resumen: 'Cuero negro de textura natural con hebilla clásica.',
      material: 'Cuero negro',
    },
  },
  resumen: 'Tank rectangular Art Déco en laminado de oro, esfera crema y calibre suizo de cuerda manual.',
  historia: [
    'Pieza histórica de la era Art Déco, fabricada por Marconi Standard, una marca emblemática vinculada a los orígenes de Hans Wilsdorf y Rolex.',
    'Su caja rectangular laminada en oro, firmada RWC · Warwick Quality, tiene los laterales finamente grabados y una tapa trasera con bisagra.',
    'Adentro trabaja un calibre mecánico suizo de cuerda manual y 15 rubíes.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/marconi-standard-tank/catalogo.jpg', alt: 'Marconi Standard de frente: caja tank dorada, esfera crema con números art déco y correa negra', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/marconi-standard-tank/banner.jpg', alt: 'Marconi Standard Swiss Made con la tapa abierta mostrando el calibre', ancho: 1344, alto: 756 },
  fotos: [
    {
      src: `${DIR}/estudio-frontal.svg`,
      alt: 'Lugar reservado para la foto de estudio del Marconi Standard Tank, de frente',
      ancho: 1200,
      alto: 1312,
    },
    {
      src: `${DIR}/estudio-fondo.svg`,
      alt: 'Lugar reservado para la foto de estudio del perfil y la tapa trasera',
      ancho: 1200,
      alto: 1312,
    },
  ],
  realPhotos: [
    { src: `${DIR}/real-angulo.jpg`, alt: 'Marconi Standard en diagonal: caja dorada rectangular, esfera con numerales arábigos y correa de cuero negro', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera plateada con numerales arábigos, segundero chico a las 6 y leyenda Swiss Made', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-tapa-interior.jpg`, alt: 'Tapa trasera abierta con las leyendas Rolled Gold Case, Warwick Quality y British Patent', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-calibre.jpg`, alt: 'Calibre a la vista con puentes, rubíes y la inscripción Marconi Standard', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Mecánico de cuerda manual',
      texto: 'Calibre suizo de carga manual con 15 rubíes. En el movimiento está grabado "15 Fifteen Rubies · Swiss Made".',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Carga', valor: 'Manual' },
        { etiqueta: 'Rubíes', valor: '15' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos y segundero a las 6' },
        { etiqueta: 'Origen', valor: 'Swiss Made' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera Art Déco',
      texto: 'Tono crema de época, números arábigos Art Déco, escala ferrocarril interior y segundero cuadrado a las 6.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Crema vintage' },
        { etiqueta: 'Números', valor: 'Arábigos Art Déco' },
        { etiqueta: 'Escala', valor: 'Ferrocarril interior' },
        { etiqueta: 'Segundero', valor: 'Subesfera cuadrada a las 6' },
        { etiqueta: 'Agujas', valor: 'Breguet de acero azulado' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja Tank laminada en oro',
      texto:
        'Rectangular, con laterales grabados y corona estriada. La tapa trasera abre con bisagra arriba: adentro lleva grabado "25 World’s Records · Rolled Gold Case · Guaranteed to wear 10 years", el sello RWC, "Warwick Quality · British Patent 239149 · Brevet", y afuera la numeración.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Época', valor: 'Ca. 1925–1930' },
        { etiqueta: 'Caja', valor: 'Rolled Gold · Warwick Quality · RWC' },
        { etiqueta: 'Patente', valor: 'Británica 239149 / Brevet' },
        { etiqueta: 'Garantía grabada', valor: 'Rolled Gold, 10 años de uso' },
        { etiqueta: 'Numeración', valor: '71808 / 1124' },
        { etiqueta: 'Correa', valor: 'Cuero negro, hebilla clásica' },
        { etiqueta: 'Origen', valor: 'Swiss Made' },
      ],
    },
  ],
};
