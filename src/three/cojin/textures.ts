import { CanvasTexture, ClampToEdgeWrapping, SRGBColorSpace, type Texture } from 'three';
import { CUSHION } from './dimensions';

/**
 * Texturas del deportivo de caja cojín, dibujadas en canvas. Las circulares usan mapeo plano:
 * el canvas completo cubre el diámetro exterior de la pieza.
 */

const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const SERIF = '"Bodoni Moda", "Didot", Georgia, serif';
const YELLOW = '#ffd21f';

function canvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  return [c, ctx];
}

function finish(c: HTMLCanvasElement, maxAnisotropy: number, color = true): Texture {
  const t = new CanvasTexture(c);
  if (color) t.colorSpace = SRGBColorSpace;
  t.anisotropy = maxAnisotropy;
  t.wrapS = t.wrapT = ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}

/** Texto derecho centrado en un punto del radio, girado para leerse desde el centro. */
function radialLabel(ctx: CanvasRenderingContext2D, text: string, r: number, minute: number) {
  const a = (minute / 60) * Math.PI * 2;
  ctx.save();
  ctx.rotate(a);
  ctx.translate(0, -r);
  // De las 4 a las 8 se da vuelta para no leerse cabeza abajo
  if (minute > 20 && minute < 40) ctx.rotate(Math.PI);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/**
 * Esfera azul cobalto satinada: anillo blanco segmentado de segundos al borde, números 12-6-9,
 * fecha a las 3 y la marca de la tienda. Los índices son piezas 3D aparte.
 */
export function makeCushionDialTexture(opts: { date: Date; brand: string; maxAnisotropy: number }, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / CUSHION.dial.r;
  ctx.translate(R, R);

  const base = ctx.createRadialGradient(-R * 0.18, -R * 0.22, R * 0.04, 0, 0, R);
  base.addColorStop(0, '#3a7dff');
  base.addColorStop(0.5, '#1a52e0');
  base.addColorStop(1, '#0b2c94');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);
  // Satinado vertical fino: un reflejo que cambia al girar, sin rayos soleil
  for (let x = -R; x < R; x += 3) {
    const k = 0.5 + 0.5 * Math.sin(x * 0.11) * Math.cos(x * 0.013);
    ctx.fillStyle = `rgba(${k > 0.5 ? '160, 200, 255' : '4, 18, 70'}, ${0.025 + Math.abs(k - 0.5) * 0.07})`;
    ctx.fillRect(x, -R, 1.6, size);
  }
  const vignette = ctx.createRadialGradient(0, 0, R * 0.7, 0, 0, R);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(2, 10, 40, 0.38)');
  ctx.fillStyle = vignette;
  ctx.fillRect(-R, -R, size, size);

  // Anillo blanco de segundos: 12 tramos de 5 s, alternando llenos y calados con marcas finas
  const r0 = 12.55 * mm;
  const r1 = 13.5 * mm;
  for (let s = 0; s < 12; s++) {
    const a0 = (s / 12) * Math.PI * 2 - Math.PI / 2 + 0.012;
    const a1 = ((s + 1) / 12) * Math.PI * 2 - Math.PI / 2 - 0.012;
    ctx.beginPath();
    ctx.arc(0, 0, r1, a0, a1);
    ctx.arc(0, 0, r0, a1, a0, true);
    ctx.closePath();
    if (s % 2 === 0) {
      ctx.fillStyle = '#f6f7fb';
      ctx.fill();
    } else {
      ctx.strokeStyle = '#f6f7fb';
      ctx.lineWidth = 0.1 * mm;
      ctx.stroke();
      for (let i = 1; i < 5; i++) {
        const a = ((s * 5 + i) / 60) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = 'rgba(246, 247, 251, 0.9)';
        ctx.fillRect(-0.05 * mm, -r1, 0.1 * mm, r1 - r0);
        ctx.restore();
      }
    }
  }

  // Números 12, 6 y 9
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${2.7 * mm}px ${MONO}`;
  ctx.fillStyle = '#f4f6f0';
  ctx.shadowColor = 'rgba(0, 10, 40, 0.55)';
  ctx.shadowBlur = 0.25 * mm;
  ctx.fillText('12', 0, -10.0 * mm);
  ctx.fillText('6', 0, 10.1 * mm);
  ctx.fillText('9', -10.1 * mm, 0.1 * mm);
  ctx.shadowBlur = 0;

  // Fecha a las 3
  const w = CUSHION.dial.window;
  ctx.fillStyle = '#fbfaf5';
  ctx.fillRect((w.x - w.w / 2) * mm, (-w.h / 2) * mm, w.w * mm, w.h * mm);
  ctx.fillStyle = '#121418';
  ctx.font = `600 ${1.65 * mm}px ${MONO}`;
  ctx.fillText(String(opts.date.getDate()), w.x * mm, 0.08 * mm);

  // Leyendas
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 ${1.1 * mm}px ${SERIF}`;
  ctx.fillText(opts.brand.toUpperCase(), 0, -5.7 * mm);
  ctx.fillStyle = YELLOW;
  ctx.font = `600 ${0.6 * mm}px ${MONO}`;
  ctx.fillText('QUARTZ · SPORT', 0, -4.45 * mm);
  ctx.fillStyle = 'rgba(236, 242, 255, 0.92)';
  ctx.fillText('WATER RESISTANT', 0, 4.5 * mm);
  ctx.fillStyle = 'rgba(236, 242, 255, 0.7)';
  ctx.font = `500 ${0.54 * mm}px ${MONO}`;
  ctx.fillText('10 ATM · 100 M', 0, 5.45 * mm);
  // Bandera de origen, mínima y apagada, sobre las 6
  ctx.globalAlpha = 0.7;
  const fw = 1.3 * mm;
  const fh = 0.84 * mm;
  ctx.fillStyle = '#c4332b';
  ctx.fillRect(-fw / 2, 7.2 * mm, fw, fh);
  ctx.fillStyle = '#f2c230';
  ctx.fillRect(-fw / 2, 7.2 * mm + fh / 4, fw, fh / 2);
  ctx.globalAlpha = 1;

  return finish(c, opts.maxAnisotropy);
}

