import { CanvasTexture, ClampToEdgeWrapping, SRGBColorSpace, type Texture } from 'three';
import { NAV } from './dimensions';

/** Texturas del GMT de caja cojín, dibujadas en canvas con mapeo plano (el canvas cubre el diámetro). */

const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const SERIF = '"Bodoni Moda", "Didot", Georgia, serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
const INK = '#ece9e1';
const RED = '#d42a22';
const BLUE = '#2f8fe0';

function canvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  ctx.translate(size / 2, size / 2);
  return [c, ctx];
}

function finish(c: HTMLCanvasElement, maxAnisotropy: number): Texture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = maxAnisotropy;
  t.wrapS = t.wrapT = ClampToEdgeWrapping;
  return t;
}

/** Texto sobre un arco centrado en `angle` (radianes desde las 12, horario), con la base hacia el centro. */
function arcText(ctx: CanvasRenderingContext2D, text: string, radius: number, angle: number, font: string, color: string, spacing = 0) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const widths = [...text].map((ch) => ctx.measureText(ch).width + spacing);
  let a = angle - widths.reduce((s, w) => s + w, 0) / radius / 2;
  [...text].forEach((ch, i) => {
    a += widths[i] / radius / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillText(ch, 0, -radius);
    ctx.restore();
    a += widths[i] / radius / 2;
  });
  ctx.restore();
}

function centered(ctx: CanvasRenderingContext2D, text: string, y: number, font: string, color: string, spacing = '0px') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = spacing;
  ctx.fillText(text, 0, y);
  ctx.letterSpacing = '0px';
}

/** Esfera negra mate: pista de minutos, leyendas de época y fechador a las 3. Los índices son 3D. */
export function makeNavDialTexture(brand: string, date: Date, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const g = ctx.createRadialGradient(-R * 0.2, -R * 0.3, 0, 0, 0, R);
  g.addColorStop(0, '#1b1d21');
  g.addColorStop(1, '#0c0d10');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  // Grano satinado muy fino
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`;
    ctx.fillRect((Math.random() * 2 - 1) * R, (Math.random() * 2 - 1) * R, 2, 2);
  }
  // Pista de minutos al borde
  ctx.strokeStyle = 'rgba(236,233,225,0.85)';
  for (let m = 0; m < 60; m++) {
    const a = (m / 60) * Math.PI * 2;
    const major = m % 5 === 0;
    ctx.lineWidth = major ? R * 0.008 : R * 0.005;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * R * (major ? 0.9 : 0.93), -Math.cos(a) * R * (major ? 0.9 : 0.93));
    ctx.lineTo(Math.sin(a) * R * 0.985, -Math.cos(a) * R * 0.985);
    ctx.stroke();
  }
  // Leyendas: marca de la tienda arriba, modelo y hermeticidad abajo
  centered(ctx, brand.toUpperCase(), -R * 0.42, `600 ${R * 0.075}px ${SERIF}`, INK, `${R * 0.006}px`);
  centered(ctx, 'AUTOMATIC', -R * 0.31, `italic 500 ${R * 0.048}px ${SANS}`, INK, `${R * 0.004}px`);
  centered(ctx, 'NAVIGATOR TIMER', R * 0.3, `600 ${R * 0.058}px ${SANS}`, INK, `${R * 0.005}px`);
  ctx.font = `600 ${R * 0.058}px ${SANS}`;
  const wWater = ctx.measureText('WATER ').width;
  const wProof = ctx.measureText(' PROOF').width;
  ctx.font = `700 ${R * 0.1}px ${SANS}`;
  const w70 = ctx.measureText('70').width;
  ctx.font = `600 ${R * 0.058}px ${SANS}`;
  const wm = ctx.measureText('m').width;
  let x = -(wWater + w70 + wm + wProof) / 2;
  ctx.textAlign = 'left';
  ctx.fillText('WATER ', x, R * 0.42);
  x += wWater;
  ctx.font = `700 ${R * 0.1}px ${SANS}`;
  ctx.fillText('70', x, R * 0.405);
  x += w70;
  ctx.font = `600 ${R * 0.058}px ${SANS}`;
  ctx.fillText('m PROOF', x, R * 0.42);
  // Pie de esfera a los lados de las 6, como en la pieza
  ctx.textAlign = 'center';
  ctx.font = `500 ${R * 0.034}px ${SANS}`;
  ctx.fillStyle = 'rgba(236,233,225,0.8)';
  ctx.fillText('JAPAN 6117', -R * 0.33, R * 0.71);
  ctx.fillText('-6410T', R * 0.27, R * 0.71);
  // Fechador a las 3, con marco pulido sugerido
  const w = R * 0.19;
  const h = R * 0.13;
  const x0 = R * 0.62;
  ctx.fillStyle = '#b9bcc0';
  ctx.fillRect(x0 - R * 0.012, -h / 2 - R * 0.012, w + R * 0.024, h + R * 0.024);
  ctx.fillStyle = '#f1eee6';
  ctx.fillRect(x0, -h / 2, w, h);
  ctx.fillStyle = '#121316';
  ctx.font = `600 ${R * 0.095}px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(String(date.getDate()), x0 + w / 2, R * 0.005);
  return finish(c, maxAnisotropy);
}

