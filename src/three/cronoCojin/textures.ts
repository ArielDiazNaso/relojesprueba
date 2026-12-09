import { CanvasTexture, ClampToEdgeWrapping, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { TACHY_VALUES, tachyAngle } from '../textures';

/**
 * Texturas del cronógrafo automático japonés de caja cojín (años setenta), dibujadas en canvas.
 * Las circulares cubren el diámetro exterior de su pieza con mapeo plano.
 */

const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const SERIF = '"Bodoni Moda", "Didot", Georgia, serif';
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

function finish(c: HTMLCanvasElement, maxAnisotropy: number, color = true, repeat = false): Texture {
  const t = new CanvasTexture(c);
  if (color) t.colorSpace = SRGBColorSpace;
  t.anisotropy = maxAnisotropy;
  t.wrapS = t.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}

/** Texto en arco centrado en `angle` (desde las 12, horario). `inward` lo escribe para leerse desde adentro. */
function arcText(ctx: CanvasRenderingContext2D, text: string, radius: number, angle: number, font: string, color: string, spacing = 0, inward = false) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0);
  const dir = inward ? -1 : 1;
  let a = angle - (dir * total) / radius / 2;
  chars.forEach((ch, i) => {
    a += (dir * widths[i]) / radius / 2;
    ctx.save();
    ctx.rotate(a);
    if (inward) {
      ctx.translate(0, -radius);
      ctx.rotate(Math.PI);
      ctx.fillText(ch, 0, 0);
    } else ctx.fillText(ch, 0, -radius);
    ctx.restore();
    a += (dir * widths[i]) / radius / 2;
  });
  ctx.restore();
}

/* ---------- Esfera champagne soleil ---------- */

export interface CojinDialLayout {
  /** Radio de la esfera en mm: el canvas cubre su diámetro. */
  r: number;
  sub: { y: number; r: number };
  firma: string;
}

/**
 * Esfera champagne con rayos soleil, minutería naranja al borde y leyendas impresas.
 * Los índices, el marco del día/fecha y la subesfera hundida son piezas en relieve aparte.
 */
export function makeChampagneDialTexture({ r, sub, firma }: CojinDialLayout, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / r;
  ctx.translate(R, R);

  // Base dorada: más clara al centro, cálida hacia el borde
  const base = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  base.addColorStop(0, '#e9d7ab');
  base.addColorStop(0.55, '#d7bd86');
  base.addColorStop(1, '#b8975c');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);

  // Soleil: rayos finos que alternan luz y sombra; el brillo gira con el reflejo del material
  for (let i = 0; i < 1440; i++) {
    const a = (i / 1440) * TAU;
    const light = 0.5 + 0.5 * Math.sin(a * 2 + 0.6);
    const jitter = ((i * 7919) % 97) / 97;
    ctx.strokeStyle =
      jitter > 0.5 ? `rgba(255,246,214,${0.05 + 0.16 * light * jitter})` : `rgba(96,70,28,${0.04 + 0.1 * (1 - light) * (1 - jitter)})`;
    ctx.lineWidth = size * 0.0012;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * R * 0.02, -Math.cos(a) * R * 0.02);
    ctx.lineTo(Math.sin(a) * R, -Math.cos(a) * R);
    ctx.stroke();
  }

  // Minutería al borde: rayitas naranjas, más largas cada cinco
  const rOut = R * 0.985;
  for (let s = 0; s < 300; s++) {
    const a = (s / 300) * TAU;
    const minute = s % 5 === 0;
    const five = s % 25 === 0;
    ctx.save();
    ctx.rotate(a);
    ctx.strokeStyle = minute ? '#c8741f' : 'rgba(200,116,31,0.7)';
    ctx.lineWidth = minute ? size * 0.0024 : size * 0.0011;
    ctx.beginPath();
    ctx.moveTo(0, -rOut);
    ctx.lineTo(0, -(rOut - mm * (five ? 1.25 : minute ? 0.95 : 0.45)));
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(160,96,30,0.75)';
  ctx.lineWidth = size * 0.0012;
  ctx.beginPath();
  ctx.arc(0, 0, rOut - mm * 0.45, 0, TAU);
  ctx.stroke();

  // Leyendas
  const ink = '#26211a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  const firmaPx = mm * (firma.length > 10 ? 0.95 : 1.45);
  ctx.font = `700 ${firmaPx}px ${SERIF}`;
  ctx.fillText(firma.toUpperCase(), 0, -mm * 6.1);
  ctx.font = `500 ${mm * 0.78}px ${SANS}`;
  ctx.fillText('CHRONOGRAPH', 0, -mm * 4.75);
  ctx.font = `500 ${mm * 0.62}px ${SANS}`;
  ctx.fillText('AUTOMATIC', 0, -mm * 3.85);
  // Código de esfera al pie, a los lados de la subesfera
  ctx.font = `500 ${mm * 0.36}px ${SANS}`;
  ctx.fillStyle = 'rgba(38,33,26,0.75)';
  ctx.fillText('JAPAN', -mm * 6.6, mm * 10.9);
  ctx.fillText('6139-6012 T', mm * 6.6, mm * 10.9);

  // Sombra de la subesfera hundida (debajo queda el hueco)
  ctx.fillStyle = 'rgba(40,28,10,0.35)';
  ctx.beginPath();
  ctx.arc(0, -sub.y * mm, (sub.r + 0.25) * mm, 0, TAU);
  ctx.fill();
  return finish(c, maxAnisotropy);
}

