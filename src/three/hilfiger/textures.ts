import type { Texture } from 'three';
import { DIAL } from '../dimensions';
import { arcText, canvas, finish } from '../textures';

/**
 * Texturas del Tommy Hilfiger multifunción de cuarzo, dibujadas en canvas según las fotos de la pieza.
 * Las circulares usan mapeo plano: el canvas cubre el diámetro exterior del aro o disco.
 */

const SANS = '"Helvetica Neue", Arial, sans-serif';
const TAU = Math.PI * 2;

/** Subesferas (mm desde el centro): 24 horas a las 9, día de la semana a las 3 y fecha a las 6. */
export const TH_SUB = {
  r: 3.3,
  h24: { x: -6.6, y: 0.3 },
  day: { x: 6.6, y: 0.3 },
  date: { x: 0, y: -6.4 },
} as const;

/** Radio de los numerales en relieve. */
export const TH_NUMERAL_R = 11.5;

/** Ángulo de la aguja del día (0 = domingo): los siete días reparten la vuelta, el domingo arriba a la derecha. */
export const dayAngle = (day: number) => ((day * 360) / 7 + 24) * (Math.PI / 180);
/** Ángulo de la aguja de fecha: del 1 al 31, el 31 arriba. */
export const dateAngle = (date: number) => ((date % 31) / 31) * TAU;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Bandera de la marca: azul marino a la izquierda, blanco arriba y rojo abajo a la derecha, con filete blanco. */
export function drawFlag(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, mono?: string) {
  ctx.save();
  ctx.translate(x - w / 2, y - h / 2);
  if (mono) {
    ctx.strokeStyle = mono;
    ctx.lineWidth = h * 0.08;
    ctx.strokeRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 0);
    ctx.lineTo(w * 0.5, h);
    ctx.moveTo(w * 0.5, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#f4f4f2';
    ctx.fillRect(0, 0, w, h);
    const p = Math.max(1, h * 0.09);
    ctx.fillStyle = '#14275a';
    ctx.fillRect(p, p, w * 0.5 - p, h - p * 2);
    ctx.fillStyle = '#d0242c';
    ctx.fillRect(w * 0.5 + p * 0.5, h * 0.5 + p * 0.5, w * 0.5 - p * 1.5, h * 0.5 - p * 1.5);
  }
  ctx.restore();
}

