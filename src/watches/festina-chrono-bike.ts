import type { WatchData } from './types';

/**
 * Festina Chrono Bike, cronógrafo de acero de 10 ATM (referencia F16774 visible en el cierre).
 * Ficha armada con lo que se ve en las fotos. Año, diámetro, calibre exacto y estado:
 * confirmalos con la pieza en el taller.
 * 3D propio (`forma: 'festina'`, src/three/festina/) con la firma real en esfera, tapa y cierre.
 */
const DIR = '/relojes/festina-chrono-bike';

export const festinaChronoBike: WatchData = {
  slug: 'festina-chrono-bike',
  marca: 'Festina',
  modelo: 'Chrono Bike Cronógrafo Acero (10 ATM)',
  referencia: 'F16774',
  origen: { pais: 'A confirmar', bandera: null },
  categoria: 'Cronógrafo deportivo de cuarzo',
  modelo3d: {
    forma: 'festina',
    firma: 'FESTINA',
    metal: 'acero',
    // En la variante festina estos campos no se usan: esfera, bisel, brazalete y calibre son los propios
    esfera: 'negra-tres-contadores',
    bisel: 'liso',
    correa: 'brazalete',
    movimiento: 'cuarzo',
    pulsadores: 'redondos',
    fondo: 'cerrado',
    guardacorona: true,
    cierreGrabado: 'FESTINA · REGISTERED MODEL · F16774',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal mineral',
      resumen: 'Plano y endurecido, con borde biselado: cubre la esfera sin deformar las tres subesferas.',
      material: 'Cristal mineral endurecido',
    },
    bisel: {
      nombre: 'Bisel de acero con topes',
      resumen:
        'Aro ancho de acero cepillado con 05, 15, 25, 35, 45 y 55 grabados, topes negros a las 12 y a las 6 y tornillos de cabeza redondeada en las esquinas.',
      material: 'Acero inoxidable cepillado y pulido',
    },
    esfera: {
      nombre: 'Esfera grafito y tres subesferas',
      resumen:
        'Gris antracita con anillo graduado exterior, FESTINA con su escudo y «CHRONO BIKE», índices aplicados con relleno luminoso (doble a las 12) y tres subesferas con aro negro: dos de cronógrafo y la de las 6 con el fechador.',
      material: 'Esfera multicapa · índices aplicados · agujas luminosas',
    },
    movimiento: {
      nombre: 'Calibre de cuarzo cronógrafo',
      resumen:
        'Al despiezar se abre en capas: calendario, platina, tren de engranajes con los motores paso a paso del cronógrafo, circuito con cristal de cuarzo y bobina de cobre, y la pila con su fleje y tornillos.',
      material: 'Platina graneada, ruedas de latón, bobina de cobre',
    },
    corona: {
      nombre: 'Corona y pulsadores',
      resumen:
        'Corona estriada con aro oscuro y emblema a las 3, y dos pulsadores del cronógrafo de buen tamaño, acanalados en negro, a las 2 y a las 4.',
      material: 'Acero con inserciones negras acanaladas',
    },
    caja: {
      nombre: 'Caja maciza y tapa roscada',
      resumen:
        'Acero cepillado y pulido con guardas laterales acanaladas. Atrás, tapa roscada con «10 ATM / 10 BAR», «REGISTERED MODEL» y «ALL STAINLESS STEEL» sobre una trama de engranaje.',
      material: 'Acero inoxidable · 10 ATM',
    },
    brazalete: {
      nombre: 'Brazalete con rodillos de malla',
      resumen:
        'Placas de acero cepillado y rodillos de malla metálica trenzada entre rieles laterales. Cierre desplegable con «FESTINA» y, por dentro, «STAINLESS STEEL · REGISTERED MODEL · F16774».',
      material: 'Acero inoxidable cepillado y malla',
    },
  },
  resumen: 'Cronógrafo deportivo de inspiración ciclista, de caja maciza y brazalete de acero con tramos de malla.',
  historia: [
    'Cronógrafo deportivo de inspiración ciclista de la línea Chrono Bike de Festina, reconocido por su caja maciza con guardas acanaladas y los pulsadores sobredimensionados en negro.',
    'El brazalete de acero combina placas cepilladas con rodillos de malla metálica.',
    'Suma una esfera gris grafito multicapa con tres subesferas, fechador a las 6 y hermeticidad de 10 ATM.',
  ],
  estado: '',
  catalogImage: {
    src: `${DIR}/catalogo.jpg`,
    alt: 'Festina Chrono Bike de frente sobre fondo negro: esfera grafito con tres subesferas y brazalete con tramos de malla',
    ancho: 864,
    alto: 1152,
  },
  banner: {
    src: `${DIR}/banner.jpg`,
    alt: 'Festina Chrono Bike sobre piedra oscura, con el brazalete de malla y el cierre desplegable a la vista',
    ancho: 1344,
    alto: 756,
  },
  fotos: [{ src: `${DIR}/catalogo.jpg`, alt: 'Festina Chrono Bike de frente', ancho: 864, alto: 1152 }],
  realPhotos: [
    { src: `${DIR}/real-soporte.jpg`, alt: 'Festina Chrono Bike sobre un cojín negro: bisel numerado, pulsadores acanalados y brazalete de malla', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-angulo.jpg`, alt: 'Detalle en diagonal: corona con emblema, pulsadores negros y guardas de la caja', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-cierre.jpg`, alt: 'Cierre desplegable con FESTINA y el grabado interior STAINLESS STEEL REGISTERED MODEL F16774', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'linea',
      titulo: 'Modelo y línea',
      texto: 'Festina Chrono Bike. La referencia F16774 se lee grabada en el cierre. Año y origen: a confirmar con la pieza.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Marca', valor: 'Festina' },
        { etiqueta: 'Línea', valor: 'Chrono Bike' },
        { etiqueta: 'Referencia', valor: 'F16774 (visible en el cierre)' },
        { etiqueta: 'Época', valor: 'A confirmar' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Movimiento y mecanismo',
      texto:
        'Cuarzo cronógrafo con tres subesferas, aguja central de cronógrafo y fechador a las 6. En el 3D se despieza en capas: calendario, platina, tren de engranajes con motores paso a paso, circuito con bobina y cristal de cuarzo, y la pila.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo cronógrafo' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundos, cronógrafo y fecha' },
        { etiqueta: 'Fecha', valor: 'A las 6' },
        { etiqueta: 'Calibre exacto', valor: 'A confirmar' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja, bisel y pulsadores',
      texto:
        'Caja de acero inoxidable cepillado y pulido con guardas laterales acanaladas, corona estriada con emblema a las 3, pulsadores a las 2 y a las 4, bisel con 05 a 55 y cristal mineral endurecido.',
      pieza: 'bisel',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable' },
        { etiqueta: 'Cristal', valor: 'Mineral endurecido' },
        { etiqueta: 'Bisel', valor: 'Fijo, 05 a 55 grabados' },
        { etiqueta: 'Hermeticidad', valor: '10 ATM / 10 BAR' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto:
        'Esfera gris antracita con anillo graduado, FESTINA con escudo y «CHRONO BIKE», índices aplicados con luminiscencia y tres subesferas con aro negro. Agujas de espada con relleno luminoso y aguja central de cronógrafo.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Gris antracita' },
        { etiqueta: 'Subesferas', valor: 'Cronógrafo (9 y 3) · fecha (6)' },
        { etiqueta: 'Índices', valor: 'Aplicados, con luminiscencia' },
      ],
    },
    {
      id: 'tapa',
      titulo: 'Tapa trasera y brazalete',
      texto:
        'Tapa roscada con «10 ATM / 10 BAR», «REGISTERED MODEL» y «ALL STAINLESS STEEL». Brazalete articulado con rodillos de malla y cierre desplegable firmado FESTINA.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Tapa', valor: 'Roscada, acero grabado' },
        { etiqueta: 'Brazalete', valor: 'Acero con rodillos de malla' },
        { etiqueta: 'Cierre', valor: 'Desplegable, grabado FESTINA' },
      ],
    },
  ],
};
