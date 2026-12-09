import { CanvasTexture, ClampToEdgeWrapping, NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { tachyAngle } from '../textures';
import { VC, VC_SUBDIALS } from './dimensions';

/**
 * Texturas del cronógrafo bicompax vintage, dibujadas en canvas (sin imágenes externas).
 * Las circulares cubren el diámetro de su pieza con mapeo plano, centro en el medio del canvas.
 */

const SERIF = '"Bodoni Moda", "Didot", Georgia, serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';
// Firma de esfera de los años cuarenta: sans de trazo fino y letras muy espaciadas
const SANS = '"Century Gothic", Futura, "Avenir Next", "Helvetica Neue", Arial, sans-serif';
const INK = '#1c1a16';
const INK_SOFT = 'rgba(28, 26, 22, 0.5)';
const BLUE = '#2c4878';
const RED = 'rgba(166, 64, 44, 0.9)';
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

/** Pseudoaleatorio con semilla: la pátina sale igual en cada carga. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Texto sobre un arco, centrado en `angle` (radianes desde las 12, horario). `inward` lo escribe al revés (lectura desde adentro). */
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

/**
 * Esfera plateada champagne con pátina: taquímetro azul, telémetro rojo, pista de minutos,
 * romanos XII-III-VI-IX, firma y los dos contadores con azurado.
 */
export function makeVintageChronoDialTexture(maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / VC.dial.r;
  ctx.translate(R, R);
  const rnd = seeded(152250);

  // Base champagne con rayos finos (granulado radial de época)
  const base = ctx.createRadialGradient(-2 * mm, -3 * mm, 0, 0, 0, R);
  base.addColorStop(0, '#e6dfcf');
  base.addColorStop(0.7, '#d9cfb8');
  base.addColorStop(1, '#c8b993');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);
  for (let i = 0; i < 1440; i++) {
    const a = (i / 1440) * TAU;
    const k = 0.5 + 0.5 * Math.cos(a * 2 - 0.8);
    ctx.strokeStyle = `rgba(255, 250, 236, ${0.02 + k * 0.07 + rnd() * 0.03})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    ctx.stroke();
  }
  // Pátina: manchas cálidas suaves y puntitos de oxidación, más hacia el borde
  for (let i = 0; i < 70; i++) {
    const r = R * (0.35 + rnd() * 0.65);
    const a = rnd() * TAU;
    const s = (0.8 + rnd() * 3.2) * mm;
    const g = ctx.createRadialGradient(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(a) * r, Math.sin(a) * r, s);
    g.addColorStop(0, `rgba(150, 112, 52, ${0.05 + rnd() * 0.07})`);
    g.addColorStop(1, 'rgba(150, 112, 52, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-R, -R, size, size);
  }
  for (let i = 0; i < 900; i++) {
    const r = R * Math.sqrt(rnd());
    const a = rnd() * TAU;
    ctx.fillStyle = `rgba(110, 80, 40, ${0.05 + rnd() * 0.12})`;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, (0.02 + rnd() * 0.05) * mm, 0, TAU);
    ctx.fill();
  }

  // Taquímetro azul al borde (de 500 a 60 km/h)
  const lw = 0.05 * mm;
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = lw;
  for (const r of [14.55, 15.38]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * mm, 0, TAU);
    ctx.stroke();
  }
  const tachyTicks: number[] = [];
  for (let v = 60; v <= 100; v += 2) tachyTicks.push(v);
  for (let v = 105; v <= 200; v += 5) tachyTicks.push(v);
  for (let v = 210; v <= 300; v += 10) tachyTicks.push(v);
  for (let v = 325; v <= 500; v += 25) tachyTicks.push(v);
  for (const v of tachyTicks) tick(ctx, tachyAngle(v), 15.38 * mm, (v % 10 === 0 ? 0.32 : 0.18) * mm, lw * 1.4, BLUE);
  for (const v of [500, 400, 300, 250, 200, 170, 150, 130, 120, 110, 100, 90, 80, 75, 70, 65, 60]) {
    arcText(ctx, String(v), 14.84 * mm, tachyAngle(v), `600 ${0.5 * mm}px ${MONO}`, BLUE);
  }
  arcText(ctx, 'TACHYMÈTRE', 14.84 * mm, tachyAngle(380) - 0.02, `500 ${0.4 * mm}px ${SANS}`, BLUE, 0.08 * mm);

  // Telémetro rojo (velocidad del sonido: 1 km cada 2,94 s)
  ctx.strokeStyle = RED;
  for (const r of [13.72, 14.45]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * mm, 0, TAU);
    ctx.stroke();
  }
  for (let km = 1; km <= 20; km++) {
    const a = ((km / 0.34) / 60) * TAU;
    tick(ctx, a, 14.45 * mm, 0.24 * mm, lw * 1.3, RED);
    if (km % 2 === 0) arcText(ctx, String(km), 14.02 * mm, a, `500 ${0.42 * mm}px ${MONO}`, RED);
    if (km < 20) tick(ctx, ((km + 0.5) / 0.34 / 60) * TAU, 14.45 * mm, 0.12 * mm, lw, RED);
  }

  // Pista de minutos (railway) en negro con quintos de segundo
  const rTrack = 13.55 * mm;
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  for (const r of [13.05, 13.55]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * mm, 0, TAU);
    ctx.stroke();
  }
  for (let i = 0; i < 300; i++) {
    const major = i % 5 === 0;
    tick(ctx, (i / 300) * TAU, rTrack, (major ? 0.5 : 0.22) * mm, (major ? 0.09 : 0.035) * mm, major ? INK : INK_SOFT);
  }
  for (let m = 5; m <= 60; m += 5) {
    const a = (m / 60) * TAU;
    ctx.save();
    ctx.font = `500 ${0.48 * mm}px ${MONO}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(m), Math.sin(a) * 12.55 * mm, -Math.cos(a) * 12.55 * mm);
    ctx.restore();
  }

  // Romanos verticales en XII, III, VI y IX
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const romans: [string, number, number][] = [
    ['XII', 0, -10.75],
    ['III', 10.85, 0],
    ['VI', 0, 10.85],
    ['IX', -10.85, 0],
  ];
  for (const [txt, x, y] of romans) {
    ctx.save();
    ctx.translate(x * mm, y * mm);
    ctx.scale(0.82, 1.18);
    ctx.font = `700 ${1.95 * mm}px ${SERIF}`;
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  }

  // Contadores hundidos con azurado (anillos concéntricos)
  for (const sub of VC_SUBDIALS) {
    const r = VC.dial.subR * mm;
    ctx.save();
    ctx.translate(sub.x * mm, 0);
    ctx.fillStyle = 'rgba(160, 140, 100, 0.16)';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    for (let k = 0.1 * mm; k < r; k += 0.09 * mm) {
      ctx.strokeStyle = `rgba(${k % 2 ? 255 : 80}, ${k % 2 ? 248 : 66}, ${k % 2 ? 230 : 40}, 0.09)`;
      ctx.lineWidth = 0.035 * mm;
      ctx.beginPath();
      ctx.arc(0, 0, k, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.05 * mm;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.97, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < sub.ticks; i++) {
      const major = i % sub.majorEvery === 0;
      tick(ctx, (i / sub.ticks) * TAU, r * 0.97, (major ? 0.62 : 0.32) * mm, (major ? 0.11 : 0.05) * mm, major ? INK : INK_SOFT);
    }
    ctx.font = `500 ${0.72 * mm}px ${MONO}`;
    ctx.fillStyle = INK;
    sub.labels.forEach((label, i) => {
      const a = ((i + 1) / sub.labels.length) * TAU;
      ctx.fillText(label, Math.sin(a) * r * 0.6, -Math.cos(a) * r * 0.6);
    });
    ctx.restore();
  }

  // Firma, y "Swiss Made" chiquito sobre las 6
  ctx.save();
  ctx.font = `600 ${0.98 * mm}px ${SANS}`;
  ctx.fillStyle = INK;
  const sig = 'CHRONOMETRE';
  const sp = 0.3 * mm;
  const widths = [...sig].map((ch) => ctx.measureText(ch).width + sp);
  let x = -widths.reduce((a, b) => a + b, 0) / 2;
  ctx.textAlign = 'left';
  [...sig].forEach((ch, i) => {
    ctx.fillText(ch, x + sp / 2, -5.3 * mm);
    x += widths[i];
  });
  ctx.restore();
  ctx.font = `500 ${0.36 * mm}px ${SANS}`;
  ctx.fillStyle = INK_SOFT;
  ctx.fillText('SWISS  MADE', 0, 8.9 * mm);

  return finish(c, maxAnisotropy);
}

