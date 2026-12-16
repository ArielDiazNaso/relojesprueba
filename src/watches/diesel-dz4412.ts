import type { WatchData, WatchPhoto } from './types';

/**
 * Diesel DZ-4412 "Only The Brave". Datos del dueño y de lo que se ve en sus fotos.
 * Calibre, diámetro, cristal, año y estado: a confirmar con la pieza en el taller.
 * 3D propio: `forma: 'diesel'` (src/three/diesel/).
 */
const DIR = '/watches/diesel-dz4412';

const principal: WatchPhoto = {
  src: `${DIR}/completo.jpg`,
  alt: 'Diesel DZ-4412 de frente: esfera azul en relieve, caja de acero atornillada y brazalete',
  ancho: 756,
  alto: 1344,
};

export const dieselDz4412: WatchData = {
  slug: 'diesel-dz-4412',
  marca: 'Diesel',
  modelo: 'DZ-4412 Cronógrafo Azul & Acero (10 BAR)',
  origen: { pais: 'Diseño italiano · Diesel Timeframes', bandera: 'IT' },
  categoria: 'Cronógrafo de cuarzo',
  modelo3d: {
    forma: 'diesel',
    firma: 'DIESEL',
    metal: 'acero',
    // En la variante diesel estos campos no se usan: la pieza trae los propios
    esfera: 'azul-tres-agujas',
    bisel: 'liso',
    correa: 'brazalete',
    movimiento: 'cuarzo',
  },
  piezas: {
    cristal: { nombre: 'Cristal', resumen: 'Protege la esfera de varios niveles y deja ver el relieve desde cualquier ángulo.', material: 'A confirmar' },
    bisel: { nombre: 'Frente atornillado', resumen: 'Aro de acero con cuatro tornillos a la vista, el rasgo más reconocible de la pieza.', material: 'Acero cepillado y tornillería' },
    esfera: { nombre: 'Esfera azul en relieve', resumen: 'Trama de pirámides, numerales 12 y 6 de gran tamaño, tres subesferas y fecha a las 3.', material: 'Azul multicapa, índices aplicados' },
    movimiento: { nombre: 'Cronógrafo de cuarzo', resumen: 'Se abre en capas: disco de fecha, platina, tren de engranajes, puente con bobina y pila.', material: 'Platina metálica, latón y cobre' },
    corona: { nombre: 'Corona «D» y pulsadores', resumen: 'Corona grande con la «D» y borde texturado, entre dos pulsadores acanalados.', material: 'Acero' },
    caja: { nombre: 'Caja y tapa «Only The Brave»', resumen: 'Acero cepillado con guarda lateral azul graduada. Atrás, tapa grabada con DZ-4412 y 10 BAR.', material: 'Acero inoxidable' },
    brazalete: { nombre: 'Brazalete de tres eslabones', resumen: 'Eslabones anchos de acero, en línea con la caja.', material: 'Acero inoxidable' },
  },
  resumen:
    'Cronógrafo DZ-4412 de estética contundente con caja de acero cepillado, guarda lateral azul graduada y esfera azul con relieve geométrico, grandes numerales 12 y 6 y hermeticidad de 10 BAR.',
  historia: [
    'Cronógrafo DZ-4412 de estética contundente: caja de acero cepillado con cuatro tornillos al frente y guarda lateral azul graduada.',
    'La esfera azul con relieve geométrico lleva grandes numerales 12 y 6, tres subesferas y fecha a las 3.',
    'En la tapa, el lema de la marca: «Only The Brave».',
  ],
  estado: '',
  catalogImage: { src: `${DIR}/catalogo.jpg`, alt: 'Diesel DZ-4412 de frente sobre fondo negro: esfera azul y brazalete de acero', ancho: 864, alto: 1152 },
  banner: { src: `${DIR}/banner.jpg`, alt: 'Diesel DZ-4412 de frente y de dorso, con su estuche, manual y correa negra', ancho: 1344, alto: 756 },
  catalogoEnFicha: true,
  fotos: [principal],
  realPhotos: [
    principal,
    { src: `${DIR}/esfera.jpg`, alt: 'Esfera azul con trama piramidal, numerales 12 y 6 y tres subesferas', ancho: 756, alto: 1344 },
    { src: `${DIR}/corona-pulsadores.jpg`, alt: 'Corona con la «D», pulsadores acanalados y guarda azul graduada', ancho: 756, alto: 1344 },
    { src: `${DIR}/tapa-trasera.jpg`, alt: 'Tapa trasera: ONLY THE BRAVE, DZ-4412 y WATER RESISTANT 10 BAR', ancho: 756, alto: 1344 },
    { src: `${DIR}/en-estuche.jpg`, alt: 'El reloj en su estuche Diesel', ancho: 1080, alto: 2116 },
    { src: `${DIR}/estuche.jpg`, alt: 'Estuche Diesel', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Movimiento',
      texto: 'Cronógrafo de cuarzo con tres subesferas y fechador a las 3.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo, cronógrafo' },
        { etiqueta: 'Funciones', valor: 'Tres subesferas y fecha a las 3' },
        { etiqueta: 'Calibre exacto', valor: 'A confirmar' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja y tapa',
      texto:
        'Acero cepillado con cuatro tornillos frontales, guarda lateral azul graduada, pulsadores acanalados y corona grande con la «D». Tapa grabada: «ONLY THE BRAVE», «SOLID STAINLESS STEEL», «WATER RESISTANT 10 BAR» y «DZ-4412».',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable cepillado' },
        { etiqueta: 'Hermeticidad', valor: '10 BAR' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y brazalete',
      texto: 'Esfera azul multicapa con trama piramidal, numerales 12 y 6 y logo DIESEL · 10 BAR. Brazalete de acero de tres eslabones.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Azul, relieve piramidal' },
        { etiqueta: 'Brazalete', valor: 'Acero, tres eslabones' },
      ],
    },
  ],
};
