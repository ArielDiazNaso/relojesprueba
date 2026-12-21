import { useState } from 'react';
import { PIEZAS_BOLSILLO, TIPOS, fotoMin, fotoSrc, mensajePieza, tipoDe, type PiezaBolsillo, type TipoId } from '../config/pocket';
import { whatsappUrl } from '../config/site';
import { PieceInspector } from './PieceInspector';
import '../styles/militaria.css';
import '../styles/pocket.css';

/** Relojes de bolsillo y ampolletas: filtros, grilla y el mismo visor que usa Militaria. */
export function PocketSection() {
  const [filtro, setFiltro] = useState<TipoId | 'todos'>('todos');
  const [abierta, setAbierta] = useState<PiezaBolsillo | null>(null);
  const visibles = filtro === 'todos' ? PIEZAS_BOLSILLO : PIEZAS_BOLSILLO.filter((p) => p.tipo === filtro);

  return (
    <section id="bolsillo" className="pocket" aria-labelledby="pocket-title">
      <header className="section__intro">
        <h2 id="pocket-title" className="section__title">
          Relojes de bolsillo <em>y ampolletas</em>
        </h2>
        <p className="section__lead">
          Piezas de colección e instrumentos clásicos de medición del tiempo: relojes de bolsillo antiguos y ampolletas
          seleccionadas en nuestro local.
        </p>
      </header>

      <div className="mil-filters" role="group" aria-label="Filtrar por tipo">
        {[{ id: 'todos' as const, nombre: 'Todos' }, ...TIPOS].map((t) => (
          <button key={t.id} type="button" className="mil-pill" aria-pressed={filtro === t.id} onClick={() => setFiltro(t.id)}>
            {t.nombre}
            <span className="mil-pill__count">
              {t.id === 'todos' ? PIEZAS_BOLSILLO.length : PIEZAS_BOLSILLO.filter((p) => p.tipo === t.id).length}
            </span>
          </button>
        ))}
      </div>
      <p className="pocket__note" aria-live="polite">
        {filtro === 'todos' ? 'Elegí una pieza para verla de cerca.' : tipoDe(filtro).texto}
      </p>

      <ul className="pocket__grid" role="list">
        {visibles.map((p) => (
          <li key={p.slug} className="pocket__item">
            <button type="button" className="mil-card" onClick={() => setAbierta(p)} aria-haspopup="dialog">
              <span className="mil-card__media">
                {p.fotos > 0 ? <img src={fotoMin(p, 1)} alt={p.titulo} loading="lazy" decoding="async" /> : <SinFoto />}
                {p.fotos > 1 && <span className="mil-card__badge">+{p.fotos - 1} fotos</span>}
              </span>
              <span className="mil-card__body">
                <span className="mil-card__tag">{tipoDe(p.tipo).singular}</span>
                <span className="mil-card__title">{p.titulo}</span>
                <span className="mil-card__summary">{p.descripcion}</span>
                <span className="mil-card__more">{p.epoca}</span>
              </span>
            </button>
            <a
              className="btn pocket__cta"
              href={whatsappUrl(mensajePieza(p))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Consultar por WhatsApp: ${p.titulo}`}
            >
              Consultar<span className="pocket__cta-extra">por WhatsApp</span>
            </a>
          </li>
        ))}
      </ul>

      {abierta && (
        <PieceInspector
          key={abierta.slug}
          pieza={abierta}
          etiqueta={tipoDe(abierta.tipo).singular}
          src={(n) => fotoSrc(abierta, n)}
          min={(n) => fotoMin(abierta, n)}
          mensaje={mensajePieza(abierta)}
          sinFoto={<SinFoto />}
          onClose={() => setAbierta(null)}
        />
      )}
    </section>
  );
}

/** Dibujo de una ampolleta para las piezas que todavía no tienen foto. */
function SinFoto() {
  return (
    <span className="pocket__empty">
      <svg viewBox="0 0 48 72" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M6 5h36M6 67h36M9 5v62M39 5v62" />
        <path d="M14 5c0 16 8 22 8 31s-8 15-8 31M34 5c0 16-8 22-8 31s8 15 8 31" />
        <path d="M17 20h14M24 36v16M17 62c2-6 5-8 7-8s5 2 7 8" />
      </svg>
      Foto próximamente
    </span>
  );
}
