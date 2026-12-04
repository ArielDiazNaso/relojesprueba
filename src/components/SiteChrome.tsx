import { useEffect, useState } from 'react';
import { site, whatsappUrl } from '../config/site';
import { catalogHref, onNavClick } from '../router';

interface HeaderProps {
  /** Anclajes de la página actual. Vacío en la vitrina. */
  nav?: { href: string; label: string }[];
  mensajeWhatsapp?: string;
  /** Muestra "‹ Vitrina" para volver al catálogo. */
  back?: boolean;
}

export function SiteHeader({ nav = [], mensajeWhatsapp, back = false }: HeaderProps) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-header${solid ? ' site-header--solid' : ''}`}>
      {back && (
        <a href={catalogHref()} className="site-header__back" onClick={onNavClick} aria-label="Volver a la vitrina">
          <span aria-hidden="true">‹</span>
          <span className="site-header__back-text">Vitrina</span>
        </a>
      )}
      <a href={catalogHref()} className="wordmark" onClick={onNavClick}>
        {site.nombre}
      </a>
      {nav.length > 0 && (
        <nav className="site-nav" aria-label="Secciones">
          {nav.map((n) => (
            <a key={n.href} href={n.href}>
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
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="wordmark">{site.nombre}</p>
      <p>{site.bajada}</p>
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
