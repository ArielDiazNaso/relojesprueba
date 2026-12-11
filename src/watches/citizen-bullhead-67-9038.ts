import type { WatchData } from './types';

/**
 * Citizen Chronograph Automatic "Bullhead", Ref. 67-9038, Cal. 8110A, 1971.
 * Ficha e historia según lo que pasó la tienda (caja GN-4-S, serial 11100222). Diámetro y estado: confirmalos con la pieza.
 *
 * 3D: `forma: 'bullhead'` (src/three/bullhead/): caja tonneau con corona y pulsadores bomba arriba,
 * esfera plateada con contadores a las 9 y a las 3, día/fecha apilado a las 6, calibre 8110A en cuatro
 * capas (calendario, base, cronógrafo con rueda de pilares y flyback, rotor) y brazalete de 5 eslabones.
 * Con `firma: 'CITIZEN'` (pedido del dueño) la marca va en esfera, rotor, tapa y cierre.
 */
const DIR = '/watches';

export const citizenBullhead679038: WatchData = {
  slug: 'citizen-bullhead-67-9038',
  marca: 'Citizen',
  modelo: "Chronograph Automatic 'Bullhead'",
  referencia: '67-9038 · Cal. 8110A · 1971',
  origen: { pais: 'Japón · Japan 8110', bandera: 'JP' },
  categoria: 'Cronógrafo automático de colección',
  modelo3d: {
    forma: 'bullhead',
    firma: 'CITIZEN',
    metal: 'acero',
    esfera: 'clara-dos-contadores',
    bisel: 'taquimetrico',
    correa: 'brazalete',
    movimiento: 'automatico',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal abombado',
      resumen: 'Cristal elevado dentro del bisel negro: deja leer el taquímetro y los contadores de costado.',
      material: 'Cristal mineral abombado',
    },
    bisel: {
      nombre: 'Bisel negro y taquímetro inclinado',
      resumen: 'Aro exterior negro brillante con filos pulidos. Por dentro, el anillo inclinado negro con la escala TACHYMETER de 60 a 500 en blanco.',
      material: 'Acero · anillo negro satinado',
    },
    esfera: {
      nombre: 'Esfera plateada con acentos naranja',
      resumen:
        'Plata satinada de alto contraste, firmada CITIZEN · CHRONOGRAPH · AUTOMATIC. Contadores hundidos negros a las 9 (12 horas) y a las 3 (30 minutos), día y fecha apilados a las 6, y trotadora y agujas de contadores en naranja.',
      material: 'Plata satinada · índices aplicados con lumen',
    },
    movimiento: {
      nombre: 'Calibre 8110A: rueda de pilares y flyback',
      resumen:
        'La rueda de pilares ordena arranque, parada y puesta a cero. Con el flyback, un toque al pulsador reinicia la medición sin frenar antes. Volante de alta frecuencia y rotor firmado.',
      material: '23 rubíes · 28.800 alt/h (4 Hz)',
    },
    corona: {
      nombre: 'Disposición «Bullhead»',
      resumen:
        'Corona estriada y dos pulsadores bomba arriba, a las 12, como los cuernos de un toro: de ahí el apodo. Se leen y se accionan sin girar la muñeca.',
      material: 'Acero inoxidable pulido',
    },
    caja: {
      nombre: 'Caja tonneau y tapa roscada',
      resumen: 'Acero cepillado de perfil cojín. La tapa roscada con muescas lleva grabados de fábrica: GN-4-S, 67-9038 y el calibre 8110.',
      material: 'Acero inoxidable cepillado',
    },
    brazalete: {
      nombre: 'Brazalete de 5 eslabones firmado',
      resumen: 'Acero original de cinco eslabones articulados, con cierre desplegable que lleva CITIZEN en relieve.',
      material: 'Acero · cierre desplegable',
    },
  },
  resumen: 'El «Bullhead» de 1971: corona y pulsadores arriba, esfera plateada con acentos naranja y calibre 8110A con flyback.',
  historia: [
    'Icónico cronógrafo automático de 1971, apodado «Bullhead» porque lleva la corona y los pulsadores en la parte de arriba de la caja, como los cuernos de un toro.',
    'Lo mueve el calibre Citizen 8110A de alta frecuencia (28.800 alt/h), con 23 rubíes, rueda de pilares y función flyback. Combina una esfera plateada de alto contraste con detalles en naranja y día y fecha apilados.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/citizen-bullhead-67-9038/catalogo.jpg', alt: 'Citizen Bullhead 67-9038 de frente: caja tonneau de acero con pulsadores arriba, esfera plateada y brazalete', ancho: 864, alto: 1152 },
  fotos: [
    {
      src: `${DIR}/citizen-bullhead-67-9038-front.jpg`,
      alt: 'Citizen Bullhead 67-9038 de frente: corona y pulsadores arriba, esfera plateada, contadores negros a las 9 y a las 3, día y fecha a las 6 y brazalete de acero',
      ancho: 576,
      alto: 1024,
    },
    {
      src: `${DIR}/citizen-bullhead-67-9038-macro.jpg`,
      alt: 'Macro de la esfera del Citizen 8110: firma CITIZEN aplicada, anillo TACHYMETER negro, agujas naranja y 23 JEWELS',
      ancho: 576,
      alto: 1024,
    },
    {
      src: `${DIR}/citizen-bullhead-67-9038-back.jpg`,
      alt: 'Tapa trasera roscada del Citizen 67-9038 con los grabados WATER RESISTANT, CITIZEN, AUTOMATIC, GN-4-S, SSB y 8110',
      ancho: 576,
      alto: 1024,
    },
    {
      src: `${DIR}/citizen-bullhead-67-9038-bracelet.jpg`,
      alt: 'Brazalete de acero de cinco eslabones del Citizen Bullhead con el cierre desplegable firmado CITIZEN',
      ancho: 576,
      alto: 1024,
    },
  ],
  specs: [
    {
      id: 'referencia',
      titulo: 'Referencia y año',
      texto: 'Cronógrafo «Bullhead» fabricado por Citizen en Japón en 1971.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Referencia', valor: '67-9038 («Bullhead»)' },
        { etiqueta: 'Serial', valor: '11100222 (1971)' },
        { etiqueta: 'Caja', valor: 'GN-4-S · 4-901037 TA · [8110] · SSB' },
        { etiqueta: 'Origen', valor: 'Japón (Japan 8110)' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Calibre automático 8110A',
      texto: 'Cronógrafo integrado con rueda de pilares y función flyback, carga automática, remonte manual por corona y doble calendario de día y fecha.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Calibre', valor: 'Citizen 8110A, automático' },
        { etiqueta: 'Rubíes', valor: '23' },
        { etiqueta: 'Frecuencia', valor: '28.800 alt/h (4 Hz)' },
        { etiqueta: 'Cronógrafo', valor: 'Rueda de pilares y flyback, 30 minutos y 12 horas' },
        { etiqueta: 'Carga', valor: 'Automática, remonte manual por corona' },
        { etiqueta: 'Calendario', valor: 'Día y fecha' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja y mandos superiores',
      texto: 'Acero inoxidable cepillado de perfil cojín/tonneau, con tapa trasera roscada con muescas y grabados de fábrica.',
      pieza: 'corona',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable cepillado, tonneau' },
        { etiqueta: 'Tapa', valor: 'Roscada, con muescas y grabados' },
        { etiqueta: 'Corona', valor: 'Estriada, central arriba (a las 12)' },
        { etiqueta: 'Pulsadores', valor: 'Dos, cilíndricos tipo bomba, arriba a los lados de la corona' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto: 'Plateada satinada firmada «CITIZEN · CHRONOGRAPH · AUTOMATIC · 23 JEWELS» («JAPAN 8110»), con anillo taquimétrico perimetral negro.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Esfera', valor: 'Plateada satinada' },
        { etiqueta: 'Taquímetro', valor: 'Anillo negro, TACHYMETER 60–500' },
        { etiqueta: 'Contadores', valor: 'Hundidos oscuros: 12 horas a las 9 y 30 minutos a las 3' },
        { etiqueta: 'Calendario', valor: 'Ventana doble de día y fecha a las 6' },
        { etiqueta: 'Agujas', valor: 'Bastón con inserto negro; cronógrafo y contadores en naranja' },
      ],
    },
    {
      id: 'brazalete',
      titulo: 'Brazalete',
      texto: 'Brazalete original de acero inoxidable de cinco eslabones articulados.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Brazalete', valor: 'Acero inoxidable, 5 eslabones' },
        { etiqueta: 'Cierre', valor: 'Desplegable, «CITIZEN» en relieve' },
      ],
    },
  ],
};
