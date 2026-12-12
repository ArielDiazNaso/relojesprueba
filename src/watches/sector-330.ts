import type { WatchData } from './types';

/**
 * Sector 330 Diver / Sport, Swiss Made.
 * Datos según lo que pasó la tienda. Diámetro, referencia exacta, estado y service: confirmalos con la pieza.
 *
 * FOTOS PENDIENTES: hoy `fotos` apunta a placeholders oscuros (.svg) en /public/relojes/sector-330/.
 * Para poner las reales, guardá cada foto en esa carpeta con el mismo nombre y extensión .jpg
 * (estudio-frontal.jpg, estudio-perfil.jpg), cambiá `.svg` por `.jpg` acá abajo y actualizá ancho y alto.
 *
 * 3D: la esfera, la tapa y el cierre llevan la firma SECTOR (pedido del dueño, 2026-12-10).
 */
const DIR = '/relojes/sector-330';

export const sector330: WatchData = {
  slug: 'sector-330',
  marca: 'Sector',
  modelo: '330 Diver / Sport',
  origen: { pais: 'Suiza', bandera: 'CH' },
  categoria: 'Reloj deportivo de cuarzo',
  modelo3d: {
    firma: 'SECTOR',
    metal: 'acero',
    esfera: 'azul-tres-agujas',
    bisel: 'buceo-metalico',
    correa: 'brazalete',
    movimiento: 'cuarzo',
    pulsadores: 'ninguno',
    fondo: 'cerrado',
    fondoTexto: 'SAPPHIRE CRYSTAL · WATER RES 100M · STAINLESS STEEL',
    canalesLaterales: true,
    guardacorona: true,
    cierreGrabado: 'SECTOR · 60523',
  },
  piezas: {
    cristal: {
      nombre: 'Cristal de zafiro',
      resumen: 'Muy duro y resistente a las rayas del uso diario.',
      material: 'Zafiro sintético',
    },
    bisel: {
      nombre: 'Bisel metálico grabado',
      resumen: 'Aro de acero con escala de 60 minutos y números grabados, canto con muescas de agarre y marca a las 12.',
      material: 'Acero inoxidable satinado',
    },
    esfera: {
      nombre: 'Esfera azul',
      resumen: 'Azul intenso con efecto radial, escala perimetral, índices luminiscentes, segundero naranja y fecha a las 3.',
      material: 'Azul soleil, índices aplicados',
    },
    movimiento: {
      nombre: 'Movimiento de cuarzo',
      resumen: 'Lo mueve una pila: el cuarzo vibra a ritmo fijo y un motor paso a paso avanza las agujas. Preciso y sin cuerda.',
      material: 'Cuarzo suizo (Swiss Made · Quartz)',
    },
    corona: {
      nombre: 'Corona protegida',
      resumen: 'Corona estriada entre dos protectores laterales que la cuidan de los golpes.',
      material: 'Acero cepillado y pulido',
    },
    caja: {
      nombre: 'Caja y tapa grabada',
      resumen: 'Caja de acero con canales laterales mecanizados. La tapa cerrada va grabada.',
      material: 'Acero inoxidable · 100 m',
    },
    brazalete: {
      nombre: 'Brazalete de acero',
      resumen: 'Eslabones articulados de acero, con cierre desplegable firmado.',
      material: 'Acero inoxidable, cierre desplegable',
    },
  },
  resumen: 'Deportivo suizo de cuarzo: acero, zafiro, 100 metros, esfera azul con segundero naranja y brazalete metálico.',
  historia: [
    'Reloj deportivo suizo de la línea 330 de Sector, reconocido por su construcción robusta en acero inoxidable, cristal de zafiro y resistencia de 100 metros.',
    'Combina una esfera azul intenso de lectura rápida con segundero naranja.',
    'Lo completa un brazalete metálico articulado con cierre desplegable firmado.',
  ],
  estado: '',
  catalogImage: { src: '/relojes/sector-330/catalogo.jpg', alt: 'Sector 330 de frente: esfera azul, bisel de acero numerado y brazalete', ancho: 864, alto: 1152 },
  banner: { src: '/relojes/sector-330/banner.jpg', alt: 'Sector 330 Swiss Made sobre pizarra oscura', ancho: 1344, alto: 756 },
  fotos: [
    {
      src: `${DIR}/estudio-frontal.svg`,
      alt: 'Lugar reservado para la foto de estudio frontal del Sector 330 Diver / Sport',
      ancho: 1200,
      alto: 1320,
    },
    {
      src: `${DIR}/estudio-perfil.svg`,
      alt: 'Lugar reservado para la foto de estudio de perfil del Sector 330 Diver / Sport',
      ancho: 1200,
      alto: 1320,
    },
  ],
  realPhotos: [
    { src: `${DIR}/real-estudio.jpg`, alt: 'Sector en foto de estudio sobre pizarra: bisel de acero con números, esfera azul y brazalete', ancho: 864, alto: 1152 },
    { src: `${DIR}/real-esfera.jpg`, alt: 'Esfera azul en detalle: índices aplicados, agujas con lumen y segundero naranja, fechador', ancho: 756, alto: 1344 },
    { src: `${DIR}/real-cierre.jpg`, alt: 'Cierre desplegable grabado SECTOR y eslabones del brazalete', ancho: 757, alto: 1344 },
    { src: `${DIR}/real-corona.jpg`, alt: 'Corona con el logo de Sector vista de cerca, sobre la caja de acero', ancho: 756, alto: 1344 },
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Cuarzo suizo',
      texto: 'Movimiento a pila, preciso y de bajo mantenimiento. Horas, minutos, segundero central y fecha.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Tipo', valor: 'Cuarzo, Swiss Made' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundero y fecha' },
        { etiqueta: 'Fecha', valor: 'Ventana a las 3' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera azul y segundero naranja',
      texto: 'Azul intenso con escala perimetral y agujas anchas para leer la hora de un vistazo.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Azul, efecto radial' },
        { etiqueta: 'Segundero', valor: 'Central, naranja' },
        { etiqueta: 'Cristal', valor: 'Zafiro (Sapphire Crystal)' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja de acero, 100 metros',
      texto: 'Acero inoxidable con relieve lateral, bisel metálico grabado y brazalete de acero con cierre desplegable.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Caja', valor: 'Acero inoxidable, canales laterales' },
        { etiqueta: 'Bisel', valor: 'Metálico, grabado' },
        { etiqueta: 'Hermeticidad', valor: '10 ATM / 100 m' },
        { etiqueta: 'Brazalete', valor: 'Acero, cierre desplegable firmado Sector (60523)' },
        { etiqueta: 'Origen', valor: 'Swiss Made' },
      ],
    },
  ],
};
