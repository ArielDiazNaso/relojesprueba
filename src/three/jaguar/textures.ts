import type { Texture } from 'three';
import { arcText, canvas, finish } from '../textures';
import { board, rng, spaced, TAU, type Ctx } from '../parts/kit';
import { paintLobes, paintTurned } from '../parts/kitTextures';

/**
 * Texturas del Jaguar J628 Dual Time, dibujadas según las fotos de la pieza. Las circulares usan mapeo
 * plano: el lienzo cubre el diámetro exterior, con el centro en el medio e Y hacia abajo.
 */

const SANS = '"Helvetica Neue", Arial, sans-serif';
const SERIF = '"Bodoni Moda", Georgia, serif';

/** Medidas de la esfera en mm. La ventana del segundo huso es un arco centrado en el eje de las agujas. */
export const JG = {
  dialR: 13.9,
  date: { x: 9.2, y: 0, w: 2.3, h: 2.0 },
  dual: { r0: 4.3, r1: 6.3, half: 0.66 },
} as const;

/** Cabeza del felino mirando a la izquierda, como en el estuche y la tapa. Centrada, ancho ≈ 2. */
export function felinePath(ctx: Ctx, s: number) {
  const P = (x: number, y: number): [number, number] => [x * s, y * s];
  ctx.beginPath();
  ctx.moveTo(...P(-0.06, -0.96));
  ctx.lineTo(...P(0.04, -0.6));
  ctx.bezierCurveTo(...P(0.5, -0.48), ...P(0.86, -0.22), ...P(1.02, 0.2));
  ctx.quadraticCurveTo(...P(1.08, 0.36), ...P(0.94, 0.5));
  ctx.lineTo(...P(0.34, 0.98));
  ctx.quadraticCurveTo(...P(0.1, 1.06), ...P(0.02, 0.88));
  ctx.bezierCurveTo(...P(-0.1, 0.62), ...P(0.02, 0.4), ...P(-0.14, 0.2));
  ctx.bezierCurveTo(...P(-0.32, 0.02), ...P(-0.5, 0.16), ...P(-0.88, 0.2));
  ctx.lineTo(...P(-0.82, -0.02));
  ctx.lineTo(...P(-0.62, -0.06));
  ctx.lineTo(...P(-0.66, -0.2));
  ctx.lineTo(...P(-0.84, -0.14));
  ctx.lineTo(...P(-0.96, -0.3));
  ctx.lineTo(...P(-0.9, -0.5));
  ctx.quadraticCurveTo(...P(-0.66, -0.62), ...P(-0.46, -0.76));
  ctx.lineTo(...P(-0.18, -0.72));
  ctx.closePath();
}
function drawFeline(ctx: Ctx, s: number, lw: number) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = lw;
  felinePath(ctx, s);
  ctx.stroke();
  // Ojo y arranque de la mandíbula
  ctx.beginPath();
  ctx.moveTo(-0.46 * s, -0.5 * s);
  ctx.lineTo(-0.26 * s, -0.46 * s);
  ctx.lineTo(-0.38 * s, -0.36 * s);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.08 * s, -0.56 * s);
  ctx.quadraticCurveTo(0.12 * s, -0.2 * s, -0.12 * s, 0.1 * s);
  ctx.stroke();
}

