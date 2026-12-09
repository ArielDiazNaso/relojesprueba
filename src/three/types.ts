import type { Object3D, Vector3 } from 'three';
import type { PartId } from '../config/watch';

/**
 * Un objeto que se mueve al despiezar. Varias capas pueden pertenecer a la misma pieza
 * (por ejemplo, agujas y esfera son "esfera"; fondo y caja son "caja").
 */
export interface ExplodeNode {
  object: Object3D;
  part: PartId;
  /** Posición de reposo (ensamblado). */
  base: Vector3;
  /** Desplazamiento total con el despiece al 100 %. */
  offset: Vector3;
  /** Tramo del despiece (0–1) en el que se mueve esta capa, para que las piezas salgan escalonadas. */
  range: [number, number];
  /** Giro opcional sobre el eje X local al despiezar (radianes al 100 %), por ejemplo una tapa con bisagra. */
  swingX?: number;
}

export interface PartAnchor {
  part: PartId;
  /** Punto dentro de la pieza donde se ubica la etiqueta; viaja con el despiece. */
  object: Object3D;
}

export interface WatchModel {
  root: Object3D;
  nodes: ExplodeNode[];
  anchors: PartAnchor[];
  /** Llamado en cada cuadro con la hora y el tiempo transcurrido, para agujas, volante y rotor. */
  update?: (state: ModelFrameState) => void;
  dispose: () => void;
}

export interface ModelFrameState {
  now: Date;
  /** Segundos desde que arrancó el visor. */
  elapsed: number;
  /** Segundos acumulados del cronógrafo. */
  chrono: number;
  /** Ángulo acumulado del rotor oscilante (radianes). */
  rotorAngle: number;
  reducedMotion: boolean;
}
