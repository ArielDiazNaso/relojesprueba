import type { Texture } from 'three';
import { DIAL } from '../dimensions';
import { arcText, canvas, finish } from '../textures';

/**
 * Texturas del Festina Chrono Bike, dibujadas en canvas según las fotos de la pieza.
 * Las circulares usan mapeo plano: el canvas cubre el diámetro exterior del aro o disco.
 */

const SANS = '"Helvetica Neue", Arial, sans-serif';
const TAU = Math.PI * 2;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Subesferas (mm desde el centro): cronógrafo a las 9 y a las 3, y la de las 6 con la fecha. */
export const FS_SUB = {
  r: 3.9,
  left: { x: -7.6, y: 0.4 },
  right: { x: 7.4, y: 0.4 },
  bottom: { x: 0, y: -6.0 },
} as const;
/** Ventana de fecha dentro de la subesfera inferior. */
export const FS_DATE = { x: 0, y: -8.35, width: 2.7, height: 1.75 } as const;

/** Esfera gris grafito: anillo graduado exterior, centro con rayos finos, subesferas con aro negro y leyendas. */
export function makeFestinaDialTexture(date: Date, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.translate(R, R);

  // Anillo exterior más oscuro y centro grafito con rayos
  ctx.fillStyle = '#34363a';
  ctx.fillRect(-R, -R, size, size);
  const mid = ctx.createRadialGradient(0, 0, R * 0.05, 0, 0, R * 0.9);
  mid.addColorStop(0, '#6f7175');
  mid.addColorStop(0.7, '#56585c');
  mid.addColorStop(1, '#45474b');
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.arc(0, 0, 12.7 * mm, 0, TAU);
  ctx.fill();
  const rand = rng(16774);
  for (let i = 0; i < 2400; i++) {
    const a = rand() * TAU;
    ctx.strokeStyle = rand() < 0.5 ? `rgba(255,255,255,${0.02 + rand() * 0.05})` : `rgba(0,0,0,${0.04 + rand() * 0.08})`;
    ctx.lineWidth = 0.7 + rand() * 1.3;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * R * 0.03, -Math.cos(a) * R * 0.03);
    ctx.lineTo(Math.sin(a) * 12.7 * mm, -Math.cos(a) * 12.7 * mm);
    ctx.stroke();
  }
  // Escalón entre el centro y el anillo
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 0.18 * mm;
  ctx.beginPath();
  ctx.arc(0, 0, 12.75 * mm, 0, TAU);
  ctx.stroke();

  // Pista de minutos y números de cinco en cinco en el anillo
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    const five = m % 5 === 0;
    ctx.fillStyle = five ? '#e3e4e6' : 'rgba(210,212,216,0.75)';
    ctx.fillRect(-(five ? 0.07 : 0.045) * mm, -13.9 * mm, (five ? 0.14 : 0.09) * mm, (five ? 0.8 : 0.5) * mm);
    ctx.restore();
  }
  for (let m = 5; m <= 60; m += 5) {
    if (m % 10 === 5 && m !== 60) {
      arcText(ctx, String(m).padStart(2, '0'), 12.95 * mm, (m / 60) * TAU, `500 ${0.6 * mm}px ${SANS}`, '#d6d8dc', 0.03 * mm);
    }
  }

  // Subesferas: aro negro grueso, fondo grafito con surcos y escalas
  const sub = (cx: number, cy: number, draw: () => void) => {
    ctx.save();
    ctx.translate(cx * mm, -cy * mm);
    const r = FS_SUB.r * mm;
    ctx.fillStyle = '#0f1012';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    const g = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#6a6c70');
    g.addColorStop(1, '#4a4c50');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.84, 0, TAU);
    ctx.fill();
    for (let k = r * 0.1; k < r * 0.84; k += r * 0.04) {
      ctx.strokeStyle = `rgba(255,255,255,${0.04 + 0.05 * Math.abs(Math.sin(k))})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, k, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(230,232,236,0.55)';
    ctx.lineWidth = 0.08 * mm;
    ctx.beginPath();
    ctx.arc(0, 0, r + 0.12 * mm, 0, TAU);
    ctx.stroke();
    draw();
    ctx.restore();
  };
  const tickRing = (n: number, big: number, rOuter: number) => {
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.rotate((i / n) * TAU);
      ctx.fillStyle = '#e8e9ec';
      const l = i % big === 0 ? 0.42 : 0.24;
      ctx.fillRect(-0.03 * mm, -rOuter * mm, 0.06 * mm, l * mm);
      ctx.restore();
    }
  };
  const nums = (labels: string[], rad: number, px: number) =>
    labels.forEach((t, i) => {
      const a = (i / labels.length) * TAU;
      ctx.save();
      ctx.font = `600 ${px * mm}px ${SANS}`;
      ctx.fillStyle = '#eceef1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t, Math.sin(a) * rad * mm, -Math.cos(a) * rad * mm);
      ctx.restore();
    });
  sub(FS_SUB.left.x, FS_SUB.left.y, () => {
    tickRing(60, 5, 3.15);
    nums(['60', '10', '20', '30', '40', '50'], 2.35, 0.5);
  });
  sub(FS_SUB.right.x, FS_SUB.right.y, () => {
    tickRing(60, 5, 3.15);
    nums(['10', '2', '4', '6', '8'], 2.3, 0.5);
  });
  sub(FS_SUB.bottom.x, FS_SUB.bottom.y, () => {
    tickRing(60, 5, 3.15);
    nums(['60', '10', '20', '30', '40', '50'], 2.35, 0.5);
  });

  // Fechador dentro de la subesfera inferior
  const w = FS_DATE;
  ctx.fillStyle = '#ecece8';
  ctx.fillRect((w.x - w.width / 2) * mm, (-w.y - w.height / 2) * mm, w.width * mm, w.height * mm);
  ctx.fillStyle = '#14151a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${1.2 * mm}px ${SANS}`;
  ctx.fillText(String(date.getDate()), w.x * mm, -w.y * mm + 0.04 * mm);

  // Firma, leyenda y escudo con la F arriba
  ctx.fillStyle = '#e6e7ea';
  ctx.font = `700 ${1.25 * mm}px ${SANS}`;
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${0.08 * mm}px`;
  ctx.fillText('FESTINA', 0, -5.0 * mm);
  ctx.font = `500 ${0.5 * mm}px ${SANS}`;
  ctx.fillText('CHRONO BIKE', 0, -4.0 * mm);
  ctx.strokeStyle = '#e6e7ea';
  ctx.lineWidth = 0.1 * mm;
  ctx.strokeRect(-0.6 * mm, -8.2 * mm, 1.2 * mm, 1.5 * mm);
  ctx.font = `800 ${1.0 * mm}px ${SANS}`;
  ctx.fillText('F', 0, -7.42 * mm);
  return finish(c, maxAnisotropy);
}

/** Cara del bisel: acero claro cepillado con 05 a 55 grabados en bajorrelieve oscuro. */
export function makeFestinaBezelTexture(innerRatio: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  const g = ctx.createRadialGradient(0, 0, R * innerRatio, 0, 0, R);
  g.addColorStop(0, '#cfd2d7');
  g.addColorStop(0.6, '#c2c6cc');
  g.addColorStop(1, '#a9aeb6');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  const rand = rng(9);
  for (let r = R * innerRatio; r < R; r += 1.8) {
    ctx.strokeStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '70,76,86'},${0.03 + rand() * 0.07})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  const band = R * (1 - innerRatio);
  const rText = R * innerRatio + band * 0.5;
  const px = band * 0.52;
  for (const v of [5, 15, 25, 35, 45, 55]) {
    arcText(ctx, String(v).padStart(2, '0'), rText, (v / 60) * TAU, `700 ${px}px ${SANS}`, '#34373d', px * 0.05);
  }
  return finish(c, maxAnisotropy);
}

/** Tapa trasera: acero cepillado, leyenda perimetral y trama de engranaje grabada en el centro. */
export function makeFestinaCaseBackTexture(maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  const rand = rng(21);
  for (let r = R * 0.03; r < R; r += R * 0.007) {
    ctx.strokeStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '100,106,116'},${0.06 + rand() * 0.07})`;
    ctx.lineWidth = R * 0.004;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  const ink = '#454a52';
  const font = `600 ${R * 0.07}px ${SANS}`;
  arcText(ctx, 'OFFICIAL 10 ATM / 10 BAR', R * 0.83, -Math.PI * 0.5, font, ink, R * 0.012);
  arcText(ctx, 'REGISTERED MODEL', R * 0.83, Math.PI * 0.25, font, ink, R * 0.012);
  arcText(ctx, 'ALL STAINLESS STEEL', R * 0.83, Math.PI * 0.95, font, ink, R * 0.012);
  // Trama interior: dientes de engranaje grabados
  ctx.strokeStyle = ink;
  ctx.lineWidth = R * 0.006;
  for (let k = 0; k < 36; k++) {
    ctx.save();
    ctx.rotate((k / 36) * TAU);
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.4);
    ctx.lineTo(R * 0.04, -R * 0.52);
    ctx.lineTo(R * 0.08, -R * 0.52);
    ctx.lineTo(R * 0.1, -R * 0.4);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.4, 0, TAU);
  ctx.arc(0, 0, R * 0.22, 0, TAU);
  ctx.stroke();
  return finish(c, maxAnisotropy);
}

