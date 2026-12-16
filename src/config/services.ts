/**
 * Servicios de la página principal. Para cambiar, sumar o sacar uno alcanza con editar esta lista.
 * `icono` elige el dibujo dorado de la tarjeta (ver src/components/ServiceIcon.tsx).
 */
export type ServiceIconName =
  | 'engranaje'
  | 'cuadrante'
  | 'repuesto'
  | 'pila'
  | 'malla'
  | 'cristal'
  | 'balanza'
  | 'reloj-bolsillo'
  | 'brillo';

export interface Service {
  id: string;
  titulo: string;
  texto: string;
  icono: ServiceIconName;
  /** Dos o tres datos cortos que se leen de un vistazo. */
  puntos: string[];
  /** Mensaje con el que se abre WhatsApp. */
  mensaje: string;
}

export interface ServiceGroup {
  id: string;
  titulo: string;
  bajada: string;
  servicios: Service[];
}

export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: 'restauracion',
    titulo: 'Taller y restauración',
    bajada: 'Restauramos solo relojes de alta y media gama: se envían a CABA para su evaluación y presupuesto.',
    servicios: [
      {
        id: 'service',
        titulo: 'Service integral',
        texto: 'Service mecánico completo para calibres antiguos y actuales: desarme, limpieza, aceitado y calibración.',
        icono: 'engranaje',
        puntos: ['Limpieza y aceitado', 'Calibración en cronocomparador', 'A cuerda y automáticos'],
        mensaje: 'Hola Gustavo, tengo un reloj que necesita service.',
      },
      {
        id: 'cuadrantes',
        titulo: 'Repintado de cuadrantes',
        texto: 'Restauración artesanal de esferas vintage, devolviendo la tipografía y el acabado original.',
        icono: 'cuadrante',
        puntos: ['Tipografía original', 'Acabado de época', 'Piezas vintage'],
        mensaje: 'Hola Gustavo, quisiera consultar por la restauración o el repintado de un cuadrante.',
      },
      {
        id: 'repuestos',
        titulo: 'Piezas difíciles y repuestos',
        texto: 'Buscamos y conseguimos repuestos originales y fornituras que no se encuentran en Mar del Plata.',
        icono: 'repuesto',
        puntos: ['Repuestos originales', 'Fornituras específicas', 'Antiguos y modernos'],
        mensaje: 'Hola Gustavo, estoy buscando un repuesto para mi reloj.',
      },
    ],
  },
  {
    id: 'mostrador',
    titulo: 'En el mostrador',
    bajada: 'Lo de todos los días, resuelto en el momento.',
    servicios: [
      {
        id: 'pila',
        titulo: 'Cambio de pila en el acto',
        texto: 'Apertura cuidadosa, prueba de consumo con tester y revisión de juntas, a la vista.',
        icono: 'pila',
        puntos: ['En el momento', 'Testeo de consumo', 'Revisión de juntas'],
        mensaje: 'Hola Gustavo, quisiera consultar para cambiar la pila de mi reloj.',
      },
      {
        id: 'mallas',
        titulo: 'Mallas y correas',
        texto: 'Colocación y ajuste de eslabones sin marcar la pieza. Caucho siliconado, cuero de lonja, NATO (OTAN) y acero.',
        icono: 'malla',
        puntos: ['Caucho siliconado', 'Cuero de lonja', 'NATO (OTAN)', 'Acero'],
        mensaje: 'Hola Gustavo, necesito ajustar o cambiar la malla de mi reloj.',
      },
      {
        id: 'cristales',
        titulo: 'Reemplazo de cristales y acrílicos',
        texto: 'Cristales acrílicos bombé para piezas de época y minerales para relojes actuales.',
        icono: 'cristal',
        puntos: ['Acrílicos bombé', 'Minerales', 'Medida exacta'],
        mensaje: 'Hola Gustavo, necesito cambiar el cristal de mi reloj.',
      },
    ],
  },
  {
    id: 'oro',
    titulo: 'Oro y antigüedades',
    bajada: 'Tasación clara y piezas con historia.',
    servicios: [
      {
        id: 'oro',
        titulo: 'Tasación y compra de oro',
        texto: 'Compramos oro, alhajas y relojería antigua con tasación transparente en el local, explicada antes de decidir.',
        icono: 'balanza',
        puntos: ['Pesaje a la vista', 'Cotización clara', 'Pago en el momento'],
        mensaje: 'Hola Gustavo, quisiera tasar unas piezas de oro o alhajas.',
      },
      {
        id: 'compra-venta',
        titulo: 'Relojes y antigüedades',
        texto: 'Compra y venta de relojes de colección, platería y curiosidades.',
        icono: 'reloj-bolsillo',
        puntos: ['Piezas revisadas', 'Asesoramiento', 'Búsquedas a pedido'],
        mensaje: 'Hola Gustavo, quisiera consultar por la compra o venta de una pieza.',
      },
      {
        id: 'pulido',
        titulo: 'Pulido y limpieza',
        texto: 'Recuperamos el brillo de plata, oro y brillantería.',
        icono: 'brillo',
        puntos: ['Plata 925', 'Oro', 'Brillantería'],
        mensaje: 'Hola Gustavo, quisiera consultar por el pulido y la limpieza de una pieza.',
      },
    ],
  },
];
