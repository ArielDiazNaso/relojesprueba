import { gold } from '../config/gold';
import { site, whatsappUrl } from '../config/site';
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
        </header>

        <h3 className="gold__subtitle">Qué compramos</h3>
        <ul className="gold__cards" role="list">
          {gold.queCompramos.map((item) => (
            <li key={item.id} className="gold__card">
              <h4 className="gold__card-title">{item.titulo}</h4>
              <p className="gold__card-text">{item.texto}</p>
            </li>
          ))}
        </ul>

        <h3 className="gold__subtitle">Cómo es el proceso</h3>
        <ol className="gold__steps">
          {gold.pasos.map((paso, i) => (
            <li key={paso.titulo} className="gold__step">
              <span className="gold__step-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h4 className="gold__step-title">{paso.titulo}</h4>
                <p className="gold__step-text">{paso.texto}</p>
              </div>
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
          </dl>
        </div>
      </div>
    </section>
  );
}
