import type { WatchData } from './types';

/**
 * Oris Vintage Dress Watch, Cal. 641, ca. década de 1950.
 * Ficha armada con lo que pasó el dueño y lo que se ve en sus tres fotos. Diámetro y estado:
 * confirmalos con la pieza en el taller. El 3D es una variante propia (`forma: 'oris'`, src/three/oris/).
 */
const DIR = '/watches';

export const orisCal641: WatchData = {
  slug: 'oris-cal641',
  marca: 'Oris',
  modelo: 'Vintage Dress Watch',
  referencia: 'Cal. 641 · Años 50',
  origen: { pais: 'Suiza · Hölstein', bandera: 'CH' },
  categoria: 'Reloj de vestir mecánico de cuerda manual',
  modelo3d: {
    forma: 'oris',
    firma: 'ORIS',
    metal: 'acero',
    // En la variante oris estos campos no se usan: esfera, correa y calibre son los propios
    esfera: 'clara-dos-contadores',
    bisel: 'liso',
    correa: 'cuero',
    movimiento: 'manual',
    pulsadores: 'ninguno',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal plexi abombado',
      resumen: 'Acrílico de cúpula alta, como se usaba en los años cincuenta: al mirarlo de costado curva apenas el borde de la esfera.',
      material: 'Acrílico (plexiglás) abombado',
    },
    bisel: {
      nombre: 'Bisel fino pulido',
      resumen: 'Un aro delgado y redondeado que sujeta el cristal y deja la esfera bien abierta.',
      material: 'Acero pulido espejo',
    },
    esfera: {
      nombre: 'Esfera bitono con segundero en cruz',
      resumen:
        'Centro crema y aro horario plateado separados por 60 puntos dorados en relieve. Arábigos 12-3-6-9, rombos facetados y segundero a las 6 con retícula en cruz.',
      material: 'Firma ORIS aplicada, índices romboidales dorados y agujas dauphine',
    },
    movimiento: {
      nombre: 'Calibre Oris 641',
      resumen:
        'Manufactura de Hölstein, cuerda manual y 7 rubíes. Puentes cepillados con el grabado ORIS WATCH Co SWISS · SEVEN 7 JEWELS · CAL. 641 y raqueta de ajuste fino.',
      material: 'Puentes de níquel cepillado, tren dorado, aro de latón',
    },
    corona: {
      nombre: 'Corona estriada',
      resumen: 'A las 3: se gira para dar cuerda todos los días y se tira para poner en hora.',
      material: 'Acero, estrías profundas',
    },
    caja: {
      nombre: 'Caja de perfil delgado',
      resumen: 'Redonda y fina, con asas rectas largas y facetadas. Atrás, tapa a presión con cepillado circular.',
      material: 'Acero pulido · tapa a presión',
    },
    brazalete: {
      nombre: 'Correa de cuero marrón',
      resumen: 'Cuero genuino color coñac con pespunte claro en los bordes y hebilla clásica pulida.',
      material: 'Cuero marrón genuino',
    },
  },
  resumen: 'Reloj de vestir suizo de los años cincuenta: esfera bitono con puntos dorados, rombos facetados y el calibre manufactura Oris 641.',
  historia: [
    'Elegante reloj de vestir suizo de mediados del siglo XX, fabricado en Hölstein por Oris.',
    'Destaca por su esfera bitono con pista interna de puntos dorados aplicados, índices romboidales facetados y segundero con cruz a las 6.',
    'Lo impulsa el histórico calibre mecánico de cuerda manual Oris Cal. 641.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/oris-cal641/catalogo.jpg', alt: 'Oris Vintage Dress Watch de frente: esfera crema con rombos dorados y correa de cuero marrón', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/oris-cal641/banner.jpg', alt: 'Oris 17 Jewels Swiss Made con el calibre a la vista', ancho: 1344, alto: 756 },
  fotos: [
    {
      src: `${DIR}/oris-cal641-macro.jpg`,
      alt: 'Oris Vintage Dress Watch en macro: esfera bitono crema y plateada, puntos dorados, rombos facetados, números arábigos y segundero en cruz a las 6',
      ancho: 756,
      alto: 1344,
    },
    {
      src: `${DIR}/oris-cal641-front.jpg`,
      alt: 'Oris Vintage Dress Watch en ángulo: caja de acero pulido de asas largas, cristal abombado y correa de cuero marrón con pespunte',
      ancho: 756,
      alto: 1344,
    },
    {
      src: `${DIR}/oris-cal641-movement.jpg`,
      alt: 'Calibre Oris 641 con la tapa abierta: puentes cepillados grabados ORIS WATCH Co SWISS, volante con rubí y aro de latón',
      ancho: 900,
      alto: 1600,
    },
  ],
  specs: [
    {
      id: 'marca',
      titulo: 'Oris Watch Co., Hölstein',
      texto: 'Pieza de la manufactura suiza Oris, fundada en Hölstein, de mediados del siglo XX.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Marca', valor: 'Oris Watch Co. Swiss' },
        { etiqueta: 'Época', valor: 'Ca. década de 1950' },
        { etiqueta: 'Origen', valor: 'Hölstein, Suiza (Swiss Made)' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Calibre Oris 641',
      texto:
        'Calibre mecánico de remonte manual con 7 rubíes, grabado «ORIS WATCH Co SWISS · SEVEN 7 JEWELS · CAL. 641», con el escape tradicional de la manufactura de Hölstein y ajuste micrométrico de raqueta.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Calibre', valor: 'Oris Cal. 641' },
        { etiqueta: 'Carga', valor: 'Manual' },
        { etiqueta: 'Rubíes', valor: '7' },
        { etiqueta: 'Regulación', valor: 'Raqueta con ajuste micrométrico' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos y segundero a las 6' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja clásica y cristal plexi',
      texto:
        'Caja redonda de perfil delgado con asas rectas facetadas en acabado pulido, bisel fino, cristal acrílico abombado y corona estriada a las 3.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero pulido, perfil delgado' },
        { etiqueta: 'Cristal', valor: 'Acrílico abombado (plexi)' },
        { etiqueta: 'Corona', valor: 'Estriada, a las 3' },
        { etiqueta: 'Tapa', valor: 'A presión, cepillado circular' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera bitono y agujas doradas',
      texto:
        'Bitono crema y plata satinada separada por un anillo de puntos dorados en relieve. Logo ORIS dorado aplicado, arábigos en relieve a las 12, 3, 6 y 9 alternados con rombos facetados, firma SWISS MADE y segundero a las 6 con retícula en cruz.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Crema al centro, plata satinada al borde' },
        { etiqueta: 'Índices', valor: 'Arábigos 12-3-6-9 y rombos facetados' },
        { etiqueta: 'Segundero', valor: 'A las 6, retícula en cruz' },
        { etiqueta: 'Agujas', valor: 'Doradas tipo dauphine / lanza' },
      ],
    },
    {
      id: 'correa',
      titulo: 'Correa de cuero marrón',
      texto: 'Cuero marrón genuino con pespuntes laterales y hebilla metálica clásica.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Material', valor: 'Cuero marrón genuino' },
        { etiqueta: 'Cierre', valor: 'Hebilla metálica clásica' },
      ],
    },
  ],
};