/** Subesfera negra mate de 30 minutos: índices blancos y 10-20-30. */
export function makeSubdialTexture(maxAnisotropy: number, size = 512): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, '#16181c');
  g.addColorStop(1, '#0a0b0d');
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, size, size);
  // Anillos concéntricos muy finos (acabado azuré)
  for (let r = R * 0.1; r < R * 0.72; r += R * 0.035) {
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  ctx.strokeStyle = '#ecebe6';
  for (let i = 0; i < 30; i++) {
    const major = i % 5 === 0;
    ctx.save();
    ctx.rotate((i / 30) * TAU);
    ctx.lineWidth = major ? size * 0.016 : size * 0.008;
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.94);
    ctx.lineTo(0, -R * (major ? 0.74 : 0.82));
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#ecebe6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${R * 0.3}px ${SANS}`;
  ctx.fillText('30', 0, -R * 0.5);
  ctx.fillText('10', R * 0.46, R * 0.28);
  ctx.fillText('20', -R * 0.46, R * 0.28);
  return finish(c, maxAnisotropy);
}

/** Anillo taquimétrico interno: negro satinado, escala blanca 500–60 y tramo azul en 500–400. */
export function makeTachyRingTexture(innerRatio: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  ctx.fillStyle = '#0c0d10';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fill();
  const band = R * (1 - innerRatio);
  const rIn = R * innerRatio;
  // Tramo azul entre 500 y 350, como en la pieza
  ctx.strokeStyle = '#2f6fa8';
  ctx.lineWidth = band * 0.42;
  ctx.beginPath();
  ctx.arc(0, 0, rIn + band * 0.72, tachyAngle(500) - Math.PI / 2 - 0.03, tachyAngle(350) - Math.PI / 2);
  ctx.stroke();
  // Rayitas finas
  ctx.strokeStyle = 'rgba(236,235,230,0.8)';
  for (let s = 7.2; s <= 60; s += 0.4) {
    ctx.save();
    ctx.rotate((s / 60) * TAU);
    ctx.lineWidth = size * 0.0011;
    ctx.beginPath();
    ctx.moveTo(0, -(rIn + band * 0.04));
    ctx.lineTo(0, -(rIn + band * 0.17));
    ctx.stroke();
    ctx.restore();
  }
  const px = band * 0.4;
  for (const v of [...TACHY_VALUES, 350, 220]) {
    if (v === 180 || v === 110 || v === 85) continue;
    const a = tachyAngle(v);
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = '#ecebe6';
    ctx.fillRect(-size * 0.0016, -(rIn + band * 0.04), size * 0.0032, band * 0.24);
    ctx.restore();
    arcText(ctx, String(v), rIn + band * 0.6, a, `500 ${px}px ${SANS}`, '#ecebe6');
  }
  arcText(ctx, 'TACHYMETER', rIn + band * 0.62, tachyAngle(500) * 0.52, `600 ${px * 0.72}px ${SANS}`, '#ecebe6', px * 0.12);
  return finish(c, maxAnisotropy);
}

/**
 * Disco de calendario: textos radiales, el elegido queda horizontal a las 3 (ángulo 0).
 * Sirve para el disco de fechas (1–31) y para el de días bilingüe.
 */
export function makeCalendarDiscTexture(entries: string[], textR: number, innerR: number, outerR: number, maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const k = R / outerR;
  ctx.translate(R, R);
  ctx.fillStyle = '#f1eee6';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.arc(0, 0, innerR * k, 0, TAU, true);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const longest = Math.max(...entries.map((e) => e.length));
  ctx.font = `700 ${k * (longest > 2 ? 1.45 : 1.7)}px ${SANS}`;
  entries.forEach((e, i) => {
    ctx.save();
    // Canvas: y hacia abajo. Antihorario en el reloj = horario en el canvas visto de frente.
    ctx.rotate(-(i / entries.length) * TAU);
    ctx.fillStyle = e === 'DOM' || e === 'SUN' ? '#b2302a' : '#14151a';
    ctx.fillText(e, textR * k, 0);
    ctx.restore();
  });
  return finish(c, maxAnisotropy);
}

