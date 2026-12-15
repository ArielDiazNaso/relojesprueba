import { CircleGeometry, Group, Mesh, MeshPhysicalMaterial, Shape, TorusGeometry, CylinderGeometry, type Texture } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gilt, ruby } from '../materials';
import { finish, makeDateDiscTexture, makePerlageTexture } from '../textures';
import { flatRing, gearGeometry } from './helpers';
import { arcLegend, brushedTexture } from './kitTextures';
import { board, ext, roundRect, satin, screw, sector, shiny, TAU, zCyl, type XY } from './kit';

export interface MovementLayer {
  group: Group;
  distance: number;
  range: [number, number];
}

/** Devanado de la bobina: hilos finos de cobre, uno al lado del otro. */
function coilTexture(an: number): Texture {
  const [c, ctx] = board(64, 512);
  for (let y = 0; y < 512; y += 8) {
    const g = ctx.createLinearGradient(0, y, 0, y + 8);
    g.addColorStop(0, '#6e3512');
    g.addColorStop(0.5, '#f0a565');
    g.addColorStop(1, '#6e3512');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, 64, 8);
  }
  return finish(c, an);
}

/**
 * Calibre de cuarzo que se abre en cinco capas: calendario, platina, tren de rodaje con sus motores
 * paso a paso, puente de circuito con bobina y cristal de cuarzo, y pila con fleje y tornillos.
 * `subs` son los ejes de las subesferas; con `chrono`, cada uno lleva su corazón de puesta a cero.
 */
