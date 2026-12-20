/**
 * Variantes del reloj modelado en código. Con estas elecciones el mismo despiece sirve para
 * cronógrafos distintos. La esfera, el rotor y la tapa llevan la `firma` del reloj (su marca real,
 * por pedido del dueño); si falta, la marca de la tienda.
 */
export interface ModelStyle {
  /**
   * Silueta de la caja. 'tank' arma el reloj rectangular de vestir (src/three/tank/): usa `metal`,
   * y la esfera, el bisel, la correa y el calibre son los suyos propios. 'vintage' arma el cronógrafo
   * bicompax de los años cuarenta con asas facetadas y calibre de rueda de pilares (src/three/vintage/):
   * usa `metal`, `fondoTexto` y el resto es propio. 'cojin' arma el deportivo de caja cojín (tonneau)
   * con correa de caucho integrada (src/three/cojin/): usa `metal`, `fondoTexto` y el resto es propio.
   * Si falta, redonda.
   */
  // 'navigator': GMT de caja cojín con bisel interno de 24 h y brazalete H (src/three/navigator/); usa `metal`.
  // 'panda': cronógrafo automático bicompax vertical con brazalete de tres eslabones (src/three/panda/); usa `metal` y `firma`.
  // 'bullhead': cronógrafo tonneau con corona y pulsadores a las 12 y brazalete de 5 eslabones (src/three/bullhead/); usa `metal` y `firma`.
  // 'oris': reloj de vestir de tres agujas con segundero a las 6, esfera bitono y calibre manual en capas (src/three/oris/); usa `firma`.
  // 'baikal': cronógrafo manual con fase lunar a las 6, esfera guilloché, fondo transparente y correa de cuero (src/three/baikal/); usa `firma` y `fondoTexto`.
  // 'tag1500': buzo de cuarzo de los noventa con bisel de seis pestañas, esfera crema, agujas Mercedes, calibre en cinco capas y brazalete (src/three/tag1500/); usa `firma`.
  // 'hilfiger': multifunción de cuarzo con esfera azul sunray, tres subesferas, bisel fijo y correa de cuero (src/three/hilfiger/); usa `firma`.
  // 'tagsel': TAG Heuer S/el bitono, bisel dorado dentado y brazalete de eslabones en S (src/three/tagsel/).
  // 'atomik': reloj de vestir de cuerda manual con esfera bordó sunburst, segundero en cruz a las 6, tapa con monorriel y correa escamada (src/three/atomik/); usa `firma`.
  // 'festina': cronógrafo de cuarzo de caja maciza, bisel 05-55, pulsadores negros acanalados y brazalete con rodillos de malla (src/three/festina/); usa `firma` y `cierreGrabado`.
  // 'citizenTonneau': cronógrafo de cuarzo de caja barril con esfera grafito y dorada, indicador de días y brazalete integrado (src/three/citizenTonneau/); usa `firma` y `cierreGrabado`.
  // 'diesel': cronógrafo de cuarzo con guarda lateral azul, placas atornilladas y brazalete (src/three/diesel/); usa `firma`.
  // 'jaguar': Dual Time de cuarzo con disco de 24 h que funciona, numerales luminosos y correa de cuero (src/three/jaguar/).
  // 'bulova': cronógrafo de cuarzo de alta frecuencia con bisel TACHYMETER, tres subesferas, pulsadores anchos y correa de cuero con pespunte (src/three/bulova/); usa `firma`.
  // 'orientKing' / 'orientWorld': automáticos de 21 rubíes y doble corona de Orient: King Diver (redondo, esfera antracita, anillo interno 15-30-45, brazalete de tres eslabones) y World Diver (tonneau, bisel acanalado, anillo de 24 h y ciudades) (src/three/orient/); usan el calibre de longines.
  // 'longines': automático de caja tonneau, brazalete integrado con cierre alado y calibre en cinco capas (src/three/longines/).
  forma?: 'redonda' | 'tank' | 'vintage' | 'cojin' | 'navigator' | 'crono-cojin' | 'panda' | 'bullhead' | 'oris' | 'baikal' | 'tag1500' | 'hilfiger' | 'tagsel' | 'atomik' | 'festina' | 'citizenTonneau' | 'diesel' | 'jaguar' | 'longines' | 'bulova' | 'orientKing' | 'orientWorld';
  /** Caja, bisel, corona, pulsadores, índices y agujas. */
  metal: 'acero' | 'oro';
  /**
   * Negra con tres contadores y día/fecha, clara vintage con dos contadores y taquímetro impreso,
   * blanca deportiva con tres contadores, números 12-6-9, taquímetro al borde y fecha a las 3,
   * naranja soleil con contadores a las 10, 2 y 6 (día de la semana) y fecha a las 4:30,
   * o azul soleil de tres agujas con segundero naranja y fecha a las 3.
   */
  esfera:
    | 'negra-tres-contadores'
    | 'clara-dos-contadores'
    | 'blanca-tres-contadores'
    | 'naranja-tres-contadores'
    | 'azul-tres-agujas';
  /** Con inserto taquimétrico negro, aro liso pulido, aro oscuro con muescas, o bisel metálico grabado de buceo/sport. */
  bisel: 'taquimetrico' | 'liso' | 'oscuro' | 'buceo-metalico';
  /** Brazalete de eslabones, correa de malla tejida, de cuero liso o de caucho gris con costura naranja. */
  correa: 'brazalete' | 'malla' | 'cuero' | 'caucho';
  /** Automático (con rotor), de cuerda manual (sin rotor) o de cuarzo (pila y bobina, sin volante). */
  movimiento: 'automatico' | 'manual' | 'cuarzo';
  /** Acabado del rotor de un automático. Si falta, acero. */
  rotor?: 'acero' | 'negro';
  /** Pulsadores del cronógrafo. Si falta, redondos. 'ninguno' en relojes de tres agujas. */
  pulsadores?: 'redondos' | 'rectangulares' | 'ninguno';
  /** Fondo con ventana de zafiro o tapa cerrada grabada. Si falta, con ventana. */
  fondo?: 'zafiro' | 'cerrado';
  /** Leyenda personalizada para la tapa cerrada grabada. */
  fondoTexto?: string;
  /**
   * Marca real de la pieza, tal como figura en su ficha: va en la esfera y, según la forma, en rotor,
   * tapa y corona. Si falta, la esfera lleva la marca de la tienda.
   */
  firma?: string;
  /** Pernos estriados a la vista en las asas del lado izquierdo. */
  tornillosAsas?: boolean;
  /** Canales laterales mecanizados en la carrura. */
  canalesLaterales?: boolean;
  /** Protectores de corona a las 3. */
  guardacorona?: boolean;
  /** Firma grabada en el cierre desplegable del brazalete. */
  cierreGrabado?: string;
}

export const DEFAULT_STYLE: ModelStyle = {
  metal: 'acero',
  esfera: 'negra-tres-contadores',
  bisel: 'taquimetrico',
  correa: 'brazalete',
  movimiento: 'automatico',
};
