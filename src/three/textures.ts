import {
  CanvasTexture,
  ClampToEdgeWrapping,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from 'three';
import { DATE_WINDOW, DIAL, ORANGE_DATE_WINDOW, ORANGE_SUBDIALS, VINTAGE_SUBDIALS } from './dimensions';

/**
 * Texturas dibujadas en canvas: no dependen de imágenes externas y se ven nítidas al acercar.
 * Todas las texturas circulares usan mapeo plano: el canvas completo cubre el diámetro exterior.
 */

const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const SERIF = '"Bodoni Moda", "Didot", Georgia, serif';

const INK = '#e9e6de';
const INK_SOFT = 'rgba(233, 230, 222, 0.55)';
const RED = '#c2362f';

export function canvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  return [c, ctx];
}

export function finish(c: HTMLCanvasElement, maxAnisotropy: number, color = true, repeat = false): Texture {
  const t = new CanvasTexture(c);
  if (color) t.colorSpace = SRGBColorSpace;
  t.anisotropy = maxAnisotropy;
  t.wrapS = t.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}

/** Escribe texto siguiendo un arco, centrado en `angle` (radianes desde las 12, horario). */
export function arcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  radius: number,
  angle: number,
  font: string,
  color: string,
  letterSpacing = 0,
) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const widths = [...text].map((ch) => ctx.measureText(ch).width + letterSpacing);
  const total = widths.reduce((a, b) => a + b, 0);
  let a = angle - total / radius / 2;
  [...text].forEach((ch, i) => {
    const w = widths[i];
    a += w / radius / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillText(ch, 0, -radius);
    ctx.restore();
    a += w / radius / 2;
  });
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Bisel taquimétrico                                                   */
/* ------------------------------------------------------------------ */

export const TACHY_VALUES = [500, 400, 300, 250, 200, 180, 160, 140, 120, 110, 100, 90, 85, 80, 75, 70, 65, 60];

/** Ángulo (rad) de un valor taquimétrico: el segundo 3600/v del minuto. */
export const tachyAngle = (v: number) => (3600 / v / 60) * Math.PI * 2;

