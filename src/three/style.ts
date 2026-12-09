/**
 * Variantes del reloj modelado en código. Con estas cinco elecciones el mismo despiece sirve para
 * cronógrafos distintos sin reproducir el diseño de ninguna marca: la esfera siempre lleva la marca
 * de la tienda.
 */
export interface ModelStyle {
  /**
   * Silueta de la caja. 'tank' arma el reloj rectangular de vestir (src/three/tank/): usa `metal`,
   * y la esfera, el bisel, la correa y el calibre son los suyos propios. Si falta, redonda.
   */
  forma?: 'redonda' | 'tank';
  /** Caja, bisel, corona, pulsadores, índices y agujas. */
  metal: 'acero' | 'oro';
  /**
   * Negra con tres contadores y día/fecha, clara vintage con dos contadores y taquímetro impreso,
   * blanca deportiva con tres contadores, números 12-6-9, taquímetro al borde y fecha a las 3,
   * o naranja soleil con contadores a las 10, 2 y 6 (día de la semana) y fecha a las 4:30.
   */
  esfera: 'negra-tres-contadores' | 'clara-dos-contadores' | 'blanca-tres-contadores' | 'naranja-tres-contadores';
  /** Con inserto taquimétrico negro, aro liso pulido, o aro de metal oscuro satinado con muescas y puntos cardinales. */
  bisel: 'taquimetrico' | 'liso' | 'oscuro';
  /** Brazalete de eslabones, correa de malla tejida, de cuero liso o de caucho gris con costura naranja. */
  correa: 'brazalete' | 'malla' | 'cuero' | 'caucho';
  /** Automático (con rotor), de cuerda manual (sin rotor) o de cuarzo (pila y bobina, sin volante). */
  movimiento: 'automatico' | 'manual' | 'cuarzo';
  /** Acabado del rotor de un automático. Si falta, acero. */
  rotor?: 'acero' | 'negro';
  /** Pulsadores del cronógrafo. Si falta, redondos. */
  pulsadores?: 'redondos' | 'rectangulares';
  /** Fondo con ventana de zafiro o tapa cerrada grabada. Si falta, con ventana. */
  fondo?: 'zafiro' | 'cerrado';
  /** Pernos estriados a la vista en las asas del lado izquierdo. */
  tornillosAsas?: boolean;
}

export const DEFAULT_STYLE: ModelStyle = {
  metal: 'acero',
  esfera: 'negra-tres-contadores',
  bisel: 'taquimetrico',
  correa: 'brazalete',
  movimiento: 'automatico',
};
