import type { Texture } from 'three';
import { arcText, canvas, finish } from '../textures';
import { rng, spaced, TAU, type Ctx } from '../parts/kit';
import { paintLobes, paintTurned } from '../parts/kitTextures';

/**
 * Texturas del Diesel DZ-4412, dibujadas según las fotos de la pieza. Las circulares usan mapeo plano:
 * el lienzo cubre el diámetro exterior, con el centro en el medio e Y hacia abajo.
 */

const SANS = '"Arial Black", "Helvetica Neue", Arial, sans-serif';
const SANS_N = '"Helvetica Neue", Arial, sans-serif';

/** Medidas de la esfera en mm desde el centro. */
export const DZ = {
  dialR: 15.4,
  chapterR: 12.7,
  sub: { h24: { x: 0, y: 5.5, r: 3.5 }, sec: { x: 0, y: -5.5, r: 3.5 }, min: { x: -6.5, y: 0, r: 2.2 } },
  date: { x: 8.7, y: -1.0, w: 2.5, h: 1.9 },
} as const;

/** Trama piramidal (clous de París): cuatro caras con luz distinta. */
function pyramids(ctx: Ctx, R: number, p: number, faces: [string, string, string, string]) {
  for (let y = -R; y < R; y += p) {
    for (let x = -R; x < R; x += p) {
      const c: [number, number] = [x + p / 2, y + p / 2];
      const q: [number, number][] = [[x, y], [x + p, y], [x + p, y + p], [x, y + p]];
      faces.forEach((f, i) => {
        ctx.fillStyle = f;
        ctx.beginPath();
        ctx.moveTo(...q[i]);
        ctx.lineTo(...q[(i + 1) % 4]);
        ctx.lineTo(...c);
        ctx.fill();
      });
    }
  }
}

/** Zonas con trama: dos paneles arriba y dos abajo, dejando libre el cuadro de cada subesfera. */
function pyramidZone(ctx: Ctx, mm: number) {
  ctx.beginPath();
  for (const s of [-1, 1]) {
    for (const side of [-1, 1]) {
      ctx.moveTo(side * 4.0 * mm, s * 2.9 * mm);
      ctx.lineTo(side * 6.1 * mm, s * 4.6 * mm);
      ctx.lineTo(side * 9.6 * mm, s * 8.4 * mm);
      ctx.arc(0, 0, DZ.chapterR * mm, Math.atan2(s * 8.4, side * 9.6), (s * Math.PI) / 2, s * side < 0);
      ctx.lineTo(0, s * 9.2 * mm);
      ctx.lineTo(side * 4.0 * mm, s * 9.2 * mm);
      ctx.closePath();
    }
  }
}

