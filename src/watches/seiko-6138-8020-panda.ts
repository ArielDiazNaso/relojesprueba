import type { WatchData } from './types';

/**
 * Seiko Chronograph Automatic "Panda", Ref. 6138-8020, años setenta. Esfera 6138-8040T (Suwa Seikosha).
 * Ficha e historia según lo que pasó la tienda. Diámetro, año exacto, serial y estado: confirmalos con la pieza.
 *
 * 3D: `forma: 'panda'` (src/three/panda/): caja de cubierta cepillada, esfera plateada de cepillado vertical
 * con contadores azul-negro a las 12 y a las 6, calibre 6138B en cuatro capas y brazalete de tres eslabones
 * con cierre firmado. Con `firma: 'SEIKO'` (pedido del dueño) la marca va en esfera, rotor, tapa y cierre.
 */
const DIR = '/watches';

export const seiko61388020Panda: WatchData = {
  slug: 'seiko-6138-8020-panda',
  marca: 'Seiko',
  modelo: "Chronograph Automatic 'Panda'",
  referencia: '6138-8020 · Años 70',
  origen: { pais: 'Japón · Suwa Seikosha', bandera: 'JP' },
  categoria: 'Cronógrafo automático de colección',
  modelo3d: {
    forma: 'panda',
    firma: 'SEIKO',
    metal: 'acero',
    esfera: 'clara-dos-contadores',
    bisel: 'liso',
    correa: 'brazalete',
    movimiento: 'automatico',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal elevado',
      resumen: 'Cristal abombado que sobresale del bisel fino y deja leer la esfera desde cualquier ángulo.',
      material: 'Cristal elevado · bisel metálico fino',
    },
    bisel: {
      nombre: 'Bisel fino y taquímetro interno',
      resumen: 'Aro pulido y angosto alrededor del cristal. Por dentro, un anillo negro inclinado con la escala TACHYMETER de 60 a 500.',
      material: 'Acero pulido · anillo negro',
    },
    esfera: {
      nombre: 'Esfera «Panda» bicompax vertical',
      resumen:
        'Plata de cepillado vertical con dos contadores hundidos azul-negro: 12 horas arriba y 30 minutos abajo. Firma aplicada a las 9, día y fecha a las 3 y trotadora con punta naranja.',
      material: 'Plata cepillada · contadores azul-negro mate',
    },
    movimiento: {
      nombre: 'Calibre 6138B: rueda de pilares y embrague vertical',
      resumen:
        'La rueda de pilares ordena arranque, parada y puesta a cero; el embrague vertical acopla el cronógrafo sin saltos de la trotadora. Carga automática Magic Lever y remonte manual.',
      material: '21 rubíes · 21.600 alt/h',
    },
    corona: {
      nombre: 'Corona y pulsadores bomba',
      resumen: 'Corona estriada a las 3. Pulsadores cilíndricos pulidos: a las 2 arranca y frena, a las 4 vuelve a cero.',
      material: 'Acero inoxidable pulido',
    },
    caja: {
      nombre: 'Caja de acero y tapa roscada',
      resumen: 'Cubierta superior satinada y flancos pulidos. La tapa roscada de acero lleva muescas periféricas para la llave.',
      material: 'Acero inoxidable',
    },
    brazalete: {
      nombre: 'Brazalete de 3 eslabones firmado',
      resumen: 'Acero cepillado de tres eslabones, original, con cierre desplegable que lleva SEIKO en relieve.',
      material: 'Acero cepillado · cierre desplegable',
    },
  },
  resumen: "El cronógrafo «Panda» de los setenta: esfera plateada con contadores azul-negro y calibre automático 6138B de rueda de pilares.",
  historia: [
    'Uno de los cronógrafos japoneses más codiciados de los años 70, apodado «Panda» por su esfera plateada de cepillado vertical con doble registro oscuro a las 12 y a las 6.',
    'Impulsado por el calibre automático Seiko 6138B de 21 rubíes con rueda de pilares, embrague vertical y remonte manual, combina precisión mecánica con elegancia deportiva.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/seiko-6138-8020-panda/catalogo.jpg', alt: 'Seiko Chronograph Automatic Panda de frente: esfera plateada, contadores azules y brazalete de acero', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/seiko-6138-8020-panda/banner.jpg', alt: 'Seiko Automatic Chronograph Panda sobre pizarra', ancho: 1536, alto: 1024 },
  fotos: [
    {
      src: `${DIR}/seiko-6138-8020-panda-front.jpg`,
      alt: 'Seiko 6138-8020 «Panda» de frente con su brazalete: esfera plateada, contadores azul-negro a las 12 y a las 6, día y fecha MAR 12 y taquímetro negro',
      ancho: 756,
      alto: 1344,
    },
    {
      src: `${DIR}/seiko-6138-8020-panda-macro.jpg`,
      alt: 'Macro de la esfera del Seiko 6138-8020: cepillado vertical, firma SEIKO aplicada, índices con línea negra y trotadora de punta naranja',
      ancho: 756,
      alto: 1344,
    },
    {
      src: `${DIR}/seiko-6138-8020-panda-back.jpg`,
      alt: 'Vista trasera del Seiko 6138-8020: brazalete de tres eslabones y cierre desplegable con SEIKO en relieve',
      ancho: 756,
      alto: 1344,
    },
  ],
  specs: [
    {
      id: 'referencia',
      titulo: 'Referencia y calibre',
      texto: 'Cronógrafo «Panda» de los años setenta, fabricado por Suwa Seikosha en Japón.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Referencia', valor: '6138-8020 («Panda»)' },
        { etiqueta: 'Esfera', valor: 'Código 6138-8040T' },
        { etiqueta: 'Origen', valor: 'Japón · Suwa Seikosha' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Calibre automático 6138B',
      texto: 'Cronógrafo integrado de doble contador con rueda de pilares y embrague vertical, carga automática Magic Lever y remonte manual desde la corona.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Calibre', valor: 'Seiko 6138B, automático' },
        { etiqueta: 'Rubíes', valor: '21' },
        { etiqueta: 'Frecuencia', valor: '21.600 alt/h' },
        { etiqueta: 'Cronógrafo', valor: 'Rueda de pilares y embrague vertical, 30 minutos y 12 horas' },
        { etiqueta: 'Carga', valor: 'Automática Magic Lever, remonte manual' },
        { etiqueta: 'Calendario', valor: 'Día y fecha bilingüe con pase rápido' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja y pulsadores',
      texto: 'Acero inoxidable con cubierta superior satinada y flancos pulidos, cristal elevado con bisel metálico fino.',
      pieza: 'corona',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable, cepillado arriba y pulido a los lados' },
        { etiqueta: 'Cristal', valor: 'Elevado, con bisel metálico fino' },
        { etiqueta: 'Corona', valor: 'Estriada, a las 3' },
        { etiqueta: 'Pulsadores', valor: 'Cilíndricos tipo bomba, a las 2 y a las 4' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto: 'Plateada de cepillado vertical fino, firmada «SEIKO · CHRONOGRAPH · AUTOMATIC» a las 9, con anillo taquimétrico interno negro.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Plateada, cepillado vertical' },
        { etiqueta: 'Contadores', valor: 'Azul-negro mate, hundidos: 12 horas a las 12 y 30 minutos a las 6' },
        { etiqueta: 'Calendario', valor: 'Día y fecha a las 3 (MAR 12), emblema Suwa' },
        { etiqueta: 'Taquímetro', valor: 'Anillo interno negro, 60–500' },
        { etiqueta: 'Agujas', valor: 'Bastón con línea negra; trotadora central con punta naranja' },
      ],
    },
    {
      id: 'brazalete',
      titulo: 'Brazalete y tapa',
      texto: 'Tapa roscada de acero con muescas periféricas y brazalete original de acero cepillado de tres eslabones.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Tapa', valor: 'Roscada, acero inoxidable' },
        { etiqueta: 'Brazalete', valor: 'Acero cepillado, 3 eslabones' },
        { etiqueta: 'Cierre', valor: 'Desplegable, «SEIKO» en relieve' },
      ],
    },
  ],
};
