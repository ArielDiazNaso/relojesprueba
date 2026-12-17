import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { DIAL } from '../dimensions';
import { arcText, canvas, finish } from '../textures';

/**
 * Texturas del Bulova Chronograph 262 kHz, dibujadas en canvas según las fotos de la pieza.
 * Las circulares usan mapeo plano: el canvas cubre el diámetro exterior del aro o disco.
 */

const SANS = '"Helvetica Neue", Arial, sans-serif';
const SERIF = '"Bodoni Moda", Georgia, serif';
const TAU = Math.PI * 2;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Subesferas (mm desde el centro): crono a las 9, escala fraccional a las 3 y segundero con «262 kHz» a las 6. */
export const BU_SUB = {
  r: 4.3,
  left: { x: -8.4, y: 0.8 },
  right: { x: 8.7, y: -0.7 },
  bottom: { x: 0, y: -8.7 },
} as const;
/** Ventana de fecha entre las 4 y las 5. */
export const BU_DATE = { x: 6.6, y: -8.7, width: 2.5, height: 2.5 } as const;

/** Esfera negra mate con grano fino, subesferas guilloché, fechador y la firma. */
export function makeBulovaDialTexture(date: Date, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.translate(R, R);
  const base = ctx.createRadialGradient(-R * 0.25, -R * 0.3, 20, 0, 0, R);
  base.addColorStop(0, '#202226');
  base.addColorStop(1, '#0b0c0e');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);
  const rand = rng(262);
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.12)';
    const a = rand() * TAU;
    const r = Math.sqrt(rand()) * R;
    ctx.fillRect(Math.cos(a) * r, Math.sin(a) * r, 1.3, 1.3);
  }

  // Pista de minutos en el borde exterior
  for (let m = 0; m < 60; m++) {
    const a = (m / 60) * TAU;
    const l = m % 5 === 0 ? 0.95 : 0.55;
    ctx.strokeStyle = '#eceef0';
    ctx.lineWidth = (m % 5 === 0 ? 0.11 : 0.07) * mm;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * (DIAL.radius - 0.25 - l) * mm, -Math.cos(a) * (DIAL.radius - 0.25 - l) * mm);
    ctx.lineTo(Math.sin(a) * (DIAL.radius - 0.25) * mm, -Math.cos(a) * (DIAL.radius - 0.25) * mm);
    ctx.stroke();
  }

  const num = (t: string, x: number, y: number, s = 0.95) => {
    ctx.font = `500 ${s * mm}px ${SANS}`;
    ctx.fillStyle = '#f0f1f3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t, x * mm, -y * mm);
  };
  const subdial = (p: { x: number; y: number }, ticks: number, majorEvery: number) => {
    const cx = p.x * mm;
    const cy = -p.y * mm;
    const r = BU_SUB.r * mm;
    ctx.fillStyle = '#08090a';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
    for (let k = 0.2; k < BU_SUB.r - 0.6; k += 0.17) {
      ctx.strokeStyle = `rgba(255,255,255,${0.04 + 0.05 * Math.abs(Math.sin(k * 9))})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, k * mm, 0, TAU);
      ctx.stroke();
    }
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * TAU;
      const l = i % majorEvery === 0 ? 0.65 : 0.38;
      ctx.strokeStyle = '#eceef0';
      ctx.lineWidth = (i % majorEvery === 0 ? 0.09 : 0.06) * mm;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * (BU_SUB.r - 0.12 - l) * mm, cy - Math.cos(a) * (BU_SUB.r - 0.12 - l) * mm);
      ctx.lineTo(cx + Math.sin(a) * (BU_SUB.r - 0.12) * mm, cy - Math.cos(a) * (BU_SUB.r - 0.12) * mm);
      ctx.stroke();
    }
  };
  subdial(BU_SUB.left, 60, 5);
  subdial(BU_SUB.right, 40, 5);
  subdial(BU_SUB.bottom, 60, 5);
  const L = BU_SUB.left;
  num('60', L.x, L.y + 3.1);
  num('20', L.x + 4.5, L.y - 4.2);
  num('40', L.x - 4.4, L.y - 4.0);
  const Rg = BU_SUB.right;
  num('0', Rg.x, Rg.y + 3.0);
  num('.2', Rg.x + 3.3, Rg.y + 1.7, 0.85);
  num('.8', Rg.x - 3.3, Rg.y + 1.7, 0.85);
  num('.4', Rg.x + 2.6, Rg.y - 2.0, 0.85);
  num('.6', Rg.x - 2.6, Rg.y - 2.0, 0.85);
  const B = BU_SUB.bottom;
  num('60', B.x, B.y + 3.2);
  num('15', B.x + 3.2, B.y);
  num('30', B.x, B.y - 3.2);
  num('45', B.x - 3.2, B.y);
  ctx.font = `600 ${0.9 * mm}px ${SANS}`;
  ctx.fillStyle = '#f5f6f7';
  ctx.fillText('262 kHz', B.x * mm, -(B.y - 1.9) * mm);

  // Fechador: marco, ventana clara y número
  const w = BU_DATE;
  ctx.fillStyle = '#9ea2a8';
  ctx.fillRect((w.x - w.width / 2 - 0.15) * mm, -(w.y + w.height / 2 + 0.15) * mm, (w.width + 0.3) * mm, (w.height + 0.3) * mm);
  ctx.fillStyle = '#ecece8';
  ctx.fillRect((w.x - w.width / 2) * mm, -(w.y + w.height / 2) * mm, w.width * mm, w.height * mm);
  ctx.fillStyle = '#121316';
  ctx.font = `700 ${1.55 * mm}px ${SANS}`;
  ctx.fillText(String(date.getDate()), w.x * mm, -w.y * mm + 0.06 * mm);

  // Firma
  ctx.font = `500 ${1.45 * mm}px ${SERIF}`;
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${0.08 * mm}px`;
  ctx.fillStyle = '#eceef0';
  ctx.fillText('BULOVA', 0, -6.6 * mm);
  return finish(c, maxAnisotropy);
}

/** Valores de la escala taquimétrica y su posición: el segundo 3600/v del minuto. */
const TACHY = [60, 65, 70, 75, 80, 85, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 220, 240, 250, 275, 300, 350, 400, 500];

/** Aro del bisel: banda negra con la escala TACHYMETER de 60 a 500 y acero cepillado alrededor. */
export function makeBulovaBezelTexture(innerR: number, outerR: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / outerR;
  ctx.translate(R, R);
  const g = ctx.createRadialGradient(0, 0, innerR * mm, 0, 0, R);
  g.addColorStop(0, '#cfd2d7');
  g.addColorStop(1, '#a9aeb6');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  const rand = rng(11);
  for (let r = innerR * mm; r < R; r += 1.8) {
    ctx.strokeStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '70,76,86'},${0.03 + rand() * 0.07})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  // Banda negra de la escala
  ctx.fillStyle = '#0c0d0f';
  ctx.beginPath();
  ctx.arc(0, 0, 18.9 * mm, 0, TAU);
  ctx.arc(0, 0, innerR * mm, 0, TAU, true);
  ctx.fill('evenodd');
  // Marcas de segundo
  for (let i = 0; i < 240; i++) {
    const a = (i / 240) * TAU;
    const major = i % 4 === 0;
    ctx.strokeStyle = '#eceef0';
    ctx.lineWidth = (major ? 0.1 : 0.06) * mm;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * (innerR + 0.1) * mm, -Math.cos(a) * (innerR + 0.1) * mm);
    ctx.lineTo(Math.sin(a) * (innerR + (major ? 0.8 : 0.5)) * mm, -Math.cos(a) * (innerR + (major ? 0.8 : 0.5)) * mm);
    ctx.stroke();
  }
  // Valores taquimétricos
  const px = 1.05 * mm;
  for (const v of TACHY) {
    const a = ((3600 / v) / 60) * TAU;
    arcText(ctx, String(v), 17.75 * mm, a, `600 ${px}px ${SANS}`, '#f0f1f3', px * 0.04);
  }
  arcText(ctx, 'TACHYMETER', 17.75 * mm, 0.4, `700 ${px}px ${SANS}`, '#f0f1f3', px * 0.12);
  return finish(c, maxAnisotropy);
}

