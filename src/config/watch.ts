/**
 * Piezas del reloj y fichas técnicas.
 * Los valores técnicos son de referencia para un cronógrafo automático de este tipo:
 * revisalos y ajustalos a la pieza real antes de publicar.
 */
export type PartId =
  | 'cristal'
  | 'bisel'
  | 'esfera'
  | 'movimiento'
  | 'corona'
  | 'caja'
  | 'brazalete';

export interface PartInfo {
  id: PartId;
  nombre: string;
  /** Una línea: qué es y qué hace. */
  resumen: string;
  material: string;
}

export const PARTS: PartInfo[] = [
  {
    id: 'cristal',
    nombre: 'Cristal de zafiro',
    resumen: 'Cubre la esfera. Es el material más duro después del diamante, por eso casi no se raya.',
    material: 'Zafiro sintético abombado con tratamiento antirreflejo interior',
  },
  {
    id: 'bisel',
    nombre: 'Bisel taquimétrico',
    resumen: 'Con el cronógrafo mide velocidad: al recorrer 1 km, la aguja roja marca los km/h en la escala.',
    material: 'Inserto negro esmaltado con escala de 500 a 60',
  },
  {
    id: 'esfera',
    nombre: 'Esfera y subesferas',
    resumen: 'Esfera negra con contadores de 30 minutos, 12 horas y segundero continuo, y ventana de día y fecha a las 3.',
    material: 'Base negra con acabado soleil, índices aplicados y agujas con material luminiscente',
  },
  {
    id: 'movimiento',
    nombre: 'Movimiento automático',
    resumen: 'El corazón del reloj: se carga con el movimiento de la muñeca gracias al rotor oscilante.',
    material: 'Cronógrafo automático con puentes decorados en côtes de Genève y rubíes',
  },
  {
    id: 'corona',
    nombre: 'Corona y pulsadores',
    resumen: 'La corona da cuerda y ajusta hora, día y fecha. Los pulsadores ponen en marcha, detienen y vuelven a cero el cronógrafo.',
    material: 'Acero pulido, corona estriada a rosca',
  },
  {
    id: 'caja',
    nombre: 'Caja y fondo',
    resumen: 'Protege el movimiento del agua y del polvo. El fondo de zafiro deja ver el rotor girando.',
    material: 'Acero inoxidable cepillado y pulido, fondo atornillado con ventana',
  },
  {
    id: 'brazalete',
    nombre: 'Brazalete de acero',
    resumen: 'Eslabones macizos de tres piezas, con los centrales pulidos y los laterales cepillados.',
    material: 'Acero inoxidable, cierre desplegable con pulsadores de seguridad',
  },
];

export const PART_BY_ID: Record<PartId, PartInfo> = Object.fromEntries(
  PARTS.map((p) => [p.id, p]),
) as Record<PartId, PartInfo>;

export interface SpecGroup {
  id: string;
  titulo: string;
  texto: string;
  /** Pieza del visor 3D que se resalta con "Ver en 3D". */
  pieza: PartId;
  datos: { etiqueta: string; valor: string }[];
}

export const SPECS: SpecGroup[] = [
  {
    id: 'movimiento',
    titulo: 'Movimiento automático cronógrafo',
    texto:
      'Un calibre mecánico de carga automática con módulo de cronógrafo integrado. El rotor oscilante tensa el resorte real con cada movimiento de la muñeca; el volante oscila ocho veces por segundo.',
    pieza: 'movimiento',
    datos: [
      { etiqueta: 'Tipo', valor: 'Automático, cronógrafo con leva' },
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
      'La escala del bisel convierte tiempo en velocidad. Arrancás el cronógrafo en un mojón, lo parás en el siguiente kilómetro y la aguja roja señala la velocidad media.',
    pieza: 'bisel',
    datos: [
      { etiqueta: 'Escala', valor: '500 a 60 unidades/h' },
      { etiqueta: 'Inserto', valor: 'Negro esmaltado' },
      { etiqueta: 'Tipo', valor: 'Fijo' },
    ],
  },
  {
    id: 'esfera',
    titulo: 'Esfera y subesferas',
    texto:
      'Tres contadores con acabado azurage para leerlos de un vistazo: minutos del cronógrafo a las 12, horas a las 6 y segundero continuo a las 9. La ventana de las 3 muestra día y fecha.',
    pieza: 'esfera',
    datos: [
      { etiqueta: 'Color', valor: 'Negro soleil' },
      { etiqueta: 'Contadores', valor: '30 min · 12 h · segundero' },
      { etiqueta: 'Calendario', valor: 'Día y fecha a las 3' },
      { etiqueta: 'Luminiscencia', valor: 'Agujas e índices' },
    ],
  },
  {
    id: 'caja',
    titulo: 'Caja y brazalete de acero',
    texto:
      'Superficies cepilladas que no muestran marcas del uso diario y biseles pulidos que capturan la luz. El brazalete continúa la caja sin cortes.',
    pieza: 'caja',
    datos: [
      { etiqueta: 'Diámetro', valor: '43 mm' },
      { etiqueta: 'Material', valor: 'Acero inoxidable 316L' },
      { etiqueta: 'Hermeticidad', valor: '100 m' },
      { etiqueta: 'Cristal', valor: 'Zafiro, frente y fondo' },
      { etiqueta: 'Brazalete', valor: 'Acero, cierre desplegable' },
    ],
  },
];
