import type { Texture } from 'three';
import { arcText, canvas, finish } from '../textures';

/**
 * Texturas del Citizen Chronograph Tonneau, dibujadas en canvas según las fotos de la pieza.
 * La esfera cubre el rectángulo [-DIAL_A, DIAL_A] × [-DIAL_B, DIAL_B] mm; la tapa es circular.
 */

const SANS = '"Helvetica Neue", Arial, sans-serif';
const SERIF = '"Bodoni Moda", Georgia, serif';
const TAU = Math.PI * 2;
const GOLD = '#d9aa55';
const GOLD_DARK = '#8f6a28';

export const DIAL_A = 17.2;
export const DIAL_B = 17.2;
/** Subesferas y ventanas (mm desde el centro de la esfera). */
export const CZ = {
  ul: { x: -6.8, y: 6.2, r: 4.6 },
  low: { x: -0.7, y: -6.0, r: 3.8 },
  day: { x: 8.2, y: 0.6 },
  date: { x: 3.9, y: -6.7, w: 2.9, h: 2.1 },
} as const;
/** Superelipse de la esfera: semiejes y exponente. */
export const TONNEAU_N = 3.4;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Ángulo (rad, antihorario desde las 3) de la aguja del día: lunes arriba, domingo abajo. */
export const dayPointerAngle = (day: number) => ((60 - (((day + 6) % 7) * 110) / 6) * Math.PI) / 180;

