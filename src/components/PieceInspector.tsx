import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { whatsappUrl } from '../config/site';

interface PieceInspectorProps {
  pieza: {
    titulo: string;
    epoca: string;
    origen: string;
    descripcion: string;
    detalles: { label: string; valor: string }[];
    marcas?: string[];
    fotos: number;
  };
  /** Categoría, arriba del título. */
  etiqueta: string;
  /** Ruta de la foto n (desde 1), en grande y en miniatura. */
  src: (n: number) => string;
  min: (n: number) => string;
  mensaje: string;
  /** Qué mostrar cuando la pieza todavía no tiene fotos. */
  sinFoto?: ReactNode;
  onClose: () => void;
}

/** Visor a pantalla completa: galería con zoom y paneo, ficha y consulta. */
export function PieceInspector({ pieza, etiqueta, src, min, mensaje, sinFoto, onClose }: PieceInspectorProps) {
  const [n, setN] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const ir = (d: number) => {
    if (pieza.fotos < 2) return;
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
        {pieza.fotos === 0 ? (
          <div className="mil-stage mil-stage--empty">{sinFoto}</div>
        ) : (
          <>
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
                src={src(n)}
                alt={`${pieza.titulo}, foto ${n} de ${pieza.fotos}`}
                style={{ transformOrigin: origin }}
                draggable={false}
              />
            </div>
            <p className="mil-stage__hint" aria-hidden="true">
              {zoom ? 'Mové para recorrer · tocá para alejar' : 'Tocá la foto para acercar'}
            </p>
          </>
        )}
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
                  <img src={min(k)} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <aside className="mil-inspector__info">
        <p className="mil-card__tag">{etiqueta}</p>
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

        <a className="btn btn--gold btn--large mil-inspector__cta" href={whatsappUrl(mensaje)} target="_blank" rel="noopener noreferrer">
          Consultar por esta pieza
        </a>
      </aside>

      <button ref={closeRef} type="button" className="mil-inspector__close" onClick={onClose} aria-label="Cerrar">
        ✕
      </button>
    </div>
  );
}
