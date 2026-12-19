import * as THREE from 'three';
import { drawLogo, logoHeight } from './logo';

/* Circuit boards for the exploded view. Each board is described once as a
   list of parts in scene units; the same list draws the board texture
   (solder mask, copper traces, gold pads, vias, white silkscreen) and places
   the 3D parts, so every chip sits exactly on its footprint. */

export type CompType =
  | 'qfp' | 'qfn' | 'sot' | 'mosfet' | 'cap' | 'res' | 'elcap' | 'xtal' | 'usbc'
  | 'jst' | 'led' | 'led5050' | 'inductor' | 'shield' | 'button' | 'patch' | 'shunt' | 'ufl';

export type Comp = {
  t: CompType;
  x: number;
  z: number;
  w: number;
  d: number;
  h?: number;
  label?: string;
  ref?: string;
  color?: string;
  glow?: boolean; // the FLYBIT core chip
  bottom?: boolean; // mounted on the underside
};

export type SilkText = { x: number; z: number; text: string; size: number; rot?: number; weight?: number; color?: string; align?: CanvasTextAlign };

export type BoardSpec = {
  w: number;
  d: number;
  round?: boolean;
  mask: string;
  trace: string;
  silk: string;
  pad?: string;
  seed: number;
  comps: Comp[];
  silkText: SilkText[];
  holes: { x: number; z: number; r: number }[];
  bigPads?: { x: number; z: number; w: number; d: number; label?: string }[];
  logo?: { x: number; z: number; w: number; dynamics?: boolean }; // centre + width
};

export const COMP_H: Record<CompType, number> = {
  qfp: 0.014, qfn: 0.009, sot: 0.009, mosfet: 0.011, cap: 0.008, res: 0.006, elcap: 0.15, xtal: 0.011,
  usbc: 0.026, jst: 0.032, led: 0.006, led5050: 0.016, inductor: 0.032, shield: 0.02, button: 0.012,
  patch: 0.03, shunt: 0.008, ufl: 0.012,
};

/* ───────────── seeded random ───────────── */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sprinkle 0402/0603 passives into free board space. */
function addPassives(spec: BoardSpec, count: number, margin = 0.012) {
  const r = rng(spec.seed * 7 + 3);
  const taken = spec.comps.map((c) => ({ x: c.x, z: c.z, w: c.w + 0.02, d: c.d + 0.02 }));
  if (spec.logo) {
    const lh = spec.logo.w * (spec.logo.dynamics ? 835 : 614) / 2000;
    taken.push({ x: spec.logo.x, z: spec.logo.z, w: spec.logo.w + 0.01, d: lh + 0.01 });
  }
  for (const t of spec.silkText) {
    const tw = t.text.length * t.size * 0.62, th = t.size * 1.2;
    const vertical = t.rot === 90 || t.rot === -90;
    taken.push({ x: t.x, z: t.z - t.size * 0.4, w: vertical ? th : tw, d: vertical ? tw : th });
  }
  let placed = 0, tries = 0, rn = 1, cn = 1;
  while (placed < count && tries < count * 40) {
    tries++;
    const vertical = r() < 0.5;
    const big = r() < 0.3;
    const w = big ? 0.026 : 0.02, d = big ? 0.014 : 0.011;
    const cw = vertical ? d : w, cd = vertical ? w : d;
    const x = (r() - 0.5) * (spec.w - cw - margin * 2);
    const z = (r() - 0.5) * (spec.d - cd - margin * 2);
    if (spec.round && Math.hypot(x, z) > spec.w / 2 - 0.03) continue;
    if (taken.some((t) => Math.abs(t.x - x) < (t.w + cw) / 2 + 0.004 && Math.abs(t.z - z) < (t.d + cd) / 2 + 0.004)) continue;
    if (spec.holes.some((hh) => Math.hypot(hh.x - x, hh.z - z) < hh.r + 0.025)) continue;
    if (spec.bigPads?.some((p) => Math.abs(p.x - x) < p.w / 2 + 0.02 && Math.abs(p.z - z) < p.d / 2 + 0.02)) continue;
    const isCap = r() < 0.55;
    spec.comps.push({ t: isCap ? 'cap' : 'res', x, z, w: cw, d: cd, ref: isCap ? `C${cn++}` : `R${rn++}` });
    taken.push({ x, z, w: cw, d: cd });
    placed++;
  }
  return spec;
}

