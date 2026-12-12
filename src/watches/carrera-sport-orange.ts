import type { WatchData } from './types';

/**
 * Carrera Sport Chronograph Orange Dial.
 * Datos según lo que pasó la tienda. Diámetro, referencia, estado y service: confirmalos con la pieza.
 *
 * FOTOS PENDIENTES: hoy `fotos` apunta a placeholders oscuros (.svg) en /public/relojes/carrera-sport-orange/.
 * Para poner las reales, guardá cada foto en esa carpeta con el mismo nombre y extensión .jpg
 * (estudio-frontal.jpg, estudio-perfil.jpg), cambiá `.svg` por `.jpg` acá abajo y actualizá ancho y alto.
 * Las tomas sin retocar van en `realPhotos` (ver tissot-prc200-t055427a.ts).
 */
const DIR = '/relojes/carrera-sport-orange';

export const carreraSportOrange: WatchData = {
  slug: 'carrera-sport-orange',
  marca: 'Carrera',
  modelo: 'Sport Chronograph Orange Dial',
  origen: { pais: 'Suiza', bandera: 'CH' },
  categoria: 'Cronógrafo deportivo de cuarzo',
  modelo3d: {
    firma: 'CARRERA',
    metal: 'acero',
    esfera: 'naranja-tres-contadores',
    bisel: 'oscuro',
    correa: 'caucho',
    movimiento: 'cuarzo',
    pulsadores: 'rectangulares',
    fondo: 'cerrado',
    tornillosAsas: true,
  },
  piezas: {
    bisel: {
      nombre: 'Bisel oscuro',
      resumen: 'Fijo, de metal oscuro satinado, con muescas en el canto y puntos en las 12, 3, 6 y 9.',
      material: 'Acero con acabado oscuro satinado',
    },
    esfera: {
      nombre: 'Esfera naranja',
      resumen: 'Naranja con rayos radiales, índices negros, contadores a las 10, 2 y 6 (día de la semana) y fecha a las 4:30.',
      material: 'Naranja soleil, índices aplicados negros',
    },
    movimiento: {
      nombre: 'Cronógrafo de cuarzo',
      resumen: 'Lo mueve una pila: el cuarzo vibra a ritmo fijo y un motor paso a paso avanza las agujas. Preciso y sin cuerda.',
      material: 'Cuarzo suizo (Swiss Movement) con cronógrafo, día y fecha',
    },
    corona: {
      nombre: 'Corona y pulsadores rectangulares',
      resumen: 'Corona estriada al centro y dos pulsadores rectangulares que arrancan, detienen y vuelven a cero el cronógrafo.',
      material: 'Acero cepillado y pulido',
    },
    caja: {
      nombre: 'Caja y tapa roscada',
      resumen: 'Caja de acero cepillado con pernos estriados en las asas izquierdas. La tapa cerrada se enrosca y va grabada.',
      material: 'Acero inoxidable cepillado · 100 m',
    },
    brazalete: {
      nombre: 'Correa de caucho',
      resumen: 'Gris antracita con relieve geométrico y doble pespunte naranja en los bordes.',
      material: 'Caucho / silicona gris',
    },
  },
  resumen: 'Cronógrafo deportivo de cuarzo suizo, caja de acero cepillado, esfera naranja y correa de caucho gris.',
  historia: [
    'Un cronógrafo deportivo de estética audaz y alto contraste, pensado para leerse de un vistazo y para el uso activo.',
    'Combina una caja robusta de acero cepillado, con detalles mecánicos a la vista en las asas, y una esfera naranja radial de inspiración automovilística.',
    'Adentro late un movimiento de cuarzo suizo con cronógrafo, día de la semana y fecha.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/carrera-sport-orange/catalogo.jpg', alt: 'Carrera Sport Chronograph con esfera naranja, caja de acero y correa de caucho gris', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/carrera-sport-orange/banner.jpg', alt: 'Carrera Sport Chronograph sobre pizarra junto a su tapa grabada', ancho: 1344, alto: 756 },
  fotos: [
    {
      src: `${DIR}/estudio-frontal.svg`,
      alt: 'Lugar reservado para la foto de estudio frontal del Carrera Sport Chronograph Orange Dial',
      ancho: 1200,
      alto: 1320,
    },
    {
      src: `${DIR}/estudio-perfil.svg`,
      alt: 'Lugar reservado para la foto de estudio de perfil del Carrera Sport Chronograph Orange Dial',
      ancho: 1200,
      alto: 1320,
    },
  ],
  realPhotos: [
    { src: `${DIR}/real-frontal.jpg`, alt: 'Carrera Sport Chronograph sobre su almohadilla: esfera naranja, bisel de acero y correa de caucho gris con costura roja', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera naranja en detalle: contadores dorados, día de la semana y fechador', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-perfil.jpg`, alt: 'Perfil de la caja: corona y pulsadores de acero con la correa de caucho', ancho: 1344, alto: 756 },
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Cronógrafo de cuarzo suizo',
      texto: 'Movimiento a pila con cronógrafo. El día de la semana se lee en el contador de las 6 y la fecha, a las 4:30.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo, Swiss Movement' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundero, cronógrafo, día y fecha' },
        { etiqueta: 'Día', valor: 'Contador a las 6' },
        { etiqueta: 'Fecha', valor: 'Ventana a las 4:30' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera naranja radial',
      texto: 'Naranja intenso con patrón radial, índices negros aplicados, tres contadores y una trotadora fina.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Naranja, patrón radial' },
        { etiqueta: 'Índices', valor: 'Negros, aplicados' },
        { etiqueta: 'Contadores', valor: 'Tres (10, 2 y 6)' },
        { etiqueta: 'Trotadora', valor: 'Aguja central fina' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja de acero, 100 metros',
      texto:
        'Acero cepillado con corona estriada, dos pulsadores rectangulares y pernos estriados en las asas izquierdas. Bisel fijo oscuro con marcadores cardinales.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable cepillado' },
        { etiqueta: 'Bisel', valor: 'Fijo, oscuro, marcadores cardinales' },
        { etiqueta: 'Hermeticidad', valor: '10 ATM / 100 m' },
        { etiqueta: 'Fondo', valor: 'Tapa roscada de acero, grabada' },
        { etiqueta: 'Correa', valor: 'Caucho gris antracita, pespunte naranja' },
        { etiqueta: 'Origen', valor: 'Swiss Movement' },
      ],
    },
  ],
};