/** Felino y "JAGUAR" aplicados a las 12 (1 unidad = 1 mm). */
export const drawJaguarLogo = (ctx: Ctx, color: string) => {
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.save();
  ctx.translate(-0.1, -0.85);
  drawFeline(ctx, 1.05, 0.17);
  ctx.restore();
  ctx.font = `700 1.5px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JAGUAR', 0, 1.15, 5.6);
};

/** Negro con trama de pirámides chicas, minutero, panel liso del segundo huso y leyendas. */
export function makeJaguarDialTexture(an: number, size = 2048): { map: Texture; bump: Texture } {
  const [c, ctx] = canvas(size);
  const [cb, b] = canvas(size);
  const R = size / 2;
  const mm = R / JG.dialR;
  for (const g of [ctx, b]) g.translate(R, R);
  const p = 0.52 * mm;
  const faces = ['#4a4d54', '#25272c', '#0c0d10', '#2f3238'];
  const relief = ['#c8c8c8', '#909090', '#3c3c3c', '#909090'];
  for (let y = -R; y < R; y += p) {
    for (let x = -R; x < R; x += p) {
      const q: [number, number][] = [[x, y], [x + p, y], [x + p, y + p], [x, y + p]];
      for (let i = 0; i < 4; i++) {
        for (const [g, f] of [[ctx, faces], [b, relief]] as const) {
          g.fillStyle = f[i];
          g.beginPath();
          g.moveTo(...q[i]);
          g.lineTo(...q[(i + 1) % 4]);
          g.lineTo(x + p / 2, y + p / 2);
          g.fill();
        }
      }
    }
  }
  // Panel liso en abanico alrededor de la ventana
  for (const [g, fill] of [[ctx, '#0d0e11'], [b, '#707070']] as const) {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(0, 0, 7.5 * mm, Math.PI / 2 - 1.0, Math.PI / 2 + 1.0);
    g.arc(0, 0, 3.3 * mm, Math.PI / 2 + 1.0, Math.PI / 2 - 1.0, true);
    g.closePath();
    g.fill();
  }
  ctx.strokeStyle = 'rgba(200,205,212,0.3)';
  ctx.lineWidth = 0.05 * mm;
  ctx.stroke();

  for (let m = 0; m < 60; m++) {
    if (m % 5 === 0) continue;
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    ctx.fillStyle = '#e9ecef';
    ctx.fillRect(-0.06 * mm, -13.6 * mm, 0.12 * mm, 0.62 * mm);
    ctx.restore();
  }
  ctx.fillStyle = '#eceff2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${0.86 * mm}px ${SANS}`;
  spaced(ctx, 0.07 * mm);
  ctx.fillText('DUAL TIME', 0, 2.65 * mm);
  spaced(ctx, 0);
  // Se leen de izquierda a derecha en el borde inferior
  const small = `600 ${0.62 * mm}px ${SANS}`;
  ctx.font = small;
  for (const [t, a] of [['SWISS', 0.235], ['MADE', -0.235]] as const) {
    ctx.save();
    ctx.rotate(a);
    ctx.fillText(t, 0, 13.25 * mm);
    ctx.restore();
  }
  return { map: finish(c, an), bump: finish(cb, an, false) };
}

