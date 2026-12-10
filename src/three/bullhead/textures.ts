import { CanvasTexture, ClampToEdgeWrapping, SRGBColorSpace, type Texture } from 'three';

/**
 * Texturas del cronógrafo "Bullhead" (Ref. 67-9038, Cal. 8110A), dibujadas en canvas.
 * Las circulares cubren el diámetro de su pieza con mapeo plano (canvas: y hacia abajo).
 */

const SANS = 'Helvetica, Arial, sans-serif';
const TAU = Math.PI * 2;

function canvas(w: number, h = w): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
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

/** Texto en arco centrado en `angle` (0 = arriba, horario). `inside` lo da vuelta para leerse desde el centro hacia abajo. */
function arcText(ctx: CanvasRenderingContext2D, text: string, radius: number, angle: number, font: string, color: string, spacing = 0, inside = false) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width + spacing);
  const total = widths.reduce((s, w) => s + w, 0) / radius;
  const dir = inside ? -1 : 1;
  let a = angle - (dir * total) / 2;
  chars.forEach((ch, i) => {
    a += (dir * widths[i]) / radius / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -radius);
    if (inside) ctx.rotate(Math.PI);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    a += (dir * widths[i]) / radius / 2;
  });
  ctx.restore();
}

const rand = (i: number) => ((i * 9301 + 49297) % 233280) / 233280;

/* ---------- Esfera plateada satinada ---------- */

export interface BullheadDialLayout {
  r: number;
  subs: { x: number; y: number; r: number }[];
  /** Disco negro del calendario a las 6. */
  cal: { y: number; r: number };
}

/**
 * Plata satinada de alto contraste con un leve soleil, minutería negra al borde y las leyendas impresas.
 * Firma aplicada, índices, contadores y disco del calendario son piezas en relieve aparte.
 */
export function makeBullheadDialTexture({ r, subs, cal }: BullheadDialLayout, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / r;
  ctx.translate(R, R);

  const base = ctx.createRadialGradient(-R * 0.3, -R * 0.4, 0, 0, 0, R * 1.1);
  base.addColorStop(0, '#f1f1ee');
  base.addColorStop(0.6, '#dfe0de');
  base.addColorStop(1, '#c9cbcb');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);
  // Satinado soleil: rayos finos desde el centro
  for (let i = 0; i < 2600; i++) {
    const a = rand(i) * TAU;
    const r0 = R * rand(i + 5) * 0.3;
    const r1 = R * (0.6 + rand(i + 9) * 0.45);
    ctx.strokeStyle = rand(i + 3) > 0.5 ? `rgba(255,255,255,${0.06 + rand(i + 11) * 0.12})` : `rgba(90,96,104,${0.03 + rand(i + 13) * 0.06})`;
    ctx.lineWidth = size * 0.0007;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }

  // Minutería negra al borde, con quintos de segundo (pensada para la trotadora)
  const rOut = R * 0.995;
  for (let s = 0; s < 300; s++) {
    const sec = s % 5 === 0;
    const five = s % 25 === 0;
    ctx.save();
    ctx.rotate((s / 300) * TAU);
    ctx.strokeStyle = '#141619';
    ctx.lineWidth = five ? size * 0.0032 : sec ? size * 0.0022 : size * 0.0011;
    ctx.beginPath();
    ctx.moveTo(0, -rOut);
    ctx.lineTo(0, -(rOut - mm * (five ? 1.2 : sec ? 0.85 : 0.45)));
    ctx.stroke();
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#16181b';
  // Bajo la firma aplicada de las 12
  ctx.font = `600 ${mm * 0.82}px ${SANS}`;
  ctx.fillText('CHRONOGRAPH', 0, -mm * 4.95);
  ctx.font = `500 ${mm * 0.74}px ${SANS}`;
  ctx.fillText('AUTOMATIC', 0, -mm * 4.0);
  // Sobre el calendario
  ctx.font = `600 ${mm * 0.68}px ${SANS}`;
  ctx.fillText('23 JEWELS', 0, -(cal.y + cal.r + 0.85) * mm);
  // Códigos de esfera al pie, a los lados del calendario
  ctx.font = `500 ${mm * 0.36}px ${SANS}`;
  ctx.fillStyle = 'rgba(22,24,27,0.85)';
  for (const [text, x, y, rot] of [
    ['JAPAN 8110', -7.4, 7.9, 0.75],
    ['8110-T', 7.4, 7.9, -0.75],
  ] as const) {
    ctx.save();
    ctx.translate(x * mm, y * mm);
    ctx.rotate(rot);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Sombra de los contadores y del disco del calendario hundidos
  for (const s of [...subs, { x: 0, y: cal.y, r: cal.r }]) {
    ctx.fillStyle = 'rgba(30,34,40,0.4)';
    ctx.beginPath();
    ctx.arc(s.x * mm, -s.y * mm, (s.r + 0.24) * mm, 0, TAU);
    ctx.fill();
  }
  return finish(c, maxAnisotropy);
}

/** Contador negro mate: 12 horas (12-3-6-9) o 30 minutos (30, 10, 20), números blancos. */
export function makeBullheadSubdialTexture(kind: 'horas' | 'minutos', maxAnisotropy: number, size = 512): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, '#24272c');
  g.addColorStop(1, '#121417');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  // Azurado concéntrico
  for (let r = R * 0.08; r < R * 0.76; r += R * 0.028) {
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  const ticks = kind === 'horas' ? 48 : 60;
  const majorEvery = kind === 'horas' ? 4 : 10;
  ctx.strokeStyle = '#f3f4f1';
  for (let i = 0; i < ticks; i++) {
    const major = i % majorEvery === 0;
    const mid = kind === 'horas' ? i % 2 === 0 : i % 2 === 0;
    ctx.save();
    ctx.rotate((i / ticks) * TAU);
    ctx.lineWidth = major ? size * 0.016 : size * 0.008;
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.97);
    ctx.lineTo(0, -R * (major ? 0.78 : mid ? 0.86 : 0.9));
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#f3f4f1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `500 ${R * 0.32}px ${SANS}`;
  const labels: [string, number][] = kind === 'horas' ? [['12', 0], ['3', 0.25], ['6', 0.5], ['9', 0.75]] : [['30', 0], ['10', 1 / 3], ['20', 2 / 3]];
  for (const [t, a] of labels) ctx.fillText(t, Math.sin(a * TAU) * R * 0.54, -Math.cos(a * TAU) * R * 0.54);
  return finish(c, maxAnisotropy);
}