export function makeBezelTexture(innerRatio: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);

  // Esmalte negro con un leve brillo radial
  const g = ctx.createRadialGradient(0, 0, R * innerRatio, 0, 0, R);
  g.addColorStop(0, '#0b0c0e');
  g.addColorStop(0.5, '#060708');
  g.addColorStop(1, '#0d0e10');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();

  const rOut = R * 0.975;
  const band = R * (1 - innerRatio);
  const rText = R * innerRatio + band * 0.42;

  // Rayitas finas entre 7 y 60 segundos
  ctx.strokeStyle = INK_SOFT;
  for (let s = 7.5; s < 60; s += 0.5) {
    const a = (s / 60) * Math.PI * 2;
    const long = s % 1 === 0;
    ctx.save();
    ctx.rotate(a);
    ctx.lineWidth = long ? size * 0.0016 : size * 0.001;
    ctx.beginPath();
    ctx.moveTo(0, -rOut);
    ctx.lineTo(0, -(rOut - band * (long ? 0.16 : 0.09)));
    ctx.stroke();
    ctx.restore();
  }

  // Números de la escala
  const fontPx = band * 0.3;
  TACHY_VALUES.forEach((v) => {
    const a = tachyAngle(v);
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = v === 60 ? RED : INK;
    ctx.fillRect(-size * 0.0018, -rOut, size * 0.0036, band * 0.26);
    ctx.restore();
    if (v === 60) return;
    arcText(ctx, String(v), rText, a, `500 ${fontPx}px ${MONO}`, INK);
  });

  // Marca roja a las 12 y la palabra de la escala en el tramo vacío
  ctx.save();
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.moveTo(0, -(rText - fontPx * 0.55));
  ctx.lineTo(-fontPx * 0.45, -(rText + fontPx * 0.45));
  ctx.lineTo(fontPx * 0.45, -(rText + fontPx * 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  arcText(ctx, 'TAQUÍMETRO', rText, tachyAngle(500) * 0.5, `500 ${fontPx * 0.62}px ${MONO}`, INK_SOFT, fontPx * 0.18);

  return finish(c, maxAnisotropy);
}

/* ------------------------------------------------------------------ */
/* Esfera                                                              */
/* ------------------------------------------------------------------ */

const DIAS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

export interface DialTextureOptions {
  date: Date;
  brand: string;
  maxAnisotropy: number;
  size?: number;
}

export function makeDialTexture({ date, brand, maxAnisotropy, size = 2048 }: DialTextureOptions): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius; // píxeles por milímetro
  ctx.translate(R, R);

  // Base negra con acabado soleil (rayos que cambian el brillo según el ángulo)
  ctx.fillStyle = '#08090b';
  ctx.fillRect(-R, -R, size, size);
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const k = 0.5 + 0.5 * Math.cos(a * 2 - 0.8);
    ctx.strokeStyle = `rgba(150, 160, 175, ${0.012 + k * 0.035})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    ctx.stroke();
  }
  const vignette = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(-R, -R, size, size);

  // Pista de minutos y quintos de segundo
  const rTrack = R * 0.965;
  for (let i = 0; i < 300; i++) {
    const a = (i / 300) * Math.PI * 2;
    const minute = i % 5 === 0;
    const five = i % 25 === 0;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = five ? INK : minute ? 'rgba(233,230,222,0.85)' : INK_SOFT;
    const len = five ? 1.1 * mm : minute ? 0.8 * mm : 0.45 * mm;
    const w = five ? 0.22 * mm : minute ? 0.14 * mm : 0.07 * mm;
    ctx.fillRect(-w / 2, -rTrack, w, len);
    ctx.restore();
  }

  // Subesferas
  for (const sub of DIAL.subdials) {
    const cx = sub.x * mm;
    const cy = -sub.y * mm;
    const r = DIAL.subRadius * mm;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#0b0c0f';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    // Azurage: anillos concéntricos muy finos
    for (let k = 0; k < r; k += 0.09 * mm) {
      ctx.strokeStyle = `rgba(190, 196, 206, ${k % (0.18 * mm) < 0.09 * mm ? 0.07 : 0.025})`;
      ctx.lineWidth = 0.045 * mm;
      ctx.beginPath();
      ctx.arc(0, 0, k, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Escala
    const ticks = sub.ticks;
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * Math.PI * 2;
      const major = i % sub.majorEvery === 0;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = major ? INK : INK_SOFT;
      const len = major ? 0.75 * mm : 0.4 * mm;
      const w = major ? 0.16 * mm : 0.08 * mm;
      ctx.fillRect(-w / 2, -r * 0.96, w, len);
      ctx.restore();
    }
    ctx.font = `500 ${0.95 * mm}px ${MONO}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    sub.labels.forEach((label, i) => {
      const a = ((i + 1) / sub.labels.length) * Math.PI * 2;
      const rr = r * 0.6;
      ctx.fillText(label, Math.sin(a) * rr, -Math.cos(a) * rr);
    });
    ctx.restore();
  }

  // Ventana de día y fecha a las 3
  const w = DIAL.window;
  ctx.save();
  ctx.translate(w.x * mm, -w.y * mm);
  ctx.fillStyle = '#ece8de';
  ctx.fillRect((-w.width / 2) * mm, (-w.height / 2) * mm, w.width * mm, w.height * mm);
  ctx.fillStyle = '#121212';
  ctx.font = `600 ${1.45 * mm}px ${MONO}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const dia = DIAS[date.getDay()];
  ctx.fillText(dia, (-w.width / 2 + 0.55) * mm, 0.08 * mm);
  ctx.textAlign = 'right';
  ctx.fillStyle = dia === 'DOM' ? RED : '#121212';
  ctx.fillText(String(date.getDate()), (w.width / 2 - 0.5) * mm, 0.08 * mm);
  ctx.restore();

  // Marca de la tienda en arco sobre la subesfera de las 12; rótulos técnicos junto al centro
  arcText(ctx, brand, DIAL.brandArcR * mm, 0, `500 ${0.92 * mm}px ${SERIF}`, INK, 0.03 * mm);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `500 ${0.56 * mm}px ${MONO}`;
  ctx.fillStyle = INK_SOFT;
  ctx.fillText('AUTOMÁTICO', 0, -2.05 * mm);
  ctx.fillStyle = RED;
  ctx.fillText('CRONÓGRAFO', 0, 2.05 * mm);

  return finish(c, maxAnisotropy);
}

/* ------------------------------------------------------------------ */
/* Esfera clara vintage: dos contadores y taquímetro impreso al borde   */
/* ------------------------------------------------------------------ */

const V_INK = '#24221e';
const V_INK_SOFT = 'rgba(36, 34, 30, 0.5)';
const V_BLUE = '#3d4f74';
const V_RED = 'rgba(178, 72, 52, 0.85)';

export function makeVintageDialTexture({ brand, maxAnisotropy, size = 2048 }: DialTextureOptions): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.translate(R, R);

  // Plateado cálido con rayos finos y un leve amarilleo de época hacia el borde
  ctx.fillStyle = '#ddd5c3';
  ctx.fillRect(-R, -R, size, size);
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const k = 0.5 + 0.5 * Math.cos(a * 2 - 0.6);
    ctx.strokeStyle = `rgba(255, 252, 240, ${0.03 + k * 0.08})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    ctx.stroke();
  }
  const aged = ctx.createRadialGradient(0, 0, R * 0.35, 0, 0, R);
  aged.addColorStop(0, 'rgba(120, 90, 40, 0)');
  aged.addColorStop(1, 'rgba(120, 90, 40, 0.16)');
  ctx.fillStyle = aged;
  ctx.fillRect(-R, -R, size, size);

  // Taquímetro en azul sobre el borde, con su espiral de segundos en rojo
  const rTachy = R * 0.9;
  ctx.strokeStyle = V_RED;
  ctx.lineWidth = 0.06 * mm;
  for (const r of [R * 0.845, R * 0.955]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const v of TACHY_VALUES) {
    if (v > 400) continue;
    const a = tachyAngle(v);
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = V_BLUE;
    ctx.fillRect(-0.05 * mm, -R * 0.955, 0.1 * mm, 0.5 * mm);
    ctx.restore();
    arcText(ctx, String(v), rTachy - 0.35 * mm, a, `500 ${0.62 * mm}px ${MONO}`, V_BLUE);
  }

  // Pista de minutos
  const rTrack = R * 0.835;
  for (let i = 0; i < 300; i++) {
    const a = (i / 300) * Math.PI * 2;
    const minute = i % 5 === 0;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = minute ? V_INK : V_INK_SOFT;
    const len = minute ? 0.55 * mm : 0.3 * mm;
    const w = minute ? 0.1 * mm : 0.05 * mm;
    ctx.fillRect(-w / 2, -rTrack, w, len);
    ctx.restore();
  }

  // Contadores levemente hundidos, con anillos concéntricos
  for (const sub of VINTAGE_SUBDIALS) {
    const r = DIAL.subRadius * mm;
    ctx.save();
    ctx.translate(sub.x * mm, -sub.y * mm);
    ctx.fillStyle = 'rgba(150, 130, 95, 0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < r; k += 0.12 * mm) {
      ctx.strokeStyle = 'rgba(90, 75, 50, 0.08)';
      ctx.lineWidth = 0.04 * mm;
      ctx.beginPath();
      ctx.arc(0, 0, k, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < sub.ticks; i++) {
      const major = i % sub.majorEvery === 0;
      ctx.save();
      ctx.rotate((i / sub.ticks) * Math.PI * 2);
      ctx.fillStyle = major ? V_INK : V_INK_SOFT;
      ctx.fillRect(major ? -0.07 * mm : -0.035 * mm, -r * 0.95, major ? 0.14 * mm : 0.07 * mm, major ? 0.7 * mm : 0.35 * mm);
      ctx.restore();
    }
    ctx.font = `500 ${0.95 * mm}px ${MONO}`;
    ctx.fillStyle = V_INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    sub.labels.forEach((label, i) => {
      const a = ((i + 1) / sub.labels.length) * Math.PI * 2;
      ctx.fillText(label, Math.sin(a) * r * 0.58, -Math.cos(a) * r * 0.58);
    });
    ctx.restore();
  }

  // Marca de la tienda arriba y rótulo del calibre abajo, en tinta negra
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = V_INK;
  ctx.font = `500 ${1.05 * mm}px ${SERIF}`;
  ctx.fillText(brand, 0, -6.2 * mm);
  ctx.font = `500 ${0.62 * mm}px ${MONO}`;
  ctx.fillText('17 RUBÍES', 0, 5.6 * mm);
  ctx.fillStyle = V_INK_SOFT;
  ctx.fillText('CUERDA MANUAL', 0, 6.5 * mm);

  return finish(c, maxAnisotropy);
}

