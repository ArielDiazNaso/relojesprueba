# La Máquina del Tiempo · landing del cronógrafo 3D

Landing en español para la relojería: un cronógrafo de acero que se puede girar y desarmar en 3D, la foto real de la pieza con tratamiento de estudio, sus especificaciones y una consulta rápida por WhatsApp.

Stack: React 19 + Vite + TypeScript, Three.js para el visor y GSAP (ScrollTrigger y ScrollTo) para el despiece con scroll y la demo.

## Cómo correrlo

Necesitás Node 20 o más reciente.

```bash
npm install
npm run dev        # servidor local en http://localhost:5173
npm run build      # revisa tipos y genera dist/ para publicar
npm run preview    # sirve dist/ para probar el build
```

`dist/` es un sitio estático: se puede subir a Netlify, Vercel, Cloudflare Pages o cualquier hosting.

## Antes de publicar

En `src/config/site.ts`:

- `whatsapp`: el número real, solo dígitos y en formato internacional (Argentina: `549` + área + número).
- `direccion`, `horario`, `email`, `instagram`: si quedan vacíos, no se muestran.

En `src/config/watch.ts` están los textos de cada pieza y la ficha técnica. Son **valores de referencia** para un cronógrafo automático de este tipo, así que conviene revisarlos con la pieza real.

## La foto del reloj

| Archivo | Para qué |
| --- | --- |
| `public/watch-raw.jpg` | Tu foto original, tal como salió. |
| `public/watch-edit.webp` | La versión editada. Si es posible, recortada **sin fondo** (WebP o PNG con transparencia), de al menos 1600 px de alto. |

1. Copiá la foto original a `public/watch-raw.jpg`. La sección "La pieza real, en el estudio" le aplica un tratamiento de estudio automático (tono, viñeta y barrido de luz) y muestra la comparación.
2. Cuando tengas la editada, guardala en `public/` y activala en `src/config/site.ts`:

   ```ts
   editada: '/watch-edit.webp',
   ```

   Con la editada recortada, el reloj flota sobre un fondo de estudio y suma un reflejo en el piso. El modo **Comparar** muestra original contra editada, y el modo **Editorial** muestra la editada sola con los datos técnicos.

El CSS no puede quitar un fondo sucio: el recorte hay que hacerlo en un editor (Photoshop, Photopea, la función de quitar fondo de tu celular, etc.).

## Modelo 3D

Por ahora el reloj está construido en código, pieza por pieza, en `src/three/parts/`:

| Archivo | Piezas |
| --- | --- |
| `case.ts` | Carrura con asas y fondo atornillado con ventana de zafiro |
| `bezelAndCrystal.ts` | Bisel con inserto taquimétrico y cristal de zafiro |
| `dial.ts` | Esfera, subesferas, índices, ventana de día y fecha, rehaut y agujas (marcan la hora real) |
| `movement.ts` | Platina, disco de fechas, rodaje, puentes con côtes de Genève, rubíes, volante y rotor |
| `crownAndBracelet.ts` | Corona estriada, pulsadores y brazalete de eslabones |

Las medidas están en `src/three/dimensions.ts` (en milímetros) y las escalas se dibujan en canvas en `src/three/textures.ts`. Cada capa se registra en `src/three/buildProceduralWatch.ts` con su dirección y distancia de despiece.

### Usar un modelo .glb propio

1. Copiá el archivo a `public/models/`, por ejemplo `public/models/reloj.glb`.
2. En `src/config/model.ts` poné `url: '/models/reloj.glb'`.
3. Nombrá los objetos del archivo con palabras que el visor reconozca (`cristal`, `bezel`, `dial`, `movement`, `crown`, `case`, `bracelet`, etc.). Así cada uno se asigna a una pieza, se despieza y lleva su etiqueta. Las reglas y las distancias se editan en el mismo archivo.
4. Si la esfera mira hacia otro eje, corregilo con `rotation`.

El visor normaliza el tamaño del modelo. Admite modelos comprimidos con Meshopt. Si el archivo no carga, vuelve al modelo en código y avisa en la consola. Si ningún nombre coincide con las reglas, la consola lista los nombres que encontró.

## Estructura

```
public/            fuentes (con su licencia OFL), favicon, fotos y models/
src/config/        datos de la tienda, piezas y fichas, modelo externo
src/three/         visor (WatchViewer.ts), piezas, texturas, materiales, loader .glb
src/components/    Hero (visor y controles), StudioPhoto, Specs, Contact, encabezado y pie
src/state/         estado compartido entre el visor y las secciones
src/styles/        tokens, base, hero y secciones
```

## Buscadores (SEO)

`npm run build` genera un HTML con el texto completo para la portada, militaria y cada reloj (`scripts/prerender.mjs`), más `sitemap.xml` y `robots.txt`. Títulos, descripciones y datos estructurados salen de `src/seo.ts`; un reloj nuevo en `src/watches/index.ts` se suma solo. Si cambia el horario en `site.ts`, actualizalo también en `src/seo.ts`.

## Notas

- El despiece sigue el scroll del primer bloque. Los botones, la escala y la demo mueven ese mismo scroll, así que todo queda sincronizado.
- En celular, un dedo desplaza la página y dos dedos giran y acercan el reloj.
- Si el sistema pide reducir el movimiento, se desactivan el giro automático y las transiciones suaves.
- Las tipografías (Bodoni Moda e IBM Plex Mono) se sirven desde `public/fonts`, sin depender de Google Fonts.
