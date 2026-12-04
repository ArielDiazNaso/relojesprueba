import { useEffect, useState } from 'react';
import { site, whatsappUrl } from '../config/site';
import { catalogHref, onNavClick } from '../router';
import { viewerStore } from '../state/viewerStore';
import { watchName } from '../watches';
import type { WatchData } from '../watches/types';
import { Contact } from './Contact';
import { Hero } from './Hero';
import { OriginMark } from './OriginMark';
import { Specs } from './Specs';

/** Página de un reloj: fotos y datos arriba, visor 3D, especificaciones y consulta. */
export function WatchPage({ watch }: { watch: WatchData }) {
  const [foto, setFoto] = useState(0);
  const actual = watch.fotos[foto] ?? watch.fotos[0];

  useEffect(() => {
    const prev = document.title;
    document.title = `${watchName(watch)} · ${site.nombre}`;
    viewerStore.reset();
    return () => {
      document.title = prev;
    };
  }, [watch]);

  return (
    <main id="contenido">
      <section className="watch" aria-labelledby="watch-title">
        <a className="watch__back link" href={catalogHref()} onClick={onNavClick}>
          <span aria-hidden="true">‹</span> Volver a la vitrina
        </a>

        <div className="watch__heading">
          <p className="watch-brand">{watch.marca}</p>
          <h1 id="watch-title" className="watch__model">
            {watch.modelo}
          </h1>
          <p className="watch-meta">
            <OriginMark origen={watch.origen} />
            {watch.referencia && <span>Ref. {watch.referencia}</span>}
          </p>
        </div>

        <figure className="watch__media">
          <div className="watch__frame">
            <img
              key={actual.src}
              src={actual.src}
              alt={actual.alt}
              width={actual.ancho}
              height={actual.alto}
              fetchPriority="high"
            />
          </div>
          {watch.fotos.length > 1 && (
            <div className="watch__thumbs" role="group" aria-label="Fotos de la pieza">
              {watch.fotos.map((f, i) => (
                <button
                  key={f.src}
                  type="button"
                  className="watch__thumb"
                  aria-pressed={i === foto}
                  aria-label={`Foto ${i + 1} de ${watch.fotos.length}`}
                  onClick={() => setFoto(i)}
                >
                  <img src={f.src} alt="" width={f.ancho} height={f.alto} loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </figure>

        <div className="watch__body">
          <div className="watch__story">
            {watch.historia.map((linea) => (
              <p key={linea}>{linea}</p>
            ))}
          </div>
          {watch.estado && <p className="watch__state">{watch.estado}</p>}
          <div className="watch__actions">
            <a
              className="btn btn--accent btn--large"
              href={whatsappUrl(watch.mensajeWhatsapp)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Consultar por WhatsApp
            </a>
            <a className="btn" href="#pieza">
              Ver en 3D
            </a>
          </div>
        </div>
      </section>

      <Hero />
      <Specs specs={watch.specs} />
      <Contact pieza={watchName(watch)} mensajeWhatsapp={watch.mensajeWhatsapp} />
    </main>
  );
}