/* ------------------------------------------------------------------ */
/* Esfera blanca deportiva: tres contadores, números 12-6-9 y fecha    */
/* ------------------------------------------------------------------ */

const W_INK = '#17191d';
const W_INK_SOFT = 'rgba(23, 25, 29, 0.45)';

export function makeWhiteDialTexture({ date, brand, maxAnisotropy, size = 2048 }: DialTextureOptions): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.translate(R, R);

  // Laca blanca con un sombreado muy leve hacia el borde
  ctx.fillStyle = '#f3f2ee';
  ctx.fillRect(-R, -R, size, size);
  const shade = ctx.createRadialGradient(0, 0, R * 0.3, 0, 0, R);
  shade.addColorStop(0, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(120,124,132,0.16)');
  ctx.fillStyle = shade;
  ctx.fillRect(-R, -R, size, size);

  // Pista de minutos y quintos de segundo (el taquímetro va en el rehaut)
  const rTrack = R * 0.965;
  for (let i = 0; i < 300; i++) {
    const minute = i % 5 === 0;
    ctx.save();
    ctx.rotate((i / 300) * Math.PI * 2);
    ctx.fillStyle = minute ? W_INK : W_INK_SOFT;
    const w = minute ? 0.13 * mm : 0.06 * mm;
    ctx.fillRect(-w / 2, -rTrack, w, minute ? 0.8 * mm : 0.45 * mm);
    ctx.restore();
  }

  // Contadores plateados con azurage
  for (const sub of DIAL.subdials) {
    const r = DIAL.subRadius * mm;
    ctx.save();
    ctx.translate(sub.x * mm, -sub.y * mm);
    ctx.fillStyle = '#e1e2e4';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < r; k += 0.09 * mm) {
      ctx.strokeStyle = `rgba(90, 96, 106, ${k % (0.18 * mm) < 0.09 * mm ? 0.09 : 0.03})`;
      ctx.lineWidth = 0.045 * mm;
      ctx.beginPath();
      ctx.arc(0, 0, k, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < sub.ticks; i++) {
      const major = i % sub.majorEvery === 0;
      ctx.save();
      ctx.rotate((i / sub.ticks) * Math.PI * 2);
      ctx.fillStyle = major ? W_INK : W_INK_SOFT;
      ctx.fillRect(major ? -0.08 * mm : -0.04 * mm, -r * 0.96, major ? 0.16 * mm : 0.08 * mm, major ? 0.75 * mm : 0.4 * mm);
      ctx.restore();
    }
    ctx.font = `500 ${0.95 * mm}px ${MONO}`;
    ctx.fillStyle = W_INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    sub.labels.forEach((label, i) => {
      const a = ((i + 1) / sub.labels.length) * Math.PI * 2;
      ctx.fillText(label, Math.sin(a) * r * 0.6, -Math.cos(a) * r * 0.6);
    });
    ctx.restore();
  }

  // Números 12, 6 y 9 impresos en lugar de índices
  ctx.font = `600 ${2.1 * mm}px ${MONO}`;
  ctx.fillStyle = W_INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const rNum = 12.7 * mm;
  ctx.fillText('12', 0, -rNum);
  ctx.fillText('6', 0, rNum);
  ctx.fillText('9', -rNum, 0);

  // Fecha sola a las 3
  const w = DATE_WINDOW;
  ctx.save();
  ctx.translate(w.x * mm, -w.y * mm);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect((-w.width / 2) * mm, (-w.height / 2) * mm, w.width * mm, w.height * mm);
  ctx.fillStyle = '#121212';
  ctx.font = `600 ${1.45 * mm}px ${MONO}`;
  ctx.fillText(String(date.getDate()), 0, 0.08 * mm);
  ctx.restore();

  // Marca de la tienda en dos líneas, en el hueco entre el contador de las 12 y la fecha
  const words = brand.split(' ');
  const half = Math.ceil(words.length / 2);
  const x = 5.9 * mm;
  ctx.font = `500 ${0.9 * mm}px ${SERIF}`;
  ctx.fillText(words.slice(0, half).join(' '), x, -2.5 * mm);
  ctx.fillText(words.slice(half).join(' '), x, -1.4 * mm);
  ctx.font = `500 ${0.52 * mm}px ${MONO}`;
  ctx.fillStyle = W_INK_SOFT;
  ctx.fillText('AUTOMÁTICO', x, 1.6 * mm);
  ctx.fillStyle = RED;
  ctx.fillText('CRONÓGRAFO', x, 2.4 * mm);

  return finish(c, maxAnisotropy);
}

