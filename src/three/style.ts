/**
 * Variantes del reloj modelado en código. Con estas cinco elecciones el mismo despiece sirve para
 * cronógrafos distintos sin reproducir el diseño de ninguna marca: la esfera siempre lleva la marca
 * de la tienda.
 */
export interface ModelStyle {
  /** Caja, bisel, corona, pulsadores, índices y agujas. */
  metal: 'acero' | 'oro';
  /** Negra con tres contadores y día/fecha, o clara vintage con dos contadores y taquímetro impreso. */
  esfera: 'negra-tres-contadores' | 'clara-dos-contadores';
  /** Con inserto taquimétrico negro, o aro liso pulido. */
  bisel: 'taquimetrico' | 'liso';
  /** Brazalete de eslabones o correa de malla tejida. */
  correa: 'brazalete' | 'malla';
  /** Automático (con rotor) o de cuerda manual (sin rotor). */
  movimiento: 'automatico' | 'manual';
}

export const DEFAULT_STYLE: ModelStyle = {
  metal: 'acero',
  esfera: 'negra-tres-contadores',
  bisel: 'taquimetrico',
  correa: 'brazalete',
  movimiento: 'automatico',
};
