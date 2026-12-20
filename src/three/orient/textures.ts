import type { Texture } from 'three';
import { arcText, canvas, finish } from '../textures';
import { rng, spaced, TAU, type Ctx } from '../parts/kit';
import { paintLobes, paintTurned } from '../parts/kitTextures';

/** Texturas del Orient King Diver y del Orient World Diver, dibujadas según las fotos de las piezas. */

const SANS = '"Helvetica Neue", Arial, sans-serif';
const SERIF = '"Bodoni Moda", Georgia, serif';
const LUME = '#dfe8c8';

/** King Diver: ventanas de día (9) y fecha (3). World Diver: ídem, con otras medidas. */
export const KING = { dialR: 14.8, day: { x: -8.7, y: 0, w: 4.8, h: 2.5 }, date: { x: 9.1, y: 0, w: 3.0, h: 2.6 } } as const;
export const WORLD = { dialR: 14.7, day: { x: -9.4, y: 0, w: 4.4, h: 2.3 }, date: { x: 9.6, y: 0, w: 3.0, h: 2.6 } } as const;

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** Escudo de Orient: dos leones sobre un escudo rojo con la «O». Se dibuja con el origen en el centro (unidades de mm). */
function crest(ctx: Ctx, x: number, y: number, s: number, ink: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = ink;
  for (const k of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(k * 0.55, 0.65);
    ctx.quadraticCurveTo(k * 1.35, 0.5, k * 1.25, -0.2);
    ctx.quadraticCurveTo(k * 1.7, -0.5, k * 1.05, -0.8);
    ctx.quadraticCurveTo(k * 0.9, -0.35, k * 0.55, -0.1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#b3282a';
  ctx.beginPath();
  ctx.moveTo(-0.55, -0.7);
  ctx.lineTo(0.55, -0.7);
  ctx.lineTo(0.55, 0.15);
  ctx.quadraticCurveTo(0.55, 0.65, 0, 0.8);
  ctx.quadraticCurveTo(-0.55, 0.65, -0.55, 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2efe6';
  ctx.lineWidth = 0.13;
  ctx.beginPath();
  ctx.ellipse(0, 0.02, 0.26, 0.34, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}
/** Escudo en relieve para la corona (unidades de mm, como `applique`). */
export const drawOrientCrest = (ctx: Ctx, color: string) => crest(ctx, 0, 0, 1.0, color);

function sunburst(ctx: Ctx, R: number, stops: [string, string], seed: number, radial = true) {
  const g = ctx.createRadialGradient(-R * 0.2, -R * 0.25, 0, 0, 0, R * 1.2);
  g.addColorStop(0, stops[0]);
  g.addColorStop(1, stops[1]);
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, R * 2, R * 2);
  const rand = rng(seed);
  for (let i = 0; i < (radial ? 2400 : 0); i++) {
    const a = rand() * TAU;
    ctx.strokeStyle = rand() < 0.55 ? `rgba(255,255,255,${0.025 + rand() * 0.07})` : `rgba(0,0,0,${0.04 + rand() * 0.1})`;
    ctx.lineWidth = 1 + rand() * 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * R * 0.04, Math.sin(a) * R * 0.04);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    ctx.stroke();
  }
}

function window(ctx: Ctx, mm: number, w: { x: number; y: number; w: number; h: number }, text: string, red = '') {
  ctx.fillStyle = '#f3f2ee';
  ctx.fillRect((w.x - w.w / 2) * mm, (-w.y - w.h / 2) * mm, w.w * mm, w.h * mm);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${w.h * 0.62 * mm}px ${SANS}`;
  ctx.fillStyle = '#17181b';
  if (red) {
    ctx.fillText(text, (w.x - w.w * 0.12) * mm, -w.y * mm + 0.05 * mm);
    ctx.fillStyle = '#c42f2c';
    ctx.fillText(red, (w.x + w.w * 0.36) * mm, -w.y * mm + 0.05 * mm);
  } else ctx.fillText(text, w.x * mm, -w.y * mm + 0.05 * mm);
}

/** King Diver: esfera gris antracita con cepillado radial, cruz fina, escudo, «21 KING DIVER» y ventanas de día y fecha. */
export function makeKingDialTexture(date: Date, an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / KING.dialR;
  ctx.translate(R, R);
  sunburst(ctx, R, ['#5c6062', '#2c2f31'], 2104);
  // Cruz fina que atraviesa la esfera
  ctx.strokeStyle = 'rgba(205,210,208,0.38)';
  ctx.lineWidth = 0.07 * mm;
  ctx.beginPath();
  ctx.moveTo(-R, 0);
  ctx.lineTo(R, 0);
  ctx.moveTo(0, -R);
  ctx.lineTo(0, R);
  ctx.stroke();
  // Minutero tipo riel con marcas cada cinco
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    ctx.fillStyle = m % 5 === 0 ? '#e9e8e0' : 'rgba(233,232,224,0.75)';
    const w = (m % 5 === 0 ? 0.16 : 0.09) * mm;
    ctx.fillRect(-w / 2, -14.45 * mm, w, (m % 5 === 0 ? 0.75 : 0.5) * mm);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(233,232,224,0.55)';
  ctx.lineWidth = 0.05 * mm;
  ctx.beginPath();
  ctx.arc(0, 0, 13.7 * mm, 0, TAU);
  ctx.stroke();
  crest(ctx, 0, -8.6 * mm, 1.15 * mm, '#d6d6d0');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ecebe4';
  ctx.font = `700 ${1.2 * mm}px ${SERIF}`;
  spaced(ctx, 0.04 * mm);
  ctx.fillText('ORIENT', 0, -6.55 * mm);
  ctx.font = `500 ${0.95 * mm}px ${SANS}`;
  ctx.fillText('21', 0, 4.1 * mm);
  ctx.font = `500 ${0.85 * mm}px ${SANS}`;
  spaced(ctx, 0.08 * mm);
  ctx.fillText('KING DIVER', 0, 5.3 * mm);
  spaced(ctx, 0);
  ctx.font = `${1.0 * mm}px ${SANS}`;
  ctx.fillText('★ ★ ★', 0, 7.0 * mm);
  ctx.font = `500 ${0.38 * mm}px ${SANS}`;
  ctx.fillText('JAPAN', -2.5 * mm, 12.5 * mm);
  window(ctx, mm, KING.day, DAYS[date.getDay()].slice(0, 3), String(date.getDate() % 10 || 1));
  window(ctx, mm, KING.date, String(date.getDate()));
  return finish(c, an);
}

/** King Diver: anillo interno oscuro con marcas blancas y 15-30-45 (lo mueve la corona de las 4). */
export function makeKingRingTexture(innerR: number, outerR: number, an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / outerR;
  ctx.translate(R, R);
  const g = ctx.createRadialGradient(0, 0, innerR * mm, 0, 0, outerR * mm);
  g.addColorStop(0, '#1d2230');
  g.addColorStop(1, '#2a3040');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, outerR * mm, 0, TAU);
  ctx.fill();
  const mid = (innerR + outerR) / 2;
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    const five = m % 5 === 0;
    if (five) {
      ctx.fillStyle = LUME;
      ctx.fillRect(-0.32 * mm, -(outerR - 0.5) * mm, 0.64 * mm, 2.1 * mm);
    } else {
      ctx.fillStyle = 'rgba(230,230,222,0.7)';
      ctx.fillRect(-0.05 * mm, -(outerR - 0.45) * mm, 0.1 * mm, 0.55 * mm);
    }
    ctx.restore();
  }
  // Doble marca a las 12 y números 15 · 30 · 45
  ctx.save();
  ctx.fillStyle = LUME;
  for (const s of [-1, 1]) ctx.fillRect((s * 0.65 - 0.3) * mm, -(outerR - 0.5) * mm, 0.6 * mm, 2.1 * mm);
  ctx.restore();
  for (const [n, a] of [['15', 90], ['30', 180], ['45', 270]] as const) {
    ctx.save();
    ctx.rotate((a * Math.PI) / 180);
    ctx.translate(0, -(mid - 0.05) * mm);
    ctx.fillStyle = '#ecebe4';
    ctx.font = `700 ${1.45 * mm}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(n, 0, 0);
    ctx.restore();
  }
  void innerR;
  return finish(c, an);
}

/** Tapa del King Diver: torneado y la leyenda grabada de la foto. */
export function makeKingBackTexture(an: number, size = 1536): { map: Texture; bump: Texture } {
  return makeBack(an, size, {
    arc: '40M WATER PROOF : STAINLESS STEEL : ANTISHOCK',
    center: ['2AA', '21 JEWELS', 'ORIENT', 'KING DIVER'],
    serial: '★★★ 0104904P',
  });
}
export function makeWorldBackTexture(an: number, size = 1536): { map: Texture; bump: Texture } {
  return makeBack(an, size, {
    arc: 'WATER RESISTANT : STAINLESS STEEL : ANTISHOCK',
    center: ['AUTOMATIC', '21 JEWELS', 'ORIENT', 'WORLD DIVER'],
    serial: '★★★ A CONFIRMAR',
  });
}
function makeBack(an: number, size: number, t: { arc: string; center: string[]; serial: string }): { map: Texture; bump: Texture } {
  const [c, ctx] = canvas(size);
  const [cb, b] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#d6dadf';
  ctx.fillRect(0, 0, size, size);
  b.fillStyle = '#c0c0c0';
  b.fillRect(0, 0, size, size);
  for (const g of [ctx, b]) g.translate(R, R);
  paintTurned(ctx, R, false, 2104);
  paintLobes(ctx, R, 2, 0.55);
  for (const [g, color] of [[ctx, '#363b43'], [b, '#101010']] as const) {
    arcText(g, t.arc, R * 0.74, 0, `600 ${R * 0.07}px ${SANS}`, color, R * 0.006);
    g.strokeStyle = color;
    g.lineWidth = R * 0.01;
    g.beginPath();
    g.arc(0, 0, R * 0.63, 0, TAU);
    g.stroke();
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `600 ${R * 0.11}px ${SANS}`;
    g.fillText(t.center[0], 0, -R * 0.4);
    g.font = `600 ${R * 0.075}px ${SANS}`;
    g.fillText(t.center[1], 0, -R * 0.27);
    g.font = `700 ${R * 0.1}px ${SERIF}`;
    g.fillText(t.center[2], 0, R * 0.02);
    g.font = `700 ${R * 0.12}px ${SERIF}`;
    g.fillText(t.center[3], 0, R * 0.25);
    g.font = `500 ${R * 0.085}px ${SANS}`;
    g.fillText(t.serial, 0, R * 0.46);
  }
  return { map: finish(c, an), bump: finish(cb, an, false) };
}

/** Cepillado radial de la cara superior de la caja. */
export function makeOrientCaseTopTexture(an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  ctx.fillStyle = '#d8dce1';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);
  paintTurned(ctx, size / 2, true, 88);
  paintLobes(ctx, size / 2, 4, 0.3);
  return finish(c, an);
}