/**
 * Bisel interno de 24 horas: números pares blancos, rayas en las impares y una banda segmentada
 * roja de 6 a 18 (día, arriba) y azul de 18 a 6 (noche, abajo). El triángulo marca las 24, abajo.
 */
export function makeGmtRingTexture(maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const inner = NAV.ring.innerR / NAV.ring.outerR;
  ctx.fillStyle = '#0d0e11';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();
  const angleOf = (h: number) => (h / 24) * Math.PI * 2 + Math.PI;
  const bandIn = R * (inner + 0.02);
  const bandOut = R * (inner + 0.075);
  for (let h = 0; h < 24; h++) {
    // Cada segmento va de una hora a la siguiente, con una pequeña luz entre ellos
    const day = h >= 6 && h < 18;
    const a0 = angleOf(h) - Math.PI / 2 + 0.012;
    const a1 = angleOf(h + 1) - Math.PI / 2 - 0.012;
    ctx.fillStyle = day ? RED : BLUE;
    ctx.beginPath();
    ctx.arc(0, 0, bandOut, a0, a1);
    ctx.arc(0, 0, bandIn, a1, a0, true);
    ctx.closePath();
    ctx.fill();
  }
  // Rayitas finas de cuartos de hora entre la banda y los números
  ctx.strokeStyle = 'rgba(236,233,225,0.5)';
  ctx.lineWidth = R * 0.004;
  for (let q = 0; q < 96; q++) {
    if (q % 4 === 0) continue;
    const a = angleOf(q / 4);
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * bandOut * 1.01, -Math.cos(a) * bandOut * 1.01);
    ctx.lineTo(Math.sin(a) * bandOut * 1.035, -Math.cos(a) * bandOut * 1.035);
    ctx.stroke();
  }
  const numR = R * 0.925;
  for (let h = 1; h <= 24; h++) {
    const a = angleOf(h);
    if (h === 24) {
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(0, -numR + R * 0.045);
      ctx.lineTo(-R * 0.035, -numR - R * 0.03);
      ctx.lineTo(R * 0.035, -numR - R * 0.03);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (h % 2 === 0) {
      arcText(ctx, String(h), numR, a, `600 ${R * 0.068}px ${SANS}`, INK, R * 0.004);
    } else {
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = INK;
      ctx.fillRect(-R * 0.009, -numR - R * 0.018, R * 0.018, R * 0.036);
      ctx.restore();
    }
  }
  return finish(c, maxAnisotropy);
}

/** Tapa roscada: acero cepillado en círculos con la leyenda grabada en aro y la marca de la tienda al centro. */
export function makeNavBackTexture(brand: string, legend: string, serial: string, maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-R, -R, size, size);
  for (let r = R * 0.04; r < R; r += R * 0.009) {
    ctx.strokeStyle = `rgba(105,110,120,${0.05 + 0.06 * Math.abs(Math.sin(r * 0.41))})`;
    ctx.lineWidth = R * 0.004;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const ink = '#3e434b';
  ctx.strokeStyle = ink;
  for (const [r, lw] of [
    [0.36, 0.008],
    [0.58, 0.008],
    [0.61, 0.004],
  ] as const) {
    ctx.lineWidth = R * lw;
    ctx.beginPath();
    ctx.arc(0, 0, R * r, 0, Math.PI * 2);
    ctx.stroke();
  }
  arcText(ctx, legend, R * 0.47, 0, `600 ${R * 0.06}px ${MONO}`, ink, R * 0.008);
  centered(ctx, brand.toUpperCase(), 0, `600 ${R * 0.06}px ${SERIF}`, ink);
  ctx.save();
  ctx.rotate(-Math.PI / 2.3);
  centered(ctx, serial, R * 0.69, `600 ${R * 0.055}px ${MONO}`, ink, `${R * 0.01}px`);
  ctx.restore();
  return finish(c, maxAnisotropy);
}
