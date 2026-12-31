/* The night sky for "See your name in the sky": a plain 2D canvas (no 3D
   library), light enough for any phone. Drones rise from the ground, glide to
   their places, and shine on the water. The same drawing makes the picture
   visitors save and share. */
import { stackScenes, type Formation, type SceneId, type SkyPoint } from './design';

const HORIZON = 0.8; // of the picture's height
const FLIGHT = 2600; // ms a drone needs to reach its place
const STAGGER = 900; // ms between the first and the last drone leaving
const HOLD = 2600; // ms each picture stays when there are several

type Ctx = CanvasRenderingContext2D;
interface Drone { fx: number; fy: number; tx: number; ty: number; from: [number, number, number]; rgb: [number, number, number]; delay: number; tw: number }

export function randoms(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/* ── the place ──────────────────────────────────────────── */

function windows(c: Ctx, r: () => number, x: number, y: number, w: number, h: number, u: number, chance: number) {
  for (let yy = y + u; yy < y + h - u; yy += u * 1.9)
    for (let xx = x + u * 0.8; xx < x + w - u * 0.8; xx += u * 1.5)
      if (r() < chance) {
        c.fillStyle = `rgba(255,${190 + r() * 40},${110 + r() * 60},${0.25 + r() * 0.5})`;
        c.fillRect(xx, yy, u * 0.6, u * 0.8);
      }
}

function palace(c: Ctx, w: number, hy: number, u: number) {
  const wall = '#1c140e';
  const lit = (x: number, y: number, bw: number, bh: number) => {
    const g = c.createLinearGradient(0, y, 0, y + bh);
    g.addColorStop(0, '#2a1d12');
    g.addColorStop(1, '#8a5a24');
    c.fillStyle = g;
    c.fillRect(x, y, bw, bh);
  };
  const dome = (x: number, y: number, r: number) => {
    c.fillStyle = '#5c3e1e';
    c.beginPath();
    c.moveTo(x - r, y);
    c.bezierCurveTo(x - r * 1.15, y - r * 0.9, x - r * 0.3, y - r * 1.1, x, y - r * 1.65);
    c.bezierCurveTo(x + r * 0.3, y - r * 1.1, x + r * 1.15, y - r * 0.9, x + r, y);
    c.fill();
  };
  const arches = (x: number, y: number, bw: number, ah: number, n: number) => {
    const s = bw / n;
    for (let i = 0; i < n; i++) {
      const ax = x + s * (i + 0.5), r = s * 0.27;
      c.fillStyle = 'rgba(255,196,110,.85)';
      c.beginPath();
      c.moveTo(ax - r, y + ah);
      c.lineTo(ax - r, y + r);
      c.quadraticCurveTo(ax - r, y, ax, y - r * 0.7);
      c.quadraticCurveTo(ax + r, y, ax + r, y + r);
      c.lineTo(ax + r, y + ah);
      c.fill();
    }
  };
  c.fillStyle = wall;
  c.fillRect(0, hy - u * 1.6, w, u * 1.6);
  const cx = w / 2;
  for (const side of [-1, 1]) {
    const x = cx + side * u * 17 - u * 9;
    lit(x, hy - u * 5, u * 18, u * 5);
    arches(x + u, hy - u * 3.4, u * 16, u * 2.6, 9);
    for (const k of [0.12, 0.5, 0.88]) dome(x + u * 18 * k, hy - u * 5, u * 1.3);
  }
  lit(cx - u * 9, hy - u * 7.4, u * 18, u * 7.4);
  arches(cx - u * 8, hy - u * 3.6, u * 16, u * 2.8, 7);
  arches(cx - u * 7, hy - u * 6.3, u * 14, u * 1.2, 11);
  dome(cx, hy - u * 7.4, u * 3);
  dome(cx - u * 7, hy - u * 7.4, u * 1.5);
  dome(cx + u * 7, hy - u * 7.4, u * 1.5);
}

function city(c: Ctx, r: () => number, w: number, hy: number, u: number) {
  for (const [shade, tall, chance] of [['#0b1020', 12, 0.12], ['#070a14', 8, 0.38]] as [string, number, number][]) {
    let x = -u * 2;
    while (x < w) {
      const bw = u * (2.6 + r() * 3.4), edge = Math.abs(x + bw / 2 - w / 2) / (w / 2);
      const bh = u * (2.5 + r() * tall * (0.45 + edge * 0.6));
      c.fillStyle = shade;
      c.fillRect(x, hy - bh, bw, bh);
      windows(c, r, x, hy - bh, bw, bh, u * 0.55, chance);
      x += bw + (r() < 0.3 ? u * 0.8 : 0);
    }
  }
}

function sea(c: Ctx, r: () => number, w: number, hy: number, u: number) {
  // a far headland with a few lights, and palms on both sides
  c.fillStyle = '#080c16';
  c.beginPath();
  c.moveTo(0, hy);
  for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * w, hy - u * (0.5 + 1.5 * Math.max(0, Math.sin(i * 0.21 + 0.6)) + 0.25 * Math.sin(i * 1.3)));
  c.lineTo(w, hy);
  c.fill();
  for (let i = 0; i < 46; i++) {
    c.fillStyle = `rgba(255,205,140,${0.3 + r() * 0.5})`;
    c.fillRect(r() * w, hy - u * 0.15 - r() * u * 0.7, u * 0.13, u * 0.13);
  }
  const palm = (x: number, base: number, h: number, lean: number) => {
    c.strokeStyle = c.fillStyle = '#03050a';
    c.lineWidth = u * 0.45;
    c.beginPath();
    c.moveTo(x, base);
    c.quadraticCurveTo(x + lean * 0.2, base - h * 0.6, x + lean, base - h);
    c.stroke();
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * (0.96 + (k / 8) * 1.08), L = h * 0.42;
      const ex = x + lean + Math.cos(a) * L, ey = base - h + Math.sin(a) * L * 0.55 + L * 0.34;
      const mx = x + lean + Math.cos(a) * L * 0.55, my = base - h + Math.sin(a) * L * 0.75;
      c.beginPath();
      c.moveTo(x + lean, base - h);
      c.quadraticCurveTo(mx, my - u * 0.5, ex, ey);
      c.quadraticCurveTo(mx, my + u * 0.7, x + lean, base - h);
      c.fill();
    }
  };
  palm(u * 2, hy + u * 7, u * 15, u * 1.8);
  palm(u * 5.5, hy + u * 7, u * 11, u * 2.2);
  palm(w - u * 3, hy + u * 7, u * 13.5, -u * 1.8);
}

