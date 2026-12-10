import { useEffect } from 'react';
import { LEGAL_ACTUALIZADO, LEGAL_SECTIONS } from '../config/legal';
import { SERVICE_GROUPS } from '../config/services';
import { site, whatsappUrl } from '../config/site';
import { Catalog } from './Catalog';
import { GoldBuying } from './GoldBuying';

const STRIP = SERVICE_GROUPS.flatMap((g) => g.servicios.map((s) => s.titulo));

/** Página principal: portada, servicios y antigüedades, vitrina de relojes, local y aviso legal. */
export function Home() {
  // Al entrar con un anclaje (por ejemplo /#servicios) el contenido todavía no existía: se baja acá
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const provisorio = LEGAL_SECTIONS.some((s) => s.texto.includes('['));

  return (
    <main id="contenido" className="home">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero__photo" aria-hidden="true" />
        <div className="home-hero__inner">
          <p className="home-hero__badge" data-enter>
            Galería Luro, Local 8, Mar del Plata
          </p>
          <h1 id="home-title" className="home-hero__title" data-enter>
            El tiempo se cuida <em>pieza por pieza.</em>
          </h1>
          <p className="home-hero__lead" data-enter>
            Relojería con taller propio, antigüedades y piezas seleccionadas. Reparamos, tasamos, compramos y vendemos,
            con el trabajo a la vista.
          </p>
          <div className="home-hero__actions" data-enter>
            <a className="btn btn--gold btn--large" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
              Consultar por WhatsApp
            </a>
            <a className="btn btn--large" href="#servicios">
              Ver servicios
            </a>
            <a className="home-hero__more" href="#relojes">
              O explorá los relojes en vitrina
            </a>
          </div>
          {site.reputacion && (
            <p className="home-hero__proof" data-enter>
              <span aria-hidden="true">★</span> {site.reputacion}
            </p>
          )}
        </div>
      </section>

      {/* Cinta decorativa: los mismos servicios están listados abajo */}
      <div className="strip" aria-hidden="true">
        <div className="strip__track">
          {[...STRIP, ...STRIP].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      <section id="servicios" className="section services" aria-labelledby="services-title">
        <div className="section__intro">
          <h2 id="services-title" className="section__title">
            Servicios y <em>antigüedades</em>
          </h2>
          <p className="section__lead">Contanos qué tenés entre manos. Cada consulta llega directo al mostrador.</p>
        </div>
        {SERVICE_GROUPS.map((group) => (
          <div key={group.id} className="services__group">
            <h3 className="services__group-title">{group.titulo}</h3>
            <ul className="services__list" role="list">
              {group.servicios.map((s) => (
                <li key={s.id} className="service">
                  <div>
                    <h4 className="service__title">{s.titulo}</h4>
                    <p className="service__text">{s.texto}</p>
                    <ul className="service__points" role="list">
                      {s.puntos.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <a
                    className="btn service__cta"
                    href={whatsappUrl(s.mensaje)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Consultar por ${s.titulo}`}
                  >
                    Consultar
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <GoldBuying />

      <Catalog />

      <section id="local" className="section visit" aria-labelledby="visit-title">
        <h2 id="visit-title" className="section__title">
          Pasá por <em>el local</em>
        </h2>
        <dl className="visit__data">
          <div>
            <dt>Dirección</dt>
            <dd>{site.direccion}</dd>
          </div>
          <div>
            <dt>Horario</dt>
            <dd>{site.horario}</dd>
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
      </section>

      <section id="legal" className="legal" aria-labelledby="legal-title">
        <details>
          <summary id="legal-title">Términos y aviso legal</summary>
          {provisorio && <p className="legal__draft">Textos provisorios, pendientes de redacción final.</p>}
          {LEGAL_SECTIONS.map((s) => (
            <div key={s.titulo} className="legal__item">
              <h3>{s.titulo}</h3>
              <p>{s.texto}</p>
            </div>
          ))}
          <p className="legal__date">{LEGAL_ACTUALIZADO}</p>
        </details>
      </section>
    </main>
  );
}
