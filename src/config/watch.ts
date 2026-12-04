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
