import type { Texture } from 'three';
import { DIAL } from '../dimensions';
import { arcText, canvas, finish } from '../textures';

/**
 * Texturas del TAG Heuer 1500 Professional 200 m, dibujadas en canvas según las fotos de la pieza.
 * Todas las circulares usan mapeo plano: el canvas cubre el diámetro exterior del aro o disco.
 */

const SANS = '"Helvetica Neue", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const INK = '#24262b';

/** Generador pseudoaleatorio con semilla: la pátina sale igual en cada carga. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Ventana de fecha a las 3 (mm desde el centro). */
export const TAG_DATE = { x: 9.7, y: 0, width: 2.9, height: 2.3 } as const;

/** Esfera crema con pátina moteada, pista de minutos, leyendas y fechador a las 3. */
export function makeTagDialTexture(date: Date, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.translate(R, R);

  // Crema cálido, apenas más claro al centro
  const base = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
  base.addColorStop(0, '#ece7d9');
  base.addColorStop(0.7, '#e3dccb');
  base.addColorStop(1, '#d3cab5');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);

  // Pátina: nubes suaves y moteado fino gris pardo, como en las fotos
  const rand = rng(1500);
  for (let i = 0; i < 26; i++) {
    const x = (rand() - 0.5) * size;
    const y = (rand() - 0.5) * size;
    const r = R * (0.12 + rand() * 0.25);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(170, 150, 115, ${0.05 + rand() * 0.06})`);
    g.addColorStop(1, 'rgba(170, 150, 115, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 9000; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * R;
    const d = 0.6 + rand() * rand() * 3.4;
    ctx.fillStyle = rand() < 0.75 ? `rgba(92, 84, 70, ${0.08 + rand() * 0.3})` : `rgba(255, 252, 240, ${0.2 + rand() * 0.3})`;
    ctx.beginPath();
    ctx.arc(Math.sin(a) * r, Math.cos(a) * r, d, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pista de minutos al borde
  ctx.fillStyle = INK;
  for (let m = 0; m < 60; m++) {
    const a = (m / 60) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    const five = m % 5 === 0;
    ctx.fillRect(-(five ? 0.11 : 0.06) * mm, -14.25 * mm, (five ? 0.22 : 0.12) * mm, (five ? 0.85 : 0.6) * mm);
    ctx.restore();
  }

  // Leyendas impresas
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1b1c20';
  ctx.font = `700 ${1.12 * mm}px ${SANS}`;
  ctx.fillText('professional', 0, 4.1 * mm);
  ctx.font = `700 ${0.66 * mm}px ${SANS}`;
  ctx.fillText('200 METERS', 0, 5.35 * mm);
  ctx.font = `500 ${0.56 * mm}px ${SANS}`;
  ctx.fillText('T SWISS', -3.0 * mm, 12.2 * mm);
  ctx.fillText('MADE T', 3.0 * mm, 12.2 * mm);

  // Fechador a las 3: disco blanco y número negro
  const w = TAG_DATE;
  ctx.save();
  ctx.translate(w.x * mm, -w.y * mm);
  ctx.fillStyle = '#f7f5ef';
  ctx.fillRect((-w.width / 2) * mm, (-w.height / 2) * mm, w.width * mm, w.height * mm);
  ctx.fillStyle = '#111216';
  ctx.font = `600 ${1.5 * mm}px ${SANS}`;
  ctx.fillText(String(date.getDate()), 0, 0.08 * mm);
  ctx.restore();

  return finish(c, maxAnisotropy);
}

/** Escudo verde y rojo de la esfera, sobre fondo transparente (proporción 10:11). */
export function makeTagShieldTexture(maxAnisotropy: number, engraved = false): Texture {
  const W = 400;
  const H = 440;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  const path = new Path2D();
  path.moveTo(W * 0.04, H * 0.03);
  path.lineTo(W * 0.96, H * 0.03);
  path.lineTo(W * 0.96, H * 0.66);
  path.lineTo(W * 0.5, H * 0.97);
  path.lineTo(W * 0.04, H * 0.66);
  path.closePath();
  const split = H * 0.47;

  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = engraved ? '#9aa0a8' : '#17784a';
  ctx.fillRect(0, 0, W, split);
  ctx.fillStyle = engraved ? '#8a9098' : '#c7322e';
  ctx.fillRect(0, split, W, H - split);
  ctx.restore();
  ctx.strokeStyle = engraved ? '#4a4f57' : '#e9ebee';
  ctx.lineWidth = W * 0.05;
  ctx.stroke(path);
  ctx.beginPath();
  ctx.moveTo(W * 0.04, split);
  ctx.lineTo(W * 0.96, split);
  ctx.lineWidth = W * 0.025;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const letters = (text: string, y: number, px: number) => {
    ctx.font = `italic 800 ${px}px ${SANS}`;
    ctx.lineWidth = px * 0.12;
    ctx.strokeStyle = engraved ? '#3d424a' : '#0b0c0e';
    ctx.strokeText(text, W / 2, y);
    ctx.fillStyle = engraved ? '#e2e5e9' : '#ffffff';
    ctx.fillText(text, W / 2, y);
  };
  letters('TAG', H * 0.26, H * 0.3);
  letters('HEUER', H * 0.62, H * 0.2);
  return finish(c, maxAnisotropy);
}

/** Pista interior del bisel: puntos por minuto y triángulos cada cinco, sobre acero. */
export function makeTagBezelTrackTexture(innerRatio: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  ctx.fillStyle = '#c3c8cf';
  ctx.fillRect(-R, -R, size, size);
  for (let r = R * innerRatio; r < R; r += 3) {
    ctx.strokeStyle = `rgba(255,255,255,${0.05 + 0.05 * Math.sin(r * 0.5)})`;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const mid = R * (innerRatio + (1 - innerRatio) * 0.5);
  const band = R * (1 - innerRatio);
  ctx.fillStyle = INK;
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * Math.PI * 2);
    if (m % 5 === 0) {
      ctx.beginPath();
      ctx.moveTo(0, -mid + band * 0.28);
      ctx.lineTo(-band * 0.22, -mid - band * 0.18);
      ctx.lineTo(band * 0.22, -mid - band * 0.18);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, -mid, band * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  return finish(c, maxAnisotropy);
}

/** Cara del bisel: acero satinado circular con los numerales 10 a 50 grabados. Sirve también de relieve. */
export function makeTagBezelTexture(innerRatio: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  const g = ctx.createRadialGradient(0, 0, R * innerRatio, 0, 0, R);
  g.addColorStop(0, '#c9ced5');
  g.addColorStop(0.6, '#d6dae0');
  g.addColorStop(1, '#b3b9c1');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  for (let r = R * innerRatio; r < R; r += 2.5) {
    ctx.strokeStyle = `rgba(90,96,106,${0.04 + 0.05 * Math.abs(Math.sin(r * 0.71))})`;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const band = R * (1 - innerRatio);
  const rText = R * innerRatio + band * 0.47;
  const px = band * 0.5;
  for (const v of [10, 20, 30, 40, 50]) {
    arcText(ctx, String(v), rText, (v / 60) * Math.PI * 2, `500 ${px}px ${SANS}`, '#2a2d33', px * 0.06);
  }
  return finish(c, maxAnisotropy);
}

/** Tapa trasera: cepillado circular, leyenda perimetral, "SWISS SINCE 1860" y escudo grabado. */
export function makeTagCaseBackTexture(maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  for (let r = R * 0.04; r < R; r += R * 0.008) {
    ctx.strokeStyle = `rgba(105,110,120,${0.05 + 0.06 * Math.sin(r * 0.41)})`;
    ctx.lineWidth = R * 0.004;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const ink = '#41464e';
  const font = `600 ${R * 0.068}px ${MONO}`;
  const rL = R * 0.8;
  arcText(ctx, 'WATERRESISTANT 200 m. TESTED', rL, 0, font, ink, R * 0.004);
  arcText(ctx, 'STAINLESS STEEL', rL, Math.PI * 0.62, font, ink, R * 0.004);
  arcText(ctx, 'SWISS MADE', rL, Math.PI, font, ink, R * 0.004);
  arcText(ctx, 'SAPPHIRE CRYSTAL', rL, Math.PI * 1.4, font, ink, R * 0.004);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.font = `600 ${R * 0.075}px ${SANS}`;
  ctx.fillText('SWISS', 0, -R * 0.4);
  ctx.fillText('SINCE 1860', 0, -R * 0.3);

  // Escudo estampado
  const W = R * 0.5;
  const H = W * 1.1;
  const top = -R * 0.2;
  const shield = new Path2D();
  shield.moveTo(-W / 2, top);
  shield.lineTo(W / 2, top);
  shield.lineTo(W / 2, top + H * 0.64);
  shield.lineTo(0, top + H);
  shield.lineTo(-W / 2, top + H * 0.64);
  shield.closePath();
  ctx.fillStyle = '#b9bec5';
  ctx.fill(shield);
  ctx.strokeStyle = ink;
  ctx.lineWidth = R * 0.016;
  ctx.stroke(shield);
  ctx.beginPath();
  ctx.moveTo(-W / 2, top + H * 0.46);
  ctx.lineTo(W / 2, top + H * 0.46);
  ctx.lineWidth = R * 0.01;
  ctx.stroke();
  ctx.fillStyle = '#eef0f3';
  ctx.strokeStyle = ink;
  ctx.lineWidth = R * 0.008;
  ctx.font = `italic 800 ${H * 0.3}px ${SANS}`;
  ctx.strokeText('TAG', 0, top + H * 0.24);
  ctx.fillText('TAG', 0, top + H * 0.24);
  ctx.font = `italic 800 ${H * 0.2}px ${SANS}`;
  ctx.strokeText('HEUER', 0, top + H * 0.62);
  ctx.fillText('HEUER', 0, top + H * 0.62);
  return finish(c, maxAnisotropy);
}

/** Platina con graneado circular fino (perlado de cuarzo industrial). */
export function makeTagPlateTexture(maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  ctx.fillStyle = '#c9ccd1';
  ctx.fillRect(-R, -R, size, size);
  const rand = rng(641);
  for (let i = 0; i < 420; i++) {
    const x = (rand() - 0.5) * size;
    const y = (rand() - 0.5) * size;
    const r = R * 0.06;
    for (let k = 0; k < 6; k++) {
      ctx.strokeStyle = `rgba(${k % 2 ? 255 : 90},${k % 2 ? 255 : 95},${k % 2 ? 255 : 105},0.12)`;
      ctx.beginPath();
      ctx.arc(x, y, r * (k / 6), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  return finish(c, maxAnisotropy);
}
