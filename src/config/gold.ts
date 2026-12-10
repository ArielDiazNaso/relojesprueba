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
  etiqueta: 'Compro oro · Local 8',
  titulo: 'Compra de Oro y Alhajas —',
  /** Segunda parte del título, en cursiva dorada. */
  tituloDestacado: 'Tasación en el Acto',
  bajada:
    'Compramos oro en todas sus formas con pesaje a la vista, total discreción y pago inmediato en nuestro Local 8 de Mar del Plata.',

  queCompramos: [
    {
      id: 'joyas',
      titulo: 'Alhajas y Joyería',
      texto: 'Anillos, cadenas, pulseras, aros, medallas y piezas de oro 18k, 14k o 24k (enteras, rotas o en desuso).',
    },
    {
      id: 'relojes',
      titulo: 'Relojes de Oro y Antiguos',
      texto: 'Relojes de bolsillo y pulsera con caja o malla de oro, funcionamiento activo o para restaurar.',
    },
    {
      id: 'monedas',
      titulo: 'Monedas y Lingotes',
      texto: 'Argentinos de oro, libras esterlinas, mexicanos, chilenos y lingotes certificados.',
    },
    {
      id: 'piedras',
      titulo: 'Piedras Preciosas y Antigüedades',
      texto: 'Evaluación integral de brillantes, alhajas antiguas y piezas de colección.',
    },
  ] satisfies GoldItem[],

  pasos: [
    {
      titulo: 'Acercate al Local 8',
      texto: 'Atención personalizada y reservada en nuestra galería de Mar del Plata.',
    },
    {
      titulo: 'Tasación sin cargo a la vista',
      texto:
        'Verificación de quilates y pesaje en balanza de precisión frente al cliente, cotizando al mejor valor del día.',
    },
    {
      titulo: 'Pago inmediato',
      texto: 'Liquidación en el acto, sin demoras ni intermediarios.',
    },
  ] satisfies GoldStep[],

  cta: 'Consultar cotización o coordinar tasación',
  mensajeWhatsapp: 'Hola, quiero consultar por tasación y compra de oro en La Máquina del Tiempo',
};