/* ───────────── the boards ───────────── */
let cache: Record<string, BoardSpec> | null = null;

export function boards() {
  if (cache) return cache;
  const hole = (x: number, z: number, r = 0.016) => ({ x, z, r });

  // Flight controller: 36 mm square, 30.5 mm mounting
  const fc: BoardSpec = {
    w: 0.44, d: 0.44, mask: '#0b0c0f', trace: '#1c1f26', silk: '#ece7dc', seed: 11,
    holes: [hole(0.185, 0.185), hole(-0.185, 0.185), hole(0.185, -0.185), hole(-0.185, -0.185)],
    comps: [
      { t: 'qfp', x: 0, z: 0.01, w: 0.13, d: 0.13, glow: true, ref: 'U1' },
      { t: 'qfn', x: 0.115, z: -0.105, w: 0.036, d: 0.036, label: '6AX\nIMU', ref: 'U2' },
      { t: 'qfn', x: -0.115, z: -0.11, w: 0.03, d: 0.026, label: 'BARO', ref: 'U3' },
      { t: 'sot', x: -0.125, z: 0.095, w: 0.05, d: 0.04, label: '128M\nFLASH', ref: 'U4' },
      { t: 'xtal', x: 0.11, z: 0.1, w: 0.042, d: 0.026, label: '8.000', ref: 'Y1' },
      { t: 'usbc', x: 0, z: 0.2, w: 0.075, d: 0.04, ref: 'J1' },
      { t: 'jst', x: -0.195, z: -0.005, w: 0.034, d: 0.12, ref: 'J2' },
      { t: 'jst', x: 0.195, z: -0.005, w: 0.034, d: 0.12, ref: 'J3' },
      { t: 'jst', x: 0, z: -0.198, w: 0.14, d: 0.032, ref: 'J4' },
      { t: 'led', x: 0.068, z: 0.165, w: 0.016, d: 0.01, color: '#2f8bff', ref: 'D1' },
      { t: 'led', x: 0.098, z: 0.165, w: 0.016, d: 0.01, color: '#ff3030', ref: 'D2' },
      { t: 'button', x: -0.075, z: 0.165, w: 0.028, d: 0.028, ref: 'SW1' },
      { t: 'sot', x: -0.07, z: -0.14, w: 0.03, d: 0.024, label: 'LDO', ref: 'U5' },
      { t: 'inductor', x: 0.06, z: -0.145, w: 0.04, d: 0.04, label: '4R7', ref: 'L1' },
    ],
    silkText: [
      { x: 0, z: -0.128, text: 'SHOW FC · REV 3', size: 0.011, weight: 600 },
      { x: -0.165, z: -0.08, text: '5V', size: 0.011, rot: -90 },
      { x: -0.165, z: 0.06, text: 'TX1', size: 0.011, rot: -90 },
      { x: 0.165, z: -0.08, text: 'SDA', size: 0.011, rot: 90 },
      { x: 0.165, z: 0.06, text: 'GND', size: 0.011, rot: 90 },
      { x: -0.05, z: -0.17, text: 'M1  M2  M3  M4', size: 0.011, align: 'center' },
      { x: 0, z: 0.14, text: '▲ FRONT', size: 0.012, weight: 700 },
    ],
    logo: { x: 0, z: -0.104, w: 0.1, dynamics: false },
  };
  addPassives(fc, 64);

  // AIO / 4-in-1 ESC
  const esc: BoardSpec = {
    w: 0.7, d: 0.95, mask: '#0a2a1c', trace: '#13402b', silk: '#f0ede4', seed: 23,
    holes: [hole(0.185, 0.185, 0.018), hole(-0.185, 0.185, 0.018), hole(0.185, -0.185, 0.018), hole(-0.185, -0.185, 0.018),
      hole(0.31, 0.43, 0.02), hole(-0.31, 0.43, 0.02), hole(0.31, -0.43, 0.02), hole(-0.31, -0.43, 0.02)],
    bigPads: [
      { x: 0.3, z: 0.25, w: 0.05, d: 0.04 }, { x: 0.3, z: 0.31, w: 0.05, d: 0.04 }, { x: 0.3, z: 0.37, w: 0.05, d: 0.04 },
      { x: -0.3, z: 0.25, w: 0.05, d: 0.04 }, { x: -0.3, z: 0.31, w: 0.05, d: 0.04 }, { x: -0.3, z: 0.37, w: 0.05, d: 0.04 },
      { x: 0.3, z: -0.25, w: 0.05, d: 0.04 }, { x: 0.3, z: -0.31, w: 0.05, d: 0.04 }, { x: 0.3, z: -0.37, w: 0.05, d: 0.04 },
      { x: -0.3, z: -0.25, w: 0.05, d: 0.04 }, { x: -0.3, z: -0.31, w: 0.05, d: 0.04 }, { x: -0.3, z: -0.37, w: 0.05, d: 0.04 },
      { x: -0.07, z: -0.44, w: 0.1, d: 0.05, label: '−' }, { x: 0.07, z: -0.44, w: 0.1, d: 0.05, label: '+' },
    ],
    comps: [
      { t: 'elcap', x: 0.0, z: -0.31, w: 0.1, d: 0.1, ref: 'C1' },
      { t: 'shunt', x: 0, z: -0.205, w: 0.09, d: 0.03, ref: 'R0' },
      { t: 'inductor', x: -0.1, z: 0.04, w: 0.07, d: 0.07, label: '100', ref: 'L1' },
      { t: 'qfn', x: 0.1, z: 0.04, w: 0.05, d: 0.05, label: 'BEC\n5V 3A', ref: 'U9' },
      { t: 'jst', x: 0, z: 0.13, w: 0.14, d: 0.032, ref: 'J1' },
    ],
    silkText: [
      { x: 0, z: -0.02, text: 'AIO 4-IN-1 ESC', size: 0.017, weight: 700 },
      { x: 0.24, z: 0.44, text: 'M1', size: 0.024, weight: 800 },
      { x: -0.24, z: 0.44, text: 'M2', size: 0.024, weight: 800 },
      { x: -0.24, z: -0.43, text: 'M3', size: 0.024, weight: 800 },
      { x: 0.24, z: -0.43, text: 'M4', size: 0.024, weight: 800 },
      { x: 0, z: -0.39, text: 'BATT', size: 0.016, weight: 700 },
      { x: 0, z: 0.175, text: 'FC CONNECTOR', size: 0.012 },
    ],
    logo: { x: 0, z: -0.075, w: 0.2, dynamics: false },
  };
  for (const sx of [1, -1]) {
    for (const sz of [1, -1]) {
      const cx = sx * 0.19, cz = sz * 0.31;
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 2; j++) {
          esc.comps.push({ t: 'mosfet', x: cx - sx * 0.01 + (i - 1) * 0.058, z: cz + (j - 0.5) * 0.075, w: 0.05, d: 0.06, label: '40V\nN-CH', ref: 'Q' });
        }
      }
      esc.comps.push({ t: 'qfn', x: sx * 0.07, z: sz * 0.31, w: 0.042, d: 0.042, label: 'GATE\nDRV', ref: 'U' });
      esc.comps.push({ t: 'qfn', x: sx * 0.07, z: sz * 0.225, w: 0.034, d: 0.034, label: 'ESC\nMCU', ref: 'U' });
    }
  }
  addPassives(esc, 120);

  // Show LED module (white board, LEDs on the underside)
  const led: BoardSpec = {
    w: 0.62, d: 0.9, mask: '#eeeee9', trace: '#d9d9d1', silk: '#1b1b1d', pad: '#c8a650', seed: 37,
    holes: [hole(0.26, 0.4, 0.016), hole(-0.26, 0.4, 0.016), hole(0.26, -0.4, 0.016), hole(-0.26, -0.4, 0.016)],
    comps: [
      { t: 'qfn', x: 0, z: 0.0, w: 0.05, d: 0.05, label: 'RGB\nDRV', ref: 'U1' },
      { t: 'qfn', x: 0.1, z: 0.0, w: 0.036, d: 0.036, label: 'PWM', ref: 'U2' },
      { t: 'sot', x: -0.1, z: 0.0, w: 0.04, d: 0.03, label: 'LDO', ref: 'U3' },
      { t: 'jst', x: 0, z: -0.39, w: 0.1, d: 0.03, ref: 'J1' },
    ],
    silkText: [
      { x: 0, z: 0.405, text: 'LUMA · SHOW LED · RGB', size: 0.014, weight: 700 },
    ],
  };
  for (let i = -1; i <= 1; i++) for (let j = -2; j <= 2; j++) {
    if (i === 0 && j === 0) continue;
    led.comps.push({ t: 'led5050', x: i * 0.18, z: j * 0.16, w: 0.07, d: 0.07, bottom: true, ref: 'D' });
  }
  led.logo = { x: 0, z: 0.34, w: 0.16, dynamics: true };
  addPassives(led, 50);

  // GNSS board inside the GPS puck
  const gps: BoardSpec = {
    w: 0.27, d: 0.27, round: true, mask: '#0d1838', trace: '#1a2a5a', silk: '#e9ecf5', seed: 51,
    holes: [hole(0.095, 0.095, 0.01), hole(-0.095, -0.095, 0.01)],
    comps: [
      { t: 'patch', x: 0, z: 0, w: 0.12, d: 0.12, ref: 'ANT1' },
      { t: 'qfn', x: 0.0, z: 0.098, w: 0.04, d: 0.028, label: 'GNSS\nRTK', ref: 'U1' },
    ],
    silkText: [{ x: 0, z: -0.068, text: 'RTK GNSS', size: 0.012, weight: 700 }],
    logo: { x: 0, z: -0.098, w: 0.07, dynamics: false },
  };
  addPassives(gps, 14);

  // Radio / mesh link
  const radio: BoardSpec = {
    w: 0.26, d: 0.18, mask: '#101114', trace: '#1e2128', silk: '#ece7dc', seed: 67,
    holes: [hole(0.11, 0.07, 0.009), hole(-0.11, -0.07, 0.009)],
    comps: [
      { t: 'shield', x: -0.02, z: 0, w: 0.15, d: 0.12, label: 'FLYBIT\nMESH', ref: 'U1' },
      { t: 'ufl', x: 0.09, z: -0.05, w: 0.024, d: 0.024, ref: 'J1' },
      { t: 'led', x: 0.1, z: 0.05, w: 0.012, d: 0.008, color: '#3dff8b', ref: 'D1' },
    ],
    silkText: [{ x: 0.075, z: 0.075, text: '2.4G', size: 0.012, weight: 700 }],
  };
  addPassives(radio, 10);

  cache = { fc, esc, led, gps, radio };
  return cache;
}

