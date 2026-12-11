import { DEFAULT_STYLE } from '../three/style';
import type { WatchData } from './types';

/**
 * TAG Heuer Carrera Calibre 16 (día y fecha).
 * Los datos técnicos son los habituales de este modelo: confirmalos con la pieza real
 * (referencia grabada en el fondo, estado y service) antes de publicar.
 */
export const carreraCalibre16: WatchData = {
  slug: 'carrera-calibre-16',
  marca: 'TAG Heuer',
  modelo: 'Carrera Calibre 16',
  referencia: '',
  origen: { pais: 'Suiza', bandera: 'CH' },
  categoria: 'Cronógrafo automático',
  modelo3d: { ...DEFAULT_STYLE, firma: 'TAG HEUER' },
  resumen: 'Cronógrafo automático de acero con bisel taquimétrico, día y fecha.',
  historia: [
    'La línea Carrera nació en 1963 como un cronógrafo para pilotos: esfera limpia, contadores grandes y nada que distraiga.',
    'Su nombre viene de la Carrera Panamericana, la carrera de ruta que cruzaba México en los años cincuenta.',
    'El Calibre 16 mantiene esa idea con un movimiento automático suizo de cronógrafo y la ventana de día y fecha a las 3.',
  ],
  estado: '',
  banner: {
    src: '/watches/carrera-calibre-16-banner.jpg',
    alt: 'TAG Heuer Carrera Calibre 16 sobre piedra oscura, junto a su fondo transparente con el calibre a la vista',
    ancho: 1344,
    alto: 756,
  },
  realPhotos: [
    {
      src: '/watches/carrera-calibre-16-back.jpg',
      alt: 'Fondo transparente del Carrera Calibre 16 con el calibre automático y el rotor grabado a la vista',
      ancho: 768,
      alto: 1024,
    },
    {
      src: '/watches/carrera-calibre-16-front.jpg',
      alt: 'El Carrera Calibre 16 acostado sobre tela oscura, con el brazalete de acero extendido',
      ancho: 576,
      alto: 1024,
    },
    {
      src: '/watches/carrera-calibre-16-macro.jpg',
      alt: 'Esfera negra del Carrera Calibre 16 en primer plano: tres contadores, ventana de día y fecha y bisel taquimétrico',
      ancho: 768,
      alto: 1024,
    },
    {
      src: '/watches/carrera-calibre-16-side.jpg',
      alt: 'Perfil del Carrera Calibre 16 con la corona y los pulsadores del cronógrafo',
      ancho: 576,
      alto: 1024,
    },
  ],
  fotos: [
    {
      src: '/relojes/carrera-calibre-16/frontal.jpg',
      alt: 'Vista frontal del Carrera Calibre 16 sobre fondo negro: esfera negra, tres contadores y bisel taquimétrico',
      ancho: 1240,
      alto: 1268,
    },
    {
      src: '/relojes/carrera-calibre-16/piedra.jpg',
      alt: 'El Carrera Calibre 16 apoyado sobre piedra y cemento, con el brazalete de acero extendido',
      ancho: 928,
      alto: 1152,
    },
  ],
  specs: [
    {
      id: 'movimiento',
      titulo: 'Movimiento automático cronógrafo',
      texto:
        'Calibre mecánico de carga automática con cronógrafo integrado. El rotor tensa el resorte real con cada movimiento de la muñeca y el volante oscila ocho veces por segundo.',
      pieza: 'movimiento',
      datos: [
        { etiqueta: 'Calibre', valor: 'TAG Heuer Calibre 16' },
        { etiqueta: 'Frecuencia', valor: '28.800 alt/h (4 Hz)' },
        { etiqueta: 'Reserva de marcha', valor: '42 h aprox.' },
        { etiqueta: 'Rubíes', valor: '25' },
        { etiqueta: 'Funciones', valor: 'Horas, minutos, segundos, día, fecha, cronógrafo 12 h' },
      ],
    },
    {
      id: 'bisel',
      titulo: 'Bisel taquimétrico',
      texto:
        'La escala del bisel convierte tiempo en velocidad. Arrancás el cronógrafo en un mojón, lo parás en el siguiente kilómetro y la aguja central señala la velocidad media.',
      pieza: 'bisel',
      datos: [
        { etiqueta: 'Escala', valor: 'Taquimétrica, hasta 400 unidades/h' },
        { etiqueta: 'Color', valor: 'Negro' },
        { etiqueta: 'Tipo', valor: 'Fijo' },
      ],
    },
    {
      id: 'esfera',
      titulo: 'Esfera y contadores',
      texto:
        'Minutos del cronógrafo a las 12, horas a las 6 y segundero continuo a las 9. La ventana de las 3 muestra día y fecha.',
      pieza: 'esfera',
      datos: [
        { etiqueta: 'Color', valor: 'Negro' },
        { etiqueta: 'Contadores', valor: '30 min, 12 h y segundero' },
        { etiqueta: 'Calendario', valor: 'Día y fecha a las 3' },
        { etiqueta: 'Luminiscencia', valor: 'Agujas e índices' },
      ],
    },
    {
      id: 'caja',
      titulo: 'Caja y brazalete de acero',
      texto:
        'Superficies cepilladas que disimulan el uso diario y biseles pulidos que toman la luz. El brazalete sigue la línea de la caja.',
      pieza: 'caja',
      datos: [
        { etiqueta: 'Diámetro', valor: '43 mm' },
        { etiqueta: 'Material', valor: 'Acero inoxidable' },
        { etiqueta: 'Hermeticidad', valor: '100 m' },
        { etiqueta: 'Cristal', valor: 'Zafiro' },
        { etiqueta: 'Brazalete', valor: 'Acero, cierre desplegable' },
      ],
    },
  ],
};
