import { SERVICE_GROUPS } from './config/services';
import { PIEZAS, fotoSrc } from './config/militaria';
import { site } from './config/site';
import { MILITARIA, militariaHref, watchHref } from './router';
import { WATCHES, catalogImageOf, findWatch, realPhotosOf, watchFullName, watchName } from './watches';
import type { WatchData } from './watches/types';

/**
 * Lo que leen Google y las redes de cada página: título, descripción, dirección canónica,
 * imagen al compartir y datos estructurados. Sale de los mismos datos que se ven en la página.
 */
export interface PageSeo {
  titulo: string;
  descripcion: string;
  /** Dirección de la página, sin el dominio. */
  ruta: string;
  imagen: { src: string; alt: string; ancho: number; alto: number };
  jsonLd: object;
  /** Fotos para el mapa del sitio. */
  fotos: string[];
}

export const absoluta = (ruta: string) => site.url + ruta;

const NEGOCIO = `${site.url}/#negocio`;
const PORTADA = { src: '/og-portada.jpg', alt: 'Vidriera de La Máquina del Tiempo en Galería Luro, Mar del Plata', ancho: 1200, alto: 630 };

/** Corta en una palabra entera para que Google no muestre la descripción por la mitad. */
function recortar(texto: string, max = 158) {
  if (texto.length <= max) return texto;
  return `${texto.slice(0, texto.lastIndexOf(' ', max - 1)).replace(/[\s,;:.]+$/, '')}…`;
}

/** Resumen del reloj con la invitación más larga que entre completa. */
function describir(w: WatchData) {
  const base = `${watchName(w)}: ${w.resumen}`;
  const cierres = [' Consultá por WhatsApp o vení a verlo a Mar del Plata.', ' En nuestro local de Mar del Plata.', ' En Mar del Plata.'];
  const cierre = cierres.find((c) => base.length + c.length <= 160);
  return cierre ? base + cierre : recortar(base);
}

// Sin puntaje de Google a propósito: sus normas no permiten marcar en el sitio propio reseñas tomadas de otro lado.
const negocio = {
  '@type': 'JewelryStore',
  '@id': NEGOCIO,
  name: site.nombre,
  description: 'Relojería y antigüedades en Mar del Plata: service y reparación de relojes, tasación, compra y venta de relojes, oro y antigüedades.',
  url: `${site.url}/`,
  image: [absoluta(PORTADA.src), absoluta('/store/local-galeria.jpg'), absoluta('/store/local-vidriera.jpg')],
  telephone: `+${site.whatsapp}`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Av. Pedro Luro 3050, Galería Luro, Local 8',
    addressLocality: 'Mar del Plata',
    addressRegion: 'Buenos Aires',
    addressCountry: 'AR',
  },
  // Mismo horario que `site.horario`: si cambia uno, cambiar el otro
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:30', closes: '18:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:30', closes: '13:00' },
  ],
  hasMap: site.mapa,
  areaServed: { '@type': 'City', name: 'Mar del Plata' },
  sameAs: [`https://www.instagram.com/${site.instagram}/`],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Servicios',
    itemListElement: SERVICE_GROUPS.flatMap((g) =>
      g.servicios.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.titulo, description: s.texto } })),
    ),
  },
};

const migas = (nombre: string, ruta: string) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: site.nombre, item: `${site.url}/` },
    { '@type': 'ListItem', position: 2, name: nombre, item: absoluta(ruta) },
  ],
});

const grafo = (...items: object[]) => ({ '@context': 'https://schema.org', '@graph': items });

const portada: PageSeo = {
  titulo: `Relojería y antigüedades en Mar del Plata | ${site.nombre}`,
  descripcion:
    'Relojería y antigüedades en Galería Luro, Av. Pedro Luro 3050, Mar del Plata. Service, cambio de pila, compra de oro, tasación y venta de relojes.',
  ruta: '/',
  imagen: PORTADA,
  fotos: [PORTADA.src, '/store/local-galeria.jpg', '/store/local-vidriera.jpg'],
  jsonLd: grafo(negocio, {
    '@type': 'WebSite',
    '@id': `${site.url}/#sitio`,
    url: `${site.url}/`,
    name: site.nombre,
    inLanguage: 'es-AR',
    publisher: { '@id': NEGOCIO },
  }),
};

const militaria: PageSeo = {
  titulo: `Militaria y antigüedades en Mar del Plata | ${site.nombre}`,
  descripcion:
    'Uniformología, armas blancas, instrumentos náuticos y objetos de colección en el local de Galería Luro, Mar del Plata. Consultá por WhatsApp.',
  ruta: militariaHref(),
  imagen: PORTADA,
  fotos: PIEZAS.map((p) => fotoSrc(p, 1)),
  jsonLd: grafo(
    {
      '@type': 'CollectionPage',
      name: 'Militaria y Antigüedades',
      url: absoluta(militariaHref()),
      inLanguage: 'es-AR',
      about: { '@id': NEGOCIO },
    },
    negocio,
    migas('Militaria y Antigüedades', militariaHref()),
  ),
};

function deReloj(w: WatchData): PageSeo {
  const ruta = watchHref(w.slug);
  const nombre = watchName(w);
  const largo = `${nombre} en Mar del Plata | ${site.nombre}`;
  const catalogo = catalogImageOf(w);
  const imagen = w.banner ?? catalogo;
  const fotos = [...new Set([catalogo, ...(w.banner ? [w.banner] : []), ...realPhotosOf(w)].map((f) => f.src))].filter((s) => !s.endsWith('.svg'));
  return {
    titulo: largo.length <= 65 ? largo : `${nombre} | ${site.nombre}`,
    descripcion: describir(w),
    ruta,
    imagen,
    fotos,
    jsonLd: grafo(
      {
        '@type': 'Product',
        '@id': `${absoluta(ruta)}#reloj`,
        name: watchFullName(w),
        description: w.historia.join(' ') || w.resumen,
        category: w.categoria,
        brand: { '@type': 'Brand', name: w.marca },
        model: w.modelo,
        url: absoluta(ruta),
        image: fotos.map(absoluta),
        additionalProperty: w.specs
          .flatMap((g) => g.datos)
          .filter((d) => !/confirmar/i.test(d.valor))
          .map((d) => ({ '@type': 'PropertyValue', name: d.etiqueta, value: d.valor })),
      },
      negocio,
      migas(nombre, ruta),
    ),
  };
}

/** Datos de la página abierta: reloj, colección de militaria o portada. */
export function seoDe(slug: string | null, coleccion: string | null): PageSeo {
  const w = findWatch(slug);
  return w ? deReloj(w) : coleccion === MILITARIA ? militaria : portada;
}

/** Todas las páginas del sitio, para generar los HTML y el mapa. */
export const paginas = (): PageSeo[] => [portada, militaria, ...WATCHES.map(deReloj)];
