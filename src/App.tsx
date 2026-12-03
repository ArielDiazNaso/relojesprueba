import { Contact } from './components/Contact';
import { Hero } from './components/Hero';
import { SiteFooter, SiteHeader } from './components/SiteChrome';
import { Specs } from './components/Specs';
import { StudioPhoto } from './components/StudioPhoto';

export function App() {
  return (
    <>
      <a className="skip-link" href="#consulta">
        Ir a la consulta
      </a>
      <SiteHeader />
      <main>
        <Hero />
        <StudioPhoto />
        <Specs />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
