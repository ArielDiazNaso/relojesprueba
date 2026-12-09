import { CanvasTexture, ClampToEdgeWrapping, NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { TANK } from './dimensions';

/**
 * Texturas del reloj rectangular tipo Tank, dibujadas en canvas (sin imágenes externas).
 * Escala: PX píxeles por milímetro, con el origen en el centro de cada pieza.
 */

const PX = 80;
const SERIF = '"Bodoni Moda", "Didot", Georgia, serif';
// Números Art Déco: sans geométrica estirada en vertical
const DECO = '"Century Gothic", Futura, "Avenir Next", "Trebuchet MS", sans-serif';
const INK = '#1b1712';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  return [c, ctx];
}

function finish(c: HTMLCanvasElement, maxAnisotropy: number, repeat = false): Texture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = maxAnisotropy;
  t.wrapS = t.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}

/** Generador pseudoaleatorio con semilla: la pátina sale igual en cada carga. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Punto donde un rayo desde el centro corta un rectángulo de semiancho hw y semialto hh. */
function rayRect(a: number, hw: number, hh: number): [number, number] {
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const t = Math.min(hw / Math.max(1e-6, Math.abs(dx)), hh / Math.max(1e-6, Math.abs(dy)));
  return [dx * t, dy * t];
}

/** Escala de minutos tipo ferrocarril dentro de un rectángulo, en mm (ctx ya escalado a mm). */
function railTrack(ctx: CanvasRenderingContext2D, cx: number, cy: number, hw: number, hh: number, gap: number, ticks: number, line: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = INK;
  ctx.lineWidth = line;
  ctx.strokeRect(-hw, -hh, hw * 2, hh * 2);
  ctx.strokeRect(-hw + gap, -hh + gap, (hw - gap) * 2, (hh - gap) * 2);
  for (let i = 0; i < ticks; i++) {
    const a = (i / ticks) * Math.PI * 2;
    const [x1, y1] = rayRect(a, hw, hh);
    const [x2, y2] = rayRect(a, hw - gap, hh - gap);
    ctx.lineWidth = i % (ticks / 12) === 0 ? line * 2.4 : line;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Esfera crema envejecida: carril de minutos, números arábigos Art Déco, segundero cuadrado a las 6.
 * Lleva la marca de la tienda, como todas las esferas del sitio.
 */
export function makeTankDialTexture(brand: string, maxAnisotropy: number): Texture {
  const { w, h, seconds } = TANK.dial;
  const [c, ctx] = canvas(Math.round(w * PX), Math.round(h * PX));
  ctx.scale(PX, PX);
  ctx.translate(w / 2, h / 2);

  // Crema con pátina: más oscuro hacia los bordes y manchitas de época
  ctx.fillStyle = '#e6d9bb';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  const aged = ctx.createRadialGradient(0, 0, 3, 0, 0, h * 0.62);
  aged.addColorStop(0, 'rgba(255, 250, 235, 0.25)');
  aged.addColorStop(1, 'rgba(130, 95, 45, 0.28)');
  ctx.fillStyle = aged;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  const rnd = seeded(1925);
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(120, 85, 40, ${0.03 + rnd() * 0.09})`;
    ctx.beginPath();
    ctx.arc((rnd() - 0.5) * w, (rnd() - 0.5) * h, 0.04 + rnd() * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carril de minutos
  const hw = w / 2 - 0.9;
  const hh = h / 2 - 0.9;
  railTrack(ctx, 0, 0, hw, hh, 0.85, 60, 0.05);

  // Números arábigos Art Déco (sin el 6: ahí va el segundero)
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Como en los Tank de época: 11-12-1 arriba, 2-3-4 y 10-9-8 en los lados, 5 y 7 en las esquinas de abajo
  const nx = hw - 2.85;
  const ny = hh - 2.9;
  const place: Record<number, [number, number]> = {
    12: [0, -ny], 1: [nx, -ny], 2: [nx, -ny * 0.42], 3: [nx, 0], 4: [nx, ny * 0.42], 5: [nx, ny],
    7: [-nx, ny], 8: [-nx, ny * 0.42], 9: [-nx, 0], 10: [-nx, -ny * 0.42], 11: [-nx, -ny],
  };
  for (const [key, [x, y]] of Object.entries(place)) {
    const n = Number(key);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.62, 1.32);
    ctx.font = `600 ${n >= 10 ? 2.35 : 2.6}px ${DECO}`;
    ctx.fillText(String(n), 0, 0.08);
    ctx.restore();
  }

  // Segundero cuadrado a las 6
  const s = seconds;
  ctx.save();
  ctx.translate(0, -s.y);
  ctx.fillStyle = 'rgba(110, 80, 40, 0.07)';
  ctx.fillRect(-s.half, -s.half, s.half * 2, s.half * 2);
  ctx.strokeStyle = 'rgba(80, 55, 25, 0.14)';
  ctx.lineWidth = 0.02;
  for (let r = 0.3; r < s.half * 1.4; r += 0.14) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  railTrack(ctx, 0, -s.y, s.half, s.half, 0.55, 60, 0.035);
  ctx.fillStyle = INK;
  ctx.font = `500 0.62px ${DECO}`;
  ctx.fillText('60', 0, -s.y - s.half + 1.05);
  ctx.fillText('30', 0, -s.y + s.half - 1.0);
  ctx.fillText('15', s.half - 1.05, -s.y);
  ctx.fillText('45', -s.half + 1.05, -s.y);

  // Marca de la tienda bajo el 12 y origen junto al segundero
  ctx.font = `500 0.74px ${SERIF}`;
  ctx.fillText(brand.toUpperCase(), 0, -ny + 2.6);
  ctx.font = `400 0.46px ${SERIF}`;
  ctx.fillText('FIFTEEN JEWELS', 0, -ny + 3.45);
  const madeY = -s.y + s.half + 0.43;
  ctx.font = `500 0.42px ${DECO}`;
  ctx.fillText('SWISS MADE', 0.3, madeY);
  // Emblema suizo mínimo y lavado, casi imperceptible
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#b8473c';
  ctx.fillRect(-1.75, madeY - 0.22, 0.44, 0.44);
  ctx.fillStyle = '#f1e8d6';
  ctx.fillRect(-1.56, madeY - 0.15, 0.06, 0.3);
  ctx.fillRect(-1.68, madeY - 0.03, 0.3, 0.06);
  ctx.globalAlpha = 1;

  return finish(c, maxAnisotropy);
}

/** Oro cepillado con un grabado de volutas corrido: laterales de la caja. */
export function makeEngravedTexture(maxAnisotropy: number): Texture {
  const [c, ctx] = canvas(1024, 96);
  ctx.fillStyle = '#c99d55';
  ctx.fillRect(0, 0, 1024, 96);
  const rnd = seeded(239149);
  for (let i = 0; i < 400; i++) {
    ctx.strokeStyle = `rgba(${rnd() > 0.5 ? '255,235,190' : '90,60,20'}, ${0.05 + rnd() * 0.08})`;
    ctx.lineWidth = 1;
    const y = rnd() * 96;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(70, 45, 12, 0.85)';
  ctx.lineWidth = 3;
  // Bordes del grabado
  for (const y of [10, 86]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }
  // Volutas: una onda con hojas a cada lado
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= 1024; x += 4) {
    const y = 48 + Math.sin((x / 1024) * Math.PI * 16) * 20;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let k = 0; k < 16; k++) {
    const x = (k + 0.5) * 64;
    const up = k % 2 === 0;
    ctx.beginPath();
    ctx.arc(x, up ? 34 : 62, 11, up ? 0.2 : Math.PI + 0.2, up ? Math.PI - 0.2 : Math.PI * 2 - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + (up ? 8 : -8), up ? 36 : 60, 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  return finish(c, maxAnisotropy, true);
}

/** Tapa trasera: oro cepillado en círculos y grabados (afuera la numeración, adentro la patente). */
export function makeCaseBackTexture(lines: string[], maxAnisotropy: number, inside = false): Texture {
  const { w, h } = TANK.back;
  const [c, ctx] = canvas(Math.round(w * 40), Math.round(h * 40));
  ctx.scale(40, 40);
  ctx.translate(w / 2, h / 2);
  ctx.fillStyle = inside ? '#b88e4c' : '#c99d55';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 0.03;
  for (let r = 0.4; r < h; r += 0.12) {
    ctx.strokeStyle = `rgba(${Math.round(r * 10) % 2 ? '255,236,190' : '95,65,25'}, 0.09)`;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(60, 38, 10, 0.78)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `500 ${inside ? 1.0 : 1.25}px ${SERIF}`;
  const step = inside ? 1.6 : 2.2;
  lines.forEach((line, i) => ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * step));
  return finish(c, maxAnisotropy);
}

// Grotesca condensada de punzón, como la del grabado de la caja
const STAMP = '"Arial Narrow", "Roboto Condensed", "Helvetica Neue", Arial, sans-serif';

/**
 * Interior de la tapa: oro laminado envejecido, mate y con marcas de uso, y el grabado de la caja
 * tal como está en la pieza, centrado y en este orden. Devuelve el color y un mapa de relieve
 * (el texto queda hundido).
 */
export function makeCaseBackInsideTexture(w: number, h: number, maxAnisotropy: number): { map: Texture; bump: Texture } {
  const S = 48;
  const [c, ctx] = canvas(Math.round(w * S), Math.round(h * S));
  const [bc, bctx] = canvas(c.width, c.height);
  for (const x of [ctx, bctx]) {
    x.scale(S, S);
    x.translate(w / 2, h / 2);
  }

  // Base: dorado apagado, más oscuro hacia los bordes
  const g = ctx.createRadialGradient(0, -h * 0.05, 1, 0, 0, h * 0.62);
  g.addColorStop(0, '#d1ad72');
  g.addColorStop(0.65, '#bb955c');
  g.addColorStop(1, '#86663a');
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  bctx.fillStyle = '#c8c8c8';
  bctx.fillRect(-w / 2, -h / 2, w, h);

  // Granulado mate, manchas de pátina y rayas finas de uso
  const rnd = seeded(239149);
  for (let i = 0; i < 9000; i++) {
    const v = rnd() > 0.5 ? '255,232,190' : '50,32,12';
    ctx.fillStyle = `rgba(${v}, ${0.03 + rnd() * 0.07})`;
    ctx.fillRect(rnd() * w - w / 2, rnd() * h - h / 2, 0.05, 0.05);
  }
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(40, 26, 10, ${0.03 + rnd() * 0.06})`;
    ctx.beginPath();
    ctx.arc(rnd() * w - w / 2, rnd() * h - h / 2, 0.08 + rnd() * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 0.025;
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w - w / 2;
    const y = rnd() * h - h / 2;
    const a = rnd() * Math.PI;
    const l = 0.4 + rnd() * 2.6;
    ctx.strokeStyle = `rgba(${rnd() > 0.4 ? '235,210,165' : '45,30,12'}, ${0.12 + rnd() * 0.2})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  // Filo del escalón interior de la tapa
  ctx.strokeStyle = 'rgba(40, 26, 10, 0.55)';
  ctx.lineWidth = 0.35;
  ctx.strokeRect(-w / 2 + 0.2, -h / 2 + 0.2, w - 0.4, h - 0.4);

  // Grabado: cada trazo va en los dos lienzos (color oscuro y relieve hundido)
  const ink = (x: CanvasRenderingContext2D, bump: boolean) => {
    x.fillStyle = bump ? '#404040' : 'rgba(48, 30, 10, 0.82)';
    if (bump) x.filter = 'blur(1.5px)';
    x.strokeStyle = x.fillStyle;
  };
  const cap = 0.68; // alto de las mayúsculas en mm
  const lineStep = 1.22;
  const text = (x: CanvasRenderingContext2D, line: string, y: number) => {
    x.save();
    x.translate(0, y);
    x.scale(0.78, 1); // condensada
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = `600 ${cap * 1.36}px ${STAMP}`;
    x.fillText(line, 0, 0);
    x.restore();
  };
  const top = ['25 WORLD’S RECORDS', 'ROLLED GOLD', 'CASE', 'GUARANTEED TO WEAR', '10 YEARS'];
  const bottom = ['WARWICK QUALITY', 'BRITISH PATENT', '239149'];
  const y0 = -h * 0.17;
  const yStamp = y0 + top.length * lineStep + 0.35;
  const y1 = yStamp + 1.55;

  for (const [x, bump] of [[ctx, false], [bctx, true]] as const) {
    ink(x, bump);
    top.forEach((line, i) => text(x, line, y0 + i * lineStep));
    // Sello rectangular de esquinas cortadas con las letras RWC
    const sw = 1.65;
    const sh = 0.72;
    const k = 0.22;
    x.lineWidth = 0.13;
    x.beginPath();
    x.moveTo(-sw + k, yStamp - sh);
    x.lineTo(sw - k, yStamp - sh);
    x.lineTo(sw, yStamp - sh + k);
    x.lineTo(sw, yStamp + sh - k);
    x.lineTo(sw - k, yStamp + sh);
    x.lineTo(-sw + k, yStamp + sh);
    x.lineTo(-sw, yStamp + sh - k);
    x.lineTo(-sw, yStamp - sh + k);
    x.closePath();
    x.stroke();
    x.save();
    x.translate(0, yStamp + 0.04);
    x.scale(0.86, 1);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = `700 0.98px ${STAMP}`;
    x.fillText('RWC', 0, 0);
    x.restore();
    bottom.forEach((line, i) => text(x, line, y1 + i * lineStep));
    // BREVET con la cruz de patente suiza al final
    const yb = y1 + bottom.length * lineStep;
    text(x, 'BREVET', yb);
    x.save();
    x.translate(0, yb);
    x.scale(0.78, 1);
    x.font = `600 ${cap * 1.36}px ${STAMP}`;
    const half = x.measureText('BREVET').width / 2;
    x.restore();
    const cx = half * 0.78 + 0.55;
    x.fillRect(cx - 0.07, yb - 0.32, 0.14, 0.64);
    x.fillRect(cx - 0.32, yb - 0.07, 0.64, 0.14);
  }

  const bump = finish(bc, maxAnisotropy);
  bump.colorSpace = NoColorSpace;
  return { map: finish(c, maxAnisotropy), bump };
}

/** Cuero negro con poro y arrugas finas (sirve también como relieve). */
export function makeLeatherTexture(maxAnisotropy: number): Texture {
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = '#1a1817';
  ctx.fillRect(0, 0, 512, 512);
  const rnd = seeded(71808);
  for (let i = 0; i < 9000; i++) {
    const v = rnd() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v}, ${0.02 + rnd() * 0.06})`;
    ctx.beginPath();
    ctx.arc(rnd() * 512, rnd() * 512, 0.6 + rnd() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 140; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (rnd() - 0.5) * 30, y + (rnd() - 0.5) * 30, x + (rnd() - 0.5) * 50, y + (rnd() - 0.5) * 50);
    ctx.stroke();
  }
  return finish(c, maxAnisotropy, true);
}

/** Texto grabado sobre fondo transparente (puente del calibre). */
export function makeEngravingTexture(text: string, maxAnisotropy: number): Texture {
  const [c, ctx] = canvas(1024, 128);
  ctx.fillStyle = 'rgba(40, 42, 46, 0.85)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `500 54px ${SERIF}`;
  ctx.fillText(text, 512, 66);
  return finish(c, maxAnisotropy);
}
