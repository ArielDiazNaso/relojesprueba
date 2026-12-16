import { SERVICE_GROUPS } from '../config/services';
import { whatsappUrl } from '../config/site';
import { ServiceIcon } from './ServiceIcon';
import '../styles/store.css';

/** Servicios en tarjetas, agrupados: taller y restauración, mostrador, oro y antigüedades. */
export function Services() {
  return (
    <section id="servicios" className="section services" aria-labelledby="services-title">
      <div className="section__intro">
        <h2 id="services-title" className="section__title">
          Del cambio de pila <em>al cuadrante restaurado</em>
        </h2>
        <p className="section__lead">
          No solo vendemos piezas de colección, también todo tipo de relojes: quartz, cuerda manual y automáticos, vintage
          y modernos. Resolvemos desde una pila o un plexiglass hasta un repintado de cuadrante o un repuesto difícil.
          Consultá por restauraciones.
        </p>
      </div>
      {SERVICE_GROUPS.map((group) => (
        <div key={group.id} className="services__block">
          <header className="services__block-head">
            <h3 className="services__block-title">{group.titulo}</h3>
            <p className="services__block-lead">{group.bajada}</p>
          </header>
          <ul className="service-grid" role="list">
            {group.servicios.map((s) => (
              <li key={s.id} className="service-card">
                <div className="service-card__top">
                  <ServiceIcon name={s.icono} />
                </div>
                <h4 className="service-card__title">{s.titulo}</h4>
                <p className="service-card__text">{s.texto}</p>
                <ul className="service-card__points" role="list">
                  {s.puntos.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <a
                  className="service-card__cta"
                  href={whatsappUrl(s.mensaje)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Consultar por ${s.titulo} en WhatsApp`}
                >
                  Consultar <span aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