/** Everything that does not move: sky, stars, the venue, the water. */
function paintScene(w: number, h: number, scene: SceneId): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  const r = randoms(scene.length * 977 + 5);
  const hy = Math.round(h * HORIZON), u = Math.min(w, h * 1.1) / 52;
  const tint = { palace: ['#03040b', '#0d1024', '#3a2436'], city: ['#02040c', '#0a1430', '#1f3052'], sea: ['#02050c', '#07182c', '#174057'] }[scene];
  const g = c.createLinearGradient(0, 0, 0, hy);
  g.addColorStop(0, tint[0]);
  g.addColorStop(0.6, tint[1]);
  g.addColorStop(1, tint[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, w, hy);
  for (let i = 0; i < 170; i++) {
    const y = r() ** 1.4 * hy * 0.85;
    c.fillStyle = `rgba(220,230,255,${(0.1 + r() * 0.4) * (1 - y / hy)})`;
    const s = u * (0.05 + r() * 0.08);
    c.beginPath();
    c.arc(r() * w, y, s, 0, 7);
    c.fill();
  }
  if (scene === 'palace') palace(c, w, hy, u * 0.72);
  else if (scene === 'city') city(c, r, w, hy, u);
  else sea(c, r, w, hy, u);

  // water: the shore mirrored and darkened, broken by ripples
  const wh = h - hy;
  c.save();
  c.translate(0, hy);
  c.scale(1, -0.62);
  c.drawImage(cv, 0, hy - wh / 0.62, w, wh / 0.62, 0, -wh / 0.62, w, wh / 0.62);
  c.restore();
  const dark = c.createLinearGradient(0, hy, 0, h);
  dark.addColorStop(0, 'rgba(2,4,10,.5)');
  dark.addColorStop(1, 'rgba(2,4,10,.93)');
  c.fillStyle = dark;
  c.fillRect(0, hy, w, wh);
  for (let i = 0; i < 150; i++) {
    const t = r();
    c.fillStyle = r() < 0.5 ? `rgba(150,180,220,${0.03 + r() * 0.05})` : 'rgba(0,0,4,.25)';
    c.fillRect(r() * w, hy + t * wh, u * (1 + r() * 4) * (0.5 + t), Math.max(1, u * 0.07));
  }
  return cv;
}

