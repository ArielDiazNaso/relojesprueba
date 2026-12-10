/**
 * Sección "Compra de oro" de la página principal. Textos editables.
 * El horario y la dirección salen de `site.ts` para no repetirlos.
 */
export interface GoldItem {
  id: string;
  titulo: string;
  texto: string;
}

export interface GoldStep {
  titulo: string;
  texto: string;
}

export const gold = {
  etiqueta: 'Compra de oro',
  titulo: 'Compramos tu oro,',
  /** Segunda parte del título, en cursiva dorada. */
  tituloDestacado: 'al mejor valor del día.',
  bajada:
    'Tasamos en el momento y con la balanza a la vista. Pagamos según la cotización del día, la ley y el peso de cada pieza, sin compromiso.',

  queCompramos: [
    { id: 'joyas', titulo: 'Joyas y alhajas', texto: 'Anillos, cadenas, pulseras, aros y dijes, enteros o rotos.' },
    { id: 'relojes', titulo: 'Relojes de oro', texto: 'Cajas, malla y relojes completos, funcionen o no.' },
    { id: 'monedas', titulo: 'Monedas y medallas', texto: 'Monedas de oro, medallas y lingotes pequeños.' },
    { id: 'rotos', titulo: 'Oro roto o desparejo', texto: 'Piezas sueltas, eslabones, aros sin par y restos de taller.' },
  ] satisfies GoldItem[],

  pasos: [
    { titulo: 'Traé tus piezas', texto: 'Pasá por el local en horario de atención, sin turno.' },
    { titulo: 'Tasación a la vista', texto: 'Probamos la ley y pesamos delante tuyo. Te explicamos el valor.' },
    { titulo: 'Cobrás en el momento', texto: 'Si te conviene la oferta, pagamos ahí mismo.' },
  ] satisfies GoldStep[],

  cta: 'Cotizar por WhatsApp',
  mensajeWhatsapp: 'Hola Gustavo, quería consultar por la compra de oro. Tengo para mostrar: ',
};
