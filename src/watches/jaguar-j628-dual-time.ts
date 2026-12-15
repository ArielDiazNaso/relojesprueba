import type { WatchData, WatchPhoto } from './types';

/**
 * Jaguar J628 Dual Time. Datos del dueño y de lo que se ve en sus fotos.
 * Calibre, diámetro, cristal, año y estado: a confirmar con la pieza en el taller.
 * 3D propio: `forma: 'jaguar'` (src/three/jaguar/).
 */
const DIR = '/watches/jaguar-j628';
const foto = (archivo: string, alt: string): WatchPhoto => ({ src: `${DIR}/${archivo}.jpg`, alt, ancho: 756, alto: 1344 });

const principal = foto('en-estuche', 'Jaguar J628 Dual Time en su estuche original: esfera negra y correa de cuero con pespunte blanco');

export const jaguarJ628: WatchData = {
  slug: 'jaguar-j628-dual-time',
  marca: 'Jaguar',
  modelo: 'J628 Dual Time Swiss Made & Cuero',
  origen: { pais: 'Suiza · Swiss Made', bandera: 'CH' },
  categoria: 'Cuarzo suizo con doble horario',
  modelo3d: {
    forma: 'jaguar',
    firma: 'JAGUAR',
    metal: 'acero',
    // En la variante jaguar estos campos no se usan: la pieza trae los propios
    esfera: 'negra-tres-contadores',
    bisel: 'liso',
    correa: 'cuero',
    movimiento: 'cuarzo',
  },
  piezas: {
    cristal: { nombre: 'Cristal', resumen: 'Cubre la esfera y las dos ventanas: la del segundo horario y la de la fecha.', material: 'A confirmar' },
    bisel: { nombre: 'Bisel pulido', resumen: 'Aro de acero que enmarca la esfera negra.', material: 'Acero pulido' },
    esfera: { nombre: 'Esfera negra Dual Time', resumen: 'Trama geométrica, numerales 12, 9 y 6 luminiscentes, fecha a las 3 y ventana curva abajo con el segundo horario.', material: 'Negra texturada, numerales con lumen' },
    movimiento: { nombre: 'Calibre suizo Dual Time', resumen: 'Se abre en capas: discos de fecha y de 24 horas, platina, rodaje, circuito con bobina y pila.', material: 'Platina cepillada, latón y cobre' },
    corona: { nombre: 'Corona con felino', resumen: 'El jaguar sobre fondo claro y borde estriado para el agarre.', material: 'Acero' },
    caja: { nombre: 'Caja y tapa grabada', resumen: 'Acero pulido y cepillado. Atrás: SWISS MADE, J628 y WATER RESISTANT 50M.', material: 'Acero inoxidable' },
    brazalete: { nombre: 'Correa de cuero', resumen: 'Cuero negro con costuras blancas y hebilla de acero.', material: 'Cuero' },
  },
  resumen:
    'Pieza suiza J628 de estilo deportivo elegante con esfera negra texturada, función Dual Time con ventana inferior curva, numerales 12, 9 y 6 luminiscentes, correa de cuero con pespunte blanco y estuche original.',
  historia: [
    'Pieza suiza de estilo deportivo elegante, con esfera negra texturada y numerales 12, 9 y 6 luminiscentes.',
    'Su función Dual Time muestra un segundo horario en la ventana curva inferior, además de la fecha a las 3.',
    'Viene con correa de cuero de pespunte blanco y su estuche original.',
  ],
  estado: '',
  // TODO: reemplazar por la imagen de catálogo definitiva (vertical 3:4) → public/watches/jaguar-j628/catalogo.jpg
  catalogImage: { ...principal, foco: '50% 78%' },
  // TODO: reemplazar por el banner definitivo (horizontal 16:9) → public/watches/jaguar-j628/banner.jpg
  banner: { ...principal, foco: '50% 78%' },
  catalogoEnFicha: true,
  fotos: [principal],
  realPhotos: [
    { ...principal, foco: '50% 78%' },
    foto('esfera', 'Esfera negra con trama geométrica, DUAL TIME y ventana curva'),
    foto('esfera-estuche', 'Detalle de la esfera con el reloj en el estuche'),
    foto('corona', 'Corona estriada con el felino de Jaguar'),
    foto('tapa-trasera', 'Tapa trasera: SWISS MADE, J628 y WATER RESISTANT 50M'),
    foto('correa-firma', 'Correa de cuero negro con la firma grabada'),
    foto('correa-artesanal', 'Reverso de la correa de cuero'),
    foto('estuche', 'Estuche original Jaguar'),
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Movimiento',
      texto: 'Calibre suizo con doble horario. En el 3D, la ventana curva muestra la hora real de Suiza en escala de 24 horas.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo suizo' },
        { etiqueta: 'Funciones', valor: 'Dual Time y fecha a las 3' },
        { etiqueta: 'Calibre exacto', valor: 'A confirmar' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja y tapa',
      texto: 'Acero pulido y cepillado, con corona estriada y felino. Tapa grabada: «SWISS MADE», «J628», «WATER RESISTANT 50M» y «STAINLESS STEEL».',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable' },
        { etiqueta: 'Hermeticidad', valor: '50 metros' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y correa',
      texto: 'Esfera negra con trama geométrica y realce minutero, logo a las 12 y numerales con lumen. Correa de cuero negro con costuras blancas.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Negra, trama geométrica' },
        { etiqueta: 'Correa', valor: 'Cuero negro, pespunte blanco' },
        { etiqueta: 'Estuche', valor: 'Original' },
      ],
    },
  ],
};