/**
 * Malla de cuero tejida en diagonal: 4 celdas a lo ancho de la correa por 2 a lo largo.
 * Cada tramo de la correa muestra un mosaico entero, así el tejido sigue de un tramo al otro.
 */
export const WOVEN_CELLS = { across: 4, along: 2 } as const;

export function makeWovenTexture(maxAnisotropy: number, size = 512): Texture {
  const [c, ctx] = canvas(size);
  c.height = (size * WOVEN_CELLS.along) / WOVEN_CELLS.across;
  ctx.fillStyle = '#0d0a08';
  ctx.fillRect(0, 0, size, c.height);
  const s = size / WOVEN_CELLS.across;
  for (let i = -1; i <= WOVEN_CELLS.across; i++) {
    for (let j = -1; j <= WOVEN_CELLS.along; j++) {
      const over = (((i + j) % 2) + 2) % 2 === 0;
      const cx = (i + 0.5) * s;
      const cy = (j + 0.5) * s;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(over ? Math.PI / 4 : -Math.PI / 4);
      // Cada tira: cuero oscuro con brillo en el lomo y sombra en los bordes
      const g = ctx.createLinearGradient(0, -s * 0.3, 0, s * 0.3);
      g.addColorStop(0, '#120d0a');
      g.addColorStop(0.45, over ? '#4a3a2e' : '#3a2d24');
      g.addColorStop(1, '#0f0b08');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-s * 0.62, -s * 0.27, s * 1.24, s * 0.54, s * 0.2);
      ctx.fill();
      // Granulado del cuero
      ctx.fillStyle = 'rgba(255, 230, 200, 0.05)';
      for (let k = 0; k < 40; k++) ctx.fillRect((Math.random() - 0.5) * s, (Math.random() - 0.5) * s * 0.4, 1.5, 1.5);
      ctx.restore();
    }
  }
  return finish(c, maxAnisotropy, true, true);
}

/** Rehaut: anillo inclinado entre esfera y cristal con la escala de segundos. */
export function makeFlangeTexture(
  innerRatio: number,
  maxAnisotropy: number,
  size = 1024,
  colors: { base: string; ink: string; soft: string } = { base: '#0a0b0d', ink: INK, soft: INK_SOFT },
  /** Con escala taquimétrica en lugar de la de segundos. */
  tachy = false,
): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  ctx.fillStyle = colors.base;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();
  const band = R * (1 - innerRatio);
  if (tachy) {
    for (const v of TACHY_VALUES) {
      if (v > 400) continue;
      const a = tachyAngle(v);
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = colors.ink;
      ctx.fillRect(-size * 0.0015, -R * innerRatio - band * 0.22, size * 0.003, band * 0.22);
      ctx.restore();
      arcText(ctx, String(v), R * innerRatio + band * 0.58, a, `600 ${band * 0.4}px ${MONO}`, colors.ink);
    }
    arcText(ctx, 'TACHYMETRE', R * innerRatio + band * 0.58, 0.47, `500 ${band * 0.3}px ${MONO}`, colors.soft, band * 0.06);
    return finish(c, maxAnisotropy);
  }
  for (let i = 0; i < 240; i++) {
    const a = (i / 240) * Math.PI * 2;
    const major = i % 20 === 0;
    const mid = i % 4 === 0;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = major || mid ? colors.ink : colors.soft;
    const len = band * (major ? 0.6 : mid ? 0.42 : 0.26);
    const w = major ? size * 0.004 : size * 0.0018;
    ctx.fillRect(-w / 2, -R * innerRatio - len, w, len);
    ctx.restore();
  }
  return finish(c, maxAnisotropy);
}

/* ------------------------------------------------------------------ */
/* Decoraciones del movimiento                                          */
/* ------------------------------------------------------------------ */

