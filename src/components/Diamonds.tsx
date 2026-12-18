import { diamonds } from '../config/diamonds';
import { whatsappUrl } from '../config/site';
import { ZoomPhoto } from './Lightbox';
import '../styles/diamonds.css';

/** Brillantes naturales (#brillantes) en la portada: tres piezas con sus fotos y consulta directa. */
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

        <ul className="diamonds__list" role="list">
          {diamonds.piezas.map((p) => {
            const [principal, ...resto] = p.fotos;
            return (
              <li key={p.titulo}>
                <figure className="diamonds__card" data-zoom-group>
                  <div className="diamonds__main">
                    <ZoomPhoto src={principal.src} alt={principal.alt}>
                      <img src={principal.src} alt={principal.alt} width={principal.ancho} height={principal.alto} loading="lazy" decoding="async" />
                    </ZoomPhoto>
                  </div>
                  {resto.length > 0 && (
                    <div className="diamonds__thumbs">
                      {resto.map((f) => (
                        <ZoomPhoto key={f.src} src={f.src} alt={f.alt}>
                          <img src={f.src} alt={f.alt} width={f.ancho} height={f.alto} loading="lazy" decoding="async" />
                        </ZoomPhoto>
                      ))}
                    </div>
                  )}
                  <figcaption>{p.titulo}</figcaption>
                </figure>
              </li>
            );
          })}
        </ul>

        <a className="btn btn--gold btn--large" href={whatsappUrl(diamonds.mensajeWhatsapp)} target="_blank" rel="noopener noreferrer">
          {diamonds.cta}
        </a>
      </div>
    </section>
  );
}
