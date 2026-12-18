import { straps } from '../config/straps';
import { whatsappUrl } from '../config/site';
import { ZoomPhoto } from './Lightbox';
import '../styles/straps.css';

/** Galería de correas (#correas) en la portada: fotos con zoom y consulta directa. */
export function Straps() {
  return (
    <section id="correas" className="straps" aria-labelledby="straps-title">
      <div className="straps__inner">
        <header className="straps__intro">
          <p className="straps__eyebrow">{straps.etiqueta}</p>
          <h2 id="straps-title" className="section__title">
            {straps.titulo} <em>{straps.tituloDestacado}</em>
          </h2>
          <p className="section__lead">{straps.bajada}</p>
        </header>

        <ul className="straps__gallery" role="list" data-zoom-group>
          {straps.fotos.map((f) => (
            <li key={f.src}>
              <ZoomPhoto src={f.src} alt={f.alt}>
                <img src={f.src} alt={f.alt} width={f.ancho} height={f.alto} loading="lazy" decoding="async" />
              </ZoomPhoto>
            </li>
          ))}
        </ul>

        <a className="btn btn--gold btn--large" href={whatsappUrl(straps.mensajeWhatsapp)} target="_blank" rel="noopener noreferrer">
          {straps.cta}
        </a>
      </div>
    </section>
  );
}