/* ---------- Tapa trasera ---------- */

/**
 * Acero torneado (cepillado concéntrico) con la leyenda grabada en anillo.
 * Devuelve color y relieve: las letras quedan hundidas.
 */
export function makeEngravedBackTexture(legend: string, maxAnisotropy: number, size = 1024): { map: Texture; bump: Texture } {
  const [c, ctx] = canvas(size);
  const [cb, bctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  bctx.translate(R, R);
  const rnd = seeded(131);
  ctx.fillStyle = '#b9bdc2';
  ctx.fillRect(-R, -R, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(-R, -R, size, size);
  for (let r = 1; r < R; r += 1.5) {
    const v = 150 + Math.floor(rnd() * 90);
    ctx.strokeStyle = `rgba(${v}, ${v + 3}, ${v + 7}, 0.5)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
    const b = 120 + Math.floor(rnd() * 16);
    bctx.strokeStyle = `rgb(${b},${b},${b})`;
    bctx.beginPath();
    bctx.arc(0, 0, r, 0, TAU);
    bctx.stroke();
  }
  // Anillo de la leyenda entre dos filetes
  const rText = R * 0.74;
  for (const [g, color] of [
    [ctx, 'rgba(52, 55, 60, 0.85)'],
    [bctx, '#2a2a2a'],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = R * 0.008;
    for (const r of [R * 0.66, R * 0.82]) {
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.stroke();
    }
    const text = `${legend} · `;
    const font = `600 ${R * 0.075}px ${SANS}`;
    g.font = font;
    // Se reparte la leyenda alrededor del anillo con el espaciado justo
    const raw = [...text].reduce((a, ch) => a + g.measureText(ch).width, 0);
    const spacing = Math.max(0, (TAU * rText - raw) / text.length);
    arcText(g, text, rText, Math.PI, font, color, spacing);
  }
  // Leve mate de manipulación en el centro
  const m = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.6);
  m.addColorStop(0, 'rgba(255,255,255,0.08)');
  m.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = m;
  ctx.fillRect(-R, -R, size, size);
  return { map: finish(c, maxAnisotropy), bump: finish(cb, maxAnisotropy, false) };
}

/* ---------- Correa ---------- */

/**
 * Cuero marrón con grabado tipo cocodrilo: escamas grandes al centro, chicas a los lados y
 * costura en los bordes. U recorre el ancho, V el largo (un mosaico cada `VC.strap.tile` mm).
 */
export function makeCrocTexture(maxAnisotropy: number): { map: Texture; bump: Texture } {
  const W = 512;
  const H = 704;
  const [c, ctx] = canvas(W, H);
  const [cb, bctx] = canvas(W, H);
  const rnd = seeded(1945);
  ctx.fillStyle = '#120a05';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, W, H);

  const scale = (x: number, y: number, w: number, h: number) => {
    const r = Math.min(w, h) * 0.32;
    const jx = (rnd() - 0.5) * w * 0.08;
    const tone = 34 + rnd() * 14;
    for (const [g, fill] of [
      [ctx, `rgb(${tone + 14}, ${tone - 8}, ${tone - 22})`],
      [bctx, '#d0d0d0'],
    ] as const) {
      g.fillStyle = fill;
      g.beginPath();
      g.roundRect(x + 3 + jx, y + 3, w - 6, h - 6, r);
      g.fill();
    }
    // Brillo de cera arriba de cada escama
    const hl = ctx.createLinearGradient(0, y, 0, y + h);
    hl.addColorStop(0, 'rgba(255, 220, 180, 0.1)');
    hl.addColorStop(1, 'rgba(0, 0, 0, 0.15)');
    ctx.fillStyle = hl;
    ctx.beginPath();
    ctx.roundRect(x + 3 + jx, y + 3, w - 6, h - 6, r);
    ctx.fill();
    const dome = bctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.6);
    dome.addColorStop(0, 'rgba(255,255,255,0.35)');
    dome.addColorStop(1, 'rgba(255,255,255,0)');
    bctx.fillStyle = dome;
    bctx.fillRect(x, y, w, h);
  };
  // Columna central de escamas grandes (dos por fila), desfasadas por fila
  const center = [W * 0.26, W * 0.5, W * 0.74];
  const rowsC = 11;
  for (let i = 0; i < rowsC; i++) {
    const h = H / rowsC;
    scale(center[0], i * h, center[1] - center[0], h);
    scale(center[1], i * h, center[2] - center[1], h);
  }
  // Lados: escamas chicas en tres columnas, cada una con su desfase
  for (const [x0, x1] of [
    [W * 0.06, W * 0.26],
    [W * 0.74, W * 0.94],
  ]) {
    const cols = 3;
    for (let k = 0; k < cols; k++) {
      const w = (x1 - x0) / cols;
      const rows = 19 + k * 2;
      const off = rnd() * (H / rows);
      for (let i = -1; i < rows; i++) scale(x0 + k * w, off + (i * H) / rows, w, H / rows);
    }
  }
  // Uso: arrugas y desgaste claros
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(${rnd() > 0.5 ? '255,220,190' : '0,0,0'}, ${0.03 + rnd() * 0.05})`;
    ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  // Canto y costura
  for (const x of [W * 0.03, W * 0.97]) {
    for (const [g, fill] of [
      [ctx, '#140c07'],
      [bctx, '#161616'],
    ] as const) {
      g.fillStyle = fill;
      g.fillRect(x - W * 0.03, 0, W * 0.03 * 2, H);
    }
    for (let y = 0; y < H; y += 22) {
      ctx.fillStyle = '#6f4b2e';
      ctx.fillRect(x - 2.5, y + 4, 5, 14);
      bctx.fillStyle = '#e0e0e0';
      bctx.fillRect(x - 2.5, y + 4, 5, 14);
    }
  }
  return { map: finish(c, maxAnisotropy, true, true), bump: finish(cb, maxAnisotropy, false, true) };
}

/** Escala "F · S" del regulador del volante, grabada sobre fondo transparente. */
export function makeRegulatorTexture(maxAnisotropy: number): Texture {
  const [c, ctx] = canvas(256);
  ctx.translate(128, 128);
  ctx.strokeStyle = 'rgba(30, 32, 36, 0.9)';
  ctx.lineWidth = 3;
  for (let i = -6; i <= 6; i++) tick(ctx, i * 0.09, 118, i % 3 === 0 ? 22 : 12, 3, 'rgba(30, 32, 36, 0.9)');
  arcText(ctx, 'F', 82, -0.5, `700 34px ${SERIF}`, 'rgba(30, 32, 36, 0.9)');
  arcText(ctx, 'S', 82, 0.5, `700 34px ${SERIF}`, 'rgba(30, 32, 36, 0.9)');
  return finish(c, maxAnisotropy);
}
