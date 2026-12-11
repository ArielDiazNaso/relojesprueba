import type { WatchData } from './types';

/**
 * Poljot International Baikal, cronógrafo de cuerda manual con fase lunar ("Made in Germany").
 * Ficha armada con lo que pasó el dueño y lo que se ve en sus tres fotos (esfera, fondo y correa).
 * Diámetro, calibre exacto, año y estado: confirmalos con la pieza en el taller.
 *
 * 3D: `forma: 'baikal'` (src/three/baikal/): esfera plateada guilloché con romanos, contadores a las 9
 * y a las 3, fase lunar con calendario a las 6 y fecha enmarcada; fondo roscado con cristal y leyenda
 * grabada; calibre dorado damasquinado con tornillos azulados y rueda de pilares en cuatro capas;
 * correa de cuero con pespunte claro y el grabado "Richard Marsell" en el reverso.
 */
const DIR = '/watches';
const GRABADO_FONDO = '5 ATM WATER RESISTANT ★ FINE MECHANICS ★ STAINLESS STEEL';

export const poljotBaikal: WatchData = {
  slug: 'poljot-baikal',
  marca: 'Poljot International',
  modelo: 'Baikal Cronógrafo & Fase Lunar (Made in Germany)',
  origen: { pais: 'Alemania · Tradición Poljot International', bandera: 'DE' },
  categoria: 'Cronógrafo mecánico de cuerda manual con fase lunar',
  modelo3d: {
    forma: 'baikal',
    firma: 'POLJOT INTERNATIONAL',
    metal: 'acero',
    // En la variante baikal estos campos no se usan: esfera, correa y calibre son los propios
    esfera: 'clara-dos-contadores',
    bisel: 'liso',
    correa: 'cuero',
    movimiento: 'manual',
    pulsadores: 'redondos',
    fondoTexto: GRABADO_FONDO,
  },
  piezas: {
    cristal: {
      nombre: 'Cristal levemente abombado',
      resumen: 'Cristal de curva suave que deja leer la esfera de costado con reflejos limpios.',
      material: 'Cristal mineral abombado',
    },
    bisel: {
      nombre: 'Bisel pulido',
      resumen: 'Aro fino y redondeado de acero pulido espejo. Sin escala: toda la lectura queda en la esfera.',
      material: 'Acero inoxidable pulido',
    },
    esfera: {
      nombre: 'Esfera Baikal guilloché con fase lunar',
      resumen:
        'Plata con guilloché tejido, escala minutera perimetral y romanos. Firmada POLJOT INTERNATIONAL arriba y BAIKAL · MADE IN GERMANY abajo. Segundero a las 9, 30 minutos del cronógrafo a las 3 y, a las 6, la fase lunar con cielo azul, lunas y estrellas doradas, calendario por aguja roja y ventanilla de fecha.',
      material: 'Plata guilloché · agujas de acero azulado',
    },
    movimiento: {
      nombre: 'Calibre a la vista: puentes dorados y tornillos azulados',
      resumen:
        'Cronógrafo de cuerda manual con rueda de pilares. Puentes dorados damasquinados con biseles pulidos, rubíes engastados y tornillería azulada al calor. Al despiezar se abre en cuatro capas: platina, tren de rodaje, puentes con el volante y mecanismo del cronógrafo.',
      material: 'Dorado damasquinado · rubíes · acero azulado',
    },
    corona: {
      nombre: 'Corona estriada y pulsadores',
      resumen: 'Corona grande acanalada a las 3 para dar cuerda a mano. Pulsadores cilíndricos a las 2 (marcha y parada) y a las 4 (puesta a cero).',
      material: 'Acero inoxidable pulido',
    },
    caja: {
      nombre: 'Caja y fondo transparente 5 ATM',
      resumen: `Acero pulido con asas curvas estilizadas. La tapa roscada lleva un cristal que muestra el calibre y el aro grabado «${GRABADO_FONDO}».`,
      material: 'Acero inoxidable · tapa roscada con cristal',
    },
    brazalete: {
      nombre: 'Correa de cuero marrón',
      resumen: 'Cuero marrón oscuro con pespunte claro en contraste y hebilla de acero pulido. En el reverso, piel natural con el grabado «Richard Marsell».',
      material: 'Cuero · hebilla de acero',
    },
  },
  resumen: 'Cronógrafo de cuerda manual con fase lunar: esfera guilloché con romanos y fondo transparente con el calibre dorado a la vista.',
  historia: [
    'Cronógrafo mecánico de cuerda manual con complicación de fase lunar de la línea Baikal de Poljot International, ensamblado y acabado con estética clásica europea («Made in Germany»).',
    'Su esfera guilloché plateada, con numerales romanos, subesferas simétricas y fase lunar a las 6, se complementa con un fondo transparente que exhibe la maquinaria dorada con tornillos azulados y rueda de pilares.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/poljot-baikal/catalogo.jpg', alt: 'Poljot International Baikal de frente: esfera blanca con números romanos, fase lunar y correa marrón', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/poljot-baikal/banner.jpg', alt: 'Poljot International Baikal Chronograph junto a su fondo con calibre a la vista', ancho: 1344, alto: 756 },
  fotos: [
    {
      src: `${DIR}/poljot-baikal-front.jpg`,
      alt: 'Poljot International Baikal de frente: esfera plateada guilloché con romanos, contadores a las 9 y a las 3, fase lunar a las 6, fecha y correa de cuero marrón',
      ancho: 720,
      alto: 1280,
    },
    {
      src: `${DIR}/poljot-baikal-movement.jpg`,
      alt: 'Fondo transparente del Poljot Baikal: calibre dorado damasquinado, rubíes, tornillos azulados y palancas del cronógrafo, con el aro grabado 5 ATM WATER RESISTANT, FINE MECHANICS, STAINLESS STEEL',
      ancho: 756,
      alto: 1344,
    },
    {
      src: `${DIR}/poljot-baikal-strap.jpg`,
      alt: 'Reverso de la correa de cuero del Poljot Baikal, con pespunte claro, hebilla de acero y el grabado Richard Marsell',
      ancho: 720,
      alto: 1280,
    },
  ],
  specs: [
    {
      id: 'modelo',
      titulo: 'Modelo y firma',
      texto: 'Línea Baikal de Poljot International, con terminación de estética clásica europea.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Marca', valor: 'Poljot International' },
        { etiqueta: 'Modelo', valor: 'Baikal, cronógrafo con fase lunar' },
        { etiqueta: 'Firma', valor: '«Made in Germany»' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Movimiento',
      texto:
        'Calibre mecánico de remonte manual con cronógrafo, rueda de pilares, contador de 30 minutos, segundero continuo y complicación de fase lunar. Acabados dorados con perlage y damasquinado, rubíes engastados y tornillería azulada al calor, visibles a través del fondo de cristal.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Carga', valor: 'Manual, por corona' },
        { etiqueta: 'Cronógrafo', valor: 'Rueda de pilares, 30 minutos' },
        { etiqueta: 'Segundero', valor: 'Continuo, a las 9' },
        { etiqueta: 'Complicación', valor: 'Fase lunar con calendario' },
        { etiqueta: 'Acabados', valor: 'Dorado, perlage y damasquinado; tornillos azulados' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja y resistencia',
      texto: 'Acero inoxidable pulido con asas estilizadas y tapa trasera roscada con cristal transparente.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable pulido' },
        { etiqueta: 'Corona', valor: 'Estriada, pronunciada, a las 3' },
        { etiqueta: 'Pulsadores', valor: 'A las 2 y a las 4' },
        { etiqueta: 'Hermeticidad', valor: '5 ATM' },
        { etiqueta: 'Fondo', valor: `Roscado con cristal, grabado «${GRABADO_FONDO}»` },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y complicaciones',
      texto:
        'Plateada texturizada con guilloché y escala minutera perimetral, numerales romanos, firma «POLJOT INTERNATIONAL» arriba y «BAIKAL / MADE IN GERMANY» abajo.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Plateada guilloché' },
        { etiqueta: 'Índices', valor: 'Numerales romanos' },
        { etiqueta: 'A las 9', valor: 'Segundero continuo' },
        { etiqueta: 'A las 3', valor: 'Minutos del cronógrafo (30)' },
        { etiqueta: 'A las 6', valor: 'Fase lunar con escala numerada y ventanilla de fecha' },
      ],
    },
    {
      id: 'correa',
      titulo: 'Correa',
      texto: 'Cuero marrón oscuro con pespunte contrastante claro y grabado interior «Richard Marsell».',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Correa', valor: 'Cuero marrón oscuro' },
        { etiqueta: 'Pespunte', valor: 'Claro, en contraste' },
        { etiqueta: 'Reverso', valor: 'Grabado «Richard Marsell»' },
        { etiqueta: 'Hebilla', valor: 'Acero pulido' },
      ],
    },
  ],
};
