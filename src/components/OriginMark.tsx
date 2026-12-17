import type { WatchData } from '../watches/types';

/** Origen de la pieza: el nombre del país y, si hay, una bandera mínima y apagada. */
export function OriginMark({ origen }: { origen: WatchData['origen'] }) {
  return (
    <span className="origin">
      {origen.bandera === 'CH' && (
        <svg className="origin__flag" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <rect width="32" height="32" rx="3" fill="#a8322c" />
          <path d="M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z" fill="#ece9e1" />
        </svg>
      )}
      {origen.bandera === 'ES' && (
        <svg className="origin__flag" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <rect width="32" height="32" rx="3" fill="#a8322c" />
          <rect y="8" width="32" height="16" fill="#d9ad3c" />
        </svg>
      )}
      {origen.bandera === 'DE' && (
        <svg className="origin__flag" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <rect width="32" height="32" rx="3" fill="#2a2623" />
          <rect y="10.7" width="32" height="10.6" fill="#8f3a30" />
          <rect y="21.3" width="32" height="10.7" rx="3" fill="#b99a4e" />
        </svg>
      )}
      {origen.bandera === 'IT' && (
        <svg className="origin__flag" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <rect width="32" height="32" rx="3" fill="#ece9e1" />
          <path d="M3 0h7.7v32H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3z" fill="#3f7a52" />
          <path d="M21.3 0H29a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3h-7.7z" fill="#a8322c" />
        </svg>
      )}
      {origen.bandera === 'US' && (
        <svg className="origin__flag" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <rect width="32" height="32" rx="3" fill="#ece9e1" />
          <path d="M0 4h32v4H0zM0 12h32v4H0zM0 20h32v4H0zM0 28h32v4H0z" fill="#a8322c" />
          <path d="M3 0h14v17H0V3a3 3 0 0 1 3-3z" fill="#34456b" />
        </svg>
      )}
      {origen.bandera === 'JP' && (
        <svg className="origin__flag" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <rect width="32" height="32" rx="3" fill="#d8d4ca" />
          <circle cx="16" cy="16" r="6.5" fill="#a8322c" />
        </svg>
      )}
      {origen.pais}
    </span>
  );
}
