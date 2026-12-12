import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';

/**
 * Texturas del ATOMIK Super 17 Rubis «Monorail», dibujadas en canvas según las fotos de la pieza.
 * Las circulares usan mapeo plano: el canvas cubre el diámetro de la esfera o de la tapa.
 */

const SANS = '"Century Gothic", Futura, "Avenir Next", "Helvetica Neue", Arial, sans-serif';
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
  t.colorSpace = color ? SRGBColorSpace : NoColorSpace;
  t.anisotropy = maxAnisotropy;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Posición (mm desde el centro) de la subesfera de segundos a las 6. */
export const AT_SUB_Y = 7.0;

/** Esfera sunburst bordó: rayos finos desde el centro, degradado oscuro al borde, leyendas y segundero en cruz. */
export function makeAtomikDialTexture(radius: number, maxAnisotropy: number, size = 2048): Texture {
  const [c, ctx] = canvas(size);
  const R = size / 2;
  const mm = R / radius;
  ctx.translate(R, R);

  const base = ctx.createRadialGradient(0, -R * 0.05, R * 0.02, 0, 0, R);
  base.addColorStop(0, '#c4162f');
  base.addColorStop(0.35, '#9d1226');
  base.addColorStop(0.72, '#5a0b18');
  base.addColorStop(1, '#2b050c');
  ctx.fillStyle = base;
  ctx.fillRect(-R, -R, size, size);

  const rnd = seeded(1967);
  for (let i = 0; i < 3200; i++) {
    const a = rnd() * TAU;
    ctx.strokeStyle = rnd() < 0.5 ? `rgba(255,120,130,${0.03 + rnd() * 0.07})` : `rgba(20,0,4,${0.05 + rnd() * 0.1})`;
    ctx.lineWidth = 0.7 + rnd() * 1.6;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * R * 0.03, -Math.cos(a) * R * 0.03);
    ctx.lineTo(Math.sin(a) * R, -Math.cos(a) * R);
    ctx.stroke();
  }
  if (typeof ctx.createConicGradient === 'function') {
    const g = ctx.createConicGradient(0.7, 0, 0);
    for (let k = 0; k < 2; k++) {
      g.addColorStop(k / 2, 'rgba(255,150,150,0)');
      g.addColorStop(k / 2 + 0.08, 'rgba(255,150,150,0.2)');
      g.addColorStop(k / 2 + 0.16, 'rgba(255,150,150,0)');
    }
    g.addColorStop(1, 'rgba(255,150,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.fill();
  }

  // Pista de minutos plateada al borde
  ctx.strokeStyle = 'rgba(225,220,214,0.7)';
  ctx.lineWidth = 0.08 * mm;
  ctx.beginPath();
  ctx.arc(0, 0, 14.1 * mm, 0, TAU);
  ctx.stroke();
  for (let m = 0; m < 60; m++) {
    ctx.save();
    ctx.rotate((m / 60) * TAU);
    const five = m % 5 === 0;
    ctx.fillStyle = 'rgba(232,228,220,0.85)';
    ctx.fillRect(-(five ? 0.09 : 0.05) * mm, -14.1 * mm, (five ? 0.18 : 0.1) * mm, (five ? 0.9 : 0.55) * mm);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const print = (text: string, x: number, y: number, px: number, weight = 600, spacing = 0.06) => {
    ctx.font = `${weight} ${px * mm}px ${SANS}`;
    if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacing * mm}px`;
    ctx.fillStyle = 'rgba(20,0,4,0.55)';
    ctx.fillText(text, x * mm + 0.05 * mm, -y * mm + 0.05 * mm);
    ctx.fillStyle = '#efe9df';
    ctx.fillText(text, x * mm, -y * mm);
  };
  print('INCABLOC', -6.0, -0.5, 0.95);
  print('17 RUBIS', 6.0, -0.5, 0.95);
  print('SUPER', 0, -3.7, 1.15, 700, 0.14);
  print('SWISS', -2.6, -13.2, 0.55, 600, 0.12);
  print('MADE', 2.6, -13.2, 0.55, 600, 0.12);

  // Emblema alado bajo la firma: rueda con dos alas, en relieve plateado
  ctx.save();
  ctx.translate(0, -3.9 * mm);
  ctx.strokeStyle = '#e9e3d8';
  ctx.fillStyle = '#e9e3d8';
  ctx.lineWidth = 0.1 * mm;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.moveTo(s * 0.55 * mm, (-0.1 + k * 0.05) * mm);
      ctx.quadraticCurveTo(s * (1.6 + k * 0.28) * mm, (-0.95 + k * 0.08) * mm, s * (2.9 - k * 0.12) * mm, (-0.2 + k * 0.3) * mm);
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.arc(0, 0.1 * mm, 0.62 * mm, 0, TAU);
  ctx.lineWidth = 0.14 * mm;
  ctx.stroke();
  for (let k = 0; k < 6; k++) {
    ctx.beginPath();
    ctx.moveTo(0, 0.1 * mm);
    ctx.lineTo(Math.cos((k / 6) * TAU) * 0.55 * mm, 0.1 * mm + Math.sin((k / 6) * TAU) * 0.55 * mm);
    ctx.lineWidth = 0.06 * mm;
    ctx.stroke();
  }
  ctx.restore();

  // ATOMIK en letras plateadas (relieve simulado con sombra)
  print('ATOMIK', 0, 6.3, 1.85, 800, 0.16);

  // Segundero pequeño a las 6: cruz fina con marcas
  ctx.save();
  ctx.translate(0, AT_SUB_Y * mm);
  ctx.strokeStyle = '#efe9df';
  ctx.lineWidth = 0.09 * mm;
  ctx.beginPath();
  ctx.moveTo(-3.4 * mm, 0);
  ctx.lineTo(3.4 * mm, 0);
  ctx.moveTo(0, -3.4 * mm);
  ctx.lineTo(0, 3.4 * mm);
  ctx.stroke();
  ctx.restore();
  return finish(c, maxAnisotropy);
}

/** Tapa trasera: acero pulido rayado, placa ovalada y el monorriel con «MONORAIL» y «SWISS» en relieve. */
export function makeAtomikCaseBackTexture(maxAnisotropy: number, size = 1024): { map: Texture; bump: Texture } {
  const [c, ctx] = canvas(size);
  const [cb, bctx] = canvas(size);
  const R = size / 2;
  const rnd = seeded(33);
  ctx.fillStyle = '#c6cacf';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const l = 20 + rnd() * 120;
    const a = rnd() * Math.PI;
    ctx.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(70,74,82,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  ctx.translate(R, R);
  bctx.translate(R, R);

  // Placa central en relieve
  const plate = (k: CanvasRenderingContext2D, fill: string) => {
    k.fillStyle = fill;
    k.beginPath();
    k.ellipse(0, 0, R * 0.66, R * 0.56, -0.05, 0, TAU);
    k.fill();
  };
  plate(ctx, '#a7acb3');
  plate(bctx, '#b4b4b4');
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * 0.66, R * 0.56, -0.05, 0, TAU);
  ctx.stroke();

  const raise = (draw: (k: CanvasRenderingContext2D, color: string, line: boolean) => void) => {
    draw(ctx, '#d6d9de', false);
    draw(bctx, '#ffffff', true);
  };
  // Monorriel: cuerpo aerodinámico de nariz curva, ventanillas y viga elevada
  raise((k, color) => {
    k.save();
    k.rotate(0.28);
    k.fillStyle = color;
    k.strokeStyle = color;
    k.beginPath();
    k.moveTo(-R * 0.5, -R * 0.1);
    k.lineTo(R * 0.28, -R * 0.1);
    k.quadraticCurveTo(R * 0.52, -R * 0.1, R * 0.56, R * 0.06);
    k.quadraticCurveTo(R * 0.4, R * 0.14, R * 0.2, R * 0.14);
    k.lineTo(-R * 0.5, R * 0.14);
    k.quadraticCurveTo(-R * 0.54, R * 0.02, -R * 0.5, -R * 0.1);
    k.closePath();
    k.fill();
    k.fillStyle = color === '#ffffff' ? '#505050' : '#8c9097';
    for (let i = 0; i < 9; i++) k.fillRect(-R * 0.43 + i * R * 0.067, -R * 0.06, R * 0.045, R * 0.075);
    k.fillStyle = color;
    k.fillRect(-R * 0.58, R * 0.17, R * 1.1, R * 0.045);
    k.beginPath();
    k.moveTo(-R * 0.46, -R * 0.1);
    k.quadraticCurveTo(-R * 0.46, -R * 0.2, -R * 0.4, -R * 0.2);
    k.lineTo(-R * 0.3, -R * 0.12);
    k.fill();
    k.restore();
  });
  const label = (text: string, y: number, px: number) =>
    raise((k, color) => {
      k.fillStyle = color;
      k.textAlign = 'center';
      k.textBaseline = 'middle';
      k.font = `700 ${px}px ${SANS}`;
      if ('letterSpacing' in k) (k as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px * 0.08}px`;
      k.fillText(text, 0, y);
    });
  label('MONORAIL', -R * 0.36, R * 0.13);
  label('SWISS', R * 0.4, R * 0.1);
  return { map: finish(c, maxAnisotropy), bump: finish(cb, maxAnisotropy, false) };
}

