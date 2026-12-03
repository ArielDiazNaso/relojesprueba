import { useImperativeHandle, useRef, type Ref } from 'react';
import { TACHY_VALUES } from '../three/textures';

export interface ExplodeScaleHandle {
  setValue: (v: number) => void;
}

interface Props {
  ref?: Ref<ExplodeScaleHandle>;
  onChange: (v: number) => void;
}

/** Posición de un valor en una escala taquimétrica real (de 7,2 s a 60 s). */
const tachyPos = (v: number) => (3600 / v - 7.2) / (60 - 7.2);
const LABELED = new Set([300, 200, 150, 120, 100, 80, 60]);
const MARKS = [...new Set([...TACHY_VALUES, 150])].sort((a, b) => b - a);

/**
 * Control deslizante del despiece dibujado como un tramo de bisel taquimétrico.
 * El valor visible se actualiza desde el bucle del visor (sin re-render de React).
 */
export function ExplodeScale({ ref, onChange }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const outRef = useRef<HTMLOutputElement>(null);
  const dragging = useRef(false);
  const last = useRef(-1);

  useImperativeHandle(ref, () => ({
    setValue(v: number) {
      const rounded = Math.round(v * 1000);
      if (rounded === last.current) return;
      last.current = rounded;
      rootRef.current?.style.setProperty('--v', String(v));
      if (outRef.current) outRef.current.textContent = `${Math.round(v * 100)} %`;
      if (inputRef.current && !dragging.current) {
        inputRef.current.value = String(rounded);
        inputRef.current.setAttribute('aria-valuetext', `${Math.round(v * 100)} % separado`);
      }
    },
  }));

  return (
    <div className="scale" ref={rootRef}>
      <div className="scale__head">
        <label htmlFor="explode-range" className="scale__label">
          Separación de piezas
        </label>
        <output className="scale__value" ref={outRef} htmlFor="explode-range">
          0 %
        </output>
      </div>
      <div className="scale__track">
        <svg className="scale__ticks" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 106 }, (_, i) => 7.5 + i * 0.5).map((s) => {
            const x = ((s - 7.2) / (60 - 7.2)) * 1000;
            const long = s % 1 === 0;
            return <line key={s} x1={x} x2={x} y1={0} y2={long ? 9 : 5} className="scale__tick" />;
          })}
          {MARKS.map((v) => {
            const x = tachyPos(v) * 1000;
            return <line key={v} x1={x} x2={x} y1={0} y2={14} className={v === 60 ? 'scale__mark scale__mark--red' : 'scale__mark'} />;
          })}
        </svg>
        <div className="scale__numbers" aria-hidden="true">
          {MARKS.filter((v) => LABELED.has(v)).map((v) => (
            <span key={v} style={{ left: `${tachyPos(v) * 100}%` }}>
              {v}
            </span>
          ))}
        </div>
        <div className="scale__fill" aria-hidden="true" />
        <input
          ref={inputRef}
          id="explode-range"
          className="scale__input"
          type="range"
          min={0}
          max={1000}
          step={1}
          defaultValue={0}
          aria-valuetext="0 % separado"
          onPointerDown={() => (dragging.current = true)}
          onPointerUp={() => (dragging.current = false)}
          onBlur={() => (dragging.current = false)}
          onInput={(e) => onChange(Number(e.currentTarget.value) / 1000)}
        />
      </div>
      <div className="scale__ends" aria-hidden="true">
        <span>Ensamblado</span>
        <span>Despiece</span>
      </div>
    </div>
  );
}
