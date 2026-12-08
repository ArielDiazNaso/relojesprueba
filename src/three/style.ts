/**
 * Variantes del reloj modelado en código. Con estas cinco elecciones el mismo despiece sirve para
 * cronógrafos distintos sin reproducir el diseño de ninguna marca: la esfera siempre lleva la marca
 * de la tienda.
 */
export interface ModelStyle {
  /** Caja, bisel, corona, pulsadores, índices y agujas. */
  metal: 'acero' | 'oro';
  /**
   * Negra con tres contadores y día/fecha, clara vintage con dos contadores y taquímetro impreso,
   * o blanca deportiva con tres contadores, números 12-6-9, taquímetro al borde y fecha a las 3.
   */
  esfera: 'negra-tres-contadores' | 'clara-dos-contadores' | 'blanca-tres-contadores';
  /** Con inserto taquimétrico negro, o aro liso pulido. */
  bisel: 'taquimetrico' | 'liso';
  /** Brazalete de eslabones, correa de malla tejida o correa de cuero liso. */
  correa: 'brazalete' | 'malla' | 'cuero';
  /** Automático (con rotor) o de cuerda manual (sin rotor). */
  movimiento: 'automatico' | 'manual';
  /** Acabado del rotor de un automático. Si falta, acero. */
  rotor?: 'acero' | 'negro';
}

export const DEFAULT_STYLE: ModelStyle = {
  metal: 'acero',
  esfera: 'negra-tres-contadores',
  bisel: 'taquimetrico',
  correa: 'brazalete',
  movimiento: 'automatico',
};