/** Côtes de Genève: bandas paralelas con brillo en degradé. Se usa como mapa de color y de rugosidad. */
export function makeCotesTexture(maxAnisotropy: number, size = 512): { map: Texture; roughness: Texture } {
  const [c, ctx] = canvas(size);
  const [rc, rctx] = canvas(size);
  const bands = 8;
  const h = size / bands;
  for (let b = 0; b < bands; b++) {
    const g = ctx.createLinearGradient(0, b * h, 0, (b + 1) * h);
    g.addColorStop(0, '#8d929a');
    g.addColorStop(0.45, '#e3e6ea');
    g.addColorStop(0.55, '#f2f3f5');
    g.addColorStop(1, '#7d828a');
    ctx.fillStyle = g;
    ctx.fillRect(0, b * h, size, h);
    const rg = rctx.createLinearGradient(0, b * h, 0, (b + 1) * h);
    rg.addColorStop(0, '#9a9a9a');
    rg.addColorStop(0.5, '#3a3a3a');
    rg.addColorStop(1, '#9a9a9a');
    rctx.fillStyle = rg;
    rctx.fillRect(0, b * h, size, h);
  }
  const map = finish(c, maxAnisotropy, true, true);
  const roughness = finish(rc, maxAnisotropy, false, true);
  return { map, roughness };
}

