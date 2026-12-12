import type { WatchData } from './types';

/**
 * ATOMIK Super 17 Rubis «Monorail», Swiss Made, de cuerda manual.
 * Ficha armada con lo que se ve en las fotos. Referencia, año, diámetro y calibre exacto:
 * confirmalos con la pieza en el taller.
 * 3D propio (`forma: 'atomik'`, src/three/atomik/) con la firma real en esfera y tapa.
 */
const DIR = '/relojes/atomik-super-monorail';

export const atomikSuperMonorail: WatchData = {
  slug: 'atomik-super-monorail',
  marca: 'ATOMIK',
  modelo: 'Super 17 Rubis — Monorail Swiss Made',
  origen: { pais: 'Suiza · Swiss Made · Monorail', bandera: 'CH' },
  categoria: 'Reloj vintage de cuerda manual',
  modelo3d: {
    forma: 'atomik',
    firma: 'ATOMIK',
    metal: 'acero',
    // En la variante atomik estos campos no se usan: esfera, caja, correa y calibre son los propios
    esfera: 'negra-tres-contadores',
    bisel: 'liso',
    correa: 'cuero',
    movimiento: 'manual',
    pulsadores: 'ninguno',
    fondo: 'cerrado',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal abombado',
      resumen: 'Domo alto que deforma suavemente los reflejos y le da profundidad a la esfera.',
      material: 'Acrílico o mineral (a confirmar)',
    },
    bisel: {
      nombre: 'Bisel pulido',
      resumen: 'Aro ancho de acero pulido que enmarca la esfera, con un escalón hacia el cristal.',
      material: 'Acero pulido',
    },
    esfera: {
      nombre: 'Esfera bordó sunburst',
      resumen:
        'Rojo bordó con rayos radiales y borde oscuro. Lleva ATOMIK con su emblema alado, «INCABLOC», «17 RUBIS», «SUPER», índices facetados con relleno luminoso (doble a las 12) y segundero pequeño en cruz a las 6.',
      material: 'Sunburst bordó · índices aplicados · agujas luminosas',
    },
    movimiento: {
      nombre: 'Calibre manual de 17 rubíes',
      resumen:
        'Cuerda manual con antichoque Incabloc. Al despiezar se abre en capas: aro separador, platina perlada, barrilete y tren de rodaje dorado, puentes con grabados y, arriba, el gallo con el volante y su espiral.',
      material: 'Platina perlada, puentes cepillados, ruedas doradas, rubíes',
    },
    corona: {
      nombre: 'Corona estriada',
      resumen: 'A las 3. Se usa para dar cuerda al calibre y poner la hora.',
      material: 'Acero, estriado',
    },
    caja: {
      nombre: 'Caja redonda y tapa «MONORAIL»',
      resumen:
        'Acero con asas rectas y biseladas. La tapa trasera lleva en relieve la figura de un monorriel, la leyenda «MONORAIL» y «SWISS».',
      material: 'Acero · tapa estampada en relieve',
    },
    brazalete: {
      nombre: 'Correa de piel escamada',
      resumen: 'Piel texturada en tonos ámbar y marrón, con pespunte oscuro y hebilla dorada.',
      material: 'Piel de reptil · hebilla de latón',
    },
  },
  resumen: 'Suizo de cuerda manual con esfera bordó sunburst, Incabloc de 17 rubíes y tapa estampada con un monorriel.',
  historia: [
    'Pieza vintage de fabricación suiza con una estética inspirada en la era del progreso y el transporte moderno: de ahí el monorriel estampado en la tapa.',
    'Se destaca por su esfera sunburst bordó con degradado, el segundero pequeño en cruz a las 6 y el antichoque Incabloc de 17 rubíes.',
    'Viene con una correa de piel escamada ámbar con pespunte oscuro.',
  ],
  estado: '',
  catalogImage: {
    src: `${DIR}/catalogo.jpg`,
    alt: 'ATOMIK Super 17 Rubis de frente sobre fondo negro: esfera bordó sunburst y correa de piel escamada ámbar',
    ancho: 864,
    alto: 1152,
  },
  banner: {
    src: `${DIR}/banner.jpg`,
    alt: 'ATOMIK Swiss Made: el reloj de frente y de espaldas sobre piedra oscura, con la tapa MONORAIL a la vista',
    ancho: 1344,
    alto: 756,
  },
  fotos: [{ src: `${DIR}/catalogo.jpg`, alt: 'ATOMIK Super 17 Rubis de frente', ancho: 864, alto: 1152 }],
  realPhotos: [
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera bordó en detalle: ATOMIK con emblema alado, INCABLOC, 17 RUBIS, SUPER y segundero en cruz', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-fondo.jpg`, alt: 'Tapa trasera con el monorriel en relieve, MONORAIL y SWISS, y la corona a la vista', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'linea',
      titulo: 'Marca y modelo',
      texto: 'ATOMIK Super «Monorail», fabricación suiza. Referencia y época: a confirmar con la pieza.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Marca', valor: 'ATOMIK' },
        { etiqueta: 'Modelo', valor: 'Super · Monorail' },
        { etiqueta: 'Origen', valor: 'Suiza (Swiss Made)' },
        { etiqueta: 'Época', valor: 'A confirmar' },
        { etiqueta: 'Referencia', valor: 'A confirmar' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Movimiento y mecanismo',
      texto:
        'Calibre mecánico suizo de cuerda manual con 17 rubíes y sistema antichoque Incabloc. En el 3D se despieza en capas: aro, platina, barrilete y tren de rodaje dorado, puentes grabados, y arriba el gallo con volante y espiral.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Mecánico, cuerda manual' },
        { etiqueta: 'Rubíes', valor: '17' },
        { etiqueta: 'Antichoque', valor: 'Incabloc' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos y segundero pequeño a las 6' },
        { etiqueta: 'Calibre exacto', valor: 'A confirmar' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja, corona y tapa',
      texto:
        'Caja redonda de acero con asas rectas y biseladas, corona estriada a las 3, cristal abombado y tapa trasera con la figura de un monorriel en relieve, «MONORAIL» y «SWISS».',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero, redonda' },
        { etiqueta: 'Cristal', valor: 'Abombado' },
        { etiqueta: 'Tapa', valor: 'Estampada, relieve «MONORAIL»' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
        { etiqueta: 'Hermeticidad', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto:
        'Esfera sunburst bordó con degradado oscuro al borde, ATOMIK con emblema alado, «INCABLOC», «17 RUBIS», «SUPER» y «SWISS MADE», índices facetados con luminiscencia y agujas luminosas.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Bordó sunburst' },
        { etiqueta: 'Índices', valor: 'Aplicados, doble a las 12' },
        { etiqueta: 'Segundero', valor: 'Pequeño, a las 6' },
      ],
    },
    {
      id: 'correa',
      titulo: 'Correa y hebilla',
      texto: 'Correa de piel texturada con patrón de escamas ámbar y marrón, pespunte oscuro y hebilla dorada.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Correa', valor: 'Piel escamada, ámbar y marrón' },
        { etiqueta: 'Hebilla', valor: 'Dorada / latón' },
      ],
    },
  ],
};
