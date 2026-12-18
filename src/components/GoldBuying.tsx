import { gold } from '../config/gold';
import { ZoomPhoto } from './Lightbox';
import { site, telefonoUrl, whatsappUrl } from '../config/site';
import '../styles/gold.css';

/** Sección destacada de compra de oro (#compra-oro) en la página principal. */
export function GoldBuying() {
  return (
    <section id="compra-oro" className="gold" aria-labelledby="gold-title">
      <div className="gold__inner">
        <header className="gold__intro">
          <p className="gold__eyebrow">{gold.etiqueta}</p>
          <h2 id="gold-title" className="section__title">
            {gold.titulo} <em>{gold.tituloDestacado}</em>
          </h2>
          <p className="section__lead">{gold.bajada}</p>
          <ul className="gold__chips" role="list">
            {gold.chips.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </header>

        <ul className="gold__gallery" role="list" data-zoom-group>
          {gold.fotos.map((f) => (
            <li key={f.src}>
              <figure className="gold__photo">
                <ZoomPhoto src={f.src} alt={f.alt}><img src={f.src} alt={f.alt} width={f.ancho} height={f.alto} loading="lazy" decoding="async" /></ZoomPhoto>
                <figcaption>{f.pie}</figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <ol className="gold__steps">
          {gold.pasos.map((paso, i) => (
            <li key={paso} className="gold__step">
              <span className="gold__step-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="gold__step-title">{paso}</span>
            </li>
          ))}
        </ol>

        <div className="gold__cta">
          <a
            className="btn btn--gold btn--large"
            href={whatsappUrl(gold.mensajeWhatsapp)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {gold.cta}
          </a>
          <dl className="gold__info">
            <div>
              <dt>Dónde</dt>
              <dd>{site.direccion}</dd>
            </div>
            <div>
              <dt>Horario</dt>
              <dd>{site.horario || 'A confirmar'}</dd>
            </div>
            <div>
              <dt>Celular</dt>
              <dd>
                <a href={telefonoUrl}>{site.telefono}</a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
