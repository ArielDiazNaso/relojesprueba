/**
 * Sección "Brillantes naturales" de la portada: solo fotos y consulta por WhatsApp, sin datos técnicos.
 * Las fotos están en /public/brillantes. Para sumar una, agregala a `fotos`.
 */
export interface DiamondPhoto {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
}

/** Una pieza con todas sus fotos: la primera es la principal. */
export interface DiamondPiece {
  titulo: string;
  fotos: DiamondPhoto[];
}

const D = '/brillantes';

export const diamonds = {
  etiqueta: 'Joyería · Local 8',
  titulo: 'Brillantes',
  /** Segunda parte del título, en cursiva dorada. */
  tituloDestacado: 'naturales',
  bajada: 'Brillantes naturales disponibles en el local. Para especificaciones, medidas o cotización, consultá por WhatsApp.',

  piezas: [
    {
      titulo: 'Solitario',
      fotos: [
        { src: `${D}/solitario-pizarra.jpg`, alt: 'Anillo solitario de platino con un brillante grande de ocho garras', ancho: 1152, alto: 864 },
        { src: `${D}/solitario-estuche.jpg`, alt: 'Anillo solitario sobre terciopelo negro, dentro de su estuche', ancho: 675, alto: 1200 },
        { src: `${D}/solitario-balanza.jpg`, alt: 'Anillo solitario sobre una balanza de precisión', ancho: 675, alto: 1200 },
      ],
    },
    {
      titulo: 'Racimo',
      fotos: [
        { src: `${D}/racimo-pizarra.jpg`, alt: 'Anillo racimo con un brillante central rodeado de brillantes', ancho: 1152, alto: 864 },
        { src: `${D}/racimo-estuche.jpg`, alt: 'Anillo racimo de brillantes en un estuche rojo con interior claro', ancho: 864, alto: 1152 },
      ],
    },
    {
      titulo: 'Media alianza',
      fotos: [
        { src: `${D}/alianza-pizarra.jpg`, alt: 'Media alianza con una hilera de brillantes engarzados', ancho: 1152, alto: 864 },
        { src: `${D}/alianza-detalle.jpg`, alt: 'Detalle de la media alianza: brillantes con engarce de garras rectas', ancho: 1152, alto: 864 },
        { src: `${D}/alianza-balanza.jpg`, alt: 'Media alianza de brillantes sobre una balanza de precisión', ancho: 1152, alto: 864 },
      ],
    },
  ] satisfies DiamondPiece[],

  cta: 'Consultar por WhatsApp',
  mensajeWhatsapp: 'Hola, quiero consultar especificaciones y disponibilidad de los brillantes naturales publicados en la web.',
};
