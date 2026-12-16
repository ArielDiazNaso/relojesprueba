import { useEffect, useState } from 'react';
import { site, telefonoUrl, whatsappUrl } from '../config/site';
import { catalogHref, onNavClick } from '../router';

interface HeaderProps {
  /** Anclajes de la página actual. Vacío en la vitrina. */
  nav?: { href: string; label: string }[];
  mensajeWhatsapp?: string;
  /** Muestra "‹ Vitrina" para volver al catálogo. */
  back?: boolean;
  /** Destino y texto del enlace de vuelta (por defecto, la vitrina de relojes). */
  backHref?: string;
  backLabel?: string;
}

export function SiteHeader({ nav = [], mensajeWhatsapp, back = false, backHref, backLabel = 'Vitrina' }: HeaderProps) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-header${solid || open ? ' site-header--solid' : ''}`}>
      {back && (
        <a
          href={backHref ?? `${catalogHref()}#relojes`}
          className="site-header__back"
          onClick={onNavClick}
          aria-label={`Volver a ${backLabel === 'Vitrina' ? 'la vitrina' : backLabel.toLowerCase()}`}
        >
          <span aria-hidden="true">‹</span>
          <span className="site-header__back-text">{backLabel}</span>
        </a>
      )}
      <a href={catalogHref()} className="wordmark" onClick={onNavClick}>
        {site.nombre}
      </a>
      {nav.length > 0 && (
        <nav id="site-nav" className={`site-nav${open ? ' site-nav--open' : ''}`} aria-label="Secciones">
          {nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              onClick={(e) => {
                setOpen(false);
                // Un enlace a otra página (no a un anclaje de esta) navega sin recargar
                if (!n.href.startsWith('#')) onNavClick(e);
              }}
            >
              {n.label}
            </a>
          ))}
        </nav>
      )}
      <a
        className="btn btn--small site-header__cta"
        href={whatsappUrl(mensajeWhatsapp)}
        target="_blank"
        rel="noopener noreferrer"
      >
        WhatsApp
      </a>
      {nav.length > 0 && (
        <button
          type="button"
          className="site-header__menu"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen(!open)}
        >
          <span aria-hidden="true" />
        </button>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="wordmark">
        {site.nombre}: {site.bajada}.
      </p>
      {site.direccion && <p>{site.direccion}</p>}
      <p>{site.horario}</p>
      <p>
        <a href={telefonoUrl}>{site.telefono}</a>
      </p>
      <p>
        <a href={`${catalogHref()}#legal`} onClick={onNavClick}>
          Términos y aviso legal
        </a>
      </p>
      {site.instagram && (
        <p>
          <a href={`https://instagram.com/${site.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </p>
      )}
    </footer>
  );
}