/** Corona: torneada, con el escudo dibujado al centro. */
export function makeOrientCrownTexture(an: number): Texture {
  const [c, ctx] = canvas(512);
  ctx.fillStyle = '#d9dde2';
  ctx.fillRect(0, 0, 512, 512);
  ctx.translate(256, 256);
  paintTurned(ctx, 256, false, 7);
  ctx.strokeStyle = '#4a5058';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-70, -70);
  ctx.lineTo(70, -70);
  ctx.lineTo(70, 40);
  ctx.quadraticCurveTo(70, 100, 0, 120);
  ctx.quadraticCurveTo(-70, 100, -70, 40);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -5, 30, 42, 0, 0, TAU);
  ctx.stroke();
  return finish(c, an);
}

/* ------------------------------ World Diver ------------------------------ */

const CITIES = [
  'TOKYO', 'MELBOURNE', 'WELLINGTON', 'AUCKLAND', 'FIJI', 'HAWAII', 'TAHITI', 'LOS ANGELES', 'DENVER', 'CHICAGO', 'MEXICO D.F.', 'NEW YORK',
  'R. JANEIRO', 'S. PAULO', 'B. AIRES', 'CARACAS', 'AZORES', 'ICELAND', 'G.M.T.', 'PARIS', 'MADRID', 'ROME', 'MOROCCO', 'BEIRUT',
  'KUWAIT', 'BAGHDAD', 'BAHRAIN', 'KABUL', 'KARACHI', 'DACCA', 'BOMBAY', 'BANGKOK', 'RANGOON', 'TAIPEI', 'HONGKONG', 'SYDNEY',
];