/**
 * Disco de calendario visto por una ventana a las 6. Días: texto radial (se lee de arriba abajo, como en
 * la pieza). Fechas: texto tangencial, derecho. El elegido queda a las 6 con el disco sin girar.
 */
export function makeBullheadCalendarTexture(entries: string[], textR: number, innerR: number, outerR: number, tangential: boolean, maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const k = R / outerR;
  ctx.translate(R, R);
  ctx.fillStyle = '#f3f1ea';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.arc(0, 0, innerR * k, 0, TAU, true);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${k * (tangential ? 1.4 : 1.15)}px ${SANS}`;
  entries.forEach((e, i) => {
    ctx.save();
    // Canvas: y hacia abajo; las 6 del reloj son +y del canvas
    ctx.rotate(-(i / entries.length) * TAU);
    ctx.translate(0, textR * k);
    if (!tangential) ctx.rotate(Math.PI / 2);
    ctx.fillStyle = e === 'DOM' || e === 'SUN' ? '#b2302a' : '#14151a';
    ctx.fillText(e, 0, 0);
    ctx.restore();
  });
  return finish(c, maxAnisotropy);
}

/**
 * Tapa trasera roscada como la de la pieza: corona exterior WATER RESISTANT · CITIZEN · AUTOMATIC · GN-4-S
 * entre filetes, y al centro SSB, [8110], 4-901037 TA, el serial y la referencia. Color y relieve.
 */
export function makeBullheadCaseBackTexture(firma: string | undefined, maxAnisotropy: number, size = 1024): { map: Texture; bump: Texture } {
  const make = (bump: boolean) => {
    const [c, ctx] = canvas(size);
    const R = size / 2;
    ctx.translate(R, R);
    ctx.fillStyle = bump ? '#bdbdbd' : '#d6d9de';
    ctx.fillRect(-R, -R, size, size);
    if (!bump) {
      for (let r = R * 0.04; r < R; r += R * 0.008) {
        ctx.strokeStyle = `rgba(90,96,106,${0.05 + 0.05 * Math.sin(r * 0.31)})`;
        ctx.lineWidth = R * 0.004;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, TAU);
        ctx.stroke();
      }
      // Rayas finas de uso
      for (let i = 0; i < 70; i++) {
        const x = (rand(i) - 0.5) * R * 1.5;
        const y = (rand(i + 31) - 0.5) * R * 1.5;
        const a = rand(i + 57) * Math.PI;
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * R * 0.22, y + Math.sin(a) * R * 0.22);
        ctx.stroke();
      }
    }
    const ink = bump ? '#3a3a3a' : '#4a4f58';
    ctx.strokeStyle = ink;
    ctx.lineWidth = R * 0.008;
    for (const rr of [0.6, 0.76]) {
      ctx.beginPath();
      ctx.arc(0, 0, R * rr, 0, TAU);
      ctx.stroke();
    }
    // Corona de leyendas separadas por filetes radiales
    const ring = ['WATER RESISTANT', firma ?? '', 'AUTOMATIC', 'GN-4-S'];
    const centers = [-0.62, 0.5, 1.75, 3.6];
    ring.forEach((t, i) => {
      if (t) arcText(ctx, t, R * 0.68, centers[i], `600 ${R * 0.085}px ${SANS}`, ink, R * 0.012);
    });
    for (const a of [0.05, 1.05, 2.55, 4.3]) {
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.6);
      ctx.lineTo(0, -R * 0.76);
      ctx.stroke();
      ctx.restore();
    }
    // Centro
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.font = `600 ${R * 0.085}px ${SANS}`;
    ctx.fillText('SSB', 0, -R * 0.37);
    ctx.lineWidth = R * 0.01;
    ctx.strokeRect(-R * 0.15, -R * 0.29, R * 0.3, R * 0.13);
    ctx.fillText('8110', 0, -R * 0.222);
    ctx.font = `500 ${R * 0.085}px ${SANS}`;
    ctx.fillText('4-901037 TA', 0, -R * 0.06);
    ctx.fillText('11100222', 0, R * 0.1);
    ctx.fillText('67-9038', 0, R * 0.26);
    return finish(c, maxAnisotropy, !bump);
  };
  return { map: make(false), bump: make(true) };
}
