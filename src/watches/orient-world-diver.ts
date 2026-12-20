import type { WatchData } from './types';

/**
 * Orient World Diver 21 Jewels, automático vintage de caja tonneau con anillo de 24 horas y ciudades del mundo.
 * Ficha armada con lo que se ve en las fotos. Referencia, año, diámetro y hermeticidad: a confirmar con la pieza.
 * 3D propio (`forma: 'orientWorld'`, src/three/orient/).
 */
const DIR = '/relojes/orient-world-diver';

export const orientWorldDiver: WatchData = {
  slug: 'orient-world-diver',
  marca: 'Orient',
  modelo: 'World Diver 21 Jewels Automático 24h Acero Negro',
  origen: { pais: 'Japón · Orient', bandera: 'JP' },
  categoria: 'Automático de hora mundial vintage',
  modelo3d: {
    forma: 'orientWorld',
    firma: 'ORIENT',
    metal: 'acero',
    // En esta variante estos campos no se usan: caja, esfera, brazalete y calibre son los propios
    esfera: 'negra-tres-contadores',
    bisel: 'liso',
    correa: 'brazalete',
    movimiento: 'automatico',
    pulsadores: 'ninguno',
    fondo: 'cerrado',
  },
  piezas: {
    cristal: { nombre: 'Cristal con lupa', resumen: 'Cristal con una lupa ciclope sobre el fechador.', material: 'A confirmar' },
    bisel: {
      nombre: 'Bisel acanalado',
      resumen: 'Aro de acero con dientes redondeados alrededor del cristal.',
      material: 'Acero inoxidable',
    },
    esfera: {
      nombre: 'Esfera con ciudades y anillo de 24 h',
      resumen:
        'Negra con escudo Orient y las ciudades del mundo (incluye B. Aires) en dos coronas. Anillo de 24 horas con números del 1 al 24 y marcas luminosas, día a las 9 (THU) y fechador a las 3.',
      material: 'Esfera negra · anillo y agujas con lumen',
    },
    movimiento: {
      nombre: 'Calibre automático de 21 rubíes',
      resumen:
        'Al despiezar se abre en capas: discos de día y fecha, platina, barrilete con rodaje y escape, puentes con volante y la masa oscilante grabada. Es una interpretación de un automático de 21 rubíes, no el plano del calibre real.',
      material: 'Platina, puentes de latón y acero',
    },
    corona: {
      nombre: 'Doble corona',
      resumen: 'Dos coronas estriadas con el escudo de Orient en relieve, sobre el lado derecho de la caja.',
      material: 'Acero inoxidable',
    },
    caja: {
      nombre: 'Caja tonneau y tapa',
      resumen: 'Acero cepillado de forma tonneau, con la tapa de torneado circular.',
      material: 'Acero inoxidable',
    },
    brazalete: {
      nombre: 'Brazalete y cierre',
      resumen: 'Brazalete de acero de placas anchas con cierre desplegable firmado ORIENT.',
      material: 'Acero inoxidable',
    },
  },
  resumen: 'Automático vintage de 21 rubíes con caja tonneau, bisel acanalado, anillo de 24 horas con lumen, ciudades del mundo y lupa sobre el fechador.',
  historia: [
    'Automático de Orient con caja tonneau de acero, bisel acanalado y doble corona.',
    'Esfera negra con ciudades del mundo y un anillo de 24 horas con marcas luminosas.',
    'Día a las 9, fechador con lupa a las 3 y brazalete de acero con cierre firmado ORIENT.',
  ],
  estado: '',
  catalogImage: { src: `${DIR}/catalogo.jpg`, alt: 'Orient World Diver de frente sobre fondo negro: esfera con ciudades del mundo, anillo de 24 horas y brazalete de acero', ancho: 864, alto: 1152 },
  banner: { src: `${DIR}/banner.jpg`, alt: 'Orient World Diver apoyado sobre pizarra oscura, con el texto WORLD DIVER', ancho: 1344, alto: 756 },
  fotos: [{ src: `${DIR}/catalogo.jpg`, alt: 'Orient World Diver de frente', ancho: 864, alto: 1152 }],
  realPhotos: [
    { src: `${DIR}/real-frontal.jpg`, alt: 'Orient World Diver de frente sobre pizarra, con el brazalete de acero', ancho: 675, alto: 1200 },
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera en detalle: ciudades del mundo, anillo de 24 horas y lupa sobre el fechador', ancho: 675, alto: 1200 },
    { src: `${DIR}/real-noche.jpg`, alt: 'Marcas y agujas luminosas del World Diver en la oscuridad', ancho: 675, alto: 1200 },
    { src: `${DIR}/real-coronas.jpg`, alt: 'Perfil de la caja con las dos coronas estriadas y el escudo en relieve', ancho: 675, alto: 1200 },
    { src: `${DIR}/real-cierre.jpg`, alt: 'Cierre desplegable del brazalete con la firma ORIENT', ancho: 675, alto: 1200 },
  ],
  specs: [
    {
      id: 'linea',
      titulo: 'Marca y referencia',
      texto: 'Orient World Diver automático de 21 rubíes con hora mundial. Referencia, año y calibre exacto: a confirmar con la pieza.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Marca', valor: 'Orient' },
        { etiqueta: 'Modelo', valor: 'World Diver' },
        { etiqueta: 'Referencia', valor: 'A confirmar' },
        { etiqueta: 'Época', valor: 'A confirmar' },
      ],
    },
    {
      id: 'mecanismo',
      titulo: 'Movimiento',
      texto: 'Automático de 21 rubíes con día, fecha y anillo de 24 horas. En el 3D se despieza en capas: calendario, platina, tren de rodaje, puentes con volante y masa oscilante.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Automático' },
        { etiqueta: 'Rubíes', valor: '21' },
        { etiqueta: 'Funciones', valor: 'Día, fecha y 24 horas' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja, coronas y cierre',
      texto: 'Caja tonneau de acero cepillado con bisel acanalado, dos coronas estriadas con el escudo en relieve y brazalete con cierre desplegable firmado ORIENT.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero cepillado, tonneau' },
        { etiqueta: 'Bisel', valor: 'Acanalado' },
        { etiqueta: 'Coronas', valor: 'Dos, estriadas' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto: 'Esfera negra con ciudades del mundo, anillo de 24 horas con marcas luminosas, escudo Orient, día THU a las 9 y fechador con lupa a las 3.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Negra, ciudades del mundo' },
        { etiqueta: 'Anillo', valor: '24 horas con lumen' },
        { etiqueta: 'Día', valor: 'A las 9' },
        { etiqueta: 'Fecha', valor: 'A las 3, con lupa' },
      ],
    },
  ],
};
