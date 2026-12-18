import { Home } from './components/Home';
import { LightboxHost } from './components/Lightbox';
import { MilitariaPage } from './components/MilitariaPage';
import { SiteFooter, SiteHeader } from './components/SiteChrome';
import { WatchPage } from './components/WatchPage';
import { MILITARIA, militariaHref, useCollection, useWatchSlug } from './router';
import { consultaWhatsapp, findWatch } from './watches';

const WATCH_NAV = [
  { href: '#ficha', label: 'La pieza' },
  { href: '#pieza-real', label: 'Fotos reales' },
  { href: '#pieza', label: 'Modelo 3D' },
  { href: '#especificaciones', label: 'Especificaciones' },
  { href: '#consulta', label: 'Consulta' },
];

const HOME_NAV = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#compra-oro', label: 'Compra de oro' },
  { href: '#brillantes', label: 'Brillantes' },
  { href: '#relojes', label: 'Relojes' },
  { href: '#bolsillo', label: 'Bolsillo y ampolletas' },
  { href: militariaHref(), label: 'Militaria y Antigüedades' },
  { href: '#local', label: 'El local' },
];

const MILITARIA_NAV = [
  { href: '#piezas', label: 'Piezas' },
  { href: '/#relojes', label: 'Relojería' },
  { href: '/#servicios', label: 'Servicios' },
];

export function App() {
  // Si el slug no existe (enlace viejo o mal copiado) se muestra la vitrina
  const watch = findWatch(useWatchSlug());
  const coleccion = useCollection();
  const militaria = !watch && coleccion === MILITARIA;

  const page = watch ? watch.slug : militaria ? MILITARIA : 'inicio';

  return (
    <>
      <a className="skip-link" href={watch ? '#consulta' : militaria ? '#piezas' : '#contenido'}>
        {watch ? 'Ir a la consulta' : 'Ir al contenido'}
      </a>
      <SiteHeader
        key={`header-${page}`}
        nav={watch ? WATCH_NAV : militaria ? MILITARIA_NAV : HOME_NAV}
        mensajeWhatsapp={watch ? consultaWhatsapp(watch) : undefined}
        back={Boolean(watch) || militaria}
        backHref={militaria ? '/' : undefined}
        backLabel={militaria ? 'Inicio' : undefined}
      />
      {watch ? <WatchPage key={watch.slug} watch={watch} /> : militaria ? <MilitariaPage /> : <Home />}
      <SiteFooter />
      <LightboxHost />
    </>
  );
}
