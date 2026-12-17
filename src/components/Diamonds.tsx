import { diamonds } from '../config/diamonds';
import { whatsappUrl } from '../config/site';
import '../styles/diamonds.css';

/** Galería de brillantes naturales (#brillantes) en la página principal: solo fotos y consulta. */
export function Diamonds() {
  return (
    <section id="brillantes" className="diamonds" aria-labelledby="diamonds-title">
      <div className="diamonds__inner">
        <header className="diamonds__intro">
          <p className="diamonds__eyebrow">{diamonds.etiqueta}</p>
          <h2 id="diamonds-title" className="section__title">
            {diamonds.titulo} <em>{diamonds.tituloDestacado}</em>
          </h2>
          <p className="section__lead">{diamonds.bajada}</p>
        </header>

        <ul className="diamonds__gallery" role="list">
          {diamonds.fotos.map((f) => (
            <li key={f.src}>
              <figure className="diamonds__photo">
                <img src={f.src} alt={f.alt} width={f.ancho} height={f.alto} loading="lazy" decoding="async" />
                <figcaption>{f.pie}</figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <a className="btn btn--gold btn--large" href={whatsappUrl(diamonds.mensajeWhatsapp)} target="_blank" rel="noopener noreferrer">
          {diamonds.cta}
        </a>
      </div>
    </section>
  );
}
