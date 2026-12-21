import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  CATEGORIAS,
  PIEZAS,
  categoriaDe,
  fotoMin,
  fotoSrc,
  mensajePieza,
  type CategoriaId,
  type Pieza,
} from '../config/militaria';
import { whatsappUrl } from '../config/site';
import { militariaHref, onNavClick } from '../router';
import { PieceInspector } from './PieceInspector';
import '../styles/militaria.css';

type Filtro = CategoriaId | 'todos';
const PARAM = 'pieza';

/** Página de Militaria y Antigüedades: filtros por categoría, grilla de piezas y visor a pantalla completa. */
export function MilitariaPage() {
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [abierta, setAbierta] = useState<Pieza | null>(null);
  // Un enlace compartido con "?pieza=<slug>" abre el visor directo en esa pieza
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get(PARAM);
    setAbierta(PIEZAS.find((p) => p.slug === slug) ?? null);
  }, []);

  const visibles = useMemo(() => (filtro === 'todos' ? PIEZAS : PIEZAS.filter((p) => p.categoria === filtro)), [filtro]);

  const abrir = (p: Pieza | null) => {
    setAbierta(p);
    const url = new URL(window.location.href);
    if (p) url.searchParams.set(PARAM, p.slug);
    else url.searchParams.delete(PARAM);
    window.history.replaceState(null, '', url);
  };

  return (
    <main id="contenido" className="militaria">
      <header className="mil-hero">
        <p className="mil-hero__eyebrow">Colección del local · Fuera de la relojería</p>
        <h1 className="mil-hero__title">
          Militaria <em>y</em> Antigüedades
        </h1>
        <p className="mil-hero__lead">
          Uniformología, armas blancas, instrumentos náuticos y objetos de colección. Cada pieza está en el local de
          Galería Luro: miralas de cerca y consultanos por la que te interese.
        </p>
        <p className="mil-hero__count">
          <span>{PIEZAS.length}</span> piezas · <span>{CATEGORIAS.length}</span> colecciones
        </p>
      </header>

      <section id="piezas" className="mil-catalog" aria-label="Piezas de la colección">
        <div className="mil-filters" role="group" aria-label="Filtrar por categoría">
          {[{ id: 'todos' as const, corto: 'Todos' }, ...CATEGORIAS].map((c) => {
            const n = c.id === 'todos' ? PIEZAS.length : PIEZAS.filter((p) => p.categoria === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                className="mil-pill"
                aria-pressed={filtro === c.id}
                onClick={() => setFiltro(c.id)}
              >
                {c.corto}
                <span className="mil-pill__count">{n}</span>
              </button>
            );
          })}
        </div>

        <p className="mil-catalog__status" aria-live="polite">
          {filtro === 'todos' ? 'Toda la colección' : categoriaDe(filtro).nombre} · {visibles.length}{' '}
          {visibles.length === 1 ? 'pieza' : 'piezas'}
        </p>

        <ul key={filtro} className="mil-grid" role="list">
          {visibles.map((p, i) => (
            <li key={p.slug} style={{ '--i': Math.min(i, 12) } as CSSProperties}>
              <button type="button" className="mil-card" onClick={() => abrir(p)} aria-haspopup="dialog">
                <span className="mil-card__media">
                  <img src={fotoMin(p, 1)} alt={p.titulo} loading={i < 8 ? 'eager' : 'lazy'} decoding="async" />
                  {p.fotos > 1 && <span className="mil-card__badge">+{p.fotos - 1} fotos</span>}
                </span>
                <span className="mil-card__body">
                  <span className="mil-card__tag">
                    {categoriaDe(p.categoria).corto} · {p.epoca}
                  </span>
                  <span className="mil-card__title">{p.titulo}</span>
                  <span className="mil-card__summary">{p.resumen}</span>
                  <span className="mil-card__more" aria-hidden="true">
                    Ver la pieza →
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <p className="mil-catalog__more">
          ¿Buscás algo puntual o querés vender una pieza?{' '}
          <a
            className="link"
            href={whatsappUrl('Hola, quería consultar por militaria y antigüedades en La Máquina del Tiempo.')}
            target="_blank"
            rel="noopener noreferrer"
          >
            Escribinos por WhatsApp
          </a>
          .
        </p>
      </section>

      {abierta && (
        <PieceInspector
          key={abierta.slug}
          pieza={abierta}
          etiqueta={categoriaDe(abierta.categoria).nombre}
          src={(n) => fotoSrc(abierta, n)}
          min={(n) => fotoMin(abierta, n)}
          mensaje={mensajePieza(abierta)}
          onClose={() => abrir(null)}
        />
      )}
    </main>
  );
}

/** Acceso desde la portada: cuatro piezas destacadas y enlace a la colección. */
const DESTACADAS = ['charreteras-navales-canelon-dorado', 'timon-madera-bronce', 'jaula-pajaro-cantor-automata', 'cuchillo-criollo-plata-20cm'];

export function MilitariaTeaser() {
  const piezas = DESTACADAS.map((s) => PIEZAS.find((p) => p.slug === s)!).filter(Boolean);
  return (
    <section id="militaria" className="mil-teaser" aria-labelledby="mil-teaser-title">
      <div className="mil-teaser__text">
        <p className="mil-hero__eyebrow">Nueva colección</p>
        <h2 id="mil-teaser-title" className="section__title">
          Militaria <em>y</em> Antigüedades
        </h2>
        <p className="section__lead">
          {PIEZAS.length} piezas fuera de la relojería: uniformes y charreteras, armas blancas, instrumentos náuticos y
          objetos de colección.
        </p>
        <a className="btn btn--gold btn--large" href={militariaHref()} onClick={onNavClick}>
          Ver la colección
        </a>
      </div>
      <ul className="mil-teaser__grid" role="list" aria-hidden="true">
        {piezas.map((p) => (
          <li key={p.slug}>
            <img src={fotoMin(p, 1)} alt="" loading="lazy" />
          </li>
        ))}
      </ul>
    </section>
  );
}
