/**
 * Sección "Correas" de la portada: solo fotos y consulta por WhatsApp, sin precios ni medidas.
 * Las fotos están en /public/correas. Para sumar una, agregala a `fotos`.
 */
export interface StrapPhoto {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
}

const D = '/correas';

export const straps = {
  etiqueta: 'Mallas y correas · Local 8',
  titulo: 'Correas para reloj,',
  tituloDestacado: 'todos los colores',
  bajada: 'Cuero, piel grabada y NATO, en varias medidas. Para medidas y disponibilidad, consultá por WhatsApp.',

  fotos: [
    { src: `${D}/todos-los-colores.jpg`, alt: 'Correas de cuero negro con costuras roja, amarilla, blanca y azul, con sus bolsitas', ancho: 675, alto: 1200 },
    { src: `${D}/cuero-negro-costuras.jpg`, alt: 'Cuatro correas de cuero negro con costura de color y hebilla de acero', ancho: 675, alto: 1200 },
    { src: `${D}/en-bolsita.jpg`, alt: 'Correas de cuero negro que vienen en bolsita', ancho: 675, alto: 1200 },
    { src: `${D}/cuero-colores.jpg`, alt: 'Correas de cuero lisas en negro, verde, marrón, blanco, gris, miel y rojizo', ancho: 864, alto: 1152 },
    { src: `${D}/cuero-artesanal.jpg`, alt: 'Tres correas de cuero con costura fina: marrón, verde oliva y crema', ancho: 864, alto: 1152 },
    { src: `${D}/piel-grabada.jpg`, alt: 'Correas de piel grabada en marrón, bordó y gris, con hebilla dorada y de acero', ancho: 864, alto: 1152 },
    { src: `${D}/texturadas.jpg`, alt: 'Correas de piel texturada en marrón, bordó, gris y azul', ancho: 864, alto: 1152 },
    { src: `${D}/nato-estilo.jpg`, alt: 'Tres correas NATO: verde con rayas, verde liso y negra, roja y amarilla', ancho: 864, alto: 1152 },
    { src: `${D}/nato-coleccion.jpg`, alt: 'Seis correas NATO de colores, con herrajes de acero', ancho: 864, alto: 1152 },
  ] satisfies StrapPhoto[],

  cta: 'Consultar por WhatsApp',
  mensajeWhatsapp: 'Hola, quiero consultar medidas y disponibilidad de las correas publicadas en la web.',
};
