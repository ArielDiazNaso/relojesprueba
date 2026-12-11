import { CanvasTexture, ClampToEdgeWrapping, NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { OR } from './dimensions';

/**
 * Texturas del Oris Cal. 641 dibujadas en canvas (sin imágenes externas).
 * La esfera cubre su diámetro completo con mapeo plano y el centro en el medio del canvas.
 */

const SANS = '"Century Gothic", Futura, "Avenir Next", "Helvetica Neue", Arial, sans-serif';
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

/** Pseudoaleatorio con semilla: el grano sale igual en cada carga. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Texto sobre un arco centrado en `angle` (radianes desde las 12, horario), leído desde afuera hacia abajo. */
function arcTextBottom(ctx: CanvasRenderingContext2D, text: string, radius: number, angle: number, font: string, color: string, spacing: number) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const widths = [...text].map((ch) => ctx.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0);
  // En la mitad de abajo el texto avanza en sentido antihorario para leerse derecho
  let a = angle + total / radius / 2;
  [...text].forEach((ch, i) => {
    a -= widths[i] / radius / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -radius);
    ctx.rotate(Math.PI);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    a -= widths[i] / radius / 2;
  });
  ctx.restore();
}

/**
 * Esfera bitono: aro horario plateado satinado y centro crema con rayos soleil muy suaves.
 * Los puntos dorados, los números, los rombos, la firma y las agujas son piezas en relieve aparte;
 * acá van lo impreso (SWISS MADE) y la subesfera del segundero con su retícula en cruz.
 */
export function makeOrisDialTexture(maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const D = OR.dial;
  const px = size / (2 * D.r); // píxeles por mm
  const R = size / 2;
  ctx.translate(R, R);
  const rnd = seeded(641);

  // Aro exterior: plata satinada con cepillado concéntrico muy fino
  ctx.fillStyle = '#cfd1d3';
  ctx.fillRect(-R, -R, size, size);
  for (let r = D.ringR * px; r < R; r += 1.4) {
    const v = 205 + Math.floor(rnd() * 26);
    ctx.strokeStyle = `rgba(${v}, ${v}, ${v - 4}, 0.55)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }

  // Centro crema cálido con rayos soleil
  const rc = D.ringR * px;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, rc, 0, TAU);
  ctx.clip();
  const base = ctx.createRadialGradient(0, -rc * 0.25, 0, 0, 0, rc);
  base.addColorStop(0, '#efe2c2');
  base.addColorStop(1, '#dccaa0');
  ctx.fillStyle = base;
  ctx.fillRect(-rc, -rc, rc * 2, rc * 2);
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * TAU;
    const light = 0.5 + 0.5 * Math.cos(2 * (a - 0.6));
    ctx.strokeStyle = `rgba(255, 252, 240, ${0.05 + light * 0.1 * rnd()})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.sin(a) * rc, -Math.cos(a) * rc);
    ctx.stroke();
  }
  ctx.restore();
  // Escalón entre los dos tonos
  ctx.strokeStyle = 'rgba(120, 104, 70, 0.35)';
  ctx.lineWidth = px * 0.05;
  ctx.beginPath();
  ctx.arc(0, 0, rc, 0, TAU);
  ctx.stroke();

  // Subesfera del segundero a las 6: guilloché concéntrico y retícula en cruz negra
  const sy = D.subY * px; // en el canvas, +Y es hacia las 6
  const sr = D.subR * px;
  ctx.save();
  ctx.translate(0, sy);
  for (let r = 2; r < sr; r += px * 0.12) {
    ctx.strokeStyle = 'rgba(150, 132, 96, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(26, 24, 20, 0.92)';
  ctx.lineWidth = px * 0.085;
  ctx.lineCap = 'round';
  const arm = D.crossR * px;
  ctx.beginPath();
  ctx.moveTo(-arm, 0);
  ctx.lineTo(arm, 0);
  ctx.moveTo(0, -arm);
  ctx.lineTo(0, arm);
  ctx.stroke();
  ctx.restore();

  // SWISS a la izquierda del 6 y MADE a la derecha, al borde
  const font = `500 ${px * 0.62}px ${SANS}`;
  const ink = 'rgba(48, 44, 38, 0.82)';
  arcTextBottom(ctx, 'SWISS', 14.1 * px, Math.PI + 0.36, font, ink, px * 0.12);
  arcTextBottom(ctx, 'MADE', 14.1 * px, Math.PI - 0.36, font, ink, px * 0.12);

  // Pátina leve: puntitos de envejecimiento cerca del segundero
  for (let i = 0; i < 40; i++) {
    const a = rnd() * TAU;
    const d = rnd() * sr * 1.3;
    ctx.fillStyle = `rgba(168, 128, 70, ${0.04 + rnd() * 0.06})`;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, sy + Math.sin(a) * d, 2 + rnd() * 5, 0, TAU);
    ctx.fill();
  }
  return finish(c, maxAnisotropy);
}

