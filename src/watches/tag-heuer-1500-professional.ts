import type { WatchData } from './types';

/**
 * TAG Heuer 1500 Series Professional 200 m, ca. años noventa.
 * Ficha armada con lo que pasó el dueño y lo que se ve en sus fotos. Referencia exacta, año,
 * diámetro, calibre exacto y estado: confirmalos con la pieza en el taller.
 * 3D propio (`forma: 'tag1500'`, src/three/tag1500/) con la firma real en esfera, tapa y cierre.
 */
const DIR = '/watches';

export const tagHeuer1500Professional: WatchData = {
  slug: 'tag-heuer-1500-professional',
  marca: 'TAG Heuer',
  modelo: '1500 Series Professional 200m (Años 90)',
  origen: { pais: 'Suiza · Swiss Since 1860 · T Swiss Made T', bandera: 'CH' },
  categoria: 'Reloj de buceo de cuarzo',
  modelo3d: {
    forma: 'tag1500',
    firma: 'TAG HEUER',
    metal: 'acero',
    // En la variante tag1500 estos campos no se usan: esfera, bisel, correa y calibre son los propios
    esfera: 'azul-tres-agujas',
    bisel: 'buceo-metalico',
    correa: 'brazalete',
    movimiento: 'cuarzo',
    pulsadores: 'ninguno',
    fondo: 'cerrado',
    guardacorona: true,
  },
  piezas: {
    cristal: {
      nombre: 'Cristal de zafiro',
      resumen: 'Plano y muy duro: resiste las rayas del uso diario y deja leer la esfera desde cualquier ángulo.',
      material: 'Zafiro sintético',
    },
    bisel: {
      nombre: 'Bisel giratorio de seis pestañas',
      resumen:
        'Aro de acero con seis lengüetas en relieve para girarlo con guantes, escala de minutos 10 a 50 y rombo luminiscente a las 12 para medir el tiempo de inmersión.',
      material: 'Acero cepillado, pestañas pulidas, pista de puntos y triángulos',
    },
    esfera: {
      nombre: 'Esfera crema y agujas Mercedes',
      resumen:
        'Crema con pátina moteada, escudo TAG Heuer verde y rojo aplicado, índices con contorno oscuro y tritio, fecha a las 3 y agujas Mercedes con segundero de punto luminoso.',
      material: 'Índices aplicados · tritio envejecido · fechador enmarcado',
    },
    movimiento: {
      nombre: 'Calibre de cuarzo suizo',
      resumen:
        'Al despiezar se abre en capas: calendario con disco de fechas, platina, tren de engranajes con el motor paso a paso, circuito con cristal de cuarzo y bobina de cobre, y la pila con su fleje y tornillos.',
      material: 'Platina metálica graneada, ruedas de latón, bobina de cobre',
    },
    corona: {
      nombre: 'Corona estriada con protectores',
      resumen: 'A las 3, resguardada por los hombros de la caja. Se tira para poner en hora y corregir la fecha.',
      material: 'Acero, estriado profundo',
    },
    caja: {
      nombre: 'Caja de acero y tapa grabada',
      resumen:
        'Acero cepillado con protectores de corona. Atrás, tapa roscada con el escudo, SWISS SINCE 1860 y la leyenda WATERRESISTANT 200 m. TESTED · STAINLESS STEEL · SWISS MADE · SAPPHIRE CRYSTAL.',
      material: 'Acero inoxidable · tapa roscada · 200 m',
    },
    brazalete: {
      nombre: 'Brazalete de tres filas',
      resumen: 'Eslabones de acero articulados en tres filas, con cierre desplegable grabado.',
      material: 'Acero inoxidable cepillado',
    },
  },
  resumen: 'Buzo suizo de los años noventa: bisel de seis pestañas, esfera crema patinada, agujas Mercedes y brazalete de acero.',
  historia: [
    'Clásico reloj deportivo de buceo suizo de los años 90, de la línea Professional 200 Meters de TAG Heuer.',
    'Combina una caja de acero con bisel de seis pestañas y cristal de zafiro con una esfera crema de pátina sutil.',
    'Agujas tipo Mercedes y firma de tritio en esfera y agujas completan el carácter de herramienta de la época.',
  ],
  estado: '',
  catalogImage: {
    src: `${DIR}/tag-1500-logo.jpg`,
    alt: 'TAG Heuer 1500 Professional 200 m de frente sobre fondo negro: bisel de seis pestañas, esfera crema y brazalete de acero',
    ancho: 768,
    alto: 1024,
  },
  banner: {
    src: `${DIR}/tag-1500-banner.jpg`,
    alt: 'TAG Heuer Professional 200 Meters sobre piedra oscura, con la tapa trasera grabada a la vista',
    ancho: 1024,
    alto: 576,
  },
  fotos: [
    {
      src: `${DIR}/tag-1500-logo.jpg`,
      alt: 'TAG Heuer 1500 Professional 200 m de frente',
      ancho: 768,
      alto: 1024,
    },
  ],
  realPhotos: [
    {
      src: `${DIR}/tag-1500-real-1.jpg`,
      alt: 'TAG Heuer 1500 en ángulo sobre piedra: esfera crema moteada, escudo verde y rojo, fecha a las 3 y bisel 10 a 50',
      ancho: 576,
      alto: 1024,
    },
    {
      src: `${DIR}/tag-1500-real-2.jpg`,
      alt: 'Tapa trasera de acero con el escudo TAG Heuer, SWISS SINCE 1860 y la leyenda WATERRESISTANT 200 m. TESTED',
      ancho: 576,
      alto: 1024,
    },
    {
      src: `${DIR}/tag-1500-real-3.jpg`,
      alt: 'TAG Heuer 1500 en contrapicado sobre fondo oscuro: cristal de zafiro, agujas Mercedes y pestañas del bisel',
      ancho: 576,
      alto: 1024,
    },
  ],
  specs: [
    {
      id: 'linea',
      titulo: 'Línea y época',
      texto: 'TAG Heuer 1500 Series, de la familia Professional 200 Meters, fabricada hacia los años noventa.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Marca', valor: 'TAG Heuer' },
        { etiqueta: 'Línea', valor: '1500 Series · Professional 200 Meters' },
        { etiqueta: 'Época', valor: 'Ca. años 1990' },
        { etiqueta: 'Origen', valor: 'Suiza (Swiss Made)' },
        { etiqueta: 'Referencia', valor: 'A confirmar' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Movimiento y mecanismo',
      texto:
        'Calibre de cuarzo suizo de alta precisión, con fecha de pase rápido a las 3. En el 3D se despieza en capas: disco de fechas, platina, tren de engranajes reductores con el rotor imantado del motor paso a paso, circuito con bobina y cristal de cuarzo, y la pila con su fleje y tornillos.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo suizo' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundos y fecha' },
        { etiqueta: 'Fecha', valor: 'Pase rápido, a las 3' },
        { etiqueta: 'Calibre exacto', valor: 'A confirmar' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja, cristal y bisel',
      texto:
        'Caja de acero inoxidable cepillado con protectores de corona a las 3, cristal de zafiro resistente a las rayas y bisel giratorio de acero con seis pestañas en relieve, escala de minutos 10 a 50 y marcador luminiscente a las 12.',
      pieza: 'bisel',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable cepillado' },
        { etiqueta: 'Cristal', valor: 'Zafiro' },
        { etiqueta: 'Bisel', valor: 'Giratorio, 6 pestañas, 10 a 50' },
        { etiqueta: 'Hermeticidad', valor: '200 metros' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto:
        'Esfera crema con pátina moteada vintage, logo TAG Heuer verde y rojo aplicado a las 12, inscripciones «professional / 200 METERS» y «T SWISS MADE T», índices aplicados con borde oscuro y tritio (rombo a las 12, circulares y alargados), fecha enmarcada a las 3 y agujas Mercedes con segundero central.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Crema con pátina' },
        { etiqueta: 'Índices', valor: 'Aplicados, borde oscuro y tritio' },
        { etiqueta: 'Agujas', valor: 'Mercedes, con segundero central' },
        { etiqueta: 'Luminiscente', valor: 'Tritio (T SWISS MADE T)' },
      ],
    },
    {
      id: 'tapa',
      titulo: 'Tapa trasera y brazalete',
      texto:
        'Tapa roscada de acero con el escudo TAG Heuer al centro, «SWISS SINCE 1860» y el grabado perimetral «WATERRESISTANT 200 m. TESTED · STAINLESS STEEL · SWISS MADE · SAPPHIRE CRYSTAL». Brazalete de acero de tres filas con cierre desplegable.',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Tapa', valor: 'Roscada, acero grabado' },
        { etiqueta: 'Brazalete', valor: 'Acero, tres filas' },
        { etiqueta: 'Cierre', valor: 'Desplegable' },
      ],
    },
  ],
};
