import { useEffect, useState } from 'react';
import { site, whatsappUrl } from '../config/site';

export function SiteHeader() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-header${solid ? ' site-header--solid' : ''}`}>
      <a href="#pieza" className="wordmark">
        {site.nombre}
      </a>
      <nav className="site-nav" aria-label="Secciones">
        <a href="#pieza">Pieza 3D</a>
        <a href="#foto">Foto de estudio</a>
        <a href="#especificaciones">Especificaciones</a>
        <a href="#consulta">Consulta</a>
      </nav>
      <a className="btn btn--small" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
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