/** World Diver: esfera negra con las 36 ciudades en dos coronas, escudo, «21 JEWELS WORLD DIVER» y ventanas. */
export function makeWorldDialTexture(date: Date, an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / WORLD.dialR;
  ctx.translate(R, R);
  sunburst(ctx, R, ['#23252a', '#0a0b0d'], 6802);
  ctx.strokeStyle = 'rgba(210,214,218,0.35)';
  ctx.lineWidth = 0.06 * mm;
  ctx.beginPath();
  ctx.arc(0, 0, 13.9 * mm, 0, TAU);
  ctx.stroke();
  CITIES.forEach((name, i) => {
    const a = (i / CITIES.length) * TAU;
    arcText(ctx, name, (i % 2 ? 8.5 : 10.0) * mm, a, `600 ${0.56 * mm}px ${SANS}`, '#e4e5e0', 0.06 * mm);
  });
  crest(ctx, 0, -5.7 * mm, 1.1 * mm, '#d6d6d0');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ecebe4';
  ctx.font = `700 ${1.15 * mm}px ${SERIF}`;
  spaced(ctx, 0.04 * mm);
  ctx.fillText('ORIENT', 0, -3.8 * mm);
  ctx.font = `${0.95 * mm}px ${SANS}`;
  ctx.fillText('★ ★ ★', 0, 4.3 * mm);
  ctx.font = `500 ${0.55 * mm}px ${SANS}`;
  spaced(ctx, 0.06 * mm);
  ctx.fillText('21 JEWELS', 0, 5.5 * mm);
  ctx.font = `600 ${0.85 * mm}px ${SANS}`;
  spaced(ctx, 0.06 * mm);
  ctx.fillText('WORLD DIVER', 0, 6.7 * mm);
  spaced(ctx, 0);
  window(ctx, mm, WORLD.day, DAYS[date.getDay()]);
  window(ctx, mm, WORLD.date, String(date.getDate()));
  return finish(c, an);
}