/** People on the near bank, looking up. */
function paintCrowd(c: Ctx, w: number, h: number) {
  const r = randoms(77), u = Math.min(w, h * 1.1) / 52;
  c.fillStyle = '#000';
  c.fillRect(0, h - u * 0.9, w, u);
  for (let x = -u; x < w + u; x += u * (0.85 + r() * 0.75)) {
    const s = u * (0.36 + r() * 0.12), top = h - u * (1.7 + r() * 0.75);
    c.beginPath();
    c.arc(x, top, s, 0, 7);
    c.fill();
    c.beginPath();
    c.ellipse(x, top + s * 3.1, s * 1.75, s * 2.1, 0, 0, 7);
    c.fill();
  }
}

/* ── the drones ─────────────────────────────────────────── */

const sprites = new Map<number, HTMLCanvasElement>();
/** One light: white heart, coloured glow. Drawn once per colour, then copied. */
export function sprite([r, g, b]: [number, number, number]): HTMLCanvasElement {
  const q = [r, g, b].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 15));
  const key = (q[0] << 8) | (q[1] << 4) | q[2];
  let s = sprites.get(key);
  if (s) return s;
  s = document.createElement('canvas');
  s.width = s.height = 64;
  const c = s.getContext('2d')!;
  const [R, G, B] = q.map((v) => v * 17);
  const g1 = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g1.addColorStop(0, `rgba(${(R + 510) / 3 | 0},${(G + 510) / 3 | 0},${(B + 510) / 3 | 0},1)`);
  g1.addColorStop(0.13, `rgba(${(R * 2 + 255) / 3 | 0},${(G * 2 + 255) / 3 | 0},${(B * 2 + 255) / 3 | 0},1)`);
  g1.addColorStop(0.2, `rgba(${R},${G},${B},.55)`);
  g1.addColorStop(0.45, `rgba(${R},${G},${B},.13)`);
  g1.addColorStop(1, `rgba(${R},${G},${B},0)`);
  c.fillStyle = g1;
  c.fillRect(0, 0, 64, 64);
  sprites.set(key, s);
  return s;
}

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Drone positions are kept as fractions of the picture, so any size draws the same design. */
function place(f: Formation, w: number, h: number, middle = 0.345, tall = 0.52): (p: SkyPoint) => [number, number] {
  const s = Math.min((w * 0.86) / f.width, (h * tall) / f.height); // clear of the buildings
  return (p) => [0.5 + (p.x * s) / w, middle - (p.y * s) / h];
}

export interface Sky {
  /** Flies the pictures; more than one plays in a loop. */
  show(pictures: Formation[], scene: SceneId): void;
  picture(): Promise<Blob>;
  destroy(): void;
}

