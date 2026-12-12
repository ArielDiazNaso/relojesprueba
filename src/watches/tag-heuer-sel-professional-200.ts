import type { WatchData } from './types';

/**
 * TAG Heuer S/el (Sports/Elegance) Professional 200 m bitono, ca. años noventa.
 * Ficha armada con lo que se ve en las fotos. Referencia, año, diámetro y calibre exacto:
 * confirmalos con la pieza en el taller.
 * 3D propio (`forma: 'tagsel'`, src/three/tagsel/) con la firma real en esfera, tapa y cierre.
 */
const DIR = '/relojes/tag-heuer-sel-professional-200';

export const tagHeuerSelProfessional200: WatchData = {
  slug: 'tag-heuer-sel-professional-200',
  marca: 'TAG Heuer',
  modelo: 'S/el Professional 200m Bitono (Años 90)',
  origen: { pais: 'Suiza · Swiss Since 1860 · T Swiss Made T', bandera: 'CH' },
  categoria: 'Reloj deportivo de cuarzo',
  modelo3d: {
    forma: 'tagsel',
    firma: 'TAG HEUER',
    metal: 'acero',
    // En la variante tagsel estos campos no se usan: esfera, bisel, brazalete y calibre son los propios
    esfera: 'azul-tres-agujas',
    bisel: 'buceo-metalico',
    correa: 'brazalete',
    movimiento: 'cuarzo',
    pulsadores: 'ninguno',
    fondo: 'cerrado',
    guardacorona: false,
    cierreGrabado: 'ALL STAINLESS STEEL · TAG-HEUER',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal de zafiro',
      resumen: 'Plano y muy duro: resiste las rayas del uso diario y deja leer la esfera desde cualquier ángulo.',
      material: 'Zafiro sintético',
    },
    bisel: {
      nombre: 'Bisel dorado de borde dentado',
      resumen:
        'Aro giratorio dorado con el borde dentado para agarrarlo, escala 10 a 50 grabada en negro, pista de puntos y triángulo con punto luminoso a las 12.',
      material: 'Acero con acabado dorado',
    },
    esfera: {
      nombre: 'Esfera grafito y agujas Mercedes',
      resumen:
        'Gris antracita mate con el escudo TAG Heuer verde y rojo aplicado, «professional / 200 METERS», índices con tritio (triángulo a las 12 y bastones ovalados), fecha a las 3 y agujas Mercedes doradas.',
      material: 'Índices aplicados · tritio · fechador enmarcado',
    },
    movimiento: {
      nombre: 'Calibre de cuarzo suizo',
      resumen:
        'Al despiezar se abre en capas: calendario con disco de fechas, platina, tren de engranajes con el motor paso a paso, circuito con cristal de cuarzo y bobina de cobre, y la pila con su fleje y tornillos.',
      material: 'Platina metálica graneada, ruedas de latón, bobina de cobre',
    },
    corona: {
      nombre: 'Corona estriada dorada',
      resumen: 'A las 3. Se tira para poner en hora y corregir la fecha.',
      material: 'Acero con acabado dorado, estriado profundo',
    },
    caja: {
      nombre: 'Caja de acero y tapa grabada',
      resumen:
        'Acero cepillado con asas integradas de perfil ondulado. Atrás, tapa roscada con muescas, el escudo, SWISS SINCE 1860 y el grabado WATERRESISTANT · 200 m TESTED · STAINLESS STEEL · SWISS · QUARTZ · SAPPHIRE CRYSTAL.',
      material: 'Acero inoxidable · tapa roscada · 200 m',
    },
    brazalete: {
      nombre: 'Brazalete de eslabones en «S»',
      resumen:
        'Eslabones articulados en forma de «S», alternando acero satinado y acabado dorado, con cierre desplegable de seguridad grabado «ALL STAINLESS STEEL · TAG-HEUER».',
      material: 'Acero inoxidable satinado y dorado',
    },
  },
  resumen: 'Deportivo suizo de los noventa: bisel dorado dentado, esfera grafito y brazalete bitono de eslabones en S.',
  historia: [
    'Icónico reloj deportivo suizo de la línea S/el (Sports/Elegance) Professional 200 Meters, de fines de los años 80 y los 90, precursor directo del diseño Link.',
    'Se destaca por su brazalete ergonómico de eslabones en forma de «S» en acero y dorado, y por el bisel dorado de borde dentado.',
    'La esfera gris grafito, las agujas tipo Mercedes y la firma de tritio completan el carácter de herramienta elegante de la época.',
  ],
  estado: '',
  catalogImage: {
    src: `${DIR}/catalogo.jpg`,
    alt: 'TAG Heuer S/el Professional 200 m de frente sobre fondo negro: bisel dorado dentado, esfera grafito y brazalete bitono',
    ancho: 864,
    alto: 1152,
  },
  banner: {
    src: `${DIR}/banner.jpg`,
    alt: 'TAG Heuer relojes: el S/el bitono sobre piedra oscura con el cierre desplegable a la vista',
    ancho: 1344,
    alto: 756,
  },
  fotos: [{ src: `${DIR}/catalogo.jpg`, alt: 'TAG Heuer S/el Professional 200 m de frente', ancho: 864, alto: 1152 }],
  realPhotos: [
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera grafito en detalle: escudo TAG Heuer, índices con tritio, fecha y bisel dorado', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-fondo.jpg`, alt: 'Tapa trasera de acero con el escudo TAG Heuer, SWISS SINCE 1860 y el grabado perimetral', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-angulo.jpg`, alt: 'TAG Heuer S/el en diagonal sobre piedra: bisel dorado y brazalete de eslabones en S', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-cierre.jpg`, alt: 'Cierre desplegable grabado ALL STAINLESS STEEL TAG-HEUER', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'linea',
      titulo: 'Línea y época',
      texto: 'TAG Heuer S/el (Sports/Elegance), Professional 200 Meters bitono, de los años noventa.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Marca', valor: 'TAG Heuer' },
        { etiqueta: 'Línea', valor: 'S/el · Professional 200 Meters' },
        { etiqueta: 'Época', valor: 'Ca. años 1990' },
        { etiqueta: 'Origen', valor: 'Suiza (Swiss Made)' },
        { etiqueta: 'Referencia', valor: 'A confirmar' },
      ],
    },
    {
      id: 'movimiento',
      titulo: 'Movimiento y mecanismo',
      texto:
        'Calibre de cuarzo suizo con fecha a las 3. En el 3D se despieza en capas: disco de fechas, platina, tren de engranajes con el motor paso a paso, circuito con bobina y cristal de cuarzo, y la pila con su fleje y tornillos.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo suizo' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundos y fecha' },
        { etiqueta: 'Calibre exacto', valor: 'A confirmar' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja, bisel y cristal',
      texto:
        'Caja de acero inoxidable con asas integradas de perfil ondulado, bisel giratorio dorado de borde dentado con escala 10 a 50, cristal de zafiro y corona estriada dorada a las 3.',
      pieza: 'bisel',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable' },
        { etiqueta: 'Cristal', valor: 'Zafiro' },
        { etiqueta: 'Bisel', valor: 'Giratorio, dorado, borde dentado, 10 a 50' },
        { etiqueta: 'Hermeticidad', valor: '200 metros' },
        { etiqueta: 'Diámetro', valor: 'A confirmar' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y agujas',
      texto:
        'Esfera gris grafito mate con el escudo TAG Heuer verde y rojo a las 12, «professional / 200 METERS», «T SWISS MADE T», índices con tritio, fecha a las 3 y agujas Mercedes doradas con segundero central.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Gris antracita mate' },
        { etiqueta: 'Índices', valor: 'Aplicados, con tritio' },
        { etiqueta: 'Agujas', valor: 'Mercedes doradas, segundero central' },
        { etiqueta: 'Fecha', valor: 'A las 3' },
      ],
    },
    {
      id: 'tapa',
      titulo: 'Tapa trasera y brazalete',
      texto:
        'Tapa roscada de acero con el escudo, «SWISS SINCE 1860» y el grabado perimetral «WATERRESISTANT · 200 m TESTED · STAINLESS STEEL · SWISS · QUARTZ · SAPPHIRE CRYSTAL». Brazalete S/el de eslabones en «S» en acero y dorado, con cierre desplegable «ALL STAINLESS STEEL · TAG-HEUER».',
      pieza: 'brazalete',
      datos: [
        { etiqueta: 'Tapa', valor: 'Roscada, acero grabado' },
        { etiqueta: 'Brazalete', valor: 'Eslabones en S, acero y dorado' },
        { etiqueta: 'Cierre', valor: 'Desplegable de seguridad' },
      ],
    },
  ],
};
