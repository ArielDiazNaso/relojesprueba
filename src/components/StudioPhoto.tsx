import { useEffect, useState, type CSSProperties } from 'react';
import { studioPhoto } from '../config/site';

type Load = 'loading' | 'ok' | 'missing';
type Mode = 'comparar' | 'editorial';

function useImage(src: string | null): Load {
  const [status, setStatus] = useState<Load>(src ? 'loading' : 'missing');
  useEffect(() => {
    if (!src) return;
    let alive = true;
    const img = new Image();
    img.onload = () => alive && setStatus('ok');
    img.onerror = () => alive && setStatus('missing');
    img.src = src;
    return () => {
      alive = false;
    };
  }, [src]);
  return status;
}

const NOTES = [
  { label: 'Caja', value: 'Acero 43 mm' },
  { label: 'Bisel', value: 'Taquimétrico negro' },
  { label: 'Esfera', value: 'Negra, tres contadores' },
  { label: 'Calendario', value: 'Día y fecha' },
];

/**
 * Foto real de la pieza con tratamiento de estudio.
 * - Con public/watch-edit.webp: compara original contra la editada (recortada sobre fondo de estudio).
 * - Sin la editada: aplica a la original un tratamiento de estudio en CSS (tono, viñeta, barrido de luz).
 * - Sin ninguna: muestra un marco que indica dónde poner los archivos.
 */
export function StudioPhoto() {
  const raw = useImage(studioPhoto.original);
  const edited = useImage(studioPhoto.editada);
  const [mode, setMode] = useState<Mode>('comparar');
  const [pos, setPos] = useState(50);

  const hasEdited = edited === 'ok';
  const hasRaw = raw === 'ok';
  const afterLabel = hasEdited ? 'Editada' : 'Tratamiento de estudio';
  const loading = raw === 'loading' || edited === 'loading';

  const afterImage = hasEdited ? (
    <div className="studio__cutout">
      <img src={studioPhoto.editada ?? undefined} alt={studioPhoto.alt} />
      <img className="studio__reflection" src={studioPhoto.editada ?? undefined} alt="" aria-hidden="true" />
    </div>
  ) : (
    <div className="studio__graded">
      <img src={studioPhoto.original ?? undefined} alt={studioPhoto.alt} />
    </div>
  );

  return (
    <section id="foto" className="section studio" aria-labelledby="studio-title">
      <div className="section__intro">
        <h2 id="studio-title" className="section__title">
          La pieza real, en el estudio
        </h2>
        <p className="section__lead">
          El modelo 3D explica cómo está hecho. Esta foto muestra el reloj que tenemos en el local, tal como lo vas a
          tener en la mano.
        </p>
      </div>

      {!loading && !hasRaw && !hasEdited ? (
        <div className="studio__frame studio__frame--empty">
          <div className="studio__empty">
            <p className="studio__empty-title">Todavía no está la foto del reloj</p>
            <p>
              Copiá la foto original a <code>public/watch-raw.jpg</code>. Cuando tengas la versión editada, idealmente
              recortada sin fondo, guardala como <code>public/watch-edit.webp</code> y activala en{' '}
              <code>src/config/site.ts</code>.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="studio__toolbar">
            <div className="segmented" role="radiogroup" aria-label="Vista de la foto">
              {(['comparar', 'editorial'] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  className="segmented__option"
                  onClick={() => setMode(m)}
                  disabled={m === 'comparar' && !hasRaw}
                >
                  {m === 'comparar' ? 'Comparar' : 'Editorial'}
                </button>
              ))}
            </div>
            {!hasEdited && hasRaw && (
              <p className="studio__note">Vista previa con tratamiento automático. La versión editada la reemplaza.</p>
            )}
          </div>

          {mode === 'comparar' && hasRaw ? (
            <div className="studio__frame compare" style={{ '--pos': `${pos}%` } as CSSProperties}>
              <div className="compare__layer compare__before">
                <img src={studioPhoto.original ?? undefined} alt="" aria-hidden="true" />
              </div>
              <div className="compare__layer compare__after">{afterImage}</div>
              <span className="compare__tag compare__tag--before">Original</span>
              <span className="compare__tag compare__tag--after">{afterLabel}</span>
              <div className="compare__handle" aria-hidden="true">
                <span />
              </div>
              <input
                className="compare__input"
                type="range"
                min={0}
                max={100}
                step={0.5}
                value={pos}
                aria-label={`Deslizá para comparar la foto original con la ${afterLabel.toLowerCase()}`}
                onChange={(e) => setPos(Number(e.target.value))}
              />
            </div>
          ) : (
            <figure className="studio__frame editorial">
              <div className="editorial__image">{afterImage}</div>
              <ul className="editorial__notes">
                {NOTES.map((n) => (
                  <li key={n.label}>
                    <span className="editorial__label">{n.label}</span>
                    <span className="editorial__value">{n.value}</span>
                  </li>
                ))}
              </ul>
              <figcaption className="editorial__caption">
                Cronógrafo automático de acero, fotografiado en nuestro taller.
              </figcaption>
            </figure>
          )}
        </>
      )}
    </section>
  );
}