/** Bisel interno: azul con la escala 05–60 y el sector amarillo de los primeros 15 minutos. */
export function makeInnerRingTexture(maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const { innerR, outerR } = CUSHION.innerRing;
  const ri = (R * innerR) / outerR;
  const mm = R / outerR;
  ctx.translate(R, R);
  ctx.fillStyle = '#0d34a6';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();
  // Arco amarillo de 0 a 15
  ctx.fillStyle = YELLOW;
  ctx.beginPath();
  ctx.arc(0, 0, R, -Math.PI / 2, 0);
  ctx.arc(0, 0, ri, 0, -Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();

  const rMid = (R + ri) / 2;
  for (let m = 0; m < 60; m++) {
    const inYellow = m < 15;
    if (m % 5 === 0) continue;
    ctx.save();
    ctx.rotate((m / 60) * Math.PI * 2);
    ctx.fillStyle = inYellow ? '#14161a' : 'rgba(240, 244, 255, 0.85)';
    ctx.fillRect(-0.06 * mm, -R + 0.05 * mm, 0.12 * mm, 0.36 * mm);
    ctx.restore();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${0.72 * mm}px ${MONO}`;
  for (let m = 5; m <= 60; m += 5) {
    ctx.fillStyle = m <= 15 && m !== 60 ? '#14161a' : '#f4f7ff';
    radialLabel(ctx, String(m).padStart(2, '0'), rMid + 0.08 * mm, m % 60);
  }
  return finish(c, maxAnisotropy);
}

/** Emblema propio y genérico: un sol de rayos dentro de un aro. Blanco = metal liso, gris = relieve. */
function drawEmblem(ctx: CanvasRenderingContext2D, r: number, ink: string) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = r * 0.07;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i / 12) * Math.PI * 2);
    const long = i % 3 === 0;
    ctx.beginPath();
    ctx.moveTo(-r * 0.06, -r * 0.3);
    ctx.lineTo(0, -r * (long ? 0.8 : 0.62));
    ctx.lineTo(r * 0.06, -r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Cara de la corona: con firma, un aro con su inicial; sin firma, el emblema genérico. Color y relieve. */
export function makeCrownEmblemTexture(maxAnisotropy: number, firma?: string, size = 512): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  if (firma) {
    const ink = '#7d828b';
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = R * 0.05;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `700 ${R * 0.8}px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(firma.charAt(0).toUpperCase(), 0, R * 0.04);
  } else {
    drawEmblem(ctx, R * 0.66, '#7d828b');
  }
  return finish(c, maxAnisotropy, false);
}

/**
 * Tapa roscada: centro satinado en círculos, aro grabado con la leyenda y el emblema en el medio.
 * Blanco deja el acero como está; el gris marca el grabado.
 */
export function makeCushionBackTexture(legend: string, maxAnisotropy: number, firma?: string, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  for (let r = R * 0.04; r < R; r += R * 0.008) {
    ctx.strokeStyle = `rgba(100,106,116,${0.05 + 0.07 * Math.abs(Math.sin(r * 0.29))})`;
    ctx.lineWidth = R * 0.004;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const ink = '#40454e';
  ctx.strokeStyle = ink;
  ctx.lineWidth = R * 0.01;
  for (const k of [0.66, 0.92]) {
    ctx.beginPath();
    ctx.arc(0, 0, R * k, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Leyenda en arco arriba
  ctx.font = `600 ${R * 0.06}px ${MONO}`;
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = [...legend];
  const rText = R * 0.79;
  const widths = chars.map((ch) => ctx.measureText(ch).width + R * 0.008);
  let a = -widths.reduce((x, y) => x + y, 0) / rText / 2;
  chars.forEach((ch, i) => {
    a += widths[i] / rText / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillText(ch, 0, -rText);
    ctx.restore();
    a += widths[i] / rText / 2;
  });
  if (firma) {
    ctx.font = `700 ${R * 0.13}px ${SERIF}`;
    ctx.fillText(firma.toUpperCase(), 0, 0);
  } else {
    drawEmblem(ctx, R * 0.2, ink);
  }
  ctx.font = `500 ${R * 0.05}px ${MONO}`;
  ctx.fillText('STAINLESS STEEL', 0, R * 0.36);
  ctx.fillText('SCREW-IN CASE BACK', 0, R * 0.45);
  return finish(c, maxAnisotropy);
}
