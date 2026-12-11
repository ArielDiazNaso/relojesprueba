import { CanvasTexture, ClampToEdgeWrapping, NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { BK, BK_DATE, BK_MOON, BK_SUBDIALS } from './dimensions';

/**
 * Texturas del Poljot Baikal dibujadas en canvas (sin imágenes externas): esfera guilloché plateada,
 * disco de lunas, aro grabado del fondo y cuero de la correa (cara y reverso con el grabado).
 */

const SERIF = '"Bodoni Moda", "Didot", Georgia, serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const SANS = '"Helvetica Neue", Arial, sans-serif';
const SCRIPT = '"Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive';
const INK = '#17181b';
const INK_SOFT = 'rgba(23, 24, 27, 0.55)';
const MAROON = '#7a2326';
const TAU = Math.PI * 2;

function canvas(w: number, h = w): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  return [c, ctx];
}

function finish(c: HTMLCanvasElement, maxAnisotropy: number, color = true, repeat = false): Texture {
  const t = new CanvasTexture(c);
  t.colorSpace = color ? SRGBColorSpace : NoColorSpace;
  t.anisotropy = maxAnisotropy;
  t.wrapS = t.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Texto sobre un arco centrado en `angle` (radianes desde las 12, horario). `inward`: se lee desde adentro. */
function arcText(ctx: CanvasRenderingContext2D, text: string, radius: number, angle: number, font: string, color: string, spacing = 0, inward = false) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const widths = [...text].map((ch) => ctx.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0);
  const dir = inward ? -1 : 1;
  let a = angle - (dir * total) / radius / 2;
  [...text].forEach((ch, i) => {
    a += (dir * widths[i]) / radius / 2;
    ctx.save();
    ctx.rotate(a);
    if (inward) {
      ctx.translate(0, -radius);
      ctx.rotate(Math.PI);
      ctx.fillText(ch, 0, 0);
    } else ctx.fillText(ch, 0, -radius);
    ctx.restore();
    a += (dir * widths[i]) / radius / 2;
  });
  ctx.restore();
}

function tick(ctx: CanvasRenderingContext2D, a: number, r: number, len: number, w: number, color: string) {
  ctx.save();
  ctx.rotate(a);
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2, -r, w, len);
  ctx.restore();
}

/* ---------- Esfera ---------- */