/** World Diver: anillo de 24 horas con números blancos y marcas luminosas. */
export function makeWorldRingTexture(outerR: number, an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / outerR;
  ctx.translate(R, R);
  ctx.fillStyle = '#1a1e27';
  ctx.beginPath();
  ctx.arc(0, 0, outerR * mm, 0, TAU);
  ctx.fill();
  for (let n = 1; n <= 24; n++) {
    const a = ((n * 15 - 7.5) * Math.PI) / 180;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -(outerR - 1.2) * mm);
    ctx.fillStyle = n % 3 === 0 ? '#f1f1ea' : '#b9bdc6';
    ctx.font = `700 ${1.25 * mm}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), 0, 0);
    ctx.restore();
  }
  for (let k = 0; k < 24; k++) {
    ctx.save();
    ctx.rotate((k * 15 * Math.PI) / 180);
    ctx.fillStyle = LUME;
    const w = (k === 0 ? 0.5 : 0.34) * mm;
    ctx.fillRect(-w / 2, -(outerR - 0.15) * mm, w, 1.7 * mm);
    if (k === 0) ctx.fillRect(0.45 * mm, -(outerR - 0.15) * mm, 0.34 * mm, 1.7 * mm);
    ctx.restore();
  }
  return finish(c, an);
}
