/**
 * Sección "Brillantes naturales" de la portada: solo fotos y consulta por WhatsApp, sin datos técnicos.
 * Las fotos están en /public/brillantes. Para sumar una, agregala a `fotos`.
 */
export interface DiamondPhoto {
  src: string;
  alt: string;
  /** Texto corto que se lee sobre la foto. */
  pie: string;
  ancho: number;
  alto: number;
}

const D = '/brillantes';

export const diamonds = {
  etiqueta: 'Joyería · Local 8',
  titulo: 'Brillantes',
  /** Segunda parte del título, en cursiva dorada. */
  tituloDestacado: 'naturales',
  bajada: 'Brillantes naturales disponibles en el local. Para especificaciones, medidas o cotización, consultá por WhatsApp.',

  fotos: [
    { src: `${D}/solitario-pizarra.jpg`, alt: 'Anillo solitario de platino con un brillante grande de ocho garras', pie: 'Solitario', ancho: 1152, alto: 864 },
    { src: `${D}/racimo-pizarra.jpg`, alt: 'Anillo racimo con un brillante central rodeado de brillantes', pie: 'Racimo', ancho: 1152, alto: 864 },
    { src: `${D}/alianza-pizarra.jpg`, alt: 'Media alianza con una hilera de brillantes engarzados', pie: 'Media alianza', ancho: 1152, alto: 864 },
    { src: `${D}/broche.jpg`, alt: 'Alfiler de oro con un brillante central y pequeños brillantes a los lados', pie: 'Alfiler', ancho: 675, alto: 1200 },
    { src: `${D}/solitario-estuche.jpg`, alt: 'Anillo solitario sobre terciopelo negro, dentro de su estuche', pie: 'Solitario en estuche', ancho: 675, alto: 1200 },
    { src: `${D}/racimo-estuche.jpg`, alt: 'Anillo racimo de brillantes en un estuche rojo con interior claro', pie: 'Racimo en estuche', ancho: 864, alto: 1152 },
    { src: `${D}/alianza-detalle.jpg`, alt: 'Detalle de la media alianza: brillantes con engarce de garras rectas', pie: 'Detalle del engarce', ancho: 1152, alto: 864 },
    { src: `${D}/broche-detalle.jpg`, alt: 'Detalle del alfiler: brillante central con engarce de milgrain', pie: 'Detalle del alfiler', ancho: 1200, alto: 675 },
    { src: `${D}/solitario-balanza.jpg`, alt: 'Anillo solitario sobre una balanza de precisión', pie: 'En la balanza', ancho: 675, alto: 1200 },
    { src: `${D}/alianza-balanza.jpg`, alt: 'Media alianza de brillantes sobre una balanza de precisión', pie: 'En la balanza', ancho: 1152, alto: 864 },
  ] satisfies DiamondPhoto[],

  cta: 'Consultar por WhatsApp',
  mensajeWhatsapp: 'Hola, quiero consultar especificaciones y disponibilidad de los brillantes naturales publicados en la web.',
};