export function createSky(canvas: HTMLCanvasElement): Sky {
  const c = canvas.getContext('2d')!;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pictures: Formation[] = [];
  let turn = 0;
  let formation: Formation | null = null;
  let scene: SceneId = 'palace';
  let drones: Drone[] = [];
  let bg: HTMLCanvasElement | null = null;
  let start = 0, raf = 0, visible = true, last = 0;

  const at = (d: Drone, now: number) => {
    const t = still ? 1 : ease(Math.min(1, Math.max(0, (now - start - d.delay) / FLIGHT)));
    const lift = Math.sin(Math.PI * t) * 0.03;
    return { x: mix(d.fx, d.tx, t), y: mix(d.fy, d.ty, t) - lift, rgb: d.from.map((v, i) => mix(v, d.rgb[i], t)) as [number, number, number], t };
  };

  const lights = (g: Ctx, w: number, h: number, now: number, settled: boolean) => {
    const hy = h * HORIZON;
    const size = Math.min(w, h * 0.95) * 0.052;
    g.globalCompositeOperation = 'lighter';
    drones.forEach((d) => {
      const p = settled ? { x: d.tx, y: d.ty, rgb: d.rgb, t: 1 } : at(d, now);
      const shine = settled || still ? 1 : 0.9 + 0.1 * Math.sin(now / 420 + d.tw);
      const sway = settled || still ? 0 : Math.sin(now / 1300 + d.tw) * h * 0.0008;
      const X = p.x * w, Y = p.y * h + sway, im = sprite(p.rgb);
      g.globalAlpha = shine;
      g.drawImage(im, X - size / 2, Y - size / 2, size, size);
      // on the water: closer to the shore the lower the drone flies, stretched and softly moving
      const ry = hy + Math.max(0, hy - Y) * 0.27;
      const drift = settled || still ? 0 : Math.sin(now / 700 + ry * 0.11) * size * 0.1;
      g.globalAlpha = 0.24 * shine;
      g.drawImage(im, X - size * 0.45 + drift, ry - size * 0.9, size * 0.9, size * 1.8);
    });
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    paintCrowd(g, w, h);
  };

  const frame = (now: number) => {
    raf = 0;
    if (!visible) return;
    // full speed while they fly, half speed while they hold
    if (!still && pictures.length > 1 && now - start > FLIGHT + STAGGER + HOLD) {
      turn = (turn + 1) % pictures.length;
      fly(pictures[turn]);
    }
    const flying = now - start < FLIGHT + STAGGER;
    if (flying || now - last > 30) {
      last = now;
      if (bg) c.drawImage(bg, 0, 0);
      lights(c, canvas.width, canvas.height, now, false);
    }
    if (!still) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  const targets = () => {
    if (!formation) return [];
    const at = place(formation, canvas.width, canvas.height);
    // drones are matched left to right, so few paths cross
    return formation.pts.map((p) => ({ p: at(p), rgb: p.rgb })).sort((m, n) => m.p[0] - n.p[0] || m.p[1] - n.p[1]);
  };

  const fit = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
    if (w === canvas.width && h === canvas.height && bg) return;
    canvas.width = w;
    canvas.height = h;
    bg = paintScene(w, h, scene);
    const t = targets();
    if (t.length === drones.length) drones.forEach((d, i) => { [d.tx, d.ty] = t[i].p; });
    wake();
  };

  const ro = new ResizeObserver(fit);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
  io.observe(canvas);

  /** Sends the drones to a new picture, from where they are now or from the launch field on the near bank. */
  function fly(f: Formation) {
    const now = performance.now();
    const was = drones.map((d) => at(d, now)).sort((m, n) => m.x - n.x || m.y - n.y);
    formation = f;
    const t = targets();
    const r = randoms(9);
    drones = t.map((q, i) => {
      const o = was.length ? was[Math.floor((i * was.length) / t.length)] : null;
      return {
        fx: o ? o.x : 0.3 + 0.4 * ((i + 0.5) / t.length),
        fy: o ? o.y : 0.945 + 0.02 * (i % 3),
        tx: q.p[0], ty: q.p[1],
        from: o ? o.rgb : ([1, 1, 1] as [number, number, number]),
        rgb: q.rgb,
        delay: r() * STAGGER, tw: r() * 6.28,
      };
    });
    start = now;
  }

  return {
    show(next, place) {
      if (place !== scene) { scene = place; bg = null; }
      pictures = next;
      turn = 0;
      fit();
      fly(still ? stackScenes(next) : next[0]);
      wake();
    },

    async picture() {
      const w = 1080, h = 1350;
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const g = cv.getContext('2d')!;
      g.drawImage(paintScene(w, h, scene), 0, 0);
      const keep = drones;
      if (pictures.length) {
        const all = stackScenes(pictures);
        const at = place(all, w, h, 0.375, 0.46); // room for the logo at the top
        drones = all.pts.map((p) => { const [tx, ty] = at(p); return { fx: tx, fy: ty, tx, ty, from: p.rgb, rgb: p.rgb, delay: 0, tw: 0 }; });
      }
      lights(g, w, h, 0, true);
      drones = keep;
      const logo = new Image();
      logo.src = '/logo-flybit.png';
      await logo.decode().then(() => g.drawImage(logo, 60, 66, 210, (210 * logo.height) / logo.width)).catch(() => undefined);
      const sans = getComputedStyle(document.body).getPropertyValue('--font-dm-sans').trim() || 'Arial';
      g.font = `400 27px ${sans}, Arial, sans-serif`;
      g.textAlign = 'right';
      g.fillStyle = 'rgba(255,255,255,.82)';
      g.fillText('Design preview', w - 60, 88);
      g.fillStyle = 'rgba(255,255,255,.62)';
      g.fillText('flybitdynamics.com', w - 60, 124);
      return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('No picture'))), 'image/jpeg', 0.92));
    },

    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      visible = false;
    },
  };
}
