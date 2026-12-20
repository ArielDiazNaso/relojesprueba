import { site, whatsappUrl } from '../config/site';
import { SOLD } from '../config/sold';
import { onNavClick, watchHref } from '../router';
import { WATCHES, catalogImageOf, watchName } from '../watches';

/** Vitrina: grilla de fotos de catálogo. Cada una abre la ficha del reloj; los vendidos van solo como foto con su nombre, mezclados entre los demás. */
export function Catalog() {
  // Los vendidos se mezclan entre los publicados: uno al tercio y otro a los dos tercios de la grilla
  const items: ({ w: (typeof WATCHES)[number] } | { v: (typeof SOLD)[number] })[] = WATCHES.map((w) => ({ w }));
  SOLD.forEach((v, i) => items.splice(Math.round((WATCHES.length * (i + 1)) / (SOLD.length + 1)) + i, 0, { v }));
  return (
    <section id="relojes" className="catalog" aria-labelledby="catalog-title">
      <header className="section__intro">
        <h2 id="catalog-title" className="section__title">
          Relojes en <em>vitrina</em>
        </h2>
        <p className="section__lead">Lo publicado es una pequeña parte de nuestra colección: para verlas de cerca y en 3D.</p>
      </header>

      <ul className="catalog__grid" role="list">
        {items.map((it) => {
          if ('v' in it) {
            const v = it.v;
            return (
              <li key={v.src} className="tile tile--sold">
                <img src={v.src} alt={v.alt} width={v.ancho} height={v.alto} loading="lazy" />
                <span className="tile__caption">
                  <span className="tile__brand">{v.marca}</span>
                  <span className="tile__name">{v.modelo}</span>
                  <span className="tile__more" aria-hidden="true">Vendido</span>
                </span>
              </li>
            );
          }
          const w = it.w;
          const img = catalogImageOf(w);
          return (
            <li key={w.slug}>
              <a className="tile" href={watchHref(w.slug)} onClick={onNavClick} title={`Ver el ${watchName(w)}`}>
                <img src={img.src} alt={img.alt} width={img.ancho} height={img.alto} loading="lazy" />
                <span className="tile__caption">
                  <span className="tile__brand">{w.marca}</span>
                  <span className="tile__name">{w.modelo}</span>
                  <span className="tile__more" aria-hidden="true">
                    {w.referencia ? w.referencia : 'Ver la pieza'}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      <p className="catalog__more">
        Si buscás algo puntual,{' '}
        <a className="link" href={whatsappUrl(`Hola, estoy buscando un reloj y quería consultar en ${site.nombre}.`)} target="_blank" rel="noopener noreferrer">
          contanos por WhatsApp
        </a>
        .
      </p>
    </section>
  );
}
