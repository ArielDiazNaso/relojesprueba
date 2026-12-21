import { useEffect } from 'react';
import { LEGAL_ACTUALIZADO, LEGAL_SECTIONS } from '../config/legal';
import { SERVICE_GROUPS } from '../config/services';
import { site, whatsappUrl } from '../config/site';
import { Catalog } from './Catalog';
import { Diamonds } from './Diamonds';
import { GoldBuying } from './GoldBuying';
import { MilitariaTeaser } from './MilitariaPage';
import { PocketSection } from './PocketSection';
import { Services } from './Services';
import { Straps } from './Straps';
import { StoreSection } from './StoreSection';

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
            {site.direccion}
          </p>
          <h1 id="home-title" className="home-hero__title" data-enter>
            El Tiempo <em>se cuida.</em>
          </h1>
          <p className="home-hero__lead" data-enter>
            Relojería y Antigüedades. Tasamos, compramos y vendemos.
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
              {site.reputacion}
              <span className="home-hero__stars" aria-hidden="true">
                ★★★★★
              </span>
            </p>
          )}
          <p className="home-hero__note" data-enter>
            Todas las fotos publicadas pertenecen al artículo disponible, sin edición digital, tal cual se encuentran en el local.
          </p>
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

      <Services />

      <Straps />

      <GoldBuying />

      <Diamonds />

      <Catalog />

      <PocketSection />

      <MilitariaTeaser />

      <StoreSection />

      <section id="legal" className="legal" data-nosnippet aria-labelledby="legal-title">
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