/** Emblema del diapasón dibujado en relieve para la corona. */
export function makeBulovaCrownTexture(maxAnisotropy: number, size = 256): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const g = ctx.createRadialGradient(R * 0.7, R * 0.6, 4, R, R, R);
  g.addColorStop(0, '#d8dbe0');
  g.addColorStop(1, '#8f949c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  ctx.strokeStyle = '#2a2d33';
  ctx.lineWidth = R * 0.09;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-R * 0.38, -R * 0.55);
  ctx.quadraticCurveTo(-R * 0.34, R * 0.1, 0, R * 0.2);
  ctx.quadraticCurveTo(R * 0.34, R * 0.1, R * 0.38, -R * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, R * 0.2);
  ctx.lineTo(0, R * 0.6);
  ctx.stroke();
  return finish(c, maxAnisotropy);
}

/** Tapa trasera de acero cepillado con las leyendas del cronógrafo. */
export function makeBulovaCaseBackTexture(maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);
  const rand = rng(262);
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
  ctx.font = `700 ${R * 0.15}px ${SERIF}`;
  ctx.fillText('BULOVA', 0, -R * 0.22);
  ctx.font = `600 ${R * 0.075}px ${SANS}`;
  ctx.fillText('CHRONOGRAPH 262 kHz', 0, R * 0.0);
  ctx.fillText('STAINLESS STEEL', 0, R * 0.17);
  return finish(c, maxAnisotropy);
}

