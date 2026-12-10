import { CanvasTexture, ClampToEdgeWrapping, SRGBColorSpace, type Texture } from 'three';
import { tachyAngle } from '../textures';

/**
 * Texturas del cronógrafo "Panda" (referencia de época 6138-8020), dibujadas en canvas.
 * Las circulares cubren el diámetro de su pieza con mapeo plano (canvas: y hacia abajo).
 */

const SANS = 'Helvetica, Arial, sans-serif';
/** Firma aplicada: serif de trazo parejo, que no pierde los finos al achicarse. */
const LOGO = '"Times New Roman", Georgia, serif';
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

function arcText(ctx: CanvasRenderingContext2D, text: string, radius: number, angle: number, font: string, color: string, spacing = 0) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width + spacing);
  let a = angle - widths.reduce((s, w) => s + w, 0) / radius / 2;
  chars.forEach((ch, i) => {
    a += widths[i] / radius / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillText(ch, 0, -radius);
    ctx.restore();
    a += widths[i] / radius / 2;
  });
  ctx.restore();
}

/** Pseudoazar estable: la textura sale igual en cada carga. */
const rand = (i: number) => (((i * 9301 + 49297) % 233280) / 233280);

/* ---------- Esfera plateada de cepillado vertical ---------- */

export interface PandaDialLayout {
  r: number;
  subs: { y: number; r: number }[];
  /** Emblema de origen junto a la ventana: x del centro en mm. */
  emblemX: number;
}

/**
 * Plata con cepillado vertical fino, minutería negra al borde y leyendas impresas.
 * La firma aplicada, los índices, el marco del calendario y las subesferas son piezas en relieve aparte.
 */
export function makePandaDialTexture({ r, subs, emblemX }: PandaDialLayout, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / r;
  ctx.translate(R, R);

  const base = ctx.createLinearGradient(-R, -R, R, R);
  base.addColorStop(0, '#e6e7e6');
  base.addColorStop(0.5, '#d3d5d4');
  base.addColorStop(1, '#bfc2c3');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);
  // Cepillado vertical: rayas finas de largo y tono variables
  for (let i = 0; i < 5200; i++) {
    const x = (rand(i) - 0.5) * size;
    const y = (rand(i + 7) - 0.5) * size;
    const len = R * (0.2 + rand(i + 13) * 1.2);
    const light = rand(i + 29) > 0.5;
    ctx.strokeStyle = light ? `rgba(255,255,255,${0.08 + rand(i + 3) * 0.2})` : `rgba(70,76,84,${0.05 + rand(i + 5) * 0.12})`;
    ctx.lineWidth = size * (0.0005 + rand(i + 17) * 0.0011);
    ctx.beginPath();
    ctx.moveTo(x, y - len / 2);
    ctx.lineTo(x, y + len / 2);
    ctx.stroke();
  }

  // Minutería negra con quintos de segundo, al borde
  const rOut = R * 0.99;
  for (let s = 0; s < 300; s++) {
    const sec = s % 5 === 0;
    const five = s % 25 === 0;
    ctx.save();
    ctx.rotate((s / 300) * TAU);
    ctx.strokeStyle = '#17191c';
    ctx.lineWidth = sec ? size * 0.0022 : size * 0.001;
    ctx.beginPath();
    ctx.moveTo(0, -rOut);
    ctx.lineTo(0, -(rOut - mm * (five ? 1.3 : sec ? 0.9 : 0.5)));
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(23,25,28,0.8)';
  ctx.lineWidth = size * 0.0011;
  ctx.beginPath();
  ctx.arc(0, 0, rOut - mm * 0.5, 0, TAU);
  ctx.stroke();

  // Leyendas impresas bajo la firma aplicada de las 9
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#16181b';
  ctx.font = `500 ${mm * 0.74}px ${SANS}`;
  ctx.fillText('CHRONOGRAPH', -mm * 6.4, mm * 0.5);
  ctx.font = `500 ${mm * 0.66}px ${SANS}`;
  ctx.fillText('AUTOMATIC', -mm * 6.4, mm * 1.5);
  // Código de esfera al pie, a los costados del contador de minutos
  ctx.font = `500 ${mm * 0.34}px ${SANS}`;
  ctx.fillStyle = 'rgba(22,24,27,0.8)';
  for (const [text, x, rot] of [
    ['JAPAN 6138', -8.4, 0.62],
    ['8040T', 8.6, -0.62],
  ] as const) {
    ctx.save();
    ctx.translate(x * mm, mm * 9.4);
    ctx.rotate(rot);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Emblema de origen junto a la ventana: un trazo en S, chiquito y discreto
  ctx.save();
  ctx.translate(emblemX * mm, 0);
  ctx.strokeStyle = '#1b1d20';
  ctx.lineWidth = mm * 0.13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -mm * 0.17, mm * 0.17, Math.PI * 0.1, Math.PI * 1.5, true);
  ctx.arc(0, mm * 0.17, mm * 0.17, -Math.PI * 0.5, Math.PI * 0.9, false);
  ctx.stroke();
  ctx.restore();

  // Sombra de las subesferas hundidas
  for (const s of subs) {
    ctx.fillStyle = 'rgba(30,34,40,0.45)';
    ctx.beginPath();
    ctx.arc(0, -s.y * mm, (s.r + 0.22) * mm, 0, TAU);
    ctx.fill();
  }
  return finish(c, maxAnisotropy);
}

