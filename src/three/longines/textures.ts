import { Path, Shape, type Texture } from 'three';
import { arcText, canvas, finish } from '../textures';
import { poly, rng, spaced, TAU, type Ctx, type XY } from '../parts/kit';
import { paintLobes, paintTurned } from '../parts/kitTextures';

/** Texturas y emblema del Longines Conquest Automatic, dibujados según las fotos de la pieza. */

const SANS = '"Helvetica Neue", Arial, sans-serif';
const SERIF = '"Bodoni Moda", Georgia, serif';

export const LG = { dialR: 14.7, date: { x: 10.5, y: 0, w: 2.8, h: 2.1 } } as const;

/** Reloj de arena alado, en relieve: plumas a los lados y reloj al centro. `w` es el ancho total en mm. */
export function wingedHourglass(w: number): Shape[] {
  const s = w / 2;
  const P = (pts: XY[]): XY[] => pts.map(([x, y]) => [x * s, y * s]);
  const body = poly(new Shape(), P([[-0.2, 0.2], [0.2, 0.2], [0.15, -0.26], [0.06, -0.34], [-0.06, -0.34], [-0.15, -0.26]]));
  for (const k of [1, -1]) {
    body.holes.push(poly(new Path(), P([[k * 0.135, 0.11], [k * 0.035, -0.04], [k * 0.105, -0.2]])));
    body.holes.push(poly(new Path(), P(k > 0 ? [[-0.1, 0.145], [0.1, 0.145], [0, 0.0]] : [[-0.075, -0.24], [0.075, -0.24], [0, -0.09]])));
  }
  const wings = [1, -1].flatMap((k) =>
    ([[0.2, 0.07, 1.0, 0.93], [0.045, -0.06, 0.7, 0.63], [-0.085, -0.18, 0.46, 0.4]] as const).map(([top, bottom, xt, xb]) =>
      poly(new Shape(), P([[k * 0.22, top], [k * xt, top], [k * xb, bottom], [k * 0.2, bottom]])),
    ),
  );
  return [body, ...wings];
}

/** Esfera plateada con cepillado vertical, minutero impreso, leyendas y hueco del fechador. */
export function makeLonginesDialTexture(date: Date, an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / LG.dialR;
  ctx.translate(R, R);
  const g = ctx.createLinearGradient(-R, 0, R, 0);
  g.addColorStop(0, '#c6c0b6');
  g.addColorStop(0.35, '#e6e1d8');
  g.addColorStop(0.65, '#dbd5cb');
  g.addColorStop(1, '#bfb9af');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  const rand = rng(1751);
  for (let i = 0; i < 5200; i++) {
    const y = -R + rand() * size * 1.2 - size * 0.1;
    ctx.fillStyle = rand() < 0.5 ? `rgba(255,255,255,${0.06 + rand() * 0.2})` : `rgba(96,92,88,${0.03 + rand() * 0.12})`;
    ctx.fillRect(-R + rand() * size, y, 1 + rand() * 1.4, size * (0.15 + rand() * 0.5));
  }
  const ink = '#1d1d20';
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    ctx.fillStyle = ink;
    const five = m % 5 === 0;
    ctx.fillRect(-(five ? 0.07 : 0.05) * mm, -14.3 * mm, (five ? 0.14 : 0.1) * mm, (five ? 0.6 : 1.15) * mm);
    ctx.restore();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  // "Conquest" en cursiva y "automatic" en minúscula, como se lee en la foto con el estuche
  ctx.font = `italic 500 ${2.0 * mm}px "Brush Script MT", "Segoe Script", ${SERIF}`;
  ctx.fillText('Conquest', 0, 5.0 * mm);
  ctx.font = `500 ${1.15 * mm}px ${SANS}`;
  spaced(ctx, 0.1 * mm);
  ctx.fillText('automatic', 0, 6.8 * mm);
  spaced(ctx, 0);
  ctx.font = `600 ${0.5 * mm}px ${SANS}`;
  for (const [t, a] of [['T – SWISS', 0.17], ['MADE – T', -0.17]] as const) {
    ctx.save();
    ctx.rotate(a);
    ctx.fillText(t, 0, 12.75 * mm);
    ctx.restore();
  }
  const d = LG.date;
  ctx.fillStyle = '#f4f3ef';
  ctx.fillRect((d.x - d.w / 2) * mm, (-d.y - d.h / 2) * mm, d.w * mm, d.h * mm);
  ctx.fillStyle = '#16171a';
  ctx.font = `600 ${1.8 * mm}px ${SANS}`;
  ctx.fillText(String(date.getDate()), d.x * mm, -d.y * mm + 0.06 * mm);
  return finish(c, an);
}

/** Letras "LONGINES" aplicadas (1 unidad = 1 mm). */
export const drawLonginesLogo = (ctx: Ctx, color: string) => {
  ctx.fillStyle = color;
  ctx.font = `700 1.35px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LONGINES', 0, 0.04, 7);
};

/** Cepillado radial de la cara superior de la caja (cubre un cuadrado de lado 2·uvR). */
export function makeCaseTopTexture(an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  ctx.fillStyle = '#dfe2e6';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);
  paintTurned(ctx, size / 2, true, 70);
  paintLobes(ctx, size / 2, 4, 0.35);
  return finish(c, an);
}

/** Plato de la tapa: torneado circular, "STAINLESS STEEL" arriba y la serie abajo. */
export function makeLonginesBackTexture(serial: string, an: number, size = 1536): { map: Texture; bump: Texture } {
  const [c, ctx] = canvas(size);
  const [cb, b] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#d9dce1';
  ctx.fillRect(0, 0, size, size);
  b.fillStyle = '#c0c0c0';
  b.fillRect(0, 0, size, size);
  for (const g of [ctx, b]) g.translate(R, R);
  paintTurned(ctx, R, false, 1751);
  paintLobes(ctx, R, 2, 0.6);
  for (const [g, color] of [[ctx, '#3b4048'], [b, '#101010']] as const) {
    arcText(g, 'STAINLESS STEEL', R * 0.72, 0, `600 ${R * 0.085}px ${SANS}`, color, R * 0.008);
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `500 ${R * 0.15}px ${SANS}`;
    spaced(g, R * 0.05);
    g.fillText(serial, 0, R * 0.56);
    spaced(g, 0);
  }
  return { map: finish(c, an), bump: finish(cb, an, false) };
}

/** Tapa de la corona: torneada, con "LONGINES" en arco. El emblema va aparte, en relieve. */
export function makeLonginesCrownTexture(an: number): Texture {
  const [c, ctx] = canvas(512);
  ctx.fillStyle = '#e3e6ea';
  ctx.fillRect(0, 0, 512, 512);
  ctx.translate(256, 256);
  paintTurned(ctx, 256, false, 3);
  arcText(ctx, 'LONGINES', 168, 0, `700 78px ${SANS}`, '#3a3f47', 8);
  return finish(c, an);
}