/** Perlage: círculos superpuestos tipo graneado, para la platina. */
export function makePerlageTexture(maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  ctx.fillStyle = '#9fa4ab';
  ctx.fillRect(0, 0, size, size);
  const step = size / 22;
  for (let y = 0; y < size + step; y += step * 0.8) {
    for (let x = 0; x < size + step; x += step * 0.8) {
      const g = ctx.createRadialGradient(x - step * 0.2, y - step * 0.2, 0, x, y, step * 0.62);
      g.addColorStop(0, 'rgba(240,242,245,0.9)');
      g.addColorStop(0.6, 'rgba(170,175,182,0.7)');
      g.addColorStop(1, 'rgba(110,115,122,0.9)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, step * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finish(c, maxAnisotropy, true, true);
}

/** Disco de fechas visible al separar la esfera. */
export function makeDateDiscTexture(innerRatio: number, maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  ctx.fillStyle = '#e6e2d8';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.font = `600 ${R * 0.07}px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const rr = R * (innerRatio + (1 - innerRatio) * 0.5);
  for (let d = 1; d <= 31; d++) {
    const a = ((d - 1) / 31) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillText(String(d), 0, -rr);
    ctx.restore();
  }
  return finish(c, maxAnisotropy);
}

/** Grabado del rotor: nombre de la tienda en arco. Mapa de rugosidad/color claro sobre acero. */
export function makeRotorTexture(brand: string, maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  // Côtes circulares
  for (let r = R * 0.2; r < R; r += R * 0.06) {
    ctx.strokeStyle = 'rgba(120,125,135,0.35)';
    ctx.lineWidth = R * 0.012;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  arcText(ctx, brand.toUpperCase(), R * 0.72, 0, `600 ${R * 0.085}px ${SERIF}`, '#4b5058', R * 0.02);
  return finish(c, maxAnisotropy);
}

/* ------------------------------------------------------------------ */
/* Esfera naranja deportiva: contadores a las 10, 2 y 6, fecha a 4:30   */
/* ------------------------------------------------------------------ */

const O_INK = '#111215';
const O_INK_SOFT = 'rgba(17, 18, 21, 0.62)';

export function makeOrangeDialTexture({ date, brand, maxAnisotropy, size = 2048 }: DialTextureOptions): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.translate(R, R);

  // Naranja racing vibrante y saturado con degradado radial + rayos soleil de alto contraste
  const baseGrad = ctx.createRadialGradient(0, 0, R * 0.04, 0, 0, R);
  baseGrad.addColorStop(0, '#ff8b2b');
  baseGrad.addColorStop(0.55, '#ff6408');
  baseGrad.addColorStop(1, '#dc4502');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(-R, -R, size, size);

  // Abanico soleil fino (1080 rayos con bandas claras y profundas para simular cepillado radial lacado)
  for (let i = 0; i < 1080; i++) {
    const a = (i / 1080) * Math.PI * 2;
    const lobe = 0.5 + 0.5 * Math.cos(a * 2 - 0.75);
    const fine = 0.5 + 0.5 * Math.sin(a * 37);
    const bright = i % 2 === 0;
    ctx.strokeStyle = bright
      ? `rgba(255, 224, 150, ${0.04 + lobe * 0.16 + fine * 0.04})`
      : `rgba(145, 32, 0, ${0.02 + (1 - lobe) * 0.11})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    ctx.stroke();
  }

  // Halo sutil de borde para enmarcar el rehaut sin apagar el naranja
  const vignette = ctx.createRadialGradient(0, 0, R * 0.72, 0, 0, R);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(65, 14, 0, 0.24)');
  ctx.fillStyle = vignette;
  ctx.fillRect(-R, -R, size, size);

  // Pista de minutos nítida con anillo de contraste
  const rTrack = R * 0.968;
  ctx.strokeStyle = 'rgba(17, 18, 21, 0.25)';
  ctx.lineWidth = 0.07 * mm;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.895, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 300; i++) {
    const minute = i % 5 === 0;
    const five = i % 25 === 0;
    ctx.save();
    ctx.rotate((i / 300) * Math.PI * 2);
    ctx.fillStyle = five ? '#0d0e10' : minute ? O_INK : O_INK_SOFT;
    const w = five ? 0.22 * mm : minute ? 0.14 * mm : 0.065 * mm;
    const len = five ? 1.0 * mm : minute ? 0.8 * mm : 0.45 * mm;
    ctx.fillRect(-w / 2, -rTrack, w, len);
    ctx.restore();
  }

  // Contadores con aro exterior oscuro de contraste y centro hundido con azurage
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const sub of ORANGE_SUBDIALS) {
    const r = DIAL.subRadius * mm;
    ctx.save();
    ctx.translate(sub.x * mm, -sub.y * mm);

    // Disco interno negro antracita para máximo contraste con el naranja soleil
    const subBg = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    subBg.addColorStop(0, '#22242a');
    subBg.addColorStop(0.82, '#16181c');
    subBg.addColorStop(1, '#0e1013');
    ctx.fillStyle = subBg;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Azurage concéntrico metálico
    for (let k = 0; k < r; k += 0.09 * mm) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${k % (0.18 * mm) < 0.09 * mm ? 0.08 : 0.02})`;
      ctx.lineWidth = 0.042 * mm;
      ctx.beginPath();
      ctx.arc(0, 0, k, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Aro biselado naranja-cobre sutil en el borde interno del contador
    ctx.strokeStyle = 'rgba(255, 118, 36, 0.55)';
    ctx.lineWidth = 0.09 * mm;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
    ctx.stroke();

    if (sub.name === 'dia') {
      ctx.font = `600 ${0.7 * mm}px ${MONO}`;
      DIAS.forEach((d, i) => {
        const a = (i / 7) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = '#ece9e1';
        ctx.fillRect(-0.07 * mm, -r * 0.94, 0.14 * mm, 0.45 * mm);
        ctx.fillStyle = d === 'DOM' ? '#ff7426' : '#ece9e1';
        ctx.fillText(d, 0, -r * 0.58);
        ctx.restore();
      });
    } else {
      for (let i = 0; i < sub.ticks; i++) {
        const major = i % sub.majorEvery === 0;
        ctx.save();
        ctx.rotate((i / sub.ticks) * Math.PI * 2);
        ctx.fillStyle = major ? '#f3f1ea' : 'rgba(236, 233, 225, 0.52)';
        ctx.fillRect(major ? -0.085 * mm : -0.04 * mm, -r * 0.94, major ? 0.17 * mm : 0.08 * mm, major ? 0.72 * mm : 0.38 * mm);
        ctx.restore();
      }
      ctx.font = `600 ${0.95 * mm}px ${MONO}`;
      ctx.fillStyle = '#f3f1ea';
      sub.labels.forEach((label, i) => {
        const a = ((i + 1) / sub.labels.length) * Math.PI * 2;
        ctx.fillText(label, Math.sin(a) * r * 0.58, -Math.cos(a) * r * 0.58);
      });
    }
    ctx.restore();
  }

  // Fecha en diagonal a las 4:30, con fondo blanco nítido
  const w = ORANGE_DATE_WINDOW;
  ctx.save();
  ctx.translate(w.x * mm, -w.y * mm);
  ctx.fillStyle = '#faf8f3';
  ctx.fillRect((-w.width / 2) * mm, (-w.height / 2) * mm, w.width * mm, w.height * mm);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 0.08 * mm;
  ctx.strokeRect((-w.width / 2) * mm, (-w.height / 2) * mm, w.width * mm, w.height * mm);
  ctx.fillStyle = O_INK;
  ctx.font = `600 ${1.45 * mm}px ${MONO}`;
  ctx.fillText(String(date.getDate()), 0, 0.08 * mm);
  ctx.restore();

  // Marca de la tienda en arco arriba; rótulos técnicos nítidos
  arcText(ctx, brand, DIAL.brandArcR * mm, 0, `600 ${0.92 * mm}px ${SERIF}`, '#101114', 0.03 * mm);
  ctx.font = `600 ${0.58 * mm}px ${MONO}`;
  ctx.fillStyle = '#101114';
  ctx.fillText('CRONÓGRAFO', 0, -8.9 * mm);
  ctx.fillStyle = 'rgba(16, 17, 20, 0.75)';
  ctx.font = `600 ${0.48 * mm}px ${MONO}`;
  ctx.fillText('SWISS MOVEMENT', 0, -8.1 * mm);
  ctx.fillText('100 M · 10 ATM', 0, -2.2 * mm);

  return finish(c, maxAnisotropy);
}

/* ------------------------------------------------------------------ */
/* Esfera azul vibrante deportiva: tres agujas y fecha a las 3          */
/* ------------------------------------------------------------------ */

export function makeBlueDialTexture({ date, brand, maxAnisotropy, size = 2048 }: DialTextureOptions): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.translate(R, R);

  // Azul océano intenso con degradado radial + rayos soleil metálicos
  const baseGrad = ctx.createRadialGradient(0, 0, R * 0.05, 0, 0, R);
  baseGrad.addColorStop(0, '#1e68cf');
  baseGrad.addColorStop(0.55, '#0f479e');
  baseGrad.addColorStop(1, '#082861');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(-R, -R, size, size);

  for (let i = 0; i < 1080; i++) {
    const a = (i / 1080) * Math.PI * 2;
    const lobe = 0.5 + 0.5 * Math.cos(a * 2 - 0.7);
    const fine = 0.5 + 0.5 * Math.sin(a * 31);
    ctx.strokeStyle =
      i % 2 === 0
        ? `rgba(130, 195, 255, ${0.03 + lobe * 0.14 + fine * 0.03})`
        : `rgba(3, 14, 42, ${0.03 + (1 - lobe) * 0.11})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    ctx.stroke();
  }

  const vignette = ctx.createRadialGradient(0, 0, R * 0.65, 0, 0, R);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(2, 8, 28, 0.35)');
  ctx.fillStyle = vignette;
  ctx.fillRect(-R, -R, size, size);

  // Escala perimetral de minutos y quintos de segundo con números 05..60
  const rTrack = R * 0.968;
  ctx.strokeStyle = 'rgba(240, 244, 252, 0.32)';
  ctx.lineWidth = 0.06 * mm;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.905, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 300; i++) {
    const a = (i / 300) * Math.PI * 2;
    const minute = i % 5 === 0;
    const five = i % 25 === 0;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = five ? '#ffffff' : minute ? 'rgba(244, 247, 255, 0.88)' : 'rgba(220, 232, 250, 0.45)';
    const w = five ? 0.2 * mm : minute ? 0.12 * mm : 0.06 * mm;
    const len = five ? 0.95 * mm : minute ? 0.72 * mm : 0.4 * mm;
    ctx.fillRect(-w / 2, -rTrack, w, len);
    ctx.restore();
  }

  // Numerales discretos cada 5 minutos en la pista interior
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${0.64 * mm}px ${MONO}`;
  ctx.fillStyle = 'rgba(235, 242, 255, 0.85)';
  for (let m = 5; m <= 60; m += 5) {
    if (m === 15) continue; // a las 3 va el fechador
    const a = (m / 60) * Math.PI * 2;
    const rN = 10.65 * mm;
    ctx.fillText(String(m).padStart(2, '0'), Math.sin(a) * rN, -Math.cos(a) * rN);
  }

  // Fechador a las 3
  const w = DATE_WINDOW;
  ctx.save();
  ctx.translate(w.x * mm, -w.y * mm);
  ctx.fillStyle = '#f8f7f2';
  ctx.fillRect((-w.width / 2) * mm, (-w.height / 2) * mm, w.width * mm, w.height * mm);
  ctx.fillStyle = '#111318';
  ctx.font = `600 ${1.55 * mm}px ${MONO}`;
  ctx.fillText(String(date.getDate()), 0, 0.08 * mm);
  ctx.restore();

  // Tipografía nítida en la esfera
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 ${1.12 * mm}px ${SERIF}`;
  ctx.fillText(brand.toUpperCase(), 0, -5.6 * mm);
  ctx.font = `600 ${0.58 * mm}px ${MONO}`;
  ctx.fillStyle = '#ff7b29';
  ctx.fillText('QUARTZ · SPORT', 0, -4.4 * mm);
  ctx.fillStyle = 'rgba(235, 242, 255, 0.9)';
  ctx.fillText('SAPPHIRE CRYSTAL', 0, 4.4 * mm);
  ctx.fillStyle = 'rgba(235, 242, 255, 0.65)';
  ctx.font = `500 ${0.52 * mm}px ${MONO}`;
  ctx.fillText('100M / 10 ATM · SWISS MADE', 0, 5.35 * mm);

  return finish(c, maxAnisotropy);
}

