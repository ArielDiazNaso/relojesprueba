import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { useGSAP } from '@gsap/react';
import type { PartId, PartInfo } from '../config/watch';
import { externalModel } from '../config/model';
import { site } from '../config/site';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useViewerState, viewerStore } from '../state/viewerStore';
import { WatchViewer, type AnchorScreen } from '../three/WatchViewer';
import { buildProceduralWatch } from '../three/buildProceduralWatch';
import type { ModelStyle } from '../three/style';
import type { WatchData } from '../watches/types';
import { ExplodeScale, type ExplodeScaleHandle } from './ExplodeScale';
import { OriginMark } from './OriginMark';

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin);

/** Tramo del scroll del hero en el que ocurre el despiece (el resto queda quieto al principio y al final). */
const EXPLODE_FROM = 0.06;
const EXPLODE_SPAN = 0.74;

type Status = 'loading' | 'ready' | 'error';

/** Mismo corte que los estilos del hero para celular y tablet vertical. */
const compactLayout = window.matchMedia('(max-width: 900px)');
const phonePortrait = window.matchMedia('(max-width: 600px) and (orientation: portrait)');

const DEMO_ORDER: PartId[] = ['cristal', 'bisel', 'esfera', 'corona', 'movimiento', 'caja', 'brazalete'];

interface HeroProps {
  marca: string;
  modelo: string;
  origen: WatchData['origen'];
  categoria: string;
  /** Fichas de las piezas para las etiquetas y el panel. */
  partes: PartInfo[];
  modelStyle?: ModelStyle;
}

