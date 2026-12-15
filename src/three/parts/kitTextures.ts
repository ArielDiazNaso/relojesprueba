import type { Texture } from 'three';
import { arcText, canvas, finish } from '../textures';
import { rng, TAU, type Ctx } from './kit';

/** Texturas de uso general para los calibres y las cajas de `parts/kit.ts`. */

/** Cepillado recto (vertical). */
export function brushedTexture(an: number, size = 512): Texture {
  const [c, ctx] = canvas(size);
  ctx.fillStyle = '#eceef1';
  ctx.fillRect(0, 0, size, size);
  const rand = rng(17);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rand() < 0.5 ? `rgba(255,255,255,${0.05 + rand() * 0.12})` : `rgba(90,96,106,${0.03 + rand() * 0.08})`;
    ctx.fillRect(rand() * size, 0, 1 + rand() * 1.5, size);
  }
  const t = finish(c, an, true, true);
  t.repeat.set(0.06, 0.06); // las UV de las piezas extruidas vienen en mm
  return t;
}

/** Cepillado circular (`radial` = false) o en rayos desde el centro (`radial` = true). */
export function paintTurned(ctx: Ctx, R: number, radial: boolean, seed = 5) {
  const rand = rng(seed);
  for (let i = 0; i < (radial ? 2600 : 420); i++) {
    ctx.strokeStyle = rand() < 0.5 ? `rgba(255,255,255,${0.05 + rand() * 0.16})` : `rgba(84,90,100,${0.03 + rand() * 0.1})`;
    ctx.lineWidth = R * (0.0015 + rand() * 0.003);
    ctx.beginPath();
    if (radial) {
      const a = rand() * TAU;
      const r0 = R * (0.4 + rand() * 0.4);
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * R * 1.3, Math.sin(a) * R * 1.3);
    } else ctx.arc(0, 0, rand() * R, 0, TAU);
    ctx.stroke();
  }
}

/** Brillo en abanico típico del acero torneado: lóbulos claros y oscuros alrededor del centro. */
export function paintLobes(ctx: Ctx, R: number, lobes: number, strength: number, color = '255,255,255') {
  const g = ctx.createConicGradient(0.6, 0, 0);
  for (let k = 0; k < lobes; k++) {
    g.addColorStop(k / lobes, `rgba(${color},0)`);
    g.addColorStop((k + 0.5) / lobes, `rgba(${color},${strength})`);
  }
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(-R * 1.4, -R * 1.4, R * 2.8, R * 2.8);
}

/** Leyenda grabada en arco sobre fondo transparente, centrada a las 12. `at` es el radio relativo. */
export function arcLegend(text: string, at: number, an: number, opts: { size?: number; color?: string; weight?: number } = {}): Texture {
  const [c, ctx] = canvas(1024);
  ctx.translate(512, 512);
  arcText(ctx, text, 512 * at, 0, `${opts.weight ?? 600} ${opts.size ?? 44}px Arial, sans-serif`, opts.color ?? '#4a5058', 4);
  return finish(c, an);
}
