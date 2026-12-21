/**
 * Último paso de `npm run build`: escribe un HTML con el contenido completo por página
 * (portada, militaria y cada reloj), más sitemap.xml y robots.txt. Los datos salen de src/seo.ts.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(raiz, 'dist');
const ssr = join(raiz, '.ssr');

const { render, paginas, absoluta } = await import(pathToFileURL(join(ssr, 'entry-server.js')).href);
const plantilla = await readFile(join(dist, 'index.html'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function cabecera(p) {
  const url = esc(absoluta(p.ruta));
  const img = esc(absoluta(p.imagen.src));
  return `<title>${esc(p.titulo)}</title>
    <meta name="description" content="${esc(p.descripcion)}" />
    <link rel="canonical" href="${url}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="La Máquina del Tiempo" />
    <meta property="og:locale" content="es_AR" />
    <meta property="og:title" content="${esc(p.titulo)}" />
    <meta property="og:description" content="${esc(p.descripcion)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${img}" />
    <meta property="og:image:width" content="${p.imagen.ancho}" />
    <meta property="og:image:height" content="${p.imagen.alto}" />
    <meta property="og:image:alt" content="${esc(p.imagen.alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(p.jsonLd).replace(/</g, '\\u003c')}</script>`;
}

const SEO = /<!--seo-->[\s\S]*?<!--\/seo-->/;
const RAIZ = '<div id="root"></div>';
if (!SEO.test(plantilla) || !plantilla.includes(RAIZ)) throw new Error('index.html perdió las marcas <!--seo--> o el <div id="root">');

const lista = paginas();
for (const p of lista) {
  const contenido = render(p.ruta);
  if (!contenido.includes('<h1')) throw new Error(`${p.ruta} salió sin título principal`);
  const html = plantilla.replace(SEO, () => cabecera(p)).replace(RAIZ, () => `<div id="root">${contenido}</div>`);
  const archivo = join(dist, p.ruta, 'index.html');
  await mkdir(dirname(archivo), { recursive: true });
  await writeFile(archivo, html);
}

const urls = lista
  .map((p) => {
    const fotos = p.fotos.map((f) => `\n    <image:image><image:loc>${esc(absoluta(f))}</image:loc></image:image>`).join('');
    return `  <url>\n    <loc>${esc(absoluta(p.ruta))}</loc>${fotos}\n  </url>`;
  })
  .join('\n');
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`,
);
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${absoluta('/sitemap.xml')}\n`);
await rm(ssr, { recursive: true, force: true });
console.log(`Prerender: ${lista.length} páginas, sitemap.xml y robots.txt`);