/** Malla de alambre trenzado para los rodillos del brazalete: hilos diagonales, repetible. */
export function makeFestinaMeshTexture(maxAnisotropy: number): { map: Texture; bump: Texture } {
  const W = 128;
  const H = 128;
  const mk = () => {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d');
    if (!cx) throw new Error('Canvas 2D no disponible');
    return [cv, cx] as const;
  };
  const [c, ctx] = mk();
  const [cb, bctx] = mk();
  ctx.fillStyle = '#2a2c30';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, W, H);
  for (let row = 0; row < 8; row++) {
    for (let col = -1; col < 5; col++) {
      const x = col * 32 + (row % 2 ? 16 : 0);
      const y = row * 16 + 8;
      const g = ctx.createLinearGradient(x, y - 7, x, y + 7);
      g.addColorStop(0, '#f2f3f5');
      g.addColorStop(0.5, '#b8bbc1');
      g.addColorStop(1, '#6a6d73');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x + 8, y, 20, 6.5, -0.5, 0, TAU);
      ctx.fill();
      bctx.fillStyle = '#e6e6e6';
      bctx.beginPath();
      bctx.ellipse(x + 8, y, 20, 6.5, -0.5, 0, TAU);
      bctx.fill();
    }
  }
  return { map: finish(c, maxAnisotropy, true, true), bump: finish(cb, maxAnisotropy, false, true) };
}
