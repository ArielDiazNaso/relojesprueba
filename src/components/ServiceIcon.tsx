import type { ServiceIconName } from '../config/services';

/** Íconos de línea fina para las tarjetas de servicios. Toman el color del texto (dorado en la tarjeta). */
const PATHS: Record<ServiceIconName, string> = {
  engranaje:
    'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z M12 2.5v2.2 M12 19.3v2.2 M2.5 12h2.2 M19.3 12h2.2 M5.3 5.3l1.6 1.6 M17.1 17.1l1.6 1.6 M5.3 18.7l1.6-1.6 M17.1 6.9l1.6-1.6 M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z',
  cuadrante:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 5.5v1.5 M12 17v1.5 M5.5 12H7 M17 12h1.5 M12 12l3.2-2.6 M12 12V8.2 M14.5 19.5l5-5 1.4 1.4-5 5-2 .6.6-2Z',
  repuesto:
    'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z M15.3 15.3 21 21 M10.5 7.5v1.2 M10.5 12.3v1.2 M7.5 10.5h1.2 M12.3 10.5h1.2 M10.5 9.3a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z',
  pila: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z M12 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z M10.6 12h2.8 M12 10.6v2.8',
  malla:
    'M8 2.5h8v4H8Z M8 17.5h8v4H8Z M7 6.5h10v11H7Z M7 10.2h10 M7 13.8h10 M12 6.5v3.7 M12 13.8v3.7 M9.5 10.2v3.6 M14.5 10.2v3.6',
  cristal:
    'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z M7.2 9.2c.9-1.7 2.6-2.9 4.6-3.1 M8.4 12.2c.4-1.2 1.4-2.1 2.6-2.4',
  balanza:
    'M12 3v17 M8 20.5h8 M5 6.5h14 M12 4.5a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6Z M5 6.5 2.5 13h5L5 6.5Z M19 6.5 16.5 13h5L19 6.5Z M2.5 13a2.5 2 0 0 0 5 0 M16.5 13a2.5 2 0 0 0 5 0',
  'reloj-bolsillo':
    'M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M10.5 3.5h3 M12 3.5V7 M12 10.5V14l2.2 1.6 M12 1.8a1.7 1.7 0 1 0 0 0',
  brillo:
    'M12 3v4 M12 17v4 M3 12h4 M17 12h4 M12 7.5c.6 2.6 1.9 3.9 4.5 4.5-2.6.6-3.9 1.9-4.5 4.5-.6-2.6-1.9-3.9-4.5-4.5 2.6-.6 3.9-1.9 4.5-4.5Z M18.5 4v3 M17 5.5h3',
};

export function ServiceIcon({ name }: { name: ServiceIconName }) {
  return (
    <svg
      className="service-card__icon"
      viewBox="0 0 24 24"
      width="28"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