/** Subesfera azul-negro mate: 12 horas (12-3-6-9) o 30 minutos (30/60, 10/40, 20/50). */
export function makePandaSubdialTexture(kind: 'horas' | 'minutos', maxAnisotropy: number, size = 512): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, '#1d2a3d');
  g.addColorStop(1, '#111a27');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  for (let r = R * 0.1; r < R * 0.7; r += R * 0.032) {
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  const ticks = kind === 'horas' ? 24 : 60;
  const majorEvery = kind === 'horas' ? 2 : 10;
  ctx.strokeStyle = '#f1f2f0';
  for (let i = 0; i < ticks; i++) {
    const major = i % majorEvery === 0;
    ctx.save();
    ctx.rotate((i / ticks) * TAU);
    ctx.lineWidth = major ? size * 0.016 : size * 0.009;
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.96);
    ctx.lineTo(0, -R * (major ? 0.8 : 0.87));
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#f1f2f0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (kind === 'horas') {
    ctx.font = `500 ${R * 0.3}px ${SANS}`;
    for (const [t, a] of [
      ['12', 0],
      ['3', 0.25],
      ['6', 0.5],
      ['9', 0.75],
    ] as const)
      ctx.fillText(t, Math.sin(a * TAU) * R * 0.55, -Math.cos(a * TAU) * R * 0.55);
  } else {
    for (const [top, bottom, a] of [
      ['30', '60', 0],
      ['10', '40', 1 / 3],
      ['20', '50', 2 / 3],
    ] as const) {
      const x = Math.sin(a * TAU) * R * 0.5;
      const y = -Math.cos(a * TAU) * R * 0.5;
      ctx.font = `500 ${R * 0.3}px ${SANS}`;
      ctx.fillText(top, x, y - R * 0.1);
      ctx.font = `500 ${R * 0.2}px ${SANS}`;
      ctx.fillText(bottom, x, y + R * 0.15);
    }
  }
  return finish(c, maxAnisotropy);
}

/** Anillo taquimétrico interno negro: escala 60–500 en celeste claro y la leyenda TACHYMETER. */
export function makePandaTachyTexture(innerRatio: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  ctx.fillStyle = '#0b0d11';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fill();
  const rIn = R * innerRatio;
  const band = R - rIn;
  const ink = '#cfe1f2';
  ctx.strokeStyle = 'rgba(207,225,242,0.85)';
  for (let s = 7.2; s <= 60; s += 0.4) {
    ctx.save();
    ctx.rotate((s / 60) * TAU);
    ctx.lineWidth = size * 0.0011;
    ctx.beginPath();
    ctx.moveTo(0, -(rIn + band * 0.04));
    ctx.lineTo(0, -(rIn + band * 0.16));
    ctx.stroke();
    ctx.restore();
  }
  const px = band * 0.32;
  for (const v of [500, 400, 300, 250, 200, 180, 160, 140, 120, 110, 100, 90, 80, 75, 70, 65, 60]) {
    const a = tachyAngle(v);
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = ink;
    ctx.fillRect(-size * 0.0015, -(rIn + band * 0.04), size * 0.003, band * 0.22);
    ctx.restore();
    arcText(ctx, String(v), rIn + band * 0.6, a, `500 ${v >= 100 && v < 200 ? px * 0.9 : px}px ${SANS}`, ink);
  }
  arcText(ctx, 'TACHYMETER', rIn + band * 0.6, tachyAngle(500) * 0.5, `600 ${px * 0.74}px ${SANS}`, ink, px * 0.1);
  return finish(c, maxAnisotropy);
}

/** Texto blanco sobre negro, para usar como alphaMap de una firma aplicada o grabada. */
export function makeLettersMask(text: string, w: number, h: number, maxAnisotropy: number, weight = 700): Texture {
  const [c, ctx] = canvas(w, h);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let px = h * 0.86;
  ctx.font = `${weight} ${px}px ${LOGO}`;
  const width = ctx.measureText(text).width;
  if (width > w * 0.96) px *= (w * 0.96) / width;
  ctx.font = `${weight} ${px}px ${LOGO}`;
  ctx.fillText(text, w / 2, h / 2 + px * 0.04);
  return finish(c, maxAnisotropy, false);
}

/** Tapa del cierre desplegable: acero cepillado a lo largo con rayas finas de uso. */
export function makeClaspCoverTexture(maxAnisotropy: number, w = 256, h = 512): Texture {
  const [c, ctx] = canvas(w, h);
  ctx.fillStyle = '#d3d6db';
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 1.5) {
    ctx.strokeStyle = `rgba(110,116,126,${0.04 + rand(Math.round(x * 3)) * 0.09})`;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = rand(i) * w;
    const y = rand(i + 11) * h;
    const a = rand(i + 23) * Math.PI;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * w * 0.3, y + Math.sin(a) * w * 0.3);
    ctx.stroke();
  }
  return finish(c, maxAnisotropy);
}
