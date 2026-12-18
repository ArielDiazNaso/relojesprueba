import { site, telefonoUrl, whatsappUrl } from '../config/site';
import { ZoomPhoto } from './Lightbox';
import { STORE_INTRO, STORE_PHOTOS, STORE_PILLARS } from '../config/store';
import '../styles/store.css';

/** "Nuestro local": presentación, respaldo en CABA, fotos reales, dirección y horario. */
export function StoreSection() {
  return (
    <section id="local" className="section store" aria-labelledby="store-title">
      <div className="store__head">
        <div>
          <h2 id="store-title" className="section__title">
            Nuestro <em>local</em>
          </h2>
          <p className="section__lead store__lead">{STORE_INTRO.bajada}</p>
        </div>
        <ol className="store__pillars" role="list">
          {STORE_PILLARS.map((p) => (
            <li key={p.titulo}>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>

      {STORE_PHOTOS.length > 0 && (
        <div className="store__photos" data-zoom-group data-count={STORE_PHOTOS.length}>
          {STORE_PHOTOS.map((f, i) => (
            <figure key={f.src} className="store__photo">
              <ZoomPhoto src={f.src} alt={f.alt}><img
                src={f.src}
                alt={f.alt}
                width={1280}
                height={720}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
              /></ZoomPhoto>
              <figcaption>{f.pie}</figcaption>
            </figure>
          ))}
        </div>
      )}

      <div className="store__visit">
        <dl className="visit__data">
          <div>
            <dt>Dirección</dt>
            <dd>{site.direccion}</dd>
          </div>
          <div>
            <dt>Horario</dt>
            <dd>{site.horario}</dd>
          </div>
          <div>
            <dt>Celular</dt>
            <dd>
              <a href={telefonoUrl}>{site.telefono}</a>
            </dd>
          </div>
        </dl>
        <div className="visit__actions">
          <a className="btn btn--gold btn--large" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
            Escribir por WhatsApp
          </a>
          <a className="btn btn--large" href={site.mapa} target="_blank" rel="noopener noreferrer">
            Cómo llegar
          </a>
        </div>
      </div>
    </section>
  );
}
