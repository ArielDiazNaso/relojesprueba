/**
 * Sección "Compra de oro" de la página principal. Textos y fotos editables.
 * El horario y la dirección salen de `site.ts` para no repetirlos. Las fotos están en /public/oro.
 */
export interface GoldPhoto {
  src: string;
  alt: string;
  /** Texto corto que se lee sobre la foto. */
  pie: string;
  ancho: number;
  alto: number;
}

const D = '/oro';

export const gold = {
  etiqueta: 'Compro oro · Local 8',
  titulo: 'Compra de oro —',
  /** Segunda parte del título, en cursiva dorada. */
  tituloDestacado: 'tasación en el acto',
  bajada: 'Pesamos a la vista y pagamos en el momento, en el Local 8 de Mar del Plata.',

  /** Qué compramos, en una palabra o dos. */
  chips: ['Lingotes y monedas', 'Alhajas y relojería', 'Balanza de precisión', 'Cotización por WhatsApp'],

  fotos: [
    { src: `${D}/lingote-10g.jpg`, alt: 'Lingote de 10 gramos, oro fino 999, del Laboratorio Refinador A&B', pie: 'Lingote 10 g · 999', ancho: 675, alto: 1200 },
    { src: `${D}/lingote-dorso.jpg`, alt: 'Dorso de un lingote con el dibujo grabado en diagonal', pie: 'Lingote, dorso', ancho: 675, alto: 1200 },
    { src: `${D}/lingote-certificado.jpg`, alt: 'Lingote de 10 gramos oro fino 999 junto a su certificado', pie: 'Con certificado', ancho: 675, alto: 1200 },
    { src: `${D}/libra-1979-frente.jpg`, alt: 'Libra esterlina de oro, frente con el perfil de Isabel II', pie: 'Libra esterlina', ancho: 675, alto: 1200 },
    { src: `${D}/libra-1979-dorso.jpg`, alt: 'Libra esterlina de oro de 1979, dorso con San Jorge y el dragón', pie: 'Libra 1979, dorso', ancho: 675, alto: 1200 },
    { src: `${D}/libras-capsulas.jpg`, alt: 'Pila de libras esterlinas de oro en cápsulas, con San Jorge y el perfil de Isabel II', pie: 'Libras en cápsulas', ancho: 675, alto: 1200 },
    { src: `${D}/monedas-engarzadas.jpg`, alt: 'Pulsera de eslabones con tres monedas mexicanas de oro engarzadas, una de Dos Pesos de 1945', pie: 'Monedas engarzadas', ancho: 864, alto: 1155 },
    { src: `${D}/pesaje-44g.jpg`, alt: 'Balanza de precisión marcando 44,2 gramos de cadenas, aros y una medalla de oro', pie: 'Pesaje · 44,2 g', ancho: 864, alto: 1168 },
    { src: `${D}/pesaje-42g.jpg`, alt: 'Balanza de precisión marcando 42,8 gramos de alhajas rotas, cadenas y una cruz', pie: 'Pesaje · 42,8 g', ancho: 864, alto: 1155 },
    { src: `${D}/piezas-doradas.jpg`, alt: 'Mallas, eslabones y cajas de reloj doradas sobre cuero negro', pie: 'Piezas de relojería', ancho: 742, alto: 1200 },
  ] satisfies GoldPhoto[],

  pasos: ['Venís al local', 'Pesamos y tasamos a la vista', 'Cobrás en el acto'],

  cta: 'Cotizar por WhatsApp',
  mensajeWhatsapp: 'Hola, quiero consultar por tasación y compra de oro en La Máquina del Tiempo',
};