/* ───────────── drawing ───────────── */
function px(spec: BoardSpec, ppu: number) {
  return {
    x: (x: number) => (x + spec.w / 2) * ppu,
    y: (z: number) => (z + spec.d / 2) * ppu,
    s: (u: number) => u * ppu,
  };
}

function shade(hex: string, k: number) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, k);
  return `#${c.getHexString()}`;
}

function pinPoints(c: Comp, r: () => number): [number, number][] {
  const out: [number, number][] = [];
  if (c.t === 'cap' || c.t === 'res' || c.t === 'shunt') {
    const horiz = c.w >= c.d;
    out.push(horiz ? [c.x - c.w / 2, c.z] : [c.x, c.z - c.d / 2]);
    out.push(horiz ? [c.x + c.w / 2, c.z] : [c.x, c.z + c.d / 2]);
    return out;
  }
  const n = c.t === 'qfp' ? 10 : 3;
  for (let i = 0; i < n; i++) {
    const side = Math.floor(r() * 4);
    const f = (r() - 0.5) * 0.8;
    if (side === 0) out.push([c.x + f * c.w, c.z - c.d / 2 - 0.006]);
    if (side === 1) out.push([c.x + f * c.w, c.z + c.d / 2 + 0.006]);
    if (side === 2) out.push([c.x - c.w / 2 - 0.006, c.z + f * c.d]);
    if (side === 3) out.push([c.x + c.w / 2 + 0.006, c.z + f * c.d]);
  }
  return out;
}