/** Tapa trasera: acero cepillado con el grabado de la pieza en bajo relieve. Sirve de color y de relieve. */
export function makeCojinCaseBackTexture(lines: { firma?: string; serial: string; ref: string }, maxAnisotropy: number, size = 1024): { map: Texture; bump: Texture } {
  const make = (bump: boolean) => {
    const [c, ctx] = canvas(size);
    const R = size / 2;
    ctx.translate(R, R);
    ctx.fillStyle = bump ? '#bdbdbd' : '#d9dce1';
    ctx.fillRect(-R, -R, size, size);
    if (!bump) {
      // Cepillado circular y marcas finas de uso
      for (let r = R * 0.04; r < R; r += R * 0.008) {
        ctx.strokeStyle = `rgba(90,96,106,${0.05 + 0.05 * Math.sin(r * 0.29)})`;
        ctx.lineWidth = R * 0.004;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, TAU);
        ctx.stroke();
      }
      for (let i = 0; i < 60; i++) {
        const x = (((i * 7919) % 1000) / 1000 - 0.5) * R * 1.5;
        const y = (((i * 104729) % 1000) / 1000 - 0.5) * R * 1.5;
        const a = ((i * 37) % 180) * (Math.PI / 180);
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * R * 0.25, y + Math.sin(a) * R * 0.25);
        ctx.stroke();
      }
    }
    const ink = bump ? '#3a3a3a' : '#4a4f58';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    if (lines.firma) {
      ctx.font = `700 ${R * 0.12}px ${SERIF}`;
      ctx.fillText(lines.firma, 0, -R * 0.3);
    }
    ctx.font = `600 ${R * 0.072}px ${SANS}`;
    ctx.fillText('WATER RESISTANT', 0, -R * 0.15);
    ctx.font = `400 ${R * 0.075}px ${MONO}`;
    ctx.fillText([...lines.serial].join(' '), 0, -R * 0.02);
    ctx.font = `600 ${R * 0.065}px ${SANS}`;
    ctx.fillText('JAPAN   A', 0, R * 0.1);
    arcText(ctx, `STAINLESS STEEL   ${lines.ref}`, R * 0.43, Math.PI, `600 ${R * 0.072}px ${SANS}`, ink, R * 0.008, true);
    return finish(c, maxAnisotropy, !bump);
  };
  return { map: make(false), bump: make(true) };
}

/** Rotor: côtes circulares y la leyenda del calibre en arco. Se dibuja espejado para leerse desde el fondo. */
export function makeCojinRotorTexture(legend: string, firma: string | undefined, maxAnisotropy: number, size = 1024): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  ctx.translate(R, R);
  ctx.scale(-1, 1);
  ctx.fillStyle = '#e4e7eb';
  ctx.fillRect(-R, -R, size, size);
  for (let r = R * 0.12; r < R; r += R * 0.045) {
    const g = ctx.createRadialGradient(0, 0, r, 0, 0, r + R * 0.045);
    g.addColorStop(0, 'rgba(150,156,165,0.45)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(150,156,165,0.45)');
    ctx.strokeStyle = g;
    ctx.lineWidth = R * 0.045;
    ctx.beginPath();
    ctx.arc(0, 0, r + R * 0.022, 0, TAU);
    ctx.stroke();
  }
  // El rotor ocupa la mitad de abajo (ángulo π desde las 12)
  if (firma) arcText(ctx, firma, R * 0.62, Math.PI, `700 ${R * 0.11}px ${SERIF}`, '#3b4048', R * 0.02, true);
  arcText(ctx, legend, R * 0.8, Math.PI, `600 ${R * 0.06}px ${SANS}`, '#3b4048', R * 0.012, true);
  return finish(c, maxAnisotropy);
}

/** Nylon tejido de la correa NATO: negro con dos franjas amarillas a lo largo. u = ancho, v = largo. */
export function makeNatoTexture(maxAnisotropy: number, w = 256, h = 256): Texture {
  const [c, ctx] = canvas(w, h);
  // Franjas: negro, amarillo, negro, amarillo, negro
  const bands: [number, string][] = [
    [0.15, '#121316'],
    [0.27, '#f1d21c'],
    [0.16, '#121316'],
    [0.27, '#f1d21c'],
    [0.15, '#121316'],
  ];
  let x = 0;
  for (const [f, col] of bands) {
    ctx.fillStyle = col;
    ctx.fillRect(x, 0, f * w + 1, h);
    x += f * w;
  }
  // Trama: costillas transversales y urdimbre fina
  for (let y = 0; y < h; y += 4) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, y, w, 1.4);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(0, y + 2, w, 1);
  }
  for (let i = 0; i < w; i += 3) {
    ctx.fillStyle = `rgba(0,0,0,${0.05 + ((i * 13) % 7) * 0.012})`;
    ctx.fillRect(i, 0, 1, h);
  }
  return finish(c, maxAnisotropy, true, true);
}
