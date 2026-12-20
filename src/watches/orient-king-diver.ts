import type { WatchData } from './types';

/**
 * Orient King Diver 21 Jewels, automático vintage de doble corona. Ficha armada con lo que se ve en las fotos
 * (dial 024508-07 y tapa 2AA / 0104904P). Año, diámetro y hermeticidad: a confirmar con la pieza.
 * 3D propio (`forma: 'orientKing'`, src/three/orient/).
 */
const DIR = '/relojes/orient-king-diver';

export const orientKingDiver: WatchData = {
  slug: 'orient-king-diver',
  marca: 'Orient',
  modelo: 'King Diver 21 Jewels Automático Acero Antracita',
  referencia: 'Dial 024508-07',
  origen: { pais: 'Japón · Orient', bandera: 'JP' },
  categoria: 'Automático de buceo vintage',
  modelo3d: {
    forma: 'orientKing',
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
    cristal: { nombre: 'Cristal', resumen: 'Cubre la esfera y el anillo interno graduado.', material: 'A confirmar' },
    bisel: {
      nombre: 'Bisel pulido',
      resumen: 'Aro liso de acero pulido. Dentro de la caja, un anillo interno oscuro con marcas luminosas y los números 15, 30 y 45.',
      material: 'Acero inoxidable pulido',
    },
    esfera: {
      nombre: 'Esfera antracita',
      resumen: 'Gris oscuro satinado con índices de bloque luminosos, escudo Orient, «21 KING DIVER» y tres estrellas. Día a las 9 (THU), fecha a las 3 y segundero naranja.',
      material: 'Esfera satinada · índices y agujas con lumen',
    },
    movimiento: {
      nombre: 'Calibre automático de 21 rubíes',
      resumen:
        'Al despiezar se abre en capas: discos de día y fecha, platina, barrilete con rodaje y escape, puentes con volante y la masa oscilante grabada. Es una interpretación de un automático de 21 rubíes, no el plano del calibre real.',
      material: 'Platina, puentes de latón y acero',
    },
    corona: {
      nombre: 'Doble corona',
      resumen: 'Dos coronas estriadas con el escudo grabado: una para la cuerda y la hora, otra para mover el anillo interno.',
      material: 'Acero inoxidable',
    },
    caja: {
      nombre: 'Caja y tapa',
      resumen: 'Acero cepillado con cuatro asas. La tapa lleva grabado «2AA · 21 JEWELS · 40M WATER PROOF · ORIENT KING DIVER · 0104904P».',
      material: 'Acero inoxidable',
    },
    brazalete: {
      nombre: 'Brazalete y cierre',
      resumen: 'Brazalete de acero de tres eslabones con cierre desplegable firmado ORIENT y microajustes.',
      material: 'Acero inoxidable',
    },
  },
  resumen: 'Automático japonés de 21 rubíes con esfera antracita, segundero naranja, anillo interno graduado y doble corona, con brazalete de acero firmado ORIENT.',
  historia: [
    'Clásico diver automático de Orient con caja de acero, bisel liso y doble corona lateral.',
    'Esfera gris antracita cepillada con índices luminosos, día a las 9, fecha a las 3 y segundero naranja.',
    'Brazalete de acero con cierre desplegable firmado ORIENT.',
  ],
  estado: '',
  catalogImage: { src: `${DIR}/catalogo.jpg`, alt: 'Orient King Diver de frente sobre fondo negro: esfera antracita, segundero naranja y brazalete de acero', ancho: 864, alto: 1152 },
  banner: { src: `${DIR}/banner.jpg`, alt: 'Orient King Diver apoyado sobre pizarra oscura, con el texto KING DIVER', ancho: 1344, alto: 756 },
  fotos: [{ src: `${DIR}/catalogo.jpg`, alt: 'Orient King Diver de frente', ancho: 864, alto: 1152 }],
  realPhotos: [
    { src: `${DIR}/real-frontal.jpg`, alt: 'Orient King Diver sobre un cojín negro, con el brazalete de tres eslabones', ancho: 675, alto: 1200 },
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera antracita en detalle: índices luminosos, THU 4, fecha y segundero naranja', ancho: 675, alto: 1200 },
    { src: `${DIR}/real-tapa.jpg`, alt: 'Tapa trasera grabada: 2AA, 21 JEWELS, ORIENT KING DIVER y 0104904P', ancho: 675, alto: 1200 },
    { src: `${DIR}/real-cierre.jpg`, alt: 'Perfil con las dos coronas y el cierre desplegable abierto', ancho: 1344, alto: 756 },
  ],
  specs: [
    {
      id: 'linea',
      titulo: 'Marca y referencia',
      texto: 'Orient King Diver automático de 21 rubíes. Año y calibre exacto: a confirmar con la pieza.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Marca', valor: 'Orient' },
        { etiqueta: 'Modelo', valor: 'King Diver' },
        { etiqueta: 'Dial', valor: '024508-07' },
        { etiqueta: 'Tapa', valor: '2AA · 0104904P' },
        { etiqueta: 'Época', valor: 'A confirmar' },
      ],
    },
    {
      id: 'mecanismo',
      titulo: 'Movimiento',
      texto: 'Automático de 21 rubíes con día y fecha. En el 3D se despieza en capas: calendario, platina, tren de rodaje, puentes con volante y masa oscilante.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Automático' },
        { etiqueta: 'Rubíes', valor: '21' },
        { etiqueta: 'Funciones', valor: 'Día y fecha' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja, coronas y cierre',
      texto: 'Caja de acero cepillado con doble corona estriada, bisel liso y brazalete de acero con cierre desplegable firmado ORIENT.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable cepillado' },
        { etiqueta: 'Coronas', valor: 'Dos, estriadas' },
        { etiqueta: 'Tapa', valor: '40M WATER PROOF · ANTISHOCK' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto: 'Esfera gris oscuro satinada con índices de bloque luminosos, escudo Orient y tres estrellas. Anillo interno 15 · 30 · 45 y segundero naranja.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Antracita satinada' },
        { etiqueta: 'Día', valor: 'A las 9 (THU)' },
        { etiqueta: 'Fecha', valor: 'A las 3' },
        { etiqueta: 'Segundero', valor: 'Naranja' },
      ],
    },
  ],
};
