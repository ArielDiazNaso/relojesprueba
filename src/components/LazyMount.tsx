import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Monta a los hijos recién cuando el bloque está por entrar en pantalla. Sirve para no crear
 * el visor 3D (WebGL) mientras el visitante todavía está mirando la foto y el banner.
 */
export function LazyMount({ children, id, margin = '800px' }: { children: ReactNode; id?: string; margin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (visible || !el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { rootMargin: `${margin} 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible, margin]);

  if (visible) return <>{children}</>;
  return <div id={id} ref={ref} className="lazy-slot" aria-hidden="true" />;
}