/** Route like a real board: straight, then a 45° run into the target. */
function route(ax: number, ay: number, bx: number, by: number, flip: boolean): [number, number][] {
  const dx = bx - ax, dy = by - ay;
  const adx = Math.abs(dx), ady = Math.abs(dy);
  if (!flip) {
    if (adx > ady) return [[ax, ay], [bx - Math.sign(dx) * ady, ay], [bx, by]];
    return [[ax, ay], [ax, by - Math.sign(dy) * adx], [bx, by]];
  }
  if (adx > ady) return [[ax, ay], [ax + Math.sign(dx) * ady, by], [bx, by]];
  return [[ax, ay], [bx, ay + Math.sign(dy) * adx], [bx, by]];
}

export type BoardTextures = { map: THREE.CanvasTexture; glowA: THREE.CanvasTexture; glowB: THREE.CanvasTexture };

export function drawBoard(spec: BoardSpec, maxPx = 1024): BoardTextures {
  const ppu = maxPx / Math.max(spec.w, spec.d);
  const W = Math.round(spec.w * ppu), H = Math.round(spec.d * ppu);
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return { c, g: c.getContext('2d') as CanvasRenderingContext2D };
  };
  const base = mk(), ga = mk(), gb = mk();
  const g = base.g;
  const P = px(spec, ppu);
  const r = rng(spec.seed);
  const pad = spec.pad ?? '#d4b05a';

  // solder mask + faint texture
  g.fillStyle = spec.mask;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)';
    g.fillRect(r() * W, r() * H, 1.5, 1.5);
  }
  // copper pour under the mask (hatched ground plane)
  g.save();
  g.strokeStyle = shade(spec.mask, 0.025);
  g.lineWidth = 1;
  for (let x = -H; x < W; x += 7) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + H, H);
    g.stroke();
  }
  g.restore();

  // traces
  const pins = spec.comps.map((c) => pinPoints(c, r));
  const lines: [number, number][][] = [];
  const chips = spec.comps.map((c, i) => ({ c, i })).filter(({ c }) => c.t !== 'cap' && c.t !== 'res');
  spec.comps.forEach((c, i) => {
    const mine = pins[i];
    if (!mine.length) return;
    const isPassive = c.t === 'cap' || c.t === 'res';
    const links = isPassive ? (r() < 0.85 ? 1 : 0) : Math.min(mine.length, c.t === 'qfp' ? 10 : 3);
    for (let k = 0; k < links; k++) {
      const a = mine[k % mine.length];
      const other = chips[Math.floor(r() * chips.length)];
      if (!other || other.i === i) continue;
      const bl = pins[other.i];
      const b = bl[Math.floor(r() * bl.length)];
      lines.push(route(a[0], a[1], b[0], b[1], r() < 0.5));
    }
  });
  // short fan-out stubs and vias from the main chips (looks like a real layout)
  const vias: [number, number][] = [];
  for (const { c } of chips) {
    if (c.t !== 'qfp' && c.t !== 'mosfet' && c.t !== 'qfn') continue;
    const n = c.t === 'qfp' ? 28 : 4;
    for (let k = 0; k < n; k++) {
      const side = k % 4;
      const f = ((Math.floor(k / 4) + 0.5) / Math.ceil(n / 4) - 0.5) * 0.85;
      const len = 0.012 + r() * 0.03;
      let x0 = c.x, y0 = c.z, x1 = c.x, y1 = c.z;
      if (side === 0) { x0 = x1 = c.x + f * c.w; y0 = c.z - c.d / 2 - 0.004; y1 = y0 - len; }
      if (side === 1) { x0 = x1 = c.x + f * c.w; y0 = c.z + c.d / 2 + 0.004; y1 = y0 + len; }
      if (side === 2) { y0 = y1 = c.z + f * c.d; x0 = c.x - c.w / 2 - 0.004; x1 = x0 - len; }
      if (side === 3) { y0 = y1 = c.z + f * c.d; x0 = c.x + c.w / 2 + 0.004; x1 = x0 + len; }
      const dgl = (r() - 0.5) * 0.02;
      lines.push([[x0, y0], [x1, y1], [x1 + (side > 1 ? 0 : dgl), y1 + (side > 1 ? dgl : 0)]]);
      if (r() < 0.6) vias.push([x1 + (side > 1 ? 0 : dgl), y1 + (side > 1 ? dgl : 0)]);
    }
  }
  // power rails: a few thick parallel traces
  const rails: [number, number][][] = [];
  for (let k = 0; k < 3; k++) {
    const y = (r() - 0.5) * spec.d * 0.8;
    rails.push([[-spec.w * 0.42, y], [-spec.w * 0.1, y], [spec.w * 0.1, y + (r() - 0.5) * 0.06], [spec.w * 0.42, y + (r() - 0.5) * 0.06]]);
  }

  const stroke = (ctx: CanvasRenderingContext2D, pts: [number, number][], width: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(P.x(x), P.y(y)) : ctx.moveTo(P.x(x), P.y(y))));
    ctx.stroke();
  };
  const tw = Math.max(1.6, P.s(0.0032));
  for (const l of rails) stroke(g, l, tw * 4.5, spec.mask);
  for (const l of rails) stroke(g, l, tw * 3, shade(spec.trace, 0.02));
  for (const l of lines) stroke(g, l, tw * 2.2, spec.mask);
  for (const l of lines) stroke(g, l, tw, spec.trace);
  // glow layers: two out-of-phase subsets of traces
  lines.forEach((l, i) => stroke(i % 2 ? ga.g : gb.g, l, tw * 1.1, '#ffffff'));
  rails.forEach((l, i) => stroke(i % 2 ? gb.g : ga.g, l, tw * 2, '#ffffff'));

  // vias
  for (const [x, y] of vias) {
    g.fillStyle = pad;
    g.beginPath();
    g.arc(P.x(x), P.y(y), P.s(0.0045), 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#050505';
    g.beginPath();
    g.arc(P.x(x), P.y(y), P.s(0.002), 0, Math.PI * 2);
    g.fill();
  }

  // pads / footprints
  const rect = (x: number, z: number, w: number, d: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(P.x(x - w / 2), P.y(z - d / 2), P.s(w), P.s(d));
  };
  const outline = (c: Comp, grow = 0.008) => {
    g.strokeStyle = spec.silk;
    g.lineWidth = Math.max(1, P.s(0.0016));
    g.strokeRect(P.x(c.x - c.w / 2 - grow), P.y(c.z - c.d / 2 - grow), P.s(c.w + grow * 2), P.s(c.d + grow * 2));
  };
  g.font = `600 ${Math.max(8, P.s(0.0085))}px Arial, sans-serif`;
  for (const c of spec.comps) {
    if (c.bottom) {
      // LED footprint printed on the visible side too
      g.strokeStyle = spec.silk;
      g.lineWidth = Math.max(1, P.s(0.0016));
      g.strokeRect(P.x(c.x - c.w / 2), P.y(c.z - c.d / 2), P.s(c.w), P.s(c.d));
      g.beginPath();
      g.arc(P.x(c.x), P.y(c.z), P.s(c.w * 0.32), 0, Math.PI * 2);
      g.stroke();
      continue;
    }
    switch (c.t) {
      case 'cap':
      case 'res': {
        const horiz = c.w >= c.d;
        const pw = horiz ? c.w * 0.38 : c.w * 1.05, pd = horiz ? c.d * 1.05 : c.d * 0.38;
        rect(horiz ? c.x - c.w * 0.36 : c.x, horiz ? c.z : c.z - c.d * 0.36, pw, pd, pad);
        rect(horiz ? c.x + c.w * 0.36 : c.x, horiz ? c.z : c.z + c.d * 0.36, pw, pd, pad);
        if (c.ref && r() < 0.45) {
          g.fillStyle = spec.silk;
          g.textAlign = 'center';
          g.fillText(c.ref, P.x(c.x), P.y(c.z + (horiz ? -c.d : 0) - 0.006));
        }
        break;
      }
      case 'qfp': {
        const n = 14;
        for (let i = 0; i < n; i++) {
          const f = ((i + 0.5) / n - 0.5) * c.w * 0.86;
          rect(c.x + f, c.z - c.d / 2 - 0.009, 0.0045, 0.014, pad);
          rect(c.x + f, c.z + c.d / 2 + 0.009, 0.0045, 0.014, pad);
          rect(c.x - c.w / 2 - 0.009, c.z + f, 0.014, 0.0045, pad);
          rect(c.x + c.w / 2 + 0.009, c.z + f, 0.014, 0.0045, pad);
        }
        outline(c, 0.02);
        g.fillStyle = spec.silk;
        g.beginPath();
        g.arc(P.x(c.x - c.w / 2 - 0.022), P.y(c.z - c.d / 2 - 0.022), P.s(0.004), 0, Math.PI * 2);
        g.fill();
        break;
      }
      case 'mosfet':
        rect(c.x, c.z + c.d * 0.2, c.w * 0.95, c.d * 0.7, pad);
        for (let i = 0; i < 4; i++) rect(c.x + (i - 1.5) * c.w * 0.24, c.z - c.d * 0.42, c.w * 0.14, c.d * 0.16, pad);
        break;
      case 'shunt':
        rect(c.x - c.w * 0.42, c.z, c.w * 0.2, c.d * 1.1, pad);
        rect(c.x + c.w * 0.42, c.z, c.w * 0.2, c.d * 1.1, pad);
        outline(c, 0.004);
        break;
      case 'jst': {
        const horiz = c.w > c.d;
        const n = 6;
        for (let i = 0; i < n; i++) {
          const f = ((i + 0.5) / n - 0.5) * (horiz ? c.w : c.d) * 0.9;
          rect(horiz ? c.x + f : c.x + c.w * 0.6, horiz ? c.z + c.d * 0.6 : c.z + f, 0.008, 0.008, pad);
        }
        outline(c, 0.004);
        break;
      }
      case 'patch':
        rect(c.x, c.z, c.w + 0.01, c.d + 0.01, shade(pad, -0.1));
        break;
      default:
        rect(c.x, c.z, c.w * 1.04, c.d * 1.04, shade(pad, -0.15));
        outline(c, 0.006);
    }
  }
  // big solder pads
  for (const p of spec.bigPads ?? []) {
    rect(p.x, p.z, p.w, p.d, pad);
    if (p.label) {
      g.fillStyle = '#111';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `900 ${P.s(p.d * 0.7)}px Arial, sans-serif`;
      g.fillText(p.label, P.x(p.x), P.y(p.z));
      g.textBaseline = 'alphabetic';
    }
  }
  // mounting holes
  for (const hh of spec.holes) {
    g.fillStyle = pad;
    g.beginPath();
    g.arc(P.x(hh.x), P.y(hh.z), P.s(hh.r * 1.55), 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#030303';
    g.beginPath();
    g.arc(P.x(hh.x), P.y(hh.z), P.s(hh.r), 0, Math.PI * 2);
    g.fill();
  }
  // silkscreen text
  for (const t of spec.silkText) {
    g.save();
    g.translate(P.x(t.x), P.y(t.z));
    if (t.rot) g.rotate((t.rot * Math.PI) / 180);
    g.fillStyle = t.color ?? spec.silk;
    g.textAlign = t.align ?? 'center';
    g.font = `${t.weight ?? 600} ${P.s(t.size)}px ${t.weight && t.weight >= 800 ? '"Arial Black", ' : ''}Arial, sans-serif`;
    g.fillText(t.text, 0, 0);
    g.restore();
  }
  if (spec.logo) {
    const { x, z, w, dynamics } = spec.logo;
    const lh = logoHeight(w, dynamics !== false);
    drawLogo(g, P.x(x - w / 2), P.y(z - lh / 2), P.s(w), { color: spec.silk, dynamics: dynamics !== false });
  }
  // silk board outline
  g.strokeStyle = spec.silk;
  g.globalAlpha = 0.5;
  g.lineWidth = Math.max(1, P.s(0.0015));
  if (spec.round) {
    g.beginPath();
    g.arc(W / 2, H / 2, W / 2 - P.s(0.008), 0, Math.PI * 2);
    g.stroke();
  } else {
    g.strokeRect(P.s(0.008), P.s(0.008), W - P.s(0.016), H - P.s(0.016));
  }
  g.globalAlpha = 1;

  const tex = (c: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return { map: tex(base.c, true), glowA: tex(ga.c, false), glowB: tex(gb.c, false) };
}

/* ───────────── chip markings ───────────── */
const chipCache = new Map<string, THREE.CanvasTexture>();

export function chipLabelTexture(label: string, kind: 'chip' | 'shield' | 'inductor' | 'xtal' = 'chip') {
  const key = `${kind}:${label}`;
  const hit = chipCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  if (kind === 'shield' || kind === 'xtal') {
    const gr = g.createLinearGradient(0, 0, 256, 256);
    gr.addColorStop(0, '#e9ecef');
    gr.addColorStop(0.5, '#b9bec4');
    gr.addColorStop(1, '#dfe3e7');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = 'rgba(0,0,0,0.04)';
      g.fillRect(Math.random() * 256, 0, 1, 256);
    }
    g.fillStyle = 'rgba(30,32,36,0.85)';
  } else {
    g.fillStyle = kind === 'inductor' ? '#2b2c2f' : '#121214';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = 'rgba(255,255,255,0.03)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    g.fillStyle = 'rgba(200,200,205,0.75)';
    g.beginPath();
    g.arc(32, 32, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(215,215,220,0.82)';
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const rows = label.split('\n');
  const size = rows.length > 1 ? 52 : 64;
  g.font = `800 ${size}px Arial, sans-serif`;
  rows.forEach((t, i) => g.fillText(t, 128, 128 + (i - (rows.length - 1) / 2) * size * 1.15));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  chipCache.set(key, t);
  return t;
}