/** Realce minutero perimetral: 05 a 60 con rayitas, legible desde el centro. */
export function makeJaguarFlangeTexture(outerR: number, an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const mm = size / 2 / outerR;
  ctx.translate(size / 2, size / 2);
  ctx.fillStyle = '#14161b';
  ctx.fillRect(-size, -size, size * 2, size * 2);
  for (let m = 1; m <= 60; m++) {
    const a = (m / 60) * TAU;
    if (m % 5 === 0) {
      const low = m > 15 && m < 45;
      ctx.save();
      ctx.rotate(a + (low ? Math.PI : 0));
      ctx.fillStyle = '#d5dae1';
      ctx.font = `600 ${1.18 * mm}px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(m).padStart(2, '0'), 0, (low ? 1 : -1) * (outerR - 1.0) * mm);
      ctx.restore();
    } else {
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = '#c3c9d1';
      ctx.fillRect(-0.06 * mm, -(outerR - 0.5) * mm, 0.12 * mm, 0.95 * mm);
      ctx.restore();
    }
  }
  return finish(c, an);
}

/** Disco de 24 horas del segundo huso: pares con número, impares con punto. Se lee abajo, a las 6. */
export function makeDualDiscTexture(r: number, an: number): Texture {
  const [c, ctx] = canvas(1024);
  const mm = 512 / r;
  ctx.translate(512, 512);
  ctx.fillStyle = '#f4f5f6';
  ctx.beginPath();
  ctx.arc(0, 0, 512, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#15171b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${1.35 * mm}px ${SANS}`;
  const rr = (JG.dual.r0 + JG.dual.r1) / 2;
  for (let h = 1; h <= 24; h++) {
    ctx.save();
    // Antihorario hacia adelante: en la ventana inferior las horas crecen de izquierda a derecha
    ctx.rotate(-(h / 24) * TAU);
    if (h % 2 === 0) ctx.fillText(String(h), 0, rr * mm);
    else {
      ctx.beginPath();
      ctx.arc(0, rr * mm, 0.2 * mm, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  return finish(c, an);
}

export function makeDateTexture(date: Date, an: number): Texture {
  const [c, ctx] = board(276, 240);
  ctx.fillStyle = '#f5f6f7';
  ctx.fillRect(0, 0, 276, 240);
  ctx.fillStyle = '#14161a';
  ctx.font = `600 190px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(date.getDate()), 138, 130);
  return finish(c, an);
}

/** Tapa trasera: aro con las leyendas y plato central arenado con el felino y la firma en pulido. */
export function makeJaguarBackTexture(an: number, size = 1536): { map: Texture; rough: Texture } {
  const [c, ctx] = canvas(size);
  const [cr, r] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#eceff2';
  ctx.fillRect(0, 0, size, size);
  r.fillStyle = '#707070';
  r.fillRect(0, 0, size, size);
  for (const g of [ctx, r]) g.translate(R, R);
  paintTurned(ctx, R, false, 628);
  paintLobes(ctx, R, 2, 0.2);
  const ink = '#4a4f57';
  for (const [k, w] of [[0.94, 0.006], [0.6, 0.012]] as const) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = R * w;
    ctx.beginPath();
    ctx.arc(0, 0, R * k, 0, TAU);
    ctx.stroke();
  }
  const font = `600 ${R * 0.105}px ${SANS}`;
  for (const [t, a] of [['SWISS MADE', -1.5], ['J628', -0.42], ['WATER RESISTANT', 0.62], ['50M', 1.75], ['STAINLESS STEEL', Math.PI * 0.98]] as const) {
    arcText(ctx, t, R * 0.77, a, font, ink, R * 0.016);
  }
  // Centro arenado
  ctx.fillStyle = '#d3d7dc';
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.59, 0, TAU);
  ctx.fill();
  r.fillStyle = '#ffffff';
  r.beginPath();
  r.arc(0, 0, R * 0.59, 0, TAU);
  r.fill();
  const rand = rng(50);
  for (let i = 0; i < 9000; i++) {
    const a = rand() * TAU;
    const d = Math.sqrt(rand()) * R * 0.585;
    ctx.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(90,95,104,0.22)';
    ctx.fillRect(Math.cos(a) * d, Math.sin(a) * d, 2, 2);
  }
  for (const [g, color] of [[ctx, '#565c65'], [r, '#303030']] as const) {
    g.strokeStyle = g.fillStyle = color;
    g.save();
    g.translate(0, -R * 0.16);
    drawFeline(g, R * 0.24, R * 0.02);
    g.restore();
    g.font = `700 ${R * 0.22}px ${SERIF}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('JAGUAR', 0, R * 0.26, R * 0.94);
  }
  return { map: finish(c, an), rough: finish(cr, an, false) };
}

/** Tapa de la corona: fondo claro esmaltado con el felino en trazo. */
export function makeJaguarCrownTexture(an: number): Texture {
  const [c, ctx] = canvas(512);
  ctx.fillStyle = '#efeee7';
  ctx.fillRect(0, 0, 512, 512);
  ctx.translate(256, 262);
  ctx.strokeStyle = '#4c4f54';
  drawFeline(ctx, 158, 11);
  return finish(c, an);
}

/** Cuero negro con grabado cocodrilo y pespunte blanco. U = ancho, V = largo (se repite). */
export function makeJaguarLeatherTexture(an: number): { map: Texture; bump: Texture } {
  const [W, H] = [512, 768];
  const [c, ctx] = board(W, H);
  const [cb, b] = board(W, H);
  const rand = rng(1942);
  ctx.fillStyle = '#0a0b0d';
  ctx.fillRect(0, 0, W, H);
  b.fillStyle = '#303030';
  b.fillRect(0, 0, W, H);
  const scale = (x: number, y: number, w: number, h: number) => {
    const t = 26 + rand() * 12;
    const r = Math.min(w, h) * 0.3;
    for (const [g, f] of [[ctx, `rgb(${t},${t + 1},${t + 5})`], [b, '#c4c4c4']] as const) {
      g.fillStyle = f;
      g.beginPath();
      g.roundRect(x + 2.5, y + 2.5, w - 5, h - 5, r);
      g.fill();
    }
    const hl = ctx.createLinearGradient(0, y, 0, y + h);
    hl.addColorStop(0, 'rgba(190,200,220,0.16)');
    hl.addColorStop(0.5, 'rgba(190,200,220,0)');
    ctx.fillStyle = hl;
    ctx.beginPath();
    ctx.roundRect(x + 2.5, y + 2.5, w - 5, h - 5, r);
    ctx.fill();
  };
  const rows = 7;
  for (let i = 0; i < rows; i++) {
    scale(W * 0.24, (i * H) / rows, W * 0.27, H / rows);
    scale(W * 0.51, (i * H) / rows, W * 0.25, H / rows);
  }
  for (const x of [0.09, 0.165, 0.76, 0.835]) for (let i = 0; i < 14; i++) scale(W * x, (i * H) / 14, W * 0.075, H / 14);
  stitches(ctx, b, W, H, 48, 0.055);
  return { map: finish(c, an, true, true), bump: finish(cb, an, false, true) };
}

function stitches(ctx: Ctx, b: Ctx, W: number, H: number, every: number, u: number) {
  for (const x of [W * u, W * (1 - u)]) {
    for (let y = 0; y < H; y += every) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(x - 5, y + every * 0.12, 11, every * 0.74);
      ctx.fillStyle = '#f0ece0';
      ctx.fillRect(x - 4, y + every * 0.16, 8, every * 0.64);
      b.fillStyle = '#ffffff';
      b.fillRect(x - 4, y + every * 0.16, 8, every * 0.64);
    }
  }
}

/** Reverso de cuero natural con las marcas en bajorrelieve que se ven en las fotos. */
export function makeJaguarLiningTexture(side: 'firma' | 'artesanal', an: number): { map: Texture; bump: Texture } {
  const [W, H] = [512, 1536];
  const [c, ctx] = board(W, H);
  const [cb, b] = board(W, H);
  ctx.fillStyle = '#c3a57f';
  ctx.fillRect(0, 0, W, H);
  b.fillStyle = '#b0b0b0';
  b.fillRect(0, 0, W, H);
  const rand = rng(22);
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = rand() < 0.5 ? `rgba(245,225,195,${0.06 + rand() * 0.14})` : `rgba(100,72,44,${0.05 + rand() * 0.14})`;
    ctx.fillRect(rand() * W, rand() * H, 1 + rand() * 3, 1 + rand() * 2);
  }
  stitches(ctx, b, W, H, 40, 0.07);
  // Espejado en U: se lee derecho mirando la cara que apoya en la muñeca
  for (const [g, color] of [[ctx, '#6f5334'], [b, '#202020']] as const) {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = g.strokeStyle = color;
    const write = (t: string, v: number, off: number, font: string) => {
      g.save();
      g.translate(W / 2, H * (1 - v));
      g.scale(-1, 1);
      g.rotate(-Math.PI / 2);
      g.font = font;
      g.fillText(t, 0, off);
      g.restore();
    };
    if (side === 'firma') {
      write('PIERO MAGLI 1942', 0.45, -78, `600 60px ${SANS}`);
      write('Croc Calf', 0.45, 10, `italic 500 88px ${SERIF}`);
      write('· SPAIN ·', 0.45, 92, `600 48px ${SANS}`);
    } else write('Handcrafted', 0.48, 0, `italic 500 116px ${SERIF}`);
    // Escudo "22 · Quality 100%"
    g.save();
    g.translate(W / 2, H * 0.89);
    g.scale(-1, 1);
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(-92, -78);
    g.lineTo(92, -78);
    g.quadraticCurveTo(96, 40, 0, 92);
    g.quadraticCurveTo(-96, 40, -92, -78);
    g.stroke();
    g.font = `700 70px ${SANS}`;
    g.fillText('22', 0, -34);
    g.font = `500 32px ${SANS}`;
    g.fillText('Quality', 0, 20);
    g.font = `500 24px ${SANS}`;
    g.fillText('100%', 0, 52);
    g.restore();
  }
  return { map: finish(c, an), bump: finish(cb, an, false) };
}
