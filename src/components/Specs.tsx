import type { SpecGroup } from '../config/watch';
import { viewerStore } from '../state/viewerStore';

export function Specs({ specs }: { specs: SpecGroup[] }) {
  return (
    <section id="especificaciones" className="section specs" aria-labelledby="specs-title">
      <div className="section__intro">
        <h2 id="specs-title" className="section__title">
          Piezas y especificaciones
        </h2>
        <p className="section__lead">
          Lo que hay dentro de la caja y por qué importa cuando el reloj entra al taller para un service.
        </p>
      </div>

      <div className="specs__list">
        {specs.map((group) => (
          <article key={group.id} className="spec" aria-labelledby={`spec-${group.id}`}>
            <div className="spec__body">
              <h3 id={`spec-${group.id}`} className="spec__title">
                {group.titulo}
              </h3>
              <p className="spec__text">{group.texto}</p>
              <button type="button" className="btn btn--quiet spec__action" onClick={() => viewerStore.focus(group.pieza)}>
                Ver en 3D
              </button>
            </div>
            <dl className="spec__data">
              {group.datos.map((d) => (
                <div key={d.etiqueta} className="spec__row">
                  <dt>{d.etiqueta}</dt>
                  <dd>{d.valor}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
