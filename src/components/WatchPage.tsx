import { lazy, useEffect } from 'react';
import { ZoomPhoto } from './Lightbox';
import { whatsappUrl } from '../config/site';
import { viewerStore } from '../state/viewerStore';
import { consultaWhatsapp, partsFor, realPhotosOf, watchFullName } from '../watches';
import type { WatchData } from '../watches/types';
import { Contact, WhatsAppIcon } from './Contact';
import { LazyMount } from './LazyMount';
import { OriginMark } from './OriginMark';
import { Specs } from './Specs';

const Hero = lazy(() => import('./Hero').then((m) => ({ default: m.Hero })));

/** Datos sueltos de todas las fichas técnicas, sin los que están "a confirmar", para el resumen del banner. */
const resumenSpecs = (w: WatchData, max = 8) =>
  w.specs
    .flatMap((g) => g.datos)
    .filter((d) => !/a confirmar/i.test(d.valor))
    .slice(0, max);

/**
 * Página de un reloj, de arriba hacia abajo:
 * 1. banner con la ficha (título, historia, datos, WhatsApp) · 2. fotos reales · 3. modelo 3D desarmable.
 * Después, el detalle de piezas y la consulta. La foto de catálogo queda solo en la vitrina.
 */
export function WatchPage({ watch }: { watch: WatchData }) {
  const reales = realPhotosOf(watch);
  const datos = resumenSpecs(watch);
  // Foto vertical puesta como banner provisorio: se recorta a 16:9 hasta que llegue el definitivo
  const bannerVertical = !!watch.banner && watch.banner.ancho < watch.banner.alto;

  useEffect(() => {
    viewerStore.reset();
  }, [watch]);

  return (
    <main id="contenido">
      {/* 1º Banner con la ficha */}
      <section
        id="ficha"
        className={`wp-banner${watch.banner ? '' : ' wp-banner--sin-imagen'}${bannerVertical ? ' wp-banner--recorte' : ''}`}
        aria-labelledby="watch-title"
      >
        {watch.banner && (
          <figure className="wp-banner__media">
            <img src={watch.banner.src} alt={watch.banner.alt} width={watch.banner.ancho} height={watch.banner.alto} fetchPriority="high" style={{ objectPosition: watch.banner.foco }} />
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

      {/* 2º Fotos reales */}
      {reales.length > 0 && (
        <section id="pieza-real" className="section real" aria-labelledby="real-title">
          <div className="section__intro">
            <h2 id="real-title" className="section__title">
              Fotos de la pieza real
            </h2>
            <p className="section__lead">Tomas del reloj que tenemos en el local, tal como está.</p>
          </div>
          <ul className="real__grid" data-zoom-group>
            {reales.map((f) => (
              <li key={f.src}>
                <figure className="real__item">
                  <ZoomPhoto src={f.src} alt={f.alt}><img src={f.src} alt={f.alt} width={f.ancho} height={f.alto} loading="lazy" style={{ objectPosition: f.foco }} /></ZoomPhoto>
                  <figcaption>{f.alt}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 3º Modelo 3D desarmable: se arma recién cuando está cerca de la pantalla */}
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
