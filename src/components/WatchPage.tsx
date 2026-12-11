import { useEffect, useState } from 'react';
import { site, whatsappUrl } from '../config/site';
import { viewerStore } from '../state/viewerStore';
import { consultaWhatsapp, partsFor, watchFullName, watchName } from '../watches';
import type { WatchData } from '../watches/types';
import { Contact, WhatsAppIcon } from './Contact';
import { Hero } from './Hero';
import { Specs } from './Specs';

/** Página de un reloj: arranca con el visor 3D; después fotos e historia, especificaciones y consulta. */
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
      <Hero
        marca={watch.marca}
        modelo={watch.modelo}
        origen={watch.origen}
        categoria={watch.categoria}
        partes={partsFor(watch)}
        modelStyle={watch.modelo3d}
      />

      <section id="fotos" className="watch" aria-labelledby="watch-title">
        <figure className="watch__media">
          <div className="watch__frame">
            <img
              key={actual.src}
              src={actual.src}
              alt={actual.alt}
              width={actual.ancho}
              height={actual.alto}
              loading="lazy"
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
          <h2 id="watch-title" className="watch__title">
            La historia de la pieza
          </h2>
          <div className="watch__story">
            {watch.historia.map((linea) => (
              <p key={linea}>{linea}</p>
            ))}
          </div>
          {watch.estado && <p className="watch__state">{watch.estado}</p>}
          {watch.referencia && <p className="watch-meta">Ref. {watch.referencia}</p>}
          <div className="watch__actions">
            <a
              className="btn btn--wa btn--large"
              href={whatsappUrl(consultaWhatsapp(watch))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Consultar por WhatsApp
            </a>
          </div>
        </div>
      </section>

      {watch.fotosReales && watch.fotosReales.length > 0 && (
        <section id="pieza-real" className="section real" aria-labelledby="real-title">
          <div className="section__intro">
            <h2 id="real-title" className="section__title">
              La pieza real
            </h2>
            <p className="section__lead">Tomas sin retocar del reloj que tenemos en el local, para comparar con las fotos de estudio.</p>
          </div>
          <ul className="real__grid">
            {watch.fotosReales.map((f) => (
              <li key={f.src}>
                <figure className="real__item">
                  <img src={f.src} alt={f.alt} width={f.ancho} height={f.alto} loading="lazy" />
                  <figcaption>{f.alt}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Specs specs={watch.specs} />
      <Contact pieza={watchFullName(watch)} mensaje={consultaWhatsapp(watch)} />
    </main>
  );
}
