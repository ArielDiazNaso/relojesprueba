import { useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site, whatsappUrl } from '../config/site';
import { viewerStore } from '../state/viewerStore';
import { catalogImageOf, consultaWhatsapp, partsFor, realPhotosOf, watchFullName, watchName } from '../watches';
import type { WatchData } from '../watches/types';
import { Contact, WhatsAppIcon } from './Contact';
import { Hero } from './Hero';
import { LazyMount } from './LazyMount';
import { OriginMark } from './OriginMark';
import { Specs } from './Specs';

/** Datos sueltos de todas las fichas técnicas, sin los que están "a confirmar", para el resumen del banner. */
const resumenSpecs = (w: WatchData, max = 8) =>
  w.specs
    .flatMap((g) => g.datos)
    .filter((d) => !/a confirmar/i.test(d.valor))
    .slice(0, max);

/**
 * Página de un reloj, de arriba hacia abajo:
 * 1. imagen de catálogo · 2. banner con la ficha (título, historia, datos, WhatsApp) ·
 * 3. fotos reales · 4. modelo 3D desarmable. Después, el detalle de piezas y la consulta.
 */
export function WatchPage({ watch }: { watch: WatchData }) {
  const mainRef = useRef<HTMLElement>(null);
  const catalogo = catalogImageOf(watch);
  const reales = realPhotosOf(watch);
  const datos = resumenSpecs(watch);

  useEffect(() => {
    const prev = document.title;
    document.title = `${watchName(watch)} · ${site.nombre}`;
    viewerStore.reset();
    return () => {
      document.title = prev;
    };
  }, [watch]);

  // El despiece del 3D va atado al scroll: si las fotos de arriba cambian el alto de la página al
  // cargar, se vuelven a calcular los tramos para que no se desfasen.
  useEffect(() => {
    const el = mainRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let t = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
    };
  }, []);

  return (
    <main id="contenido" ref={mainRef}>
      {/* 1º Imagen de catálogo */}
      <section id="catalogo" className="wp-cover" aria-label={`Foto de catálogo del ${watchName(watch)}`}>
        <figure className="wp-cover__frame">
          <img src={catalogo.src} alt={catalogo.alt} width={catalogo.ancho} height={catalogo.alto} fetchPriority="high" />
        </figure>
      </section>

      {/* 2º Banner con la ficha */}
      <section id="ficha" className="wp-banner" aria-labelledby="watch-title">
        {watch.banner && (
          <figure className="wp-banner__media">
            <img src={watch.banner.src} alt={watch.banner.alt} width={watch.banner.ancho} height={watch.banner.alto} loading="lazy" />
          </figure>
        )}
        <div className="wp-banner__body">
          <div className="wp-banner__head">
            <p className="watch-brand">{watch.marca}</p>
            <h1 id="watch-title" className="watch__title">
              {watch.modelo}
            </h1>
            <p className="watch-meta">
              <OriginMark origen={watch.origen} />
              {watch.referencia && <span>{watch.referencia}</span>}
              <span>{watch.categoria}</span>
            </p>
          </div>

          <div className="watch__story">
            {watch.historia.map((linea) => (
              <p key={linea}>{linea}</p>
            ))}
            {watch.estado && <p className="watch__state">{watch.estado}</p>}
          </div>

          {datos.length > 0 && (
            <dl className="wp-banner__specs" aria-label="Especificaciones técnicas">
              {datos.map((d) => (
                <div key={`${d.etiqueta}-${d.valor}`}>
                  <dt>{d.etiqueta}</dt>
                  <dd>{d.valor}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="watch__actions">
            <a className="btn btn--wa btn--large" href={whatsappUrl(consultaWhatsapp(watch))} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              Consultar por WhatsApp
            </a>
            <a className="link" href="#especificaciones">
              Ver todas las especificaciones
            </a>
          </div>
        </div>
      </section>

      {/* 3º Fotos reales */}
      {reales.length > 0 && (
        <section id="pieza-real" className="section real" aria-labelledby="real-title">
          <div className="section__intro">
            <h2 id="real-title" className="section__title">
              Fotos de la pieza real
            </h2>
            <p className="section__lead">Tomas del reloj que tenemos en el local, tal como está.</p>
          </div>
          <ul className="real__grid">
            {reales.map((f) => (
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

      {/* 4º Modelo 3D desarmable: se arma recién cuando está cerca de la pantalla */}
      <LazyMount id="pieza">
        <Hero
          marca={watch.marca}
          modelo={watch.modelo}
          origen={watch.origen}
          categoria={watch.categoria}
          partes={partsFor(watch)}
          modelStyle={watch.modelo3d}
        />
      </LazyMount>

      <Specs specs={watch.specs} />
      <Contact pieza={watchFullName(watch)} mensaje={consultaWhatsapp(watch)} />
    </main>
  );
}
