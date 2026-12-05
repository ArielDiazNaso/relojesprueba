/**
 * Servicios de la página principal. Para cambiar, sumar o sacar uno alcanza con editar esta lista.
 * Los textos salen del sitio publicado: revisalos antes de publicar.
 */
export interface Service {
  id: string;
  titulo: string;
  texto: string;
  /** Dos o tres datos cortos que se leen de un vistazo. */
  puntos: string[];
  /** Mensaje con el que se abre WhatsApp. */
  mensaje: string;
}

export interface ServiceGroup {
  id: string;
  titulo: string;
  servicios: Service[];
}

export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: 'taller',
    titulo: 'Taller de relojería',
    servicios: [
      {
        id: 'service',
        titulo: 'Service y reparación mecánica',
        texto: 'Relojes a cuerda, automáticos y piezas históricas, incluidos calibres suizos y japoneses.',
        puntos: ['Calibración en cronocomparador', 'Limpieza y aceitado', 'Cambio de cristales'],
        mensaje: 'Hola Gustavo, tengo un reloj que necesita service o reparación.',
      },
      {
        id: 'pila',
        titulo: 'Cambio de pila en el acto',
        texto: 'Apertura cuidadosa y prueba de consumo con tester, a la vista.',
        puntos: ['En el momento', 'Testeo de consumo', 'Revisión de juntas'],
        mensaje: 'Hola Gustavo, quisiera consultar para cambiar la pila de mi reloj.',
      },
      {
        id: 'mallas',
        titulo: 'Mallas, pernos y ajustes',
        texto: 'Ajuste de eslabones sin marcar la pieza y mallas de cuero, acero o caucho.',
        puntos: ['En minutos', 'Pernos reforzados', 'Adaptación de pasadores'],
        mensaje: 'Hola Gustavo, necesito ajustar o cambiar la malla de mi reloj.',
      },
    ],
  },
  {
    id: 'antiguedades',
    titulo: 'Antigüedades, oro y piezas',
    servicios: [
      {
        id: 'compra-venta',
        titulo: 'Compra y venta de relojes y antigüedades',
        texto: 'Relojes de colección, platería y curiosidades, varias traídas de Suiza y Ámsterdam.',
        puntos: ['Piezas revisadas', 'Asesoramiento', 'Búsquedas a pedido'],
        mensaje: 'Hola Gustavo, quisiera consultar por la compra o venta de una pieza.',
      },
      {
        id: 'oro',
        titulo: 'Tasación y compra de oro',
        texto: 'Pesaje a la vista en balanza digital y cotización explicada antes de decidir.',
        puntos: ['Balanza visible', 'Cotización clara', 'Pago en el momento'],
        mensaje: 'Hola Gustavo, quisiera tasar unas piezas de oro o alhajas.',
      },
      {
        id: 'restauracion',
        titulo: 'Pulido y restauración',
        texto: 'Recuperación del brillo en plata y oro, y arreglo de objetos con valor sentimental.',
        puntos: ['Plata 925 y oro', 'Relojes de pared', 'Cajitas musicales'],
        mensaje: 'Hola Gustavo, quisiera consultar por el pulido o la restauración de una pieza.',
      },
    ],
  },
];