/** Esfera gris grafito multicapa con banda negra, números dorados 05-20, subesferas, días y fechador. */
export function makeCitizenDialTexture(date: Date, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const mm = size / (2 * DIAL_A);
  const X = (x: number) => size / 2 + x * mm;
  const Y = (y: number) => size / 2 - y * mm;
  const super2 = (cx: number, cy: number, a: number, b: number) => {
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * TAU;
      const co = Math.cos(t);
      const si = Math.sin(t);
      const x = cx + a * Math.sign(co) * Math.abs(co) ** (2 / TONNEAU_N);
      const y = cy + b * Math.sign(si) * Math.abs(si) ** (2 / TONNEAU_N);
      if (i === 0) ctx.moveTo(X(x), Y(y));
      else ctx.lineTo(X(x), Y(y));
    }
    ctx.closePath();
  };

  // Fondo negro y panel grafito desplazado a la izquierda: la banda negra queda ancha a la derecha
  ctx.fillStyle = '#121316';
  ctx.fillRect(0, 0, size, size);
  super2(-1.3, 0, 15.0, 16.1);
  const g = ctx.createRadialGradient(X(-3), Y(3), 20, X(0), Y(0), 17 * mm);
  g.addColorStop(0, '#5c5e61');
  g.addColorStop(0.6, '#47494c');
  g.addColorStop(1, '#313336');
  ctx.fillStyle = g;
  ctx.fill();
  const rand = rng(51);
  ctx.save();
  super2(-1.3, 0, 15.0, 16.1);
  ctx.clip();
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(rand() * size, 0, 1 + rand() * 2, size);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(217,170,85,0.55)';
  ctx.lineWidth = 0.1 * mm;
  super2(-1.3, 0, 15.0, 16.1);
  ctx.stroke();

  // Pista de minutos en la banda negra (derecha) y arriba/abajo del panel
  for (let m = 0; m < 80; m++) {
    const t = (m / 80) * TAU;
    const co = Math.cos(t);
    const si = Math.sin(t);
    const rx = 15.8;
    const ry = 16.6;
    const x = rx * Math.sign(co) * Math.abs(co) ** (2 / TONNEAU_N) - 0.5;
    const y = ry * Math.sign(si) * Math.abs(si) ** (2 / TONNEAU_N);
    if (x < 0.5 && Math.abs(y) < 15.5) continue;
    ctx.save();
    ctx.translate(X(x), Y(y));
    ctx.rotate(-t + Math.PI / 2);
    ctx.fillStyle = m % 5 === 0 ? GOLD : 'rgba(217,170,85,0.7)';
    ctx.fillRect(-0.04 * mm, -0.3 * mm, 0.08 * mm, 0.6 * mm);
    ctx.restore();
  }

  // Números 05, 10, 15 y 20 dorados sobre bloques negros, a la derecha
  const nums: [string, number, number, number][] = [
    ['05', 8.2, 12.9, 0.62],
    ['10', 13.2, 7.4, 0.2],
    ['15', 14.6, -0.7, 0],
    ['20', 13.4, -8.0, -0.2],
  ];
  for (const [t, x, y, rot] of nums) {
    ctx.save();
    ctx.translate(X(x), Y(y));
    ctx.rotate(rot);
    ctx.fillStyle = '#0d0e10';
    ctx.fillRect(-1.5 * mm, -1.15 * mm, 3.0 * mm, 2.3 * mm);
    ctx.font = `800 ${1.7 * mm}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = GOLD;
    ctx.fillText(t, 0, 0.05 * mm);
    ctx.restore();
  }

  // Marcas doradas: triángulo a las 12 y barras en la izquierda y abajo
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(X(-1.3), Y(15.3));
  ctx.lineTo(X(1.3), Y(15.3));
  ctx.lineTo(X(0), Y(13.2));
  ctx.closePath();
  ctx.fill();
  const bar = (x: number, y: number, ang: number, l = 2.8, w = 0.9) => {
    ctx.save();
    ctx.translate(X(x), Y(y));
    ctx.rotate(-ang);
    const bg = ctx.createLinearGradient(-w / 2 * mm, 0, w / 2 * mm, 0);
    bg.addColorStop(0, GOLD_DARK);
    bg.addColorStop(0.5, '#f0cf86');
    bg.addColorStop(1, GOLD_DARK);
    ctx.fillStyle = bg;
    ctx.fillRect((-w / 2) * mm, (-l / 2) * mm, w * mm, l * mm);
    ctx.restore();
  };
  bar(-12.9, 4.2, Math.PI / 2 - 0.1);
  bar(-13.2, -3.4, Math.PI / 2 + 0.2);
  bar(-10.4, -11.0, 2.2);
  bar(-0.8, -13.4, 0);
  bar(7.6, -11.2, 0.45);
  bar(-9.6, 11.8, -0.62);
  bar(-3.8, 14.4, -0.25);
  bar(9.8, 12.4, 0.55);

  const ring = (cx: number, cy: number, r0: number, r1: number) => {
    const rg = ctx.createRadialGradient(X(cx - r1 * 0.3), Y(cy + r1 * 0.3), r0 * mm * 0.5, X(cx), Y(cy), r1 * mm);
    rg.addColorStop(0, '#f2d48c');
    rg.addColorStop(1, '#b98a37');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(X(cx), Y(cy), r1 * mm, 0, TAU);
    ctx.arc(X(cx), Y(cy), r0 * mm, 0, TAU, true);
    ctx.fill();
  };
  const dialFace = (cx: number, cy: number, r: number) => {
    ctx.fillStyle = '#17181b';
    ctx.beginPath();
    ctx.arc(X(cx), Y(cy), r * mm, 0, TAU);
    ctx.fill();
    for (let k = r * 0.1; k < r; k += r * 0.045) {
      ctx.strokeStyle = `rgba(255,255,255,${0.03 + 0.04 * Math.abs(Math.sin(k * 3))})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(X(cx), Y(cy), k * mm, 0, TAU);
      ctx.stroke();
    }
  };
  const scale = (cx: number, cy: number, r: number, labels: string[]) => {
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU;
      const l = i % 5 === 0 ? 0.5 : 0.28;
      ctx.strokeStyle = '#e9eaec';
      ctx.lineWidth = i % 5 === 0 ? 0.07 * mm : 0.04 * mm;
      ctx.beginPath();
      ctx.moveTo(X(cx + Math.sin(a) * (r - l)), Y(cy + Math.cos(a) * (r - l)));
      ctx.lineTo(X(cx + Math.sin(a) * r), Y(cy + Math.cos(a) * r));
      ctx.stroke();
    }
    ctx.fillStyle = '#eceef0';
    ctx.font = `600 ${0.78 * mm}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    labels.forEach((t, i) => {
      const a = (i / labels.length) * TAU;
      ctx.fillText(t, X(cx + Math.sin(a) * (r - 1.15)), Y(cy + Math.cos(a) * (r - 1.15)));
    });
  };
  // Subesfera superior izquierda y la inferior, con aros dorados gruesos
  ring(CZ.ul.x, CZ.ul.y, CZ.ul.r, CZ.ul.r + 0.95);
  dialFace(CZ.ul.x, CZ.ul.y, CZ.ul.r);
  scale(CZ.ul.x, CZ.ul.y, CZ.ul.r - 0.2, ['60', '10', '20', '30', '40', '50']);
  ring(CZ.low.x, CZ.low.y, CZ.low.r, CZ.low.r + 0.85);
  dialFace(CZ.low.x, CZ.low.y, CZ.low.r);
  scale(CZ.low.x, CZ.low.y, CZ.low.r - 0.2, ['60', '10', '20', '30', '40', '50']);

  // Indicador de días: arco dorado a la derecha y MON a SUN apilados
  ctx.fillStyle = '#17181b';
  ctx.beginPath();
  ctx.arc(X(CZ.day.x), Y(CZ.day.y), 5.0 * mm, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.lineTo(X(CZ.day.x + 0.2), Y(CZ.day.y));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d8a850';
  ctx.lineWidth = 0.6 * mm;
  ctx.beginPath();
  ctx.arc(X(CZ.day.x), Y(CZ.day.y), 5.3 * mm, -Math.PI * 0.58, Math.PI * 0.58);
  ctx.stroke();
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  days.forEach((d, i) => {
    const a = ((60 - (i * 110) / 6) * Math.PI) / 180;
    ctx.save();
    ctx.translate(X(CZ.day.x + Math.cos(a) * 3.9), Y(CZ.day.y + Math.sin(a) * 3.9));
    ctx.rotate(-a);
    ctx.font = `700 ${0.72 * mm}px ${SANS}`;
    ctx.fillStyle = d === 'SUN' ? '#e07a45' : '#eef0f2';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(d, 0.8 * mm, 0);
    ctx.restore();
  });
  // Cubo dorado en «C» en el pivote de la aguja de días
  ring(CZ.day.x - 1.0, CZ.day.y, 0.55, 1.15);

  // Fechador con marco dorado
  const w = CZ.date;
  ctx.fillStyle = '#d8a850';
  ctx.fillRect(X(w.x - w.w / 2 - 0.35), Y(w.y + w.h / 2 + 0.35), (w.w + 0.7) * mm, (w.h + 0.7) * mm);
  ctx.fillStyle = '#ecece8';
  ctx.fillRect(X(w.x - w.w / 2), Y(w.y + w.h / 2), w.w * mm, w.h * mm);
  ctx.fillStyle = '#14151a';
  ctx.font = `700 ${1.35 * mm}px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(date.getDate()), X(w.x), Y(w.y) + 0.04 * mm);

  // Firma y leyendas
  ctx.fillStyle = GOLD;
  ctx.font = `700 ${1.55 * mm}px ${SERIF}`;
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${0.06 * mm}px`;
  ctx.fillText('CITIZEN', X(5.2), Y(10.4));
  ctx.font = `600 ${0.78 * mm}px ${SANS}`;
  ctx.fillStyle = '#e8eaed';
  ctx.textAlign = 'left';
  ctx.fillText('CHRONOGRAPH', X(-13.6), Y(-0.1));
  ctx.fillStyle = GOLD;
  ctx.font = `600 ${0.7 * mm}px ${SANS}`;
  ctx.fillText('W.R. 10 bar', X(-13.6), Y(-1.2));
  ctx.fillStyle = 'rgba(230,232,236,0.6)';
  ctx.font = `500 ${0.42 * mm}px ${SANS}`;
  ctx.fillText('JAPAN MOVT', X(-13.0), Y(-12.7));
  return finish(c, maxAnisotropy);
}

/** Tapa trasera de acero cepillado con leyendas perimetrales de Citizen. */
export function makeCitizenCaseBackTexture(maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  const rand = rng(8);
  for (let r = R * 0.03; r < R; r += R * 0.007) {
    ctx.strokeStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '100,106,116'},${0.06 + rand() * 0.07})`;
    ctx.lineWidth = R * 0.004;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  const ink = '#454a52';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.font = `700 ${R * 0.14}px ${SERIF}`;
  ctx.fillText('CITIZEN', 0, -R * 0.3);
  ctx.font = `600 ${R * 0.065}px ${SANS}`;
  ctx.fillText('WATER RESIST 10 BAR', 0, -R * 0.08);
  ctx.fillText('STAINLESS STEEL', 0, R * 0.08);
  ctx.fillText('JAPAN MOVT · CAL. 0510', 0, R * 0.24);
  arcText(ctx, 'CITIZEN WATCH CO., LTD. · MADE IN JAPAN', R * 0.84, Math.PI, `600 ${R * 0.055}px ${SANS}`, ink, R * 0.01);
  return finish(c, maxAnisotropy);
}