/** Esfera azul sunray: rayos finos desde el centro, pista de minutos, subesferas hundidas y leyendas. */
export function makeHilfigerDialTexture(maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.translate(R, R);

  // Azul profundo, más vivo al centro y oscuro al borde
  const base = ctx.createRadialGradient(0, 0, R * 0.05, 0, 0, R);
  base.addColorStop(0, '#2c539a');
  base.addColorStop(0.55, '#1c3a78');
  base.addColorStop(1, '#0f2352');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);

  // Sunray: rayos radiales con brillo alterno y dos lóbulos de luz cruzados
  const rand = rng(1739);
  for (let i = 0; i < 2600; i++) {
    const a = rand() * TAU;
    ctx.strokeStyle = rand() < 0.5 ? `rgba(160,195,255,${0.03 + rand() * 0.07})` : `rgba(5,14,40,${0.05 + rand() * 0.1})`;
    ctx.lineWidth = 0.7 + rand() * 1.6;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * R * 0.04, -Math.cos(a) * R * 0.04);
    ctx.lineTo(Math.sin(a) * R, -Math.cos(a) * R);
    ctx.stroke();
  }
  if (typeof ctx.createConicGradient === 'function') {
    const g = ctx.createConicGradient(0.5, 0, 0);
    for (let k = 0; k < 4; k++) {
      g.addColorStop(k / 4, 'rgba(150,190,255,0.0)');
      g.addColorStop(k / 4 + 0.07, 'rgba(150,190,255,0.16)');
      g.addColorStop(k / 4 + 0.14, 'rgba(150,190,255,0.0)');
    }
    g.addColorStop(1, 'rgba(150,190,255,0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.fill();
  }

  // Pista de minutos al borde: franja más clara con rayitas
  ctx.strokeStyle = 'rgba(205,220,248,0.55)';
  ctx.lineWidth = 0.1 * mm;
  for (const r of [13.0, 14.0]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * mm, 0, TAU);
    ctx.stroke();
  }
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    const five = m % 5 === 0;
    ctx.fillStyle = five ? '#eef2fb' : 'rgba(220,230,250,0.85)';
    ctx.fillRect(-(five ? 0.1 : 0.05) * mm, -13.98 * mm, (five ? 0.2 : 0.1) * mm, 0.98 * mm);
    ctx.restore();
  }

  // Aro plateado fino alrededor de las subesferas
  ctx.strokeStyle = '#c9d2e2';
  ctx.lineWidth = 0.12 * mm;
  ctx.beginPath();
  ctx.arc(0, 0, 9.75 * mm, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(6,14,40,0.55)';
  ctx.lineWidth = 0.1 * mm;
  ctx.beginPath();
  ctx.arc(0, 0, 9.55 * mm, 0, TAU);
  ctx.stroke();

  // Subesferas: disco hundido con surcos concéntricos y aro plateado
  const sub = (cx: number, cy: number, draw: () => void) => {
    ctx.save();
    ctx.translate(cx * mm, -cy * mm);
    const r = TH_SUB.r * mm;
    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#2a4d90');
    g.addColorStop(1, '#122a60');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    for (let k = r * 0.12; k < r; k += r * 0.045) {
      ctx.strokeStyle = `rgba(170,200,255,${0.05 + 0.06 * Math.abs(Math.sin(k * 0.9))})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, k, 0, TAU);
      ctx.stroke();
    }
    // Sombra interior arriba a la izquierda y aro plateado
    ctx.strokeStyle = 'rgba(3,8,25,0.7)';
    ctx.lineWidth = 0.22 * mm;
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.06 * mm, Math.PI * 0.75, Math.PI * 1.75);
    ctx.stroke();
    ctx.strokeStyle = '#d3dae8';
    ctx.lineWidth = 0.13 * mm;
    ctx.beginPath();
    ctx.arc(0, 0, r + 0.1 * mm, 0, TAU);
    ctx.stroke();
    draw();
    ctx.restore();
  };
  const small = `600 ${0.58 * mm}px ${SANS}`;
  const label = (text: string, r: number, a: number, color = '#f1f4fb') => {
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -r);
    ctx.rotate(-a);
    ctx.font = small;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  };

  // 24 horas (a las 9): marcas cada hora, números 24-6-12-18 y arco rojo de la tarde
  sub(TH_SUB.h24.x, TH_SUB.h24.y, () => {
    ctx.strokeStyle = '#d0242c';
    ctx.lineWidth = 0.2 * mm;
    ctx.beginPath();
    ctx.arc(0, 0, 2.62 * mm, Math.PI * 0.5, Math.PI * 1.0);
    ctx.stroke();
    for (let h = 0; h < 24; h++) {
      ctx.save();
      ctx.rotate((h / 24) * TAU);
      ctx.fillStyle = '#e8edf8';
      ctx.fillRect(-0.035 * mm, -2.96 * mm, 0.07 * mm, (h % 6 === 0 ? 0.42 : 0.26) * mm);
      ctx.restore();
    }
    for (const [t, h] of [['24', 0], ['6', 6], ['12', 12], ['18', 18]] as const) label(t, 2.15 * mm, (h / 24) * TAU);
  });

  // Día de la semana (a las 3): siete abreviaturas en arco, domingo en rojo
  sub(TH_SUB.day.x, TH_SUB.day.y, () => {
    const names = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    names.forEach((n, d) => arcText(ctx, n, 2.28 * mm, dayAngle(d), `700 ${0.5 * mm}px ${SANS}`, d === 0 ? '#e0453f' : '#f1f4fb', 0.02 * mm));
    for (let d = 0; d < 7; d++) {
      ctx.save();
      ctx.rotate(dayAngle(d) + TAU / 14);
      ctx.fillStyle = '#c9d3e6';
      ctx.fillRect(-0.03 * mm, -2.98 * mm, 0.06 * mm, 0.3 * mm);
      ctx.restore();
    }
  });

  // Fecha (a las 6): 31 marcas, números 31-5-10-15-20-25
  sub(TH_SUB.date.x, TH_SUB.date.y, () => {
    for (let d = 1; d <= 31; d++) {
      ctx.save();
      ctx.rotate(dateAngle(d));
      ctx.fillStyle = '#e8edf8';
      ctx.fillRect(-0.03 * mm, -2.98 * mm, 0.06 * mm, (d % 5 === 0 || d === 31 ? 0.4 : 0.24) * mm);
      ctx.restore();
    }
    for (const d of [31, 5, 10, 15, 20, 25]) label(String(d), 2.18 * mm, dateAngle(d));
  });

  // Bandera y firma bajo el 12
  drawFlag(ctx, 0, -6.15 * mm, 1.95 * mm, 1.3 * mm);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#eef2fb';
  ctx.font = `500 ${0.92 * mm}px ${SANS}`;
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${0.18 * mm}px`;
  ctx.fillText('HILFIGER', 0, -4.5 * mm);
  ctx.font = `500 ${0.34 * mm}px ${SANS}`;
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${0.05 * mm}px`;
  ctx.fillStyle = 'rgba(228,236,252,0.85)';
  ctx.fillText('5 ATM WATER RESISTANT', 0, -3.6 * mm);

  return finish(c, maxAnisotropy);
}

/**
 * Numerales 1 a 12 en relieve sobre fondo transparente. `top` es la cara blanca luminosa;
 * `side` es la misma silueta en gris azulado, que montada un poco más abajo hace de espesor.
 */
export function makeHilfigerNumeralsTexture(maxAnisotropy: number, variant: 'top' | 'side', size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.clearRect(0, 0, size, size);
  ctx.translate(R, R);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const px = 3.0 * mm;
  ctx.font = `800 ${px}px ${SANS}`;
  const off = variant === 'side' ? { x: 0.1 * mm, y: 0.14 * mm } : { x: 0, y: 0 };
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * TAU;
    const x = Math.sin(a) * TH_NUMERAL_R * mm + off.x;
    const y = -Math.cos(a) * TH_NUMERAL_R * mm + off.y;
    if (variant === 'top') {
      const g = ctx.createLinearGradient(x, y - px * 0.5, x, y + px * 0.5);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#dfe5ee');
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = '#7d8aa3';
    }
    ctx.fillText(String(h), x, y);
  }
  return finish(c, maxAnisotropy);
}

/** Bisel fijo de acero cepillado con los minutos 05 a 60 grabados en negro. */
export function makeHilfigerBezelTexture(innerRatio: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  const g = ctx.createRadialGradient(0, 0, R * innerRatio, 0, 0, R);
  g.addColorStop(0, '#cfd3da');
  g.addColorStop(0.6, '#c3c8d0');
  g.addColorStop(1, '#b0b6bf');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  const rand = rng(44);
  for (let r = R * innerRatio; r < R; r += 1.8) {
    ctx.strokeStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '70,76,86'},${0.03 + rand() * 0.07})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  const band = R * (1 - innerRatio);
  const rText = R * innerRatio + band * 0.5;
  const px = band * 0.4;
  for (let m = 5; m <= 60; m += 5) {
    arcText(ctx, String(m).padStart(2, '0'), rText, (m / 60) * TAU, `700 ${px}px ${SANS}`, '#16181c', px * 0.04);
  }
  return finish(c, maxAnisotropy);
}

/** Tapa lisa: cepillado circular, leyenda perimetral, "CE" y la bandera grabada en líneas. */
export function makeHilfigerCaseBackTexture(maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  const rand = rng(50);
  for (let r = R * 0.03; r < R; r += R * 0.007) {
    ctx.strokeStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '100,106,116'},${0.06 + rand() * 0.07})`;
    ctx.lineWidth = R * 0.004;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  const ink = '#454a52';
  const font = `600 ${R * 0.07}px ${SANS}`;
  arcText(ctx, 'STAINLESS STEEL WATER RESISTANT 50M / 5ATM', R * 0.82, 0, font, ink, R * 0.012);
  arcText(ctx, '100% STAINLESS', R * 0.82, Math.PI * 0.5, font, ink, R * 0.012);
  arcText(ctx, 'CE', R * 0.82, Math.PI * 1.25, font, ink, R * 0.012);
  // Bandera grabada, grande y ladeada como en la pieza
  ctx.save();
  ctx.rotate(0.16);
  drawFlag(ctx, 0, -R * 0.05, R * 0.78, R * 0.52, '#6a7079');
  ctx.restore();
  return finish(c, maxAnisotropy);
}

/** Cuero marrón granulado con costura clara a los costados. Se repite a lo largo (eje v). */
export function makeHilfigerLeatherTexture(maxAnisotropy: number): { map: Texture; bump: Texture } {
  const W = 512;
  const H = 1024;
  const mk = () => {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d');
    if (!cx) throw new Error('Canvas 2D no disponible');
    return [cv, cx] as const;
  };
  const [cc, ctx] = mk();
  const [bc, bctx] = mk();
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#4e2610');
  g.addColorStop(0.12, '#6e3716');
  g.addColorStop(0.5, '#7c4119');
  g.addColorStop(0.88, '#6e3716');
  g.addColorStop(1, '#4e2610');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);
  const rand = rng(22);
  // Granulado de piel: celdas irregulares claras y oscuras
  for (let i = 0; i < 5200; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 2 + rand() * 4.5;
    const dark = rand() < 0.55;
    ctx.fillStyle = dark ? `rgba(70,30,8,${0.08 + rand() * 0.14})` : `rgba(240,170,100,${0.05 + rand() * 0.1})`;
    bctx.fillStyle = dark ? `rgba(0,0,0,${0.2 + rand() * 0.2})` : `rgba(255,255,255,${0.15 + rand() * 0.15})`;
    for (const k of [ctx, bctx]) {
      k.beginPath();
      k.ellipse(x, y, r, r * (0.6 + rand() * 0.5), rand() * Math.PI, 0, TAU);
      k.fill();
      // Repetición sin costura a lo largo
      if (y < 12 || y > H - 12) {
        k.beginPath();
        k.ellipse(x, y < 12 ? y + H : y - H, r, r * 0.8, 0, 0, TAU);
        k.fill();
      }
    }
  }
  // Pliegues finos de uso
  for (let i = 0; i < 26; i++) {
    const y = rand() * H;
    ctx.strokeStyle = `rgba(58,24,6,${0.15 + rand() * 0.2})`;
    bctx.strokeStyle = 'rgba(0,0,0,0.5)';
    for (const k of [ctx, bctx]) {
      k.lineWidth = 1 + rand() * 1.4;
      k.beginPath();
      k.moveTo(W * (0.12 + rand() * 0.1), y);
      k.bezierCurveTo(W * 0.4, y + (rand() - 0.5) * 22, W * 0.6, y + (rand() - 0.5) * 22, W * (0.78 + rand() * 0.1), y + (rand() - 0.5) * 12);
      k.stroke();
    }
  }
  // Cantos pintados más oscuros y costura clara punteada
  for (const x of [0, W]) {
    const e = ctx.createLinearGradient(x, 0, x === 0 ? 34 : W - 34, 0);
    e.addColorStop(0, 'rgba(40,16,4,0.6)');
    e.addColorStop(1, 'rgba(40,16,4,0)');
    ctx.fillStyle = e;
    ctx.fillRect(x === 0 ? 0 : W - 34, 0, 34, H);
  }
  for (const x of [W * 0.075, W * 0.925]) {
    for (let y = 0; y < H; y += 26) {
      ctx.fillStyle = 'rgba(30,12,2,0.6)';
      ctx.fillRect(x - 3, y + 1, 6, 17);
      ctx.fillStyle = '#ecd2a2';
      ctx.fillRect(x - 3.5, y, 7, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(x - 3.5, y, 2.5, 16);
      bctx.fillStyle = '#e8e8e8';
      bctx.fillRect(x - 3.5, y, 7, 16);
    }
  }
  return { map: finish(cc, maxAnisotropy, true, true), bump: finish(bc, maxAnisotropy, false, true) };
}

/**
 * Reverso de gamuza color arena con costura, hilos azul y rojo en el arranque y marcas en bajorrelieve.
 * `marks` se lee a lo largo de la correa; `v` va de 0 (junto a la caja) a 1 (punta).
 */
export function makeHilfigerSuedeTexture(
  marks: { text: string; v: number; size: number; flag?: boolean }[],
  maxAnisotropy: number,
): { map: Texture; bump: Texture } {
  const W = 512;
  const H = 2048;
  const mk = () => {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d');
    if (!cx) throw new Error('Canvas 2D no disponible');
    return [cv, cx] as const;
  };
  const [cc, ctx] = mk();
  const [bc, bctx] = mk();
  ctx.fillStyle = '#c9a572';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);
  const rand = rng(1739);
  for (let i = 0; i < 16000; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const l = 2 + rand() * 5;
    const a = rand() * Math.PI;
    const light = rand() < 0.5;
    ctx.strokeStyle = light ? `rgba(240,215,170,${0.1 + rand() * 0.16})` : `rgba(120,86,48,${0.08 + rand() * 0.14})`;
    bctx.strokeStyle = light ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.2)';
    for (const k of [ctx, bctx]) {
      k.lineWidth = 1;
      k.beginPath();
      k.moveTo(x, y);
      k.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      k.stroke();
    }
  }
  // Costura clara a ambos lados
  for (const x of [W * 0.075, W * 0.925]) {
    for (let y = 0; y < H; y += 24) {
      ctx.fillStyle = 'rgba(70,46,20,0.5)';
      ctx.fillRect(x - 3, y + 1, 6, 15);
      ctx.fillStyle = '#efe3c6';
      ctx.fillRect(x - 3.5, y, 7, 14);
    }
  }
  // Hilos de color en el arranque (el canvas va invertido: v = 0 abajo)
  const knot = (x: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, H - 90, 11, 7, 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x - 6, H - 94, 9, 2);
  };
  knot(W * 0.075, '#1d3f8f');
  knot(W * 0.925, '#d0242c');
  // Marcas en bajorrelieve, leídas de la caja hacia la punta
  for (const m of marks) {
    const y = H - m.v * H;
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${m.size}px ${SANS}`;
    if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${m.size * 0.1}px`;
    let tx = 0;
    if (m.flag) {
      const w = ctx.measureText(m.text).width;
      tx = 0;
      ctx.fillStyle = 'rgba(255,240,210,0.4)';
      ctx.fillText('TOMMY', -w * 0.0 - m.size * 2.6 + 1.5, 1.5);
      ctx.fillStyle = '#6c4a28';
      ctx.fillText('TOMMY', -m.size * 2.6, 0);
      drawFlag(ctx, -m.size * 0.55, 0, m.size * 1.2, m.size * 0.8, '#6c4a28');
      ctx.fillStyle = '#6c4a28';
      ctx.fillText('HILFIGER', m.size * 3.3, 0);
    } else {
      ctx.fillStyle = 'rgba(255,240,210,0.4)';
      ctx.fillText(m.text, tx + 1.5, 1.5);
      ctx.fillStyle = '#6c4a28';
      ctx.fillText(m.text, tx, 0);
    }
    ctx.restore();
    bctx.save();
    bctx.translate(W / 2, y);
    bctx.rotate(-Math.PI / 2);
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.font = `700 ${m.size}px ${SANS}`;
    bctx.fillStyle = '#303030';
    bctx.fillText(m.flag ? 'TOMMY      HILFIGER' : m.text, 0, 0);
    bctx.restore();
  }
  return { map: finish(cc, maxAnisotropy), bump: finish(bc, maxAnisotropy, false) };
}

/** Bandera sobre fondo transparente, para el grabado de la hebilla y el parche del pasador. */
export function makeHilfigerFlagTexture(maxAnisotropy: number, mono?: string): Texture {
  const W = 384;
  const H = 256;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  drawFlag(ctx, W / 2, H / 2, W * 0.94, H * 0.94, mono);
  return finish(cv, maxAnisotropy);
}
