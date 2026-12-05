import { site, whatsappUrl } from '../config/site';
import { onNavClick, watchHref } from '../router';
import { WATCHES, watchName } from '../watches';
import { OriginMark } from './OriginMark';

/** Vitrina: cada reloj ocupa su propia fila, con la foto alternando de lado. */
export function Catalog() {
  return (
    <section id="relojes" className="catalog" aria-labelledby="catalog-title">
      <header className="section__intro">
        <h2 id="catalog-title" className="section__title">
          Relojes en <em>vitrina</em>
        </h2>
        <p className="section__lead">Piezas que pasaron por nuestro taller, para verlas de cerca y en 3D.</p>
      </header>

      <ul className="catalog__list" role="list">
        {WATCHES.map((w) => (
          <li key={w.slug}>
            <a className="showcase" href={watchHref(w.slug)} onClick={onNavClick} title={`Ver el ${watchName(w)}`}>
              <div className="showcase__media">
                <img
                  src={w.fotos[0].src}
                  alt={w.fotos[0].alt}
                  width={w.fotos[0].ancho}
                  height={w.fotos[0].alto}
                  loading="lazy"
                />
              </div>
              <div className="showcase__body">
                <p className="watch-brand">{w.marca}</p>
                <h3 className="showcase__model">{w.modelo}</h3>
                <p className="showcase__summary">{w.resumen}</p>
                <p className="watch-meta">
                  <OriginMark origen={w.origen} />
                  {w.referencia && <span>Ref. {w.referencia}</span>}
                </p>
                <span className="btn btn--accent showcase__cta">Ver la pieza</span>
              </div>
            </a>
          </li>
        ))}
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