export function makeDieselDialTexture(date: Date, an: number, size = 2048): { map: Texture; bump: Texture } {
  const [c, ctx] = canvas(size);
  const [cb, b] = canvas(size);
  const R = size / 2;
  const mm = R / DZ.dialR;
  for (const g of [ctx, b]) g.translate(R, R);
  b.fillStyle = '#808080';
  b.fillRect(-R, -R, size, size);

  // Azul soleil: vivo a la derecha y profundo a la izquierda, como con luz lateral
  const base = ctx.createLinearGradient(-R, -R * 0.4, R, R * 0.4);
  base.addColorStop(0, '#0e2150');
  base.addColorStop(0.5, '#163877');
  base.addColorStop(1, '#2150a0');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);
  const rand = rng(4412);
  for (let i = 0; i < 2200; i++) {
    const a = rand() * TAU;
    ctx.strokeStyle = rand() < 0.5 ? `rgba(150,195,255,${0.03 + rand() * 0.07})` : `rgba(4,14,48,${0.04 + rand() * 0.09})`;
    ctx.lineWidth = 0.7 + rand() * 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    ctx.stroke();
  }
  paintLobes(ctx, R, 3, 0.16, '150,195,255');

  // Paneles de trama piramidal, con filete de borde
  for (const g of [ctx, b]) {
    g.save();
    pyramidZone(g, mm);
    g.clip();
    if (g === ctx) pyramids(g, R, 0.86 * mm, ['#6f95d8', '#2c4f9c', '#122a63', '#3a62b4']);
    else pyramids(g, R, 0.86 * mm, ['#d0d0d0', '#909090', '#303030', '#909090']);
    g.restore();
  }
  ctx.strokeStyle = 'rgba(8,18,50,0.85)';
  ctx.lineWidth = 0.14 * mm;
  pyramidZone(ctx, mm);
  ctx.stroke();

  const ink = '#f1f4fa';
  const tick = (cx: number, cy: number, a: number, r0: number, r1: number, w: number) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = w * mm;
    ctx.beginPath();
    ctx.moveTo((cx + Math.sin(a) * r0) * mm, (-cy - Math.cos(a) * r0) * mm);
    ctx.lineTo((cx + Math.sin(a) * r1) * mm, (-cy - Math.cos(a) * r1) * mm);
    ctx.stroke();
  };
  const label = (t: string, x: number, y: number, px: number) => {
    ctx.fillStyle = ink;
    ctx.font = `700 ${px * mm}px ${SANS_N}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t, x * mm, -y * mm);
  };

  // Subesfera de 24 horas (arriba) y segundero (abajo): escala de rayas largas
  const h24 = DZ.sub.h24;
  for (let i = 0; i < 24; i++) tick(h24.x, h24.y, (i / 24) * TAU, i % 2 ? 2.9 : 2.5, 3.4, i % 2 ? 0.06 : 0.1);
  ['24', '04', '08', '12', '16', '20'].forEach((t, i) => {
    const a = (i / 6) * TAU;
    label(t, h24.x + Math.sin(a) * 1.75, h24.y + Math.cos(a) * 1.75, 0.82);
  });
  const sec = DZ.sub.sec;
  for (let i = 0; i < 60; i++) tick(sec.x, sec.y, (i / 60) * TAU, i % 5 === 0 ? 2.5 : 3.0, 3.4, i % 5 === 0 ? 0.1 : 0.05);
  ['60', '15', '30', '45'].forEach((t, i) => {
    const a = (i / 4) * TAU;
    label(t, sec.x + Math.sin(a) * 1.75, sec.y + Math.cos(a) * 1.75, 0.92);
  });
  // Contador de minutos a las 9: disco acanalado con rayas hacia afuera
  const min = DZ.sub.min;
  for (let r = 2.2; r > 0.2; r -= 0.16) {
    ctx.fillStyle = Math.round(r / 0.16) % 2 ? '#0c1c45' : '#24488f';
    ctx.beginPath();
    ctx.arc(min.x * mm, 0, r * mm, 0, TAU);
    ctx.fill();
  }
  for (let i = 0; i < 12; i++) if (i % 4) tick(min.x, min.y, (i / 12) * TAU, 2.5, 4.0, 0.1);
  label('30', min.x, 3.1, 0.92);
  label('10', min.x + 2.7, -1.75, 0.92);
  label('20', min.x - 2.7, -1.75, 0.92);

  // Arcos de minutos "10" y "20" a la derecha
  for (const m of [10, 20]) {
    for (let k = -4; k <= 4; k++) if (Math.abs(k) > 1) tick(0, 0, ((m + k * 0.8) / 60) * TAU, 9.9, 11.1, 0.11);
    const a = (m / 60) * TAU;
    ctx.save();
    ctx.rotate(a + (m === 20 ? Math.PI : 0));
    label(String(m), 0, m === 20 ? -10.5 : 10.5, 1.5);
    ctx.restore();
  }

  // Hermeticidad y fechador
  spaced(ctx, 0.04 * mm);
  ctx.textAlign = 'center';
  label('10 BAR', 4.4, -1.0, 1.15);
  spaced(ctx, 0);
  const d = DZ.date;
  ctx.fillStyle = '#f5f6f8';
  ctx.fillRect((d.x - d.w / 2) * mm, (-d.y - d.h / 2) * mm, d.w * mm, d.h * mm);
  ctx.fillStyle = '#121419';
  ctx.font = `700 ${1.45 * mm}px ${SANS_N}`;
  ctx.fillText(String(date.getDate()), d.x * mm, -d.y * mm + 0.06 * mm);
  return { map: finish(c, an), bump: finish(cb, an, false) };
}

/** Aro exterior azul pizarra con los minutos y las ranuras donde calzan los índices. */
export function makeDieselChapterTexture(outerR: number, an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const mm = size / 2 / outerR;
  ctx.translate(size / 2, size / 2);
  ctx.fillStyle = '#152c5a';
  ctx.fillRect(-size, -size, size * 2, size * 2);
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    if (m % 5 === 0 && m % 30 !== 0) {
      ctx.fillStyle = '#101d42';
      ctx.fillRect(-1.0 * mm, -outerR * mm, 2.0 * mm, 3.2 * mm);
    } else if (m % 30 !== 0) {
      ctx.fillStyle = '#e6ecf8';
      ctx.fillRect(-0.07 * mm, -(outerR - 0.5) * mm, 0.14 * mm, 1.25 * mm);
    }
    ctx.restore();
  }
  return finish(c, an);
}

/** Guarda lateral: azul anodizado con escala blanca de rayas, larga cada cinco. */
export function makeDieselGuardTexture(outerR: number, half: number, an: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const mm = size / 2 / outerR;
  ctx.translate(size / 2, size / 2);
  ctx.fillStyle = '#0f3f98';
  ctx.fillRect(-size, -size, size * 2, size * 2);
  const n = 50;
  for (let i = 0; i <= n; i++) {
    const a = -half * 0.93 + (i / n) * half * 1.86;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = '#f4f8ff';
    const len = i % 5 === 0 ? 2.5 : 1.7;
    ctx.fillRect((outerR - 0.55 - len) * mm, -0.09 * mm, len * mm, 0.18 * mm);
    ctx.restore();
  }
  return finish(c, an);
}

/** Tapa trasera espejada con la cabeza de cresta mohicana y las leyendas al ácido. */
export function makeDieselBackTexture(an: number, size = 2048): { map: Texture; rough: Texture } {
  const [c, ctx] = canvas(size);
  const [cr, r] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#aab0b9';
  ctx.fillRect(0, 0, size, size);
  r.fillStyle = '#404040';
  r.fillRect(0, 0, size, size);
  for (const g of [ctx, r]) g.translate(R, R);
  paintLobes(ctx, R, 2, 0.3);

  for (const g of [ctx, r]) {
    const etched = g === ctx ? '#f7f9fc' : '#ffffff';
    const hollow = g === ctx ? '#848b95' : '#404040';
    const body = `900 ${R * 0.125}px "Bodoni Moda", Georgia, serif`;
    const small = `600 ${R * 0.066}px ${SANS_N}`;
    // Lema: arranca abajo a la izquierda y rodea la cabeza
    arcText(g, 'ONLY–THE–BRAVE–DIESEL–', R * 0.68, Math.PI * 1.06, body, etched, R * 0.03);
    arcText(g, 'SOLID STAINLESS STEEL', R * 0.87, -0.52, small, etched, R * 0.014);
    arcText(g, 'WATER RESISTANT 10 BAR', R * 0.87, 0.72, small, etched, R * 0.014);
    arcText(g, 'DZ-4412', R * 0.87, Math.PI * 1.3, `600 ${R * 0.085}px ${SANS_N}`, etched, R * 0.03);

    // Perfil mirando a la izquierda
    const k = R * 0.0098;
    g.save();
    g.translate(R * 0.02, R * 0.02);
    g.scale(k, k);
    g.fillStyle = etched;
    // Cresta: abanico de mechones desde la frente hasta la nuca
    g.beginPath();
    g.moveTo(-26, -24);
    const crest = 17;
    for (let i = 0; i <= crest; i++) {
      const a = Math.PI * (1.2 + (i / crest) * 1.05);
      const out = 51 + (i % 2 ? -5 : 3);
      g.lineTo(Math.cos(a) * out * 0.98, Math.sin(a) * out + 2);
    }
    g.quadraticCurveTo(30, 22, 22, 4);
    g.quadraticCurveTo(14, -24, -26, -24);
    g.fill();
    // Cara, mandíbula y cuello
    g.beginPath();
    g.moveTo(-28, -22);
    g.bezierCurveTo(-33, -15, -31, -10, -34, -5);
    g.lineTo(-42, 5);
    g.lineTo(-35, 8);
    g.lineTo(-37, 13);
    g.lineTo(-33, 15);
    g.lineTo(-36, 20);
    g.bezierCurveTo(-36, 29, -27, 32, -18, 30);
    g.bezierCurveTo(-10, 29, -8, 34, -9, 46);
    g.lineTo(17, 48);
    g.bezierCurveTo(14, 36, 20, 28, 24, 18);
    g.bezierCurveTo(22, -2, 8, -20, -28, -22);
    g.fill();
    // Sombras: ojo, pómulo, oreja y línea de la mandíbula
    g.fillStyle = hollow;
    const blob = (pts: number[][]) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    };
    blob([[-31, -9], [-22, -13], [-12, -10], [-20, -5], [-29, -4]]);
    blob([[-27, 4], [-14, -1], [-2, 3], [-8, 10], [-18, 9], [-24, 13]]);
    blob([[-30, 16], [-21, 15], [-25, 19]]);
    blob([[-16, 23], [-2, 17], [6, 21], [0, 28], [-9, 27]]);
    blob([[2, 34], [12, 26], [10, 44], [5, 45]]);
    blob([[-4, -13], [10, -8], [18, 4], [12, 6], [4, -4]]);
    g.beginPath();
    g.ellipse(9, 13, 5, 7.5, 0.3, 0, TAU);
    g.fill();
    g.fillStyle = etched;
    g.beginPath();
    g.ellipse(9.4, 13, 2.8, 5, 0.3, 0, TAU);
    g.fill();
    // Mechones marcados en la cresta
    g.strokeStyle = hollow;
    g.lineWidth = 1.1;
    for (let i = 0; i < 13; i++) {
      const a = Math.PI * (1.3 + (i / 12) * 0.85);
      g.beginPath();
      g.moveTo(Math.cos(a) * 33, Math.sin(a) * 33 + 1);
      g.lineTo(Math.cos(a + 0.05) * 47, Math.sin(a + 0.05) * 47 + 1);
      g.stroke();
    }
    g.restore();
  }
  return { map: finish(c, an), rough: finish(cr, an, false) };
}

/** Tapa de la corona: mate, con el emblema "D" de dos trazos. */
export function makeDieselCrownTexture(an: number): Texture {
  const [c, ctx] = canvas(512);
  ctx.fillStyle = '#b9bdc3';
  ctx.fillRect(0, 0, 512, 512);
  ctx.translate(256, 256);
  paintTurned(ctx, 256, false);
  for (const [o, color] of [[5, '#f7f8fa'], [0, '#24272c']] as const) {
    ctx.fillStyle = color;
    ctx.save();
    ctx.translate(o, o);
    ctx.beginPath();
    for (const [i, [x, y]] of [[-150, -66], [70, -66], [142, 0], [142, 26], [112, 26], [52, -30], [-128, -30]].entries()) i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    for (const [i, [x, y]] of [[-104, 30], [-70, 30], [-44, 52], [60, 52], [92, 36], [130, 36], [78, 84], [-60, 84]].entries()) i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  return finish(c, an);
}

/** Letras "DIESEL" aplicadas sobre la esfera (1 unidad = 1 mm). */
export const drawDieselLogo = (ctx: Ctx, color: string) => {
  ctx.fillStyle = color;
  ctx.font = `900 1.75px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DIESEL', 0, 0.06, 7.4);
};
