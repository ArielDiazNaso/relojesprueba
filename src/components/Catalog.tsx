import { site, whatsappUrl } from '../config/site';
import { onNavClick, watchHref } from '../router';
import { WATCHES, catalogImageOf, watchName } from '../watches';

/** Vitrina: grilla de fotos de catálogo. Cada una abre la ficha del reloj. */
export function Catalog() {
  return (
    <section id="relojes" className="catalog" aria-labelledby="catalog-title">
      <header className="section__intro">
        <h2 id="catalog-title" className="section__title">
          Relojes en <em>vitrina</em>
        </h2>
        <p className="section__lead">Piezas que pasaron por nuestro taller, para verlas de cerca y en 3D.</p>
      </header>

      <ul className="catalog__grid" role="list">
        {WATCHES.map((w) => {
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
        Sumamos piezas a medida que salen del taller. Si buscás algo puntual,{' '}
        <a className="link" href={whatsappUrl(`Hola, estoy buscando un reloj y quería consultar en ${site.nombre}.`)} target="_blank" rel="noopener noreferrer">
          contanos por WhatsApp
        </a>
        .
      </p>
    </section>
  );
}