/** Guilloché tejido: dos familias de líneas onduladas cruzadas a 45°, con brillo alterno. */
function guilloche(ctx: CanvasRenderingContext2D, R: number, mm: number) {
  const step = 0.32 * mm;
  const amp = 0.09 * mm;
  for (const dir of [1, -1]) {
    ctx.save();
    ctx.rotate((dir * Math.PI) / 4);
    for (let y = -R * 1.5, k = 0; y < R * 1.5; y += step, k++) {
      ctx.strokeStyle = k % 2 ? 'rgba(255, 255, 255, 0.34)' : 'rgba(96, 100, 108, 0.2)';
      ctx.lineWidth = 0.07 * mm;
      ctx.beginPath();
      for (let x = -R * 1.5; x <= R * 1.5; x += step / 2) {
        const yy = y + Math.sin((x / step) * Math.PI) * amp;
        if (x === -R * 1.5) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Esfera Baikal: plata guilloché, escala minutera perimetral con números, romanos radiales,
 * contadores con rayos a las 9 y a las 3, contador de calendario con la abertura lunar a las 6,
 * ventanilla de fecha, firma arriba y BAIKAL / MADE IN GERMANY abajo.
 */
export function makeBaikalDialTexture(brand: string, date: Date, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / BK.dial.r;
  ctx.translate(R, R);

  const base = ctx.createRadialGradient(-3 * mm, -4 * mm, 0, 0, 0, R);
  base.addColorStop(0, '#f1f1ee');
  base.addColorStop(0.75, '#dcdcd8');
  base.addColorStop(1, '#c4c5c2');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);

  // Guilloché solo dentro de la pista de minutos; el borde queda liso y satinado
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 14.25 * mm, 0, TAU);
  ctx.clip();
  guilloche(ctx, R, mm);
  ctx.restore();

  // Escala minutera: filetes, quintos de segundo y números cada 5
  const lw = 0.045 * mm;
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  for (const r of [14.35, 15.15]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * mm, 0, TAU);
    ctx.stroke();
  }
  for (let i = 0; i < 240; i++) {
    const major = i % 4 === 0;
    const five = i % 20 === 0;
    tick(ctx, (i / 240) * TAU, 15.15 * mm, (five ? 0.8 : major ? 0.55 : 0.28) * mm, (five ? 0.12 : major ? 0.07 : 0.035) * mm, major ? INK : INK_SOFT);
  }
  for (let m = 5; m <= 60; m += 5) {
    const a = (m / 60) * TAU;
    const inward = a > Math.PI / 2 && a < (3 * Math.PI) / 2;
    arcText(ctx, String(m), 15.85 * mm, a, `500 ${0.55 * mm}px ${MONO}`, INK, 0, inward);
  }

  // Romanos radiales (el pie hacia el centro); III, VI y IX quedan tapados por los contadores
  const romans = ['XII', 'I', 'II', '', 'IIII', 'V', '', 'VII', 'VIII', '', 'X', 'XI'];
  romans.forEach((txt, h) => {
    if (!txt) return;
    ctx.save();
    ctx.rotate((h / 12) * TAU);
    ctx.translate(0, -12.35 * mm);
    ctx.scale(0.78, 1.22);
    ctx.font = `600 ${1.75 * mm}px ${SERIF}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  });

  // Contadores: rayos finos (soleil guilloché), filete y escala
  for (const sub of BK_SUBDIALS) {
    const r = BK.dial.subR * mm;
    ctx.save();
    ctx.translate(sub.x * mm, -sub.y * mm);
    ctx.fillStyle = '#e2e2df';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU;
      ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.5)' : 'rgba(110,114,120,0.22)';
      ctx.lineWidth = 0.05 * mm;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.05 * mm;
    for (const k of [0.97, 0.78]) {
      ctx.beginPath();
      ctx.arc(0, 0, r * k, 0, TAU);
      ctx.stroke();
    }
    for (let i = 0; i < sub.ticks; i++) {
      const major = i % sub.majorEvery === 0;
      tick(ctx, (i / sub.ticks) * TAU, r * 0.97, (major ? 0.5 : 0.28) * mm, (major ? 0.1 : 0.045) * mm, major ? INK : INK_SOFT);
    }
    ctx.font = `500 ${0.62 * mm}px ${MONO}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (sub.name === 'luna') {
      // Calendario por aguja: 5, 10… 30 alrededor de la abertura
      for (let d = 5; d <= 30; d += 5) {
        const a = ((d - 0.5) / 31) * TAU;
        ctx.fillText(String(d), Math.sin(a) * r * 0.62, -Math.cos(a) * r * 0.62);
      }
      // Hueco de la abertura: queda debajo del disco de lunas
      ctx.fillStyle = '#0f1a33';
      ctx.beginPath();
      ctx.arc(0, -BK_MOON.dy * mm, BK_MOON.r * mm, Math.PI, TAU);
      ctx.fill();
    } else {
      sub.labels.forEach((label, i) => {
        const a = ((i + 1) / sub.labels.length) * TAU;
        ctx.fillText(label, Math.sin(a) * r * 0.58, -Math.cos(a) * r * 0.58);
      });
    }
    ctx.restore();
  }

  // Ventanilla de fecha
  ctx.fillStyle = '#f7f6f2';
  ctx.fillRect((BK_DATE.x - BK_DATE.w / 2) * mm, (-BK_DATE.y - BK_DATE.h / 2) * mm, BK_DATE.w * mm, BK_DATE.h * mm);
  ctx.font = `600 ${1.0 * mm}px ${SANS}`;
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(date.getDate()), BK_DATE.x * mm, -BK_DATE.y * mm + 0.05 * mm);

  // Firma: emblema genérico mínimo, marca en dos líneas
  const [first, ...rest] = brand.toUpperCase().split(/\s+/);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(0, -6.75 * mm);
  ctx.lineTo(0.42 * mm, -6.2 * mm);
  ctx.lineTo(0, -5.85 * mm);
  ctx.lineTo(-0.42 * mm, -6.2 * mm);
  ctx.closePath();
  ctx.fill();
  ctx.font = `700 ${1.25 * mm}px ${SERIF}`;
  ctx.fillText(first ?? '', 0, -4.95 * mm);
  if (rest.length) {
    ctx.font = `600 ${0.62 * mm}px ${SERIF}`;
    const t = rest.join(' ');
    const sp = 0.12 * mm;
    const ws = [...t].map((ch) => ctx.measureText(ch).width + sp);
    let x = -ws.reduce((a, b) => a + b, 0) / 2;
    ctx.textAlign = 'left';
    [...t].forEach((ch, i) => {
      ctx.fillText(ch, x + sp / 2, -3.95 * mm);
      x += ws[i];
    });
    ctx.textAlign = 'center';
  }
  ctx.font = `600 ${0.78 * mm}px ${SERIF}`;
  ctx.fillStyle = MAROON;
  ctx.save();
  ctx.translate(-6.4 * mm, 7.4 * mm);
  ctx.rotate(0.62);
  ctx.fillText('BAIKAL', 0, 0);
  ctx.restore();
  arcText(ctx, 'MADE IN', 13.8 * mm, Math.PI + 0.32, `500 ${0.4 * mm}px ${SANS}`, INK_SOFT, 0.05 * mm, true);
  arcText(ctx, 'GERMANY', 13.8 * mm, Math.PI - 0.34, `500 ${0.4 * mm}px ${SANS}`, INK_SOFT, 0.05 * mm, true);

  return finish(c, maxAnisotropy);
}

/** Disco de lunas: cielo azul noche con estrellas y dos lunas doradas opuestas. Gira con `rotation`. */
export function makeMoonDiscTexture(maxAnisotropy: number, size = 512): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  const rnd = seeded(3133);
  const sky = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  sky.addColorStop(0, '#1c2e5c');
  sky.addColorStop(1, '#0b1630');
  ctx.fillStyle = sky;
  ctx.fillRect(-R, -R, size, size);
  const gold = (x: number, y: number, r: number) => {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
    g.addColorStop(0, '#fbe3a0');
    g.addColorStop(0.7, '#d6a04a');
    g.addColorStop(1, '#9c6d27');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  };
  for (const sy of [-1, 1]) gold(0, sy * R * 0.5, R * 0.36);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * TAU;
    const r = R * (0.15 + rnd() * 0.8);
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (Math.abs(x) < R * 0.4 && Math.abs(Math.abs(y) - R * 0.5) < R * 0.42) continue;
    const s = R * (0.025 + rnd() * 0.03);
    ctx.fillStyle = '#f0cf7e';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 ? s * 0.42 : s;
      const aa = (k / 10) * TAU;
      ctx.lineTo(x + Math.sin(aa) * rr, y - Math.cos(aa) * rr);
    }
    ctx.fill();
  }
  return finish(c, maxAnisotropy);
}

