import type { WatchData } from './types';

/**
 * Citizen Chronograph Tonneau de acero con acentos dorados, 10 bar, con estuche y documentación.
 * Ficha armada con lo que se ve en las fotos. Año, diámetro, calibre exacto y estado:
 * confirmalos con la pieza en el taller.
 * 3D propio (`forma: 'citizenTonneau'`, src/three/citizenTonneau/) con la firma real en esfera, tapa y cierre.
 */
const DIR = '/relojes/citizen-chronograph-tonneau';

export const citizenChronographTonneau: WatchData = {
  slug: 'citizen-chronograph-tonneau',
  marca: 'Citizen',
  modelo: 'Chronograph Tonneau Acero & Dorado (W.R. 10 Bar)',
  referencia: 'F560-S115766-Y',
  origen: { pais: 'Japón · Japan Movt', bandera: 'JP' },
  categoria: 'Cronógrafo de cuarzo de caja barril',
  modelo3d: {
    forma: 'citizenTonneau',
    firma: 'CITIZEN',
    metal: 'acero',
    // En la variante citizenTonneau estos campos no se usan: caja, esfera, brazalete y calibre son los propios
    esfera: 'negra-tres-contadores',
    bisel: 'liso',
    correa: 'brazalete',
    movimiento: 'cuarzo',
    pulsadores: 'redondos',
    fondo: 'cerrado',
    cierreGrabado: 'CITIZEN',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal abombado',
      resumen: 'Domo suave que sigue la silueta de barril de la caja y deja pasar los reflejos sin deformar la esfera.',
      material: 'A confirmar',
    },
    bisel: {
      nombre: 'Marco pulido de barril',
      resumen: 'Aro pulido con facetas que enmarca la esfera y contrasta con el cepillado de la caja.',
      material: 'Acero inoxidable pulido',
    },
    esfera: {
      nombre: 'Esfera grafito con acentos dorados',
      resumen:
        'Gris antracita multicapa con banda negra a la derecha y números dorados 05, 10, 15 y 20. Dos subesferas con aro dorado grueso, indicador vertical de días MON a SUN, fechador enmarcado y CITIZEN en dorado.',
      material: 'Esfera multicapa · acentos dorados · agujas con lumen',
    },
    movimiento: {
      nombre: 'Calibre de cuarzo cronógrafo',
      resumen:
        'Al despiezar se abre en capas: calendario, platina, tren de engranajes con los motores paso a paso del cronógrafo, circuito con cristal de cuarzo y bobina, y la pila con su fleje y tornillos.',
      material: 'Platina graneada, ruedas de latón, bobina de cobre',
    },
    corona: {
      nombre: 'Corona y pulsadores',
      resumen: 'Corona moleteada a las 3 flanqueada por dos pulsadores de cronógrafo, a las 2 y a las 4.',
      material: 'Acero inoxidable',
    },
    caja: {
      nombre: 'Caja de barril y tapa',
      resumen:
        'Acero cepillado con facetas y aristas pulidas, en forma de tonneau. Atrás, tapa de acero con las leyendas de Citizen, resistencia al agua de 10 bar y calibre japonés.',
      material: 'Acero inoxidable · 10 bar',
    },
    brazalete: {
      nombre: 'Brazalete integrado',
      resumen:
        'Eslabones centrales anchos de acero cepillado con laterales pulidos, que nacen directamente de la caja. Cierre desplegable grabado CITIZEN.',
      material: 'Acero inoxidable cepillado y pulido',
    },
  },
  resumen: 'Cronógrafo de caja barril con acentos dorados, indicador de días, fechador y brazalete integrado, con estuche y documentación.',
  historia: [
    'Cronógrafo deportivo de caja tonneau (barril) de Citizen, de estética contemporánea y con contrastes dorados.',
    'Combina una esfera gris grafito multicapa con subesferas de cronógrafo, indicador vertical de días de la semana, fechador y hermeticidad de 10 bar.',
    'Se conserva con su estuche, la garantía internacional y el folleto de instrucciones.',
  ],
  estado: '',
  catalogImage: {
    src: `${DIR}/catalogo.jpg`,
    alt: 'Citizen Chronograph Tonneau de frente sobre fondo negro: caja de barril, esfera grafito con acentos dorados y brazalete integrado',
    ancho: 863,
    alto: 1152,
  },
  banner: {
    src: `${DIR}/banner.jpg`,
    alt: 'Citizen relojes: el cronógrafo tonneau sobre piedra oscura junto a su estuche, la garantía internacional y el manual',
    ancho: 1344,
    alto: 756,
  },
  fotos: [{ src: `${DIR}/catalogo.jpg`, alt: 'Citizen Chronograph Tonneau de frente', ancho: 863, alto: 1152 }],
  realPhotos: [
    { src: `${DIR}/real-esfera-caja.jpg`, alt: 'Esfera en detalle dentro del estuche: subesferas con aro dorado, días MON a SUN y fechador', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-en-estuche.jpg`, alt: 'El reloj sobre su almohadilla dentro del estuche', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-angulo.jpg`, alt: 'Citizen en diagonal sobre fondo negro: caja de barril y brazalete cepillado', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-estuche.jpg`, alt: 'Estuche Citizen con la garantía internacional y el manual de instrucciones', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-cierre.jpg`, alt: 'Cierre desplegable grabado CITIZEN', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'linea',
      titulo: 'Marca y referencias',
      texto:
        'Citizen Chronograph Tonneau. La esfera lleva la referencia F560-S115766-Y y el manual indica Model No. AN0* / Cal. 051*-0540-0560. Año y calibre exacto: a confirmar con la pieza.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Marca', valor: 'Citizen' },
        { etiqueta: 'Referencia en esfera', valor: 'F560-S115766-Y' },
        { etiqueta: 'Manual', valor: 'Model No. AN0* / Cal. 051*-0540-0560' },
        { etiqueta: 'Origen', valor: 'Japón (Japan Movt)' },
        { etiqueta: 'Época', valor: 'A confirmar' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Movimiento y mecanismo',
      texto:
        'Calibre de cuarzo japonés con cronógrafo, indicador de día de la semana y fecha. En el 3D se despieza en capas: calendario, platina, tren de engranajes con motores paso a paso, circuito con bobina y cristal de cuarzo, y la pila.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo cronógrafo (Japan Movt)' },
        { etiqueta: 'Funciones', valor: 'Cronógrafo, día de la semana y fecha' },
        { etiqueta: 'Calibre exacto', valor: 'A confirmar' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja, corona y hermeticidad',
      texto:
        'Caja de barril de acero inoxidable cepillado con aristas pulidas, corona moleteada a las 3 y dos pulsadores de cronógrafo. Resistencia al agua de 10 bar.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable, tonneau' },
        { etiqueta: 'Hermeticidad', valor: 'W.R. 10 bar' },
        { etiqueta: 'Cristal', valor: 'A confirmar' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y complicaciones',
      texto:
        'Esfera gris antracita multicapa con acentos dorados, números 05, 10, 15 y 20, CITIZEN en dorado, «CHRONOGRAPH» y «W.R. 10 bar», subesferas de cronógrafo y segundos, escala vertical MON–SUN a la derecha y fechador enmarcado.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Gris antracita con acentos dorados' },
        { etiqueta: 'Subesferas', valor: 'Cronógrafo y segundos' },
        { etiqueta: 'Día', valor: 'Indicador vertical MON–SUN' },
        { etiqueta: 'Fecha', valor: 'Ventana enmarcada' },
      ],
    },
    {
      id: 'brazalete',
      titulo: 'Brazalete y dotación',
      texto:
        'Brazalete integrado de acero cepillado con eslabones centrales anchos y cierre desplegable grabado CITIZEN. Incluye estuche, garantía internacional y folleto de instrucciones.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Brazalete', valor: 'Integrado, acero cepillado' },
        { etiqueta: 'Cierre', valor: 'Desplegable, grabado CITIZEN' },
        { etiqueta: 'Incluye', valor: 'Estuche, garantía internacional y manual' },
      ],
    },
  ],
};