export function Hero({ marca, modelo, origen, categoria, partes, modelStyle }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<ExplodeScaleHandle>(null);
  const hotspotRefs = useRef(new Map<PartId, HTMLButtonElement>());
  const demoRef = useRef<gsap.core.Timeline | null>(null);
  const [viewer, setViewer] = useState<WatchViewer | null>(null);
  const viewerRef = useRef<WatchViewer | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [demoRunning, setDemoRunning] = useState(false);
  const [explodedEnough, setExplodedEnough] = useState(false);
  const reducedMotion = useReducedMotion();
  const selected = useViewerState((s) => s.selected);
  const hovered = useViewerState((s) => s.hovered);
  const focusRequest = useViewerState((s) => s.focusRequest);

  /* ---------- Crear el visor ---------- */
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let v: WatchViewer;
    let exploded = false;
    try {
      v = new WatchViewer(host, {
        reducedMotion,
        // Getters: se evalúan en cada cuadro o cambio de tamaño, así siguen al girar el celular
        get horizontalShift() {
          return compactLayout.matches ? 0 : 0.2;
        },
        get frameScale() {
          return phonePortrait.matches ? 1.3 : 1;
        },
        onSelect: (part) => viewerStore.select(part),
        onHover: (part) => viewerStore.hover(part),
        onUserInteract: () => stopDemo(),
        onFrame: (anchors: AnchorScreen[], explode: number) => {
          scaleRef.current?.setValue(explode);
          for (const a of anchors) {
            const el = hotspotRefs.current.get(a.part);
            if (!el) continue;
            el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
            el.dataset.hidden = a.onScreen ? 'false' : 'true';
            el.dataset.behind = a.behind ? 'true' : 'false';
          }
          const nowExploded = explode > 0.3;
          if (nowExploded !== exploded) {
            exploded = nowExploded;
            setExplodedEnough(nowExploded);
          }
        },
      });
    } catch (err) {
      console.error('[visor] No se pudo iniciar WebGL', err);
      setStatus('error');
      return;
    }

    (async () => {
      // Las escalas se dibujan con las tipografías de la página: se espera a que carguen (con límite)
      await Promise.race([
        Promise.all([
          document.fonts.load('500 48px "IBM Plex Mono"'),
          document.fonts.load('500 48px "Bodoni Moda"'),
        ]),
        new Promise((r) => setTimeout(r, 2500)),
      ]).catch(() => undefined);
      if (cancelled) return;

      let model = null;
      if (externalModel.url) {
        try {
          const { loadExternalModel } = await import('../three/loadExternalModel');
          model = await loadExternalModel(externalModel.url, externalModel.rules, externalModel.rotation);
        } catch (err) {
          console.warn(`[visor] No se pudo cargar ${externalModel.url}; se usa el modelo en código.`, err);
        }
      }
      if (cancelled) {
        model?.dispose();
        return;
      }
      v.setModel(
        model ??
          buildProceduralWatch({ brand: modelStyle?.firma ?? site.nombre, maxAnisotropy: Math.min(8, v.maxAnisotropy), style: modelStyle }),
      );
      setStatus('ready');
      viewerRef.current = v;
      setViewer(v);
    })();

    return () => {
      cancelled = true;
      v.dispose();
      viewerRef.current = null;
      setViewer(null);
    };
    // El visor se crea una sola vez; el cambio de "reducir movimiento" se aplica al recargar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- Selección: store → visor ---------- */
  useEffect(() => {
    viewer?.setSelected(selected);
  }, [viewer, selected]);

  /* ---------- Despiece ligado al scroll del hero ---------- */
  useGSAP(
    () => {
      if (!viewer || !sectionRef.current) return;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? true : 0.6,
        },
      });
      tl.to(viewer.params, { explode: 1, ease: 'none', duration: EXPLODE_SPAN }, EXPLODE_FROM);
      // Al despiezar, el fondo se abre y se apaga un poco para que las piezas se lean mejor
      if (backdropRef.current) {
        tl.to(backdropRef.current, { opacity: 0.45, scale: 1.12, ease: 'none', duration: EXPLODE_SPAN }, EXPLODE_FROM);
      }
      tl.set({}, {}, 1);
    },
    { scope: sectionRef, dependencies: [viewer, reducedMotion], revertOnUpdate: true },
  );

  // El despiece va atado al scroll: si las fotos de arriba cambian el alto de la página al
  // cargar, se vuelven a calcular los tramos para que no se desfasen.
  useEffect(() => {
    const el = sectionRef.current?.closest('main');
    if (!el || typeof ResizeObserver === 'undefined') return;
    let t = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
    };
  }, []);

  /** Scroll de la ventana que corresponde a un nivel de despiece. */
  const scrollFor = (explode: number) => {
    const section = sectionRef.current!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const range = section.offsetHeight - window.innerHeight;
    return top + (EXPLODE_FROM + explode * EXPLODE_SPAN) * range;
  };

  const goTo = (explode: number, duration = 1.4) =>
    gsap.to(window, {
      scrollTo: { y: scrollFor(explode), autoKill: true },
      duration: reducedMotion ? 0 : duration,
      ease: 'power2.inOut',
    });

  function stopDemo() {
    if (!demoRef.current) return;
    demoRef.current.kill();
    viewerRef.current?.stopOrbit();
    demoRef.current = null;
    setDemoRunning(false);
    window.removeEventListener('wheel', stopDemo);
    window.removeEventListener('touchstart', stopDemo);
    window.removeEventListener('keydown', stopDemo);
  }

  const startDemo = () => {
    if (!viewer) return;
    stopDemo();
    viewer.setAutoRotate(false);
    viewerStore.select(null);
    const tl = gsap.timeline({ onComplete: stopDemo });
    tl.call(() => {
      viewer.startChrono();
      viewer.orbitTo(Math.PI * 0.28, Math.PI * 0.42, 210, 2.2);
    })
      .add(goTo(1, 2.2), 0)
      .to({}, { duration: 2.4 });
    DEMO_ORDER.forEach((part) => {
      tl.call(() => {
        viewerStore.select(part);
        if (part === 'movimiento') viewer.orbitTo(Math.PI * 0.86, Math.PI * 0.46, 205, 1.6);
        if (part === 'caja') viewer.orbitTo(Math.PI * 0.3, Math.PI * 0.42, 210, 1.6);
      }).to({}, { duration: part === 'movimiento' ? 2.6 : 1.6 });
    });
    tl.call(() => {
      viewerStore.select(null);
      viewer.orbitTo(Math.PI * 0.16, Math.PI * 0.4, 185, 2);
    })
      .add(goTo(0, 2))
      .call(() => viewer.resetChrono());
    demoRef.current = tl;
    setDemoRunning(true);
    // Cualquier gesto del usuario corta la demo
    window.setTimeout(() => {
      window.addEventListener('wheel', stopDemo, { passive: true });
      window.addEventListener('touchstart', stopDemo, { passive: true });
      window.addEventListener('keydown', stopDemo);
    }, 50);
  };

  /* ---------- Pedido desde otra sección: mostrar una pieza ---------- */
  useEffect(() => {
    if (!focusRequest || !viewer) return;
    stopDemo();
    viewerStore.select(focusRequest.part);
    goTo(0.85, 1.6);
    if (focusRequest.part === 'movimiento') viewer.orbitTo(Math.PI * 0.86, Math.PI * 0.46, 205, 1.6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest, viewer]);

  useEffect(() => () => stopDemo(), []);

  const selectedInfo = selected ? partes.find((p) => p.id === selected) : null;

  return (
    <section id="pieza" className="hero" ref={sectionRef} aria-labelledby="hero-title">
      <div className="hero__stage">
        {/* Fondo de estudio: luz cenital, resplandor del país de origen y grano fino */}
        <div className="hero__backdrop" ref={backdropRef} aria-hidden="true">
          {origen.bandera === 'CH' && <div className="hero__flag" />}
          {origen.bandera === 'JP' && <div className="hero__flag hero__flag--jp" />}
        </div>
        <div className="hero__viewer" data-status={status}>
          <div className="hero__canvas" ref={hostRef} />
          <div className={`hotspots${explodedEnough ? ' hotspots--named' : ''}`} aria-label="Piezas del reloj">
            {partes.map((p) => (
              <button
                key={p.id}
                type="button"
                className="hotspot"
                data-hidden="true"
                data-active={selected === p.id ? 'true' : 'false'}
                data-hover={hovered === p.id ? 'true' : 'false'}
                aria-pressed={selected === p.id}
                ref={(el) => {
                  if (el) hotspotRefs.current.set(p.id, el);
                  else hotspotRefs.current.delete(p.id);
                }}
                onClick={() => {
                  stopDemo();
                  viewerStore.select(selected === p.id ? null : p.id);
                }}
              >
                <span className="hotspot__dot" aria-hidden="true" />
                <span className="hotspot__name">{p.nombre}</span>
              </button>
            ))}
          </div>
          {status === 'loading' && <p className="hero__status">Armando el reloj…</p>}
          {status === 'error' && (
            <p className="hero__status">
              Este navegador no puede mostrar el modelo 3D. Probá con una versión reciente de Chrome, Safari o Firefox.
            </p>
          )}
        </div>

        <div className="hero__copy">
          <p className="hero__brand">{marca}</p>
          <h2 id="hero-title" className="hero__title">
            {modelo}
          </h2>
          <p className="hero__meta">
            <OriginMark origen={origen} />
            <span>{categoria}</span>
          </p>
          <p className="hero__lead">
            Girá el reloj, separá sus piezas y tocá cada una para ver qué hace.
          </p>
          <p className="hero__note">Modelo 3D ilustrativo hecho por el taller.</p>
        </div>

        {selectedInfo && (
          <aside className="part-panel" aria-live="polite">
            <h2 className="part-panel__title">{selectedInfo.nombre}</h2>
            <p className="part-panel__text">{selectedInfo.resumen}</p>
            <p className="part-panel__material">{selectedInfo.material}</p>
            <div className="part-panel__actions">
              <a className="link" href="#especificaciones">
                Ver especificaciones
              </a>
              <button type="button" className="btn btn--quiet" onClick={() => viewerStore.select(null)}>
                Cerrar
              </button>
            </div>
          </aside>
        )}

        <div className="hero__controls">
          <div className="hero__buttons" role="group" aria-label="Modo de vista">
            <button
              type="button"
              className="btn"
              onClick={() => {
                stopDemo();
                goTo(0);
              }}
              disabled={!viewer}
            >
              Ensamblar
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                stopDemo();
                goTo(1);
              }}
              disabled={!viewer}
            >
              Explotar
            </button>
            <button
              type="button"
              className="btn btn--accent"
              aria-pressed={demoRunning}
              onClick={() => (demoRunning ? stopDemo() : startDemo())}
              disabled={!viewer}
            >
              {demoRunning ? 'Detener demo' : 'Ver demo'}
            </button>
          </div>
          <ExplodeScale
            ref={scaleRef}
            onChange={(v) => {
              stopDemo();
              window.scrollTo({ top: scrollFor(v), behavior: 'instant' });
            }}
          />
          <p className="hero__hint">
            <span className="hint--fine">Arrastrá para girar y usá la rueda para acercar.</span>
            <span className="hint--coarse">Girá con dos dedos · Deslizá para despiezar</span>
          </p>
        </div>
      </div>
    </section>
  );
}