/* ---------- Fondo ---------- */

/**
 * Aro roscado de acero pulido con la leyenda grabada alrededor. Mapeo plano sobre el diámetro del aro.
 * Devuelve color y relieve (letras hundidas).
 */
export function makeBackRingTexture(legend: string, maxAnisotropy: number, size = 1024): { map: Texture; bump: Texture } {
  const [c, ctx] = canvas(size);
  const [cb, bctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  bctx.translate(R, R);
  const rnd = seeded(5);
  ctx.fillStyle = '#c3c7cc';
  ctx.fillRect(-R, -R, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(-R, -R, size, size);
  for (let r = R * 0.6; r < R; r += 1.5) {
    const v = 165 + Math.floor(rnd() * 80);
    ctx.strokeStyle = `rgba(${v}, ${v + 3}, ${v + 7}, 0.45)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  const inner = BK.back.glassR / BK.back.r;
  const rText = R * (inner + (1 - inner) * 0.47);
  for (const [g, color] of [
    [ctx, 'rgba(48, 51, 56, 0.9)'],
    [bctx, '#262626'],
  ] as const) {
    const text = `${legend} ★ `;
    const font = `600 ${R * 0.07}px ${SANS}`;
    g.font = font;
    const raw = [...text].reduce((a, ch) => a + g.measureText(ch).width, 0);
    const spacing = Math.max(0, (TAU * rText - raw) / text.length);
    arcText(g, text, rText, 0, font, color, spacing);
  }
  return { map: finish(c, maxAnisotropy), bump: finish(cb, maxAnisotropy, false) };
}

/* ---------- Correa de cuero ---------- */

/** Cara exterior: cuero marrón oscuro con grano fino y pespunte claro. U = ancho, V = largo (un mosaico cada `tile` mm). */
export function makeLeatherTexture(maxAnisotropy: number): { map: Texture; bump: Texture } {
  const W = 512;
  const H = 666;
  const [c, ctx] = canvas(W, H);
  const [cb, bctx] = canvas(W, H);
  const rnd = seeded(1971);
  ctx.fillStyle = '#4a2a1a';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);
  // Grano de la piel: poros y crestas pequeñas
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const r = 1 + rnd() * 2.6;
    const light = rnd() > 0.5;
    ctx.fillStyle = light ? `rgba(130, 84, 56, ${0.12 + rnd() * 0.12})` : `rgba(20, 10, 5, ${0.15 + rnd() * 0.15})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    bctx.fillStyle = light ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.3)';
    bctx.beginPath();
    bctx.arc(x, y, r, 0, TAU);
    bctx.fill();
  }
  // Brillo de uso a lo largo del centro
  const sheen = ctx.createLinearGradient(0, 0, W, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.25)');
  sheen.addColorStop(0.5, 'rgba(255, 210, 170, 0.08)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);
  stitches(ctx, bctx, W, H);
  return { map: finish(c, maxAnisotropy, true, true), bump: finish(cb, maxAnisotropy, false, true) };
}

function stitches(ctx: CanvasRenderingContext2D, bctx: CanvasRenderingContext2D, W: number, H: number, every = 22) {
  for (const x of [W * 0.06, W * 0.94]) {
    for (let y = 0; y < H; y += every) {
      ctx.fillStyle = '#d9cfb6';
      ctx.fillRect(x - 3, y + 4, 6, every - 9);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x - 3, y + every - 5, 6, 2);
      bctx.fillStyle = '#e8e8e8';
      bctx.fillRect(x - 3, y + 4, 6, every - 9);
    }
  }
}

/**
 * Reverso de la correa: piel natural color suela con pliegues y pespunte. Mapeo no repetido
 * (V de 0 a 1 a lo largo de toda la correa). Si `engraving`, lleva la firma grabada en cursiva.
 */
export function makeLeatherInnerTexture(engraving: string | null, maxAnisotropy: number): { map: Texture; bump: Texture } {
  const W = 256;
  const H = 1024;
  const [c, ctx] = canvas(W, H);
  const [cb, bctx] = canvas(W, H);
  const rnd = seeded(77);
  ctx.fillStyle = '#b48a62';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);
  // Pliegues transversales del uso
  for (let y = 0; y < H; y += 9 + rnd() * 10) {
    ctx.fillStyle = `rgba(90, 58, 34, ${0.08 + rnd() * 0.1})`;
    ctx.fillRect(W * 0.1, y, W * 0.8, 2 + rnd() * 2);
    bctx.fillStyle = 'rgba(0,0,0,0.25)';
    bctx.fillRect(W * 0.1, y, W * 0.8, 2);
  }
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = `rgba(${rnd() > 0.5 ? '230, 200, 160' : '80, 50, 30'}, ${0.05 + rnd() * 0.08})`;
    ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  stitches(ctx, bctx, W, H, 14);
  if (engraving) {
    // A lo largo de la correa, cerca del reloj; espejado en U para leerse desde el lado de la muñeca
    for (const [g, color] of [
      [ctx, 'rgba(62, 36, 20, 0.85)'],
      [bctx, '#2a2a2a'],
    ] as const) {
      g.save();
      g.translate(W / 2, H * 0.3);
      g.scale(-1, 1);
      g.rotate(Math.PI / 2);
      g.font = `400 ${W * 0.2}px ${SCRIPT}`;
      g.fillStyle = color;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(engraving, 0, 0);
      g.restore();
    }
  }
  return { map: finish(c, maxAnisotropy), bump: finish(cb, maxAnisotropy, false) };
}