/** Piel de reptil: escamas ovaladas ámbar con borde oscuro y pespunte marrón a los costados. */
export function makeAtomikSnakeTexture(maxAnisotropy: number): { map: Texture; bump: Texture } {
  const W = 256;
  const H = 512;
  const [c, ctx] = canvas(W, H);
  const [cb, bctx] = canvas(W, H);
  const rnd = seeded(8);
  ctx.fillStyle = '#4a250e';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#2a2a2a';
  bctx.fillRect(0, 0, W, H);
  const sw = 50;
  const sh = 84;
  for (let row = -1; row * sh * 0.52 < H + sh; row++) {
    const y = row * sh * 0.52;
    for (let col = -1; col * sw < W + sw; col++) {
      const x = col * sw + (row % 2 ? sw / 2 : 0);
      for (const wrapY of [0, H]) {
        const yy = y + wrapY;
        const g = ctx.createRadialGradient(x - 3, yy - 10, 2, x, yy, sh * 0.5);
        g.addColorStop(0, '#c9822f');
        g.addColorStop(0.55, '#a8641e');
        g.addColorStop(1, `rgb(${88 + rnd() * 16},${46 + rnd() * 10},16)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, yy, sw * 0.44, sh * 0.47, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,200,130,0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x - 1, yy - 2, sw * 0.36, sh * 0.38, 0, Math.PI * 1.1, Math.PI * 1.75);
        ctx.stroke();
        const gb = bctx.createRadialGradient(x, yy - 4, 1, x, yy, sh * 0.5);
        gb.addColorStop(0, '#ffffff');
        gb.addColorStop(1, '#707070');
        bctx.fillStyle = gb;
        bctx.beginPath();
        bctx.ellipse(x, yy, sw * 0.44, sh * 0.47, 0, 0, TAU);
        bctx.fill();
      }
    }
  }
  // Pespunte marrón oscuro
  const stitch = 20;
  for (const x of [W * 0.07, W * 0.93]) {
    for (let y = stitch / 2; y < H; y += stitch) {
      ctx.strokeStyle = '#2e1507';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 2, y - stitch * 0.34);
      ctx.lineTo(x + 2, y + stitch * 0.34);
      ctx.stroke();
      bctx.strokeStyle = '#303030';
      bctx.lineWidth = 5;
      bctx.beginPath();
      bctx.moveTo(x - 2, y - stitch * 0.34);
      bctx.lineTo(x + 2, y + stitch * 0.34);
      bctx.stroke();
    }
  }
  return { map: finish(c, maxAnisotropy, true, true), bump: finish(cb, maxAnisotropy, false, true) };
}
