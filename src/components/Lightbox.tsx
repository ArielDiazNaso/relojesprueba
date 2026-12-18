import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import '../styles/lightbox.css';

/**
 * Visor de fotos con zoom. Dos piezas:
 * - <ZoomPhoto src alt>: envuelve una foto y la vuelve un botón accesible.
 * - <LightboxHost/>: se monta una sola vez (App) y abre el visor al hacer clic en cualquier ZoomPhoto.
 * Las fotos de un mismo contenedor con `data-zoom-group` forman una galería (flechas anterior/siguiente).
 */
export function ZoomPhoto({ src, alt, children, className }: { src: string; alt: string; children: ReactNode; className?: string }) {
  return (
    <button type="button" className={`zoom-btn${className ? ` ${className}` : ''}`} data-zoom-src={src} data-zoom-alt={alt} aria-label={`Ampliar foto: ${alt}`}>
      {children}
    </button>
  );
}

interface Item {
  src: string;
  alt: string;
}

const MAX = 5;

export function LightboxHost() {
  const [items, setItems] = useState<Item[]>([]);
  const [i, setI] = useState(0);
  const opener = useRef<HTMLElement | null>(null);

  const cerrar = useCallback(() => setItems([]), []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-zoom-src]');
      if (!btn) return;
      const group = btn.closest<HTMLElement>('[data-zoom-group]') ?? document.body;
      const all = Array.from(group.querySelectorAll<HTMLElement>('[data-zoom-src]'));
      const list = all.map((b) => ({ src: b.dataset.zoomSrc!, alt: b.dataset.zoomAlt ?? '' }));
      opener.current = btn;
      setI(Math.max(0, all.indexOf(btn)));
      setItems(list);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return items.length > 0 ? <Viewer items={items} start={i} onClose={cerrar} opener={opener} /> : null;
}

function Viewer({ items, start, onClose, opener }: { items: Item[]; start: number; onClose: () => void; opener: { current: HTMLElement | null } }) {
  const [n, setN] = useState(start);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; s: number } | null>(null);
  const swipe = useRef<number | null>(null);
  const multi = items.length > 1;

  const reset = () => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  };
  const ir = useCallback(
    (d: number) => {
      if (items.length < 2) return;
      setScale(1);
      setPos({ x: 0, y: 0 });
      setN((v) => (v + d + items.length) % items.length);
    },
    [items.length],
  );
  const zoomTo = (s: number) => {
    const v = Math.min(MAX, Math.max(1, s));
    setScale(v);
    if (v === 1) setPos({ x: 0, y: 0 });
  };

  useEffect(() => {
    const previo = opener.current;
    closeBtn.current?.focus();
    const scrollY = window.scrollY;
    document.documentElement.classList.add('lb-lock');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') ir(1);
      else if (e.key === 'ArrowLeft') ir(-1);
      else if (e.key === '+' || e.key === '=') setScale((s) => Math.min(MAX, s + 0.5));
      else if (e.key === '-') zoomTo(scaleRef.current - 0.5);
      else if (e.key === 'Tab' && dialog.current) {
        const f = dialog.current.querySelectorAll<HTMLElement>('button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('lb-lock');
      window.scrollTo(0, scrollY);
      previo?.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scaleRef = useRef(scale);
  scaleRef.current = scale;

  const onWheel = (e: React.WheelEvent) => zoomTo(scale + (e.deltaY < 0 ? 0.4 : -0.4));

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), s: scale };
      drag.current = null;
      swipe.current = null;
    } else {
      drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y, moved: false };
      swipe.current = scale === 1 ? e.clientX : null;
    }
  };
  const onMove = (e: React.PointerEvent) => {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      zoomTo((pinch.current.s * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d);
      return;
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true;
    if (scale > 1) setPos({ x: d.px + dx, y: d.py + dy });
  };
  const onUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    const d = drag.current;
    drag.current = null;
    if (d && swipe.current !== null && scale === 1) {
      const dx = e.clientX - swipe.current;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - d.y)) ir(dx < 0 ? 1 : -1);
    }
    swipe.current = null;
  };

  const actual = items[n];
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Visor de fotos" ref={dialog}>
      <div
        className="lb__stage"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        onWheel={onWheel}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <img
          src={actual.src}
          alt={actual.alt}
          draggable={false}
          className={scale > 1 ? 'is-zoom' : ''}
          style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})` }}
          onDoubleClick={() => (scale > 1 ? reset() : zoomTo(2.5))}
        />
      </div>
      <button type="button" className="lb__btn lb__close" ref={closeBtn} onClick={onClose} aria-label="Cerrar visor">
        ✕
      </button>
      <div className="lb__tools">
        <button type="button" className="lb__btn" onClick={() => zoomTo(scale - 0.5)} aria-label="Alejar" disabled={scale <= 1}>
          −
        </button>
        <button type="button" className="lb__btn" onClick={() => zoomTo(scale + 0.5)} aria-label="Acercar" disabled={scale >= MAX}>
          +
        </button>
      </div>
      {multi && (
        <>
          <button type="button" className="lb__btn lb__nav lb__nav--prev" onClick={() => ir(-1)} aria-label="Foto anterior">
            ‹
          </button>
          <button type="button" className="lb__btn lb__nav lb__nav--next" onClick={() => ir(1)} aria-label="Foto siguiente">
            ›
          </button>
        </>
      )}
      <p className="lb__caption">
        {multi && <span className="lb__count">{n + 1} / {items.length}</span>}
        {actual.alt}
      </p>
    </div>
  );
}
