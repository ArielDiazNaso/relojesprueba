import type { Texture } from 'three';
import { DIAL } from '../dimensions';
import { arcText, canvas, finish } from '../textures';
import { TAG_DATE } from '../tag1500/textures';

/**
 * Texturas del TAG Heuer S/el Professional 200 m bitono, dibujadas en canvas según las fotos de la pieza.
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

/** Esfera gris grafito mate con minutero dorado, leyendas "professional / 200 METERS" y fechador. */
export function makeSelDialTexture(date: Date, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / DIAL.radius;
  ctx.translate(R, R);

  const base = ctx.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.05, 0, 0, R);
  base.addColorStop(0, '#6a6c6f');
  base.addColorStop(0.55, '#55575a');
  base.addColorStop(1, '#414346');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);
  // Grano fino de laca mate
  const rand = rng(1990);
  for (let i = 0; i < 14000; i++) {
    const a = rand() * TAU;
    const r = Math.sqrt(rand()) * R;
    ctx.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(Math.sin(a) * r, Math.cos(a) * r, 1.6, 1.6);
  }

  // Pista de minutos dorada: rayitas finas, más largas cada cinco
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    const five = m % 5 === 0;
    ctx.fillStyle = five ? '#c9a96a' : 'rgba(201,169,106,0.75)';
    ctx.fillRect(-(five ? 0.07 : 0.045) * mm, -14.15 * mm, (five ? 0.14 : 0.09) * mm, (five ? 0.75 : 0.5) * mm);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d2b074';
  ctx.font = `600 ${1.5 * mm}px ${SANS}`;
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${0.04 * mm}px`;
  ctx.fillText('professional', 0, 3.7 * mm);
  ctx.font = `600 ${1.05 * mm}px ${SANS}`;
  ctx.fillText('200 METERS', 0, 5.05 * mm);
  ctx.font = `500 ${0.5 * mm}px ${SANS}`;
  ctx.fillStyle = 'rgba(214,194,150,0.8)';
  ctx.fillText('T SWISS MADE T', 0, 11.6 * mm);

  // Ventana de fecha a las 3
  const w = TAG_DATE;
  ctx.fillStyle = '#e8e6df';
  ctx.fillRect((w.x - w.width / 2) * mm, (-w.y - w.height / 2) * mm, w.width * mm, w.height * mm);
  ctx.fillStyle = '#1b1c1f';
  ctx.font = `600 ${1.5 * mm}px ${SANS}`;
  ctx.fillText(String(date.getDate()), w.x * mm, -w.y * mm + 0.05 * mm);
  return finish(c, maxAnisotropy);
}

/** Cara del bisel dorado: pista de puntos, rayas cada cinco minutos y 10 a 50 grabados en negro. */
export function makeSelBezelTexture(innerRatio: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  const g = ctx.createRadialGradient(0, 0, R * innerRatio, 0, 0, R);
  g.addColorStop(0, '#d9b45f');
  g.addColorStop(0.6, '#e2bf6c');
  g.addColorStop(1, '#bf9640');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  const rand = rng(77);
  for (let r = R * innerRatio; r < R; r += 2) {
    ctx.strokeStyle = `rgba(${rand() < 0.5 ? '255,235,170' : '110,76,20'},${0.04 + rand() * 0.06})`;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  const band = R * (1 - innerRatio);
  const rDots = R * innerRatio + band * 0.2;
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    ctx.fillStyle = '#1a1409';
    if (m % 5 === 0) {
      ctx.fillRect(-band * 0.035, -(rDots + band * 0.12), band * 0.07, band * 0.3);
    } else {
      ctx.beginPath();
      ctx.arc(0, -rDots, band * 0.045, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  const px = band * 0.34;
  for (const v of [10, 20, 30, 40, 50]) {
    arcText(ctx, String(v), R * innerRatio + band * 0.66, (v / 60) * TAU, `700 ${px}px ${SANS}`, '#16110a', px * 0.05);
  }
  return finish(c, maxAnisotropy);
}