/** Cuero marrón granulado con doble pespunte crema a cada lado. Repite a lo largo (v). */
export function makeBulovaLeatherTexture(maxAnisotropy: number): { map: Texture; bump: Texture } {
  const W = 512;
  const H = 1024;
  const mk = () => {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d');
    if (!cx) throw new Error('Canvas 2D no disponible');
    return [cv, cx] as const;
  };
  const [cc, ctx] = mk();
  const [bc, bctx] = mk();
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#3f1d0c');
  g.addColorStop(0.1, '#55290f');
  g.addColorStop(0.5, '#653416');
  g.addColorStop(0.9, '#55290f');
  g.addColorStop(1, '#3f1d0c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);
  const rand = rng(77);
  for (let i = 0; i < 4200; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 2 + rand() * 4;
    const dark = rand() < 0.55;
    ctx.fillStyle = dark ? `rgba(70,30,8,${0.08 + rand() * 0.14})` : `rgba(240,170,100,${0.05 + rand() * 0.1})`;
    bctx.fillStyle = dark ? `rgba(0,0,0,${0.2 + rand() * 0.2})` : `rgba(255,255,255,${0.15 + rand() * 0.15})`;
    for (const k of [ctx, bctx]) {
      k.beginPath();
      k.ellipse(x, y, r, r * (0.6 + rand() * 0.5), rand() * Math.PI, 0, TAU);
      k.fill();
      if (y < 10 || y > H - 10) {
        k.beginPath();
        k.ellipse(x, y < 10 ? y + H : y - H, r, r * 0.8, 0, 0, TAU);
        k.fill();
      }
    }
  }
  // Doble pespunte: dos hileras de puntadas crema por borde, con la sombra del hilo hundido
  for (const x of [0.07, 0.115, 0.885, 0.93]) {
    for (let k = 0; k < 8; k++) {
      const y0 = (k / 8) * H + 8;
      ctx.strokeStyle = 'rgba(40,18,6,0.6)';
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x * W + 1.5, y0 + 2);
      ctx.lineTo(x * W + 1.5, y0 + 92);
      ctx.stroke();
      ctx.strokeStyle = '#e8d6a8';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(x * W, y0);
      ctx.lineTo(x * W, y0 + 90);
      ctx.stroke();
      bctx.strokeStyle = '#f2f2f2';
      bctx.lineWidth = 9;
      bctx.lineCap = 'round';
      bctx.beginPath();
      bctx.moveTo(x * W, y0);
      bctx.lineTo(x * W, y0 + 90);
      bctx.stroke();
    }
  }
  const map = new CanvasTexture(cc);
  map.colorSpace = SRGBColorSpace;
  const bump = new CanvasTexture(bc);
  for (const t of [map, bump]) {
    t.anisotropy = maxAnisotropy;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.needsUpdate = true;
  }
  return { map, bump };
}
