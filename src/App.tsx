import { Home } from './components/Home';
import { SiteFooter, SiteHeader } from './components/SiteChrome';
import { WatchPage } from './components/WatchPage';
import { useWatchSlug } from './router';
import { findWatch } from './watches';

const WATCH_NAV = [
  { href: '#fotos', label: 'Fotos e historia' },
  { href: '#especificaciones', label: 'Especificaciones' },
  { href: '#consulta', label: 'Consulta' },
];

const HOME_NAV = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#compra-oro', label: 'Compra de oro' },
  { href: '#relojes', label: 'Relojes' },
  { href: '#local', label: 'El local' },
];

export function App() {
  // Si el slug no existe (enlace viejo o mal copiado) se muestra la vitrina
  const watch = findWatch(useWatchSlug());

  return (
    <>
      <a className="skip-link" href={watch ? '#consulta' : '#contenido'}>
        {watch ? 'Ir a la consulta' : 'Ir al contenido'}
      </a>
      <SiteHeader
        key={`header-${watch?.slug ?? 'inicio'}`}
        nav={watch ? WATCH_NAV : HOME_NAV}
        mensajeWhatsapp={watch?.mensajeWhatsapp}
        back={Boolean(watch)}
      />
      {watch ? <WatchPage key={watch.slug} watch={watch} /> : <Home />}
      <SiteFooter />
    </>
  );
}