export function buildQuartzLayers(o: { an: number; subs: XY[]; legend: string; chrono?: boolean; r?: number; goldPlate?: boolean }) {
  const { an, subs } = o;
  const R = o.r ?? 14.2;
  const steel = shiny();
  const brushed = satin(0.32);
  const brass = gilt();
  const jewel = ruby();
  const slot = new MeshPhysicalMaterial({ color: '#1a1c20', roughness: 0.6, metalness: 0.4 });

  /* 1 · Calendario: disco de fechas, rueda de horas, muelle saltador y ejes */
  const calendar = new Group();
  calendar.name = 'calendario';
  const dateRing = flatRing(R - 3.4, R - 0.4, 0.05, 0.05, new MeshPhysicalMaterial({ map: makeDateDiscTexture((R - 3.4) / (R - 0.4), an), roughness: 0.5 }), 160);
  const hourWheel = new Mesh(gearGeometry(42, 2.9, 0.25), brass);
  hourWheel.position.z = -0.5;
  const driver = new Mesh(gearGeometry(28, 1.9, 0.25), brass);
  driver.position.set(4.2, -1.9, -0.5);
  const jumper = new Mesh(ext(roundRect(new Shape(), 6.4, 0.5, 0.2), 0.18, 0.03), steel);
  jumper.position.set(6.4, -6.2, -0.35);
  jumper.rotation.z = -0.75;
  calendar.add(dateRing, hourWheel, driver, jumper, zCyl(0.6, 1.5, steel, 0, 0, -0.2, 24));
  for (const [x, y] of subs) calendar.add(zCyl(0.28, 1.5, steel, x, y, -0.2, 16), zCyl(0.9, 0.2, brass, x, y, -0.6, 28));

  /* 2 · Platina metálica graneada, con rubíes, tija y palanca de puesta en hora */
  const plate = new Group();
  plate.name = 'platina';
  const perlage = makePerlageTexture(an);
  perlage.repeat.set(2, 2);
  const plateMat = new MeshPhysicalMaterial({ color: o.goldPlate ? '#ecd9a8' : '#e2e5ea', map: perlage, metalness: 0.9, roughness: 0.36, envMapIntensity: 1.5 });
  const face = new Mesh(new CircleGeometry(R - 0.1, 128), plateMat);
  const back = new Mesh(new CircleGeometry(R - 0.1, 128), plateMat);
  face.position.z = -1.58;
  back.position.z = -2.62;
  back.rotation.y = Math.PI;
  const stem = new Mesh(new CylinderGeometry(0.32, 0.32, 9.6, 16), steel);
  stem.rotation.z = Math.PI / 2;
  stem.position.set(R + 2, 0, -1.4);
  const lever = new Mesh(ext(roundRect(new Shape(), 5, 1.1, 0.5), 0.25, 0.04), brushed);
  lever.rotation.z = 0.6;
  lever.position.set(10.2, 2.6, -2.98);
  plate.add(zCyl(R, 1, brushed, 0, 0, -2.1, 128), face, back, stem, lever);
  for (const [x, y] of [[0, 0], ...subs, [4.1, 4.4], [-4.8, -4.2]] as XY[]) {
    const ring = new Mesh(new TorusGeometry(0.56, 0.13, 8, 24), brass);
    ring.position.set(x, y, -2.66);
    plate.add(zCyl(0.42, 0.2, jewel, x, y, -2.66, 20), ring);
  }

  /* 3 · Tren de rodaje: ruedas engranadas, motores con rotor imantado y, en cronógrafos, corazones de puesta a cero */
  const train = new Group();
  train.name = 'tren';
  const wheels: { mesh: Mesh; speed: number }[] = [];
  const wheel = (x: number, y: number, r: number, speed: number, z = -3.05) => {
    const m = new Mesh(gearGeometry(Math.round(r * 15), r, 0.26), brass);
    m.position.set(x, y, z);
    train.add(m, zCyl(0.4, 0.9, steel, x, y, z + 0.1, 16));
    wheels.push({ mesh: m, speed });
  };
  wheel(0, 0, 3.0, -TAU / 60);
  wheel(4.1, 4.4, 3.3, TAU / 66);
  wheel(9.2, 5.6, 2.2, -TAU / 44, -3.3);
  wheel(-4.8, -4.2, 3.6, TAU / 72);
  const magnet = new MeshPhysicalMaterial({ color: '#5a2320', metalness: 0.5, roughness: 0.3, clearcoat: 0.7 });
  const motors: Group[] = [];
  const motor = (x: number, y: number, k: number, turn: number) => {
    const rotor = new Group();
    rotor.position.set(x, y, -3.1);
    rotor.add(zCyl(0.85 * k, 0.5, magnet, 0, 0, 0, 28), new Mesh(new RoundedBoxGeometry(0.28, 1.6 * k, 0.54, 1, 0.06), steel));
    const s = roundRect(new Shape(), 6.2 * k, 2.6 * k, 0.9 * k);
    s.holes.push(new Shape().absarc(0, 0, 1.0 * k, 0, TAU, true) as Shape);
    const stator = new Mesh(ext(s, 0.22, 0.03), brushed);
    stator.rotation.z = turn;
    stator.position.set(x, y, -3.35);
    train.add(rotor, stator);
    motors.push(rotor);
  };
  motor(10.4, 1.9, 0.85, 1.2);
  subs.forEach(([x, y], i) => {
    const l = Math.hypot(x, y) || 1;
    const [px, py] = [-y / l, x / l];
    wheel(x, y, 2.0, (i % 2 ? 1 : -1) * (TAU / 40), -3.2);
    motor(x * 1.18 + px * 3.5, y * 1.18 + py * 3.5, 0.7, i * 1.1);
    if (o.chrono) {
      // Corazón de puesta a cero y martillo del cronógrafo
      const heart = new Shape();
      heart.moveTo(0, -0.95);
      heart.bezierCurveTo(1.5, 0.1, 0.9, 1.1, 0, 0.45);
      heart.bezierCurveTo(-0.9, 1.1, -1.5, 0.1, 0, -0.95);
      const h = new Mesh(ext(heart, 0.18, 0.03), steel);
      h.position.set(x, y, -3.62);
      const hammer = new Mesh(ext(roundRect(new Shape(), 4.6, 0.75, 0.3), 0.18, 0.04), brushed);
      hammer.position.set(x - px * 2.6, y - py * 2.6, -3.62);
      hammer.rotation.z = Math.atan2(py, px) + 0.25;
      train.add(h, hammer);
    }
  });

  /* 4 · Puente de circuito: puente cepillado y grabado, placa con pistas, cristal de cuarzo y bobina */
  const circuit = new Group();
  circuit.name = 'circuito';
  const bridge = new Mesh(ext(sector(new Shape(), 5.6, R - 0.7, 0.5, 2.75), 0.4, 0.07, 48), new MeshPhysicalMaterial({ color: '#dde1e6', map: brushedTexture(an), metalness: 0.92, roughness: 0.3, envMapIntensity: 1.6 }));
  bridge.position.z = -4.0;
  const legend = new Mesh(
    new CircleGeometry(R, 96),
    new MeshPhysicalMaterial({ map: arcLegend(o.legend, 0.7, an), transparent: true, alphaTest: 0.2, metalness: 0.4, roughness: 0.5 }),
  );
  legend.rotation.y = Math.PI;
  legend.position.z = -4.09;
  const pcb = new Mesh(ext(sector(new Shape(), 4.2, R - 1.2, 3.1, 4.35), 0.3, 0.04, 40), new MeshPhysicalMaterial({ color: '#1f5a3d', metalness: 0.2, roughness: 0.35, clearcoat: 0.9 }));
  pcb.position.z = -3.9;
  circuit.add(bridge, legend, pcb);
  const copper = new MeshPhysicalMaterial({ color: '#d98a4a', metalness: 1, roughness: 0.28, envMapIntensity: 1.4 });
  for (let i = 0; i < 7; i++) {
    const r = 5.2 + i * 0.95;
    const track = new Mesh(new TorusGeometry(r, 0.07, 6, 40, 0.55 + (i % 3) * 0.18), copper);
    track.rotation.z = 3.25 + (i % 2) * 0.12;
    track.position.z = -3.96;
    circuit.add(track);
  }
  const chip = new Mesh(new RoundedBoxGeometry(2.3, 2.3, 0.5, 2, 0.12), new MeshPhysicalMaterial({ color: '#101114', roughness: 0.45, clearcoat: 0.6 }));
  chip.position.set(-7.2, -5.2, -4.15);
  chip.rotation.z = 0.6;
  const crystal = new Mesh(new CylinderGeometry(0.8, 0.8, 4.8, 32), steel);
  crystal.position.set(-10.2, 0.9, -4.2);
  crystal.rotation.z = -0.12;
  const coil = new Mesh(new CylinderGeometry(1.15, 1.15, 7.2, 40), new MeshPhysicalMaterial({ map: coilTexture(an), metalness: 0.95, roughness: 0.3, envMapIntensity: 1.5 }));
  const core = new Mesh(new RoundedBoxGeometry(1.0, 10.4, 0.5, 2, 0.12), brushed);
  for (const m of [coil, core]) {
    m.rotation.z = 0.95;
    m.position.set(-2.4, -10.2, -4.2);
  }
  circuit.add(chip, crystal, coil, core);

  /* 5 · Pila en su alojamiento, fleje de contacto y tornillos */
  const cell = new Group();
  cell.name = 'pila';
  const [bx, by] = [5.6, -5.0];
  const seat = new Mesh(new TorusGeometry(5.5, 0.3, 12, 80), new MeshPhysicalMaterial({ color: '#222429', roughness: 0.5 }));
  seat.position.set(bx, by, -4.2);
  const pos = zCyl(5.2, 1.4, shiny('#dfe2e6'), bx, by, -4.6, 80);
  const lip = new Mesh(new TorusGeometry(4.5, 0.12, 8, 80), brushed);
  lip.position.set(bx, by, -5.3);
  const mark = new Mesh(new CircleGeometry(4.4, 64), new MeshPhysicalMaterial({ map: batteryTexture(an), metalness: 0.85, roughness: 0.3, envMapIntensity: 1.5 }));
  mark.rotation.y = Math.PI;
  mark.position.set(bx, by, -5.31);
  const clip = new Mesh(ext(roundRect(new Shape(), 8.4, 1.3, 0.4), 0.2, 0.04), brass);
  clip.rotation.z = 2.5;
  clip.position.set(bx + 2.6, by - 1.9, -5.62);
  cell.add(seat, pos, lip, mark, clip);
  for (const [x, y] of [[-11.6, 4.4], [-4.4, 11.6], [4.8, 11.4], [10.9, 5.6], [-10.2, -7.0], [0.4, -12.6], [11.6, -6.4]] as XY[]) {
    cell.add(screw(0.75, x, y, -4.55, x + y, steel, slot, { back: true }));
  }

  return {
    layers: [
      { group: calendar, distance: 6, range: [0.42, 0.94] },
      { group: plate, distance: 13, range: [0.36, 0.9] },
      { group: train, distance: 20, range: [0.3, 0.84] },
      { group: circuit, distance: 28, range: [0.24, 0.78] },
      { group: cell, distance: 36, range: [0.16, 0.7] },
    ] as MovementLayer[],
    /** Punto visible del tren, para la etiqueta. */
    label: { parent: train, at: [9.2, 5.6, -3.4] as [number, number, number] },
    /** Cuarzo: todo avanza un paso por segundo. */
    animate: (elapsed: number) => {
      const step = Math.floor(elapsed);
      for (const r of motors) r.rotation.z = step * Math.PI;
      for (const w of wheels) w.mesh.rotation.z = step * w.speed;
    },
  };
}

function batteryTexture(an: number): Texture {
  const [c, ctx] = board(512, 512);
  ctx.fillStyle = '#e8eaee';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#5c626b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 150px Arial, sans-serif';
  ctx.fillText('+', 256, 170);
  ctx.font = '600 54px Arial, sans-serif';
  ctx.fillText('1,55 V', 256, 290);
  ctx.font = '500 34px Arial, sans-serif';
  ctx.fillText('SILVER OXIDE', 256, 360);
  return finish(c, an);
}
