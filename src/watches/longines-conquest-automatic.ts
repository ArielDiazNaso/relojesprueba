import type { WatchData, WatchPhoto } from './types';

/**
 * Longines Conquest Automatic, serie 17510784 (grabada en la tapa). Datos del dueño y de sus fotos.
 * Calibre, diámetro, cristal, año y estado: a confirmar con la pieza en el taller.
 * 3D propio: `forma: 'longines'` (src/three/longines/).
 */
const DIR = '/watches/longines-conquest-automatic';
const foto = (archivo: string, alt: string): WatchPhoto => ({ src: `${DIR}/${archivo}.jpg`, alt, ancho: 756, alto: 1344 });

const principal = foto('en-estuche', 'Longines Conquest Automatic en su estuche rojo original: caja tonneau y brazalete integrado');

export const longinesConquestAutomatic: WatchData = {
  slug: 'longines-conquest-automatic',
  marca: 'Longines',
  modelo: 'Conquest Automatic Vintage (Estuche Original)',
  origen: { pais: 'Suiza · Swiss Made', bandera: 'CH' },
  categoria: 'Automático con fecha',
  modelo3d: {
    forma: 'longines',
    firma: 'LONGINES',
    metal: 'acero',
    // En la variante longines estos campos no se usan: la pieza trae los propios
    esfera: 'azul-tres-agujas',
    bisel: 'liso',
    correa: 'brazalete',
    movimiento: 'automatico',
    pulsadores: 'ninguno',
    fondo: 'cerrado',
  },
  piezas: {
    cristal: { nombre: 'Cristal', resumen: 'Levemente abombado, acompaña el perfil de la caja.', material: 'A confirmar' },
    bisel: { nombre: 'Aro pulido', resumen: 'Filete fino de acero que separa la esfera del cepillado radial.', material: 'Acero pulido' },
    esfera: { nombre: 'Esfera plateada', resumen: 'Cepillado vertical, logo aplicado con reloj de arena alado, índices y agujas bastón con filete negro y fecha a las 3.', material: 'Plateada, índices aplicados' },
    movimiento: { nombre: 'Calibre automático', resumen: 'Se abre en capas: fecha, platina, barrilete y tren de ruedas, puentes con volante y espiral, y la masa oscilante grabada.', material: 'Latón dorado, acero y rubíes' },
    corona: { nombre: 'Corona firmada', resumen: 'Estriada, con LONGINES y el reloj de arena alado.', material: 'Acero' },
    caja: { nombre: 'Caja tonneau y tapa', resumen: 'Cepillado radial en el frente. Atrás: STAINLESS STEEL y la serie 17510784.', material: 'Acero inoxidable' },
    brazalete: { nombre: 'Brazalete integrado', resumen: 'Nace de la caja y cierra con el emblema alado en relieve.', material: 'Acero, cierre desplegable' },
  },
  resumen:
    'Clásico suizo automático de estética setentosa con caja tonneau cepillada radial, esfera plateada con cepillado vertical, fechador a las 3, brazalete con cierre alado Longines y estuche original rojo.',
  historia: [
    'Clásico suizo automático de estética setentosa, con caja tonneau de cepillado radial y brazalete integrado.',
    'Esfera plateada con cepillado vertical, logo aplicado, índices bastón y fechador enmarcado a las 3.',
    'Conserva el cierre con el emblema alado y su estuche rojo original.',
  ],
  estado: '',
  // TODO: reemplazar por la imagen de catálogo definitiva (vertical 3:4) → public/watches/longines-conquest-automatic/catalogo.jpg
  catalogImage: { ...principal, foco: '50% 75%' },
  // TODO: reemplazar por el banner definitivo (horizontal 16:9) → public/watches/longines-conquest-automatic/banner.jpg
  banner: { ...principal, foco: '50% 75%' },
  catalogoEnFicha: true,
  fotos: [principal],
  realPhotos: [
    { ...principal, foco: '50% 75%' },
    foto('esfera', 'Esfera plateada con cepillado vertical, índices bastón y fecha'),
    foto('corona', 'Corona estriada con LONGINES y el reloj de arena alado'),
    foto('cierre', 'Cierre desplegable con el emblema alado en relieve'),
    foto('tapa-trasera', 'Tapa trasera: STAINLESS STEEL y serie 17510784'),
    foto('estuche-papeles', 'Estuche rojo original con papeles'),
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Movimiento',
      texto: 'Automático suizo con fecha a las 3. En el 3D se ven la masa oscilante, los puentes, el barrilete, el tren dorado y el volante con su espiral.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Automático suizo' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundos y fecha' },
        { etiqueta: 'Calibre exacto', valor: 'A confirmar' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja y tapa',
      texto: 'Caja tonneau de acero con cepillado radial y corona firmada. Tapa grabada: «STAINLESS STEEL» y la serie.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Tonneau, acero inoxidable' },
        { etiqueta: 'Serie', valor: '17510784' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y brazalete',
      texto: 'Esfera plateada con logo LONGINES aplicado, «Conquest automatic», índices y agujas bastón con detalle negro. Brazalete integrado con cierre alado.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Plateada, cepillado vertical' },
        { etiqueta: 'Brazalete', valor: 'Acero integrado, cierre alado' },
        { etiqueta: 'Estuche', valor: 'Original, rojo' },
      ],
    },
  ],
};