/** Cepillado lineal paralelo de los puentes: rayas finas grises en mosaico. */
export function makeBrushedBridgeTexture(maxAnisotropy: number, size = 512): Texture {
  const [c, ctx] = canvas(size);
  const rnd = seeded(77);
  ctx.fillStyle = '#c9ccd0';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 1) {
    const v = 175 + Math.floor(rnd() * 70);
    ctx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 5}, 0.6)`;
    ctx.fillRect(0, y, size, 1);
  }
  const t = finish(c, maxAnisotropy, true, true);
  t.rotation = 0.62; // cepillado en diagonal, como en la foto
  return t;
}

/** Tapa a presión: cepillado circular (torneado) parejo. */
export function makeCircularBrushTexture(maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  const rnd = seeded(19);
  ctx.fillStyle = '#bfc3c8';
  ctx.fillRect(-R, -R, size, size);
  for (let r = 1; r < R * 1.42; r += 1.3) {
    const v = 160 + Math.floor(rnd() * 80);
    ctx.strokeStyle = `rgba(${v}, ${v + 3}, ${v + 7}, 0.5)`;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  return finish(c, maxAnisotropy);
}

/**
 * Cuero coñac liso con poro fino y pespunte claro en los dos bordes.
 * U recorre el ancho y V el largo (un mosaico cada `OR.strap.tile` mm).
 */
export function makeLeatherTexture(maxAnisotropy: number): { map: Texture; bump: Texture } {
  const W = 256;
  const H = 512;
  const [c, ctx] = canvas(W, H);
  const [cb, bctx] = canvas(W, H);
  const rnd = seeded(5);
  ctx.fillStyle = '#9a5a33';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);
  // Poro: manchitas claras y oscuras
  for (let i = 0; i < 5200; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const r = 0.6 + rnd() * 1.6;
    const dark = rnd() < 0.5;
    ctx.fillStyle = dark ? `rgba(70, 34, 16, ${0.1 + rnd() * 0.12})` : `rgba(196, 124, 78, ${0.08 + rnd() * 0.1})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    bctx.fillStyle = dark ? 'rgba(60,60,60,0.5)' : 'rgba(170,170,170,0.4)';
    bctx.beginPath();
    bctx.arc(x, y, r, 0, TAU);
    bctx.fill();
  }
  // Cantos un poco más oscuros (tinta de borde)
  for (const [x0, x1] of [
    [0, W * 0.07],
    [W * 0.93, W],
  ]) {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    const outer = x0 === 0;
    g.addColorStop(outer ? 0 : 1, 'rgba(60, 28, 12, 0.55)');
    g.addColorStop(outer ? 1 : 0, 'rgba(60, 28, 12, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x0, 0, x1 - x0, H);
  }
  // Pespunte claro: puntadas inclinadas a lo largo de cada borde
  const stitch = 18;
  for (const x of [W * 0.12, W * 0.88]) {
    // canal de la costura
    ctx.strokeStyle = 'rgba(70, 34, 16, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
    for (let y = stitch / 2; y < H; y += stitch) {
      ctx.strokeStyle = '#e6cfa6';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 1.5, y - stitch * 0.32);
      ctx.lineTo(x + 1.5, y + stitch * 0.32);
      ctx.stroke();
      bctx.strokeStyle = '#d8d8d8';
      bctx.lineWidth = 4;
      bctx.beginPath();
      bctx.moveTo(x - 1.5, y - stitch * 0.32);
      bctx.lineTo(x + 1.5, y + stitch * 0.32);
      bctx.stroke();
    }
  }
  return { map: finish(c, maxAnisotropy, true, true), bump: finish(cb, maxAnisotropy, false, true) };
}
