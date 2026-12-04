import { Catalog } from './components/Catalog';
import { SiteFooter, SiteHeader } from './components/SiteChrome';
import { WatchPage } from './components/WatchPage';
import { useWatchSlug } from './router';
import { findWatch } from './watches';

const WATCH_NAV = [
  { href: '#pieza', label: 'Pieza 3D' },
  { href: '#especificaciones', label: 'Especificaciones' },
  { href: '#consulta', label: 'Consulta' },
];

export function App() {
  // Si el slug no existe (enlace viejo o mal copiado) se muestra la vitrina
  const watch = findWatch(useWatchSlug());

  return (
    <>
      <a className="skip-link" href={watch ? '#consulta' : '#contenido'}>
        {watch ? 'Ir a la consulta' : 'Ir al contenido'}
      </a>
      <SiteHeader nav={watch ? WATCH_NAV : []} mensajeWhatsapp={watch?.mensajeWhatsapp} />
      {watch ? <WatchPage key={watch.slug} watch={watch} /> : <Catalog />}
      <SiteFooter />
    </>
  );
}
