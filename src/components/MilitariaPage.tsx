import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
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
import '../styles/militaria.css';

type Filtro = CategoriaId | 'todos';
const PARAM = 'pieza';

/** Página de Militaria y Antigüedades: filtros por categoría, grilla de piezas y visor a pantalla completa. */
export function MilitariaPage() {
  const [filtro, setFiltro] = useState<Filtro>('todos');
  // Un enlace compartido con "&pieza=<slug>" abre el visor directo en esa pieza
  const [abierta, setAbierta] = useState<Pieza | null>(() => {
    const slug = new URLSearchParams(window.location.search).get(PARAM);
    return PIEZAS.find((p) => p.slug === slug) ?? null;
  });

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
                  <img src={fotoMin(p, 1)} alt="" loading={i < 8 ? 'eager' : 'lazy'} decoding="async" />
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

      {abierta && <Inspector key={abierta.slug} pieza={abierta} onClose={() => abrir(null)} />}
    </main>
  );
}

/** Visor a pantalla completa: galería con zoom y paneo, ficha y consulta. */
function Inspector({ pieza, onClose }: { pieza: Pieza; onClose: () => void }) {
  const [n, setN] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const cat = categoriaDe(pieza.categoria);

  const ir = (d: number) => {
    setZoom(false);
    setN((v) => ((v - 1 + d + pieza.fotos) % pieza.fotos) + 1);
  };

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.documentElement.classList.add('mil-lock');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') ir(1);
      else if (e.key === 'ArrowLeft') ir(-1);
      else if (e.key === 'Tab' && dialogRef.current) {
        // Mantiene el foco dentro del visor
        const f = dialogRef.current.querySelectorAll<HTMLElement>('button, a[href]');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('mil-lock');
      previo?.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const apuntar = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="mil-inspector" role="dialog" aria-modal="true" aria-labelledby="mil-inspector-title" ref={dialogRef}>
      <div className="mil-inspector__gallery">
        <div
          className={`mil-stage${zoom ? ' mil-stage--zoom' : ''}`}
          onPointerDown={(e) => {
            swipe.current = { x: e.clientX, y: e.clientY };
            if (zoom) apuntar(e);
          }}
          onPointerMove={(e) => zoom && apuntar(e)}
          onPointerUp={(e) => {
            const s = swipe.current;
            swipe.current = null;
            if (!s) return;
            const dx = e.clientX - s.x;
            const dy = e.clientY - s.y;
            // Deslizar cambia de foto; tocar sin mover alterna el zoom
            if (!zoom && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && pieza.fotos > 1) ir(dx < 0 ? 1 : -1);
            else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
              apuntar(e);
              setZoom(!zoom);
            }
          }}
        >
          <img
            src={fotoSrc(pieza, n)}
            alt={`${pieza.titulo}, foto ${n} de ${pieza.fotos}`}
            style={{ transformOrigin: origin }}
            draggable={false}
          />
        </div>
        <p className="mil-stage__hint" aria-hidden="true">
          {zoom ? 'Mové para recorrer · tocá para alejar' : 'Tocá la foto para acercar'}
        </p>
        {pieza.fotos > 1 && (
          <>
            <button type="button" className="mil-nav mil-nav--prev" onClick={() => ir(-1)} aria-label="Foto anterior">
              ‹
            </button>
            <button type="button" className="mil-nav mil-nav--next" onClick={() => ir(1)} aria-label="Foto siguiente">
              ›
            </button>
            <div className="mil-thumbs" role="group" aria-label="Fotos de la pieza">
              {Array.from({ length: pieza.fotos }, (_, k) => k + 1).map((k) => (
                <button
                  key={k}
                  type="button"
                  className="mil-thumb"
                  aria-pressed={k === n}
                  aria-label={`Foto ${k} de ${pieza.fotos}`}
                  onClick={() => {
                    setZoom(false);
                    setN(k);
                  }}
                >
                  <img src={fotoMin(pieza, k)} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <aside className="mil-inspector__info">
        <p className="mil-card__tag">{cat.nombre}</p>
        <h2 id="mil-inspector-title" className="mil-inspector__title">
          {pieza.titulo}
        </h2>
        <p className="mil-inspector__meta">
          <span>{pieza.epoca}</span>
          <span>{pieza.origen}</span>
        </p>
        <p className="mil-inspector__text">{pieza.descripcion}</p>

        {pieza.marcas && pieza.marcas.length > 0 && (
          <div className="mil-inspector__marks">
            <h3>Marcas y leyendas visibles</h3>
            <ul role="list">
              {pieza.marcas.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        <dl className="mil-specs">
          {pieza.detalles.map((d) => (
            <div key={d.label}>
              <dt>{d.label}</dt>
              <dd>{d.valor}</dd>
            </div>
          ))}
        </dl>

        <a className="btn btn--gold btn--large mil-inspector__cta" href={whatsappUrl(mensajePieza(pieza))} target="_blank" rel="noopener noreferrer">
          Consultar por esta pieza
        </a>
      </aside>

      <button ref={closeRef} type="button" className="mil-inspector__close" onClick={onClose} aria-label="Cerrar">
        ✕
      </button>
    </div>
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