/* ------------------------------------------------------------------ */
/* Bisel metálico grabado de buceo / sport (Sector 330)                 */
/* ------------------------------------------------------------------ */

export function makeDiverBezelTexture(innerRatio: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);

  // Acero satinado circular con brillo radial metálico
  const grad = ctx.createRadialGradient(0, 0, R * innerRatio, 0, 0, R);
  grad.addColorStop(0, '#9fa5af');
  grad.addColorStop(0.45, '#c7ccd4');
  grad.addColorStop(0.85, '#b2b8c2');
  grad.addColorStop(1, '#7e848f');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();

  for (let r = R * innerRatio; r < R; r += R * 0.005) {
    ctx.strokeStyle = `rgba(255,255,255,${0.03 + 0.04 * Math.sin(r * 0.4)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const band = R * (1 - innerRatio);
  const rOut = R * 0.96;
  const rText = R * innerRatio + band * 0.5;
  const darkInk = '#16191f';

  // Escala de 60 minutos grabada (más densa en los primeros 15 min)
  for (let m = 0; m < 60; m++) {
    if (m === 0) continue;
    const a = (m / 60) * Math.PI * 2;
    const ten = m % 10 === 0;
    const five = m % 5 === 0;
    if (!five && m > 15) continue;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = ten ? darkInk : 'rgba(22, 25, 31, 0.72)';
    const w = ten ? size * 0.0045 : five ? size * 0.0038 : size * 0.0022;
    const len = ten ? band * 0.22 : five ? band * 0.28 : band * 0.18;
    ctx.fillRect(-w / 2, -rOut, w, len);
    ctx.restore();
  }

  // Números grabados 10, 20, 30, 40, 50
  const fontPx = band * 0.44;
  for (const v of [10, 20, 30, 40, 50]) {
    const a = (v / 60) * Math.PI * 2;
    arcText(ctx, String(v), rText - band * 0.04, a, `600 ${fontPx}px ${MONO}`, darkInk, fontPx * 0.04);
  }

  // Triángulo invertido a las 12 con punto naranja/lume
  ctx.save();
  ctx.fillStyle = darkInk;
  ctx.beginPath();
  ctx.moveTo(0, -(R * innerRatio + band * 0.14));
  ctx.lineTo(-band * 0.34, -(R * innerRatio + band * 0.86));
  ctx.lineTo(band * 0.34, -(R * innerRatio + band * 0.86));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff6a14';
  ctx.beginPath();
  ctx.arc(0, -(R * innerRatio + band * 0.56), band * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return finish(c, maxAnisotropy);
}

/* ------------------------------------------------------------------ */
/* Tapa trasera cerrada y cierre desplegable grabados                    */
/* ------------------------------------------------------------------ */

/**
 * Grabado de una tapa cerrada: cepillado circular, leyenda en arco y una cruz suiza mínima.
 * Va como mapa de color sobre el acero: blanco deja el metal como está y el gris marca el grabado.
 */
export function makeCaseBackTexture(legend: string, brand: string, maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  for (let r = R * 0.05; r < R; r += R * 0.01) {
    ctx.strokeStyle = `rgba(105,110,120,${0.06 + 0.06 * Math.sin(r * 0.37)})`;
    ctx.lineWidth = R * 0.004;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const ink = '#424750';
  // Aro grabado y leyenda
  ctx.strokeStyle = ink;
  ctx.lineWidth = R * 0.01;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = R * 0.005;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.9, 0, Math.PI * 2);
  ctx.stroke();
  arcText(ctx, legend, R * 0.79, 0, `600 ${R * 0.056}px ${MONO}`, ink, R * 0.009);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.font = `600 ${R * 0.088}px ${SERIF}`;
  ctx.fillText(brand, 0, -R * 0.08);
  ctx.font = `500 ${R * 0.048}px ${MONO}`;
  ctx.fillText('STAINLESS STEEL', 0, R * 0.07);
  // Cruz suiza en bajo relieve
  const s = R * 0.024;
  ctx.globalAlpha = 0.65;
  ctx.fillRect(-s * 3, R * 0.29 - s * 3, s * 6, s * 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-s * 0.6, R * 0.29 - s * 2, s * 1.2, s * 4);
  ctx.fillRect(-s * 2, R * 0.29 - s * 0.6, s * 4, s * 1.2);
  ctx.globalAlpha = 1;
  return finish(c, maxAnisotropy);
}

/** Grabado en la tapa del cierre desplegable del brazalete. */
export function makeClaspTexture(label: string, maxAnisotropy: number, size = 512): Texture {
  const [c, ctx] = canvas(size);
  c.height = 384;
  ctx.fillStyle = '#f2f4f7';
  ctx.fillRect(0, 0, size, c.height);
  for (let x = 0; x < size; x += 2) {
    ctx.strokeStyle = `rgba(120, 125, 134, ${0.04 + 0.04 * Math.sin(x * 0.5)})`;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  ctx.strokeStyle = '#646a74';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, size - 48, c.height - 48);
  ctx.fillStyle = '#383d46';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const parts = label.split('·').map((s) => s.trim());
  ctx.font = `600 54px ${MONO}`;
  ctx.fillText(parts[0] ?? label, size / 2, parts[1] ? c.height * 0.43 : c.height * 0.5);
  if (parts[1]) {
    ctx.font = `500 30px ${MONO}`;
    ctx.fillStyle = '#585f6b';
    ctx.fillText(parts[1], size / 2, c.height * 0.64);
  }
  return finish(c, maxAnisotropy);
}

/* ------------------------------------------------------------------ */
/* Correa de caucho                                                     */
/* ------------------------------------------------------------------ */

/** Largo en mm del tramo de correa de caucho que cubre un mosaico de la textura. */
export const RUBBER_TILE = 5.2;

/**
 * Caucho gris antracita con relieve de rombos en el centro y doble pespunte naranja marcado en los bordes.
 * El ancho del canvas es el ancho de la correa; el alto, un tramo de `RUBBER_TILE` mm.
 */
export function makeRubberTexture(strapWidth: number, maxAnisotropy: number, size = 512): Texture {
  const [c, ctx] = canvas(size);
  c.height = Math.round((size * RUBBER_TILE) / strapWidth);
  const H = c.height;
  ctx.fillStyle = '#25282e';
  ctx.fillRect(0, 0, size, H);
  // Textura microgranulada del caucho
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(((i * 73) % size), ((i * 37) % H), 2, 2);
  }
  // Canales laterales hundidos para las costuras
  for (const cx of [size * 0.085, size * 0.915]) {
    ctx.fillStyle = '#181a1e';
    ctx.fillRect(cx - size * 0.045, 0, size * 0.09, H);
  }
  // Relieve geométrico: rombos biselados encadenados en la franja central
  const x0 = size * 0.16;
  const x1 = size * 0.84;
  const cells = 4;
  const cw = (x1 - x0) / cells;
  ctx.lineWidth = size * 0.01;
  for (let i = 0; i < cells; i++) {
    const cx = x0 + cw * (i + 0.5);
    ctx.beginPath();
    ctx.moveTo(cx, H * 0.08);
    ctx.lineTo(cx + cw * 0.43, H * 0.5);
    ctx.lineTo(cx, H * 0.92);
    ctx.lineTo(cx - cw * 0.43, H * 0.5);
    ctx.closePath();
    ctx.fillStyle = 'rgba(14, 15, 18, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 154, 164, 0.48)';
    ctx.stroke();
  }
  // Doble pespunte naranja vivo con sombra de puntada y brillo de hilo
  const dash = H / 3;
  for (const u of [0.056, 0.112, 0.888, 0.944]) {
    const sx = size * u;
    const sw = size * 0.018;
    for (let y = dash * 0.16; y < H; y += dash) {
      ctx.fillStyle = '#0c0d10';
      ctx.fillRect(sx - sw * 0.65, y - 2, sw * 1.3, dash * 0.66 + 4);
      ctx.fillStyle = '#ff6a14';
      ctx.fillRect(sx - sw / 2, y, sw, dash * 0.62);
      ctx.fillStyle = '#ffa252';
      ctx.fillRect(sx - sw * 0.2, y + 2, sw * 0.4, dash * 0.52);
    }
  }
  return finish(c, maxAnisotropy, true, true);
}
