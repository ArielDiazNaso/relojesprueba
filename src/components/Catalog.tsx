import { site, whatsappUrl } from '../config/site';
import { onNavClick, watchHref } from '../router';
import { WATCHES, watchName } from '../watches';
import { OriginMark } from './OriginMark';

/** Vitrina: el primer reloj va destacado; los siguientes se suman en grilla debajo. */
export function Catalog() {
  const [destacado, ...resto] = WATCHES;

  return (
    <main id="contenido" className="catalog">
      <header className="catalog__intro">
        <h1 className="catalog__title">Piezas en vitrina</h1>
        <p className="catalog__lead">Relojes que pasaron por nuestro taller y hoy están a la venta.</p>
      </header>

      {destacado && (
        <a
          className="showcase"
          href={watchHref(destacado.slug)}
          onClick={onNavClick}
          title={`Ver el ${watchName(destacado)}`}
        >
          <div className="showcase__media">
            <img
              src={destacado.fotos[0].src}
              alt={destacado.fotos[0].alt}
              width={destacado.fotos[0].ancho}
              height={destacado.fotos[0].alto}
              fetchPriority="high"
            />
          </div>
          <div className="showcase__body">
            <p className="watch-brand">{destacado.marca}</p>
            <h2 className="showcase__model">{destacado.modelo}</h2>
            <p className="showcase__summary">{destacado.resumen}</p>
            <p className="watch-meta">
              <OriginMark origen={destacado.origen} />
            </p>
            <span className="btn btn--accent showcase__cta">Ver la pieza</span>
          </div>
        </a>
      )}

      {resto.length > 0 && (
        <ul className="catalog__grid" role="list">
          {resto.map((w) => (
            <li key={w.slug}>
              <a className="watch-card" href={watchHref(w.slug)} onClick={onNavClick}>
                <img src={w.fotos[0].src} alt="" width={w.fotos[0].ancho} height={w.fotos[0].alto} loading="lazy" />
                <span className="watch-brand">{w.marca}</span>
                <span className="watch-card__model">{w.modelo}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <p className="catalog__more">
        Sumamos piezas a medida que salen del taller. Si buscás algo puntual,{' '}
        <a className="link" href={whatsappUrl(`Hola, estoy buscando un reloj y quería consultar en ${site.nombre}.`)} target="_blank" rel="noopener noreferrer">
          contanos por WhatsApp
        </a>
        .
      </p>
    </main>
  );
}
