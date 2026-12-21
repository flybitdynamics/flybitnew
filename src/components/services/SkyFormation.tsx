'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

/**
 * Services hero visual: a 200-drone sky that lifts off from the ground,
 * writes FLYBIT and then morphs into one formation per service.
 * Canvas 2D only, no libraries. Pauses off screen and respects reduced motion.
 */

const DRONES = 200;
const GRID = 200; // drawing space for the formation shapes

type RGB = [number, number, number];

interface FormationDef {
  id: string;
  label: string;
  line: string;
  draw: (c: CanvasRenderingContext2D) => void;
  color: (x: number, y: number) => RGB;
  /** fixed spots (in the 200 grid) placed before the even fill, e.g. the flag's chakra */
  fixed?: { x: number; y: number; c: RGB }[];
  /** skip fill spots for which this returns true */
  keepOut?: (x: number, y: number) => boolean;
}

interface Formation {
  id: string;
  label: string;
  line: string;
  pts: { x: number; y: number; z: number; c: RGB }[];
}

const GOLD: RGB = [240, 200, 96];
const WHITE: RGB = [245, 240, 228];

const hex = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

/**
 * FLYBIT in a bold dot-matrix font: every drone sits on a regular grid,
 * strokes two dots thick, so each light reads on its own like the flag.
 * Returns spots in the 200 grid.
 */
function flybitText(): { x: number; y: number; c: RGB }[] {
  const glyphs = [
    ['######', '######', '##....', '##....', '#####.', '#####.', '##....', '##....', '##....'], // F
    ['##....', '##....', '##....', '##....', '##....', '##....', '##....', '######', '######'], // L
    ['##..##', '##..##', '##..##', '.####.', '..##..', '..##..', '..##..', '..##..', '..##..'], // Y
    ['#####.', '##..##', '##..##', '##..##', '#####.', '##..##', '##..##', '##..##', '#####.'], // B
    ['######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '######', '######'], // I
    ['######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'], // T
  ];
  const cols = 6, rows = 9, gapCols = 2;
  const totalCols = glyphs.length * cols + (glyphs.length - 1) * gapCols;
  const step = 182 / (totalCols - 1); // dot spacing in the 200 grid
  const x0 = 100 - ((totalCols - 1) * step) / 2;
  const y0 = 100 - ((rows - 1) * step) / 2;
  const out: { x: number; y: number; c: RGB }[] = [];
  glyphs.forEach((g, i) => {
    g.forEach((line, r) => {
      [...line].forEach((ch, q) => {
        if (ch !== '#') return;
        out.push({
          x: x0 + (i * (cols + gapCols) + q) * step,
          y: y0 + r * step,
          c: r < 4 ? hex('#f8df92') : GOLD,
        });
      });
    });
  });
  // spare drones park on lit spots with their lights off, so nothing shows doubled
  const lit = out.length;
  for (let k = 0; out.length < DRONES; k++) out.push({ ...out[k % lit], c: [0, 0, 0] });
  return out.slice(0, DRONES);
}

type P = [number, number];

const circle = (cx: number, cy: number, r: number, a0 = 0, a1 = Math.PI * 2, n = 96): P[] => {
  const out: P[] = [];
  for (let k = 0; k <= n; k++) {
    const a = a0 + ((a1 - a0) * k) / n;
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return out;
};

const quad = (p0: P, c: P, p1: P, n = 40): P[] => {
  const out: P[] = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, u = 1 - t;
    out.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]);
  }
  return out;
};

const heart = (cx: number, cy: number, s: number): P[] => {
  const out: P[] = [];
  for (let k = 0; k <= 160; k++) {
    const t = (k / 160) * Math.PI * 2;
    out.push([
      cx + s * 16 * Math.pow(Math.sin(t), 3),
      cy - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
    ]);
  }
  return out;
};

const teardrop = (cx: number, cy: number, w: number, h: number): P[] => {
  const out: P[] = [];
  for (let k = 0; k <= 120; k++) {
    const t = (k / 120) * Math.PI * 2;
    out.push([cx + w * Math.sin(t) * Math.pow(Math.abs(Math.sin(t / 2)), 1.3), cy - h * Math.cos(t)]);
  }
  return out;
};

const star = (cx: number, cy: number, r: number): P[] => {
  const out: P[] = [];
  for (let k = 0; k <= 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 ? r * 0.45 : r;
    out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return out;
};

interface ShapeSpec {
  lines?: { p: P[]; c: RGB }[];
  fills?: { test: (x: number, y: number) => boolean; box: [number, number, number, number]; c: (x: number, y: number) => RGB }[];
}

const GAP_MIN = 4.8; // smallest dot spacing on a line, in the 200 grid
const FILL_STEP = 5.6; // dot spacing inside filled parts

/**
 * Turn a shape into drone spots: dots spaced evenly along every line, filled parts
 * on a square grid, near-duplicates removed, the whole shape centred. Spare drones
 * park on lit spots with their lights off.
 */
function buildShape(spec: ShapeSpec): { x: number; y: number; c: RGB }[] {
  const fill: { x: number; y: number; c: RGB }[] = [];
  for (const f of spec.fills ?? []) {
    const [x0, y0, x1, y1] = f.box;
    for (let y = y0; y <= y1 + 1e-6; y += FILL_STEP) {
      for (let x = x0; x <= x1 + 1e-6; x += FILL_STEP) {
        if (f.test(x, y)) fill.push({ x, y, c: f.c(x, y) });
      }
    }
  }
  const lines = spec.lines ?? [];
  const lenOf = (p: P[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  const total = lines.reduce((s, l) => s + lenOf(l.p), 0);

  const place = (gap: number) => {
    const out = [...fill];
    const near = (x: number, y: number) => out.some((o) => Math.hypot(o.x - x, o.y - y) < gap * 0.55);
    for (const { p, c } of lines) {
      const len = lenOf(p);
      const closed = Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.01;
      const n = Math.max(1, Math.round(len / gap));
      const count = closed ? n : n + 1;
      for (let j = 0; j < count; j++) {
        const want = (j * len) / n;
        let acc = 0;
        for (let k = 1; k < p.length; k++) {
          const l = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
          if (acc + l >= want - 1e-6 || k === p.length - 1) {
            const t = l ? Math.min(1, Math.max(0, (want - acc) / l)) : 0;
            const x = p[k - 1][0] + (p[k][0] - p[k - 1][0]) * t;
            const y = p[k - 1][1] + (p[k][1] - p[k - 1][1]) * t;
            if (!near(x, y)) out.push({ x, y, c });
            break;
          }
          acc += l;
        }
      }
    }
    return out;
  };

  let gap = Math.max(GAP_MIN, total / Math.max(1, DRONES - fill.length));
  let pts = place(gap);
  while (pts.length > DRONES) {
    gap *= 1.03;
    pts = place(gap);
  }
  // centre the whole shape
  const xs = pts.map((q) => q.x), ys = pts.map((q) => q.y);
  const dx = 100 - (Math.min(...xs) + Math.max(...xs)) / 2;
  const dy = 100 - (Math.min(...ys) + Math.max(...ys)) / 2;
  const out = pts.map((q) => ({ x: q.x + dx, y: q.y + dy, c: q.c }));
  const lit = out.length;
  for (let k = 0; out.length < DRONES; k++) out.push({ ...out[k % lit], c: [0, 0, 0] });
  return out;
}

const DEFS: FormationDef[] = [
  {
    id: 'intro',
    label: 'Flybit',
    line: '200 drones. One sky. Your story.',
    draw: () => {},
    color: () => GOLD,
    fixed: flybitText(),
  },
  {
    id: 'weddings',
    label: 'Weddings',
    line: 'Two rings rise as you take your vows.',
    draw: () => {},
    color: () => GOLD,
    fixed: buildShape({
      lines: [
        { p: circle(80, 108, 38), c: GOLD },
        { p: circle(80, 108, 31), c: GOLD },
        { p: circle(120, 108, 38), c: WHITE },
        { p: circle(120, 108, 31), c: WHITE },
        { p: [[120, 48], [131, 59], [120, 70], [109, 59], [120, 48]], c: hex('#bfe9ff') },
      ],
    }),
  },
  {
    id: 'social',
    label: 'Social Events',
    line: 'A heart for birthdays, anniversaries and proposals.',
    draw: () => {},
    color: () => GOLD,
    fixed: buildShape({
      lines: [
        { p: heart(100, 100, 4.5), c: hex('#ff3d6e') },
        { p: heart(100, 99, 3.55), c: hex('#ff7aa2') },
      ],
    }),
  },
  {
    id: 'corporate',
    label: 'Corporate',
    line: 'Your logo, your growth story, written in light.',
    draw: () => {},
    color: () => GOLD,
    fixed: buildShape({
      fills: [
        {
          // four rising bars, three dots wide
          test: (x, y) =>
            [[40, 132], [72, 112], [104, 90], [136, 68]].some(([bx, top]) => x >= bx && x <= bx + 12 && y >= top),
          box: [40, 68, 150, 160],
          c: () => hex('#6fd6ff'),
        },
      ],
      lines: [
        { p: [[30, 116], [156, 42]], c: GOLD },
        { p: [[140, 40], [160, 40], [154, 58]], c: GOLD },
      ],
    }),
  },
  {
    id: 'government',
    label: 'Government',
    line: 'The tricolour over Republic Day and national events.',
    // 3:2 flag, 150 x 100, three equal bands, chakra in the centre
    draw: (c) => {
      c.fillRect(25, 50, 150, 100);
    },
    color: (_x, y) => {
      if (y < 50 + 100 / 3) return hex('#ff9933');
      if (y < 50 + 200 / 3) return WHITE;
      return hex('#1fa33c');
    },
    // every drone placed by hand: a round chakra plus an even 15 x 12 grid (4 rows per band)
    fixed: (() => {
      const navy = hex('#4a6bff');
      const out: { x: number; y: number; c: RGB }[] = [{ x: 100, y: 100, c: navy }];
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * Math.PI * 2;
        out.push({ x: 100 + Math.cos(a) * 15, y: 100 + Math.sin(a) * 15, c: navy });
      }
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        out.push({ x: 100 + Math.cos(a) * 7.5, y: 100 + Math.sin(a) * 7.5, c: navy });
      }
      const bands = [hex('#ff9933'), WHITE, hex('#1fa33c')];
      const grid: { x: number; y: number; c: RGB }[] = [];
      for (let r = 0; r < 12; r++) {
        for (let q = 0; q < 15; q++) {
          const x = 25 + (q + 0.5) * (150 / 15);
          const y = 50 + (r + 0.5) * (100 / 12);
          if (Math.hypot(x - 100, y - 100) < 21) continue;
          grid.push({ x, y, c: bands[Math.floor(r / 4)] });
        }
      }
      out.push(...grid);
      // spare drones sit in the chakra hub, out of sight
      while (out.length < DRONES) out.push({ ...out[0], c: [0, 0, 0] });
      return out.slice(0, DRONES);
    })(),
  },
  {
    id: 'launch',
    label: 'Product Launch',
    line: 'A rocket lift-off for your launch night.',
    draw: () => {},
    color: () => GOLD,
    fixed: buildShape({
      lines: [
        {
          p: [...quad([100, 26], [130, 58], [125, 122]), [75, 122], ...quad([75, 122], [70, 58], [100, 26])],
          c: hex('#e9eef5'),
        },
        { p: circle(100, 70, 11), c: hex('#7fe0ff') },
        { p: [[76, 96], [56, 132], [76, 124]], c: hex('#e9eef5') },
        { p: [[124, 96], [144, 132], [124, 124]], c: hex('#e9eef5') },
      ],
      fills: [
        {
          // flame
          test: (x, y) => {
            const t = (y - 128) / 40;
            return t >= 0 && t <= 1 && Math.abs(x - 100) <= 15 * Math.pow(1 - t, 0.8);
          },
          box: [83.2, 128, 117, 168],
          c: (_x, y) => (y > 145 ? hex('#ffd24a') : hex('#ff7a1a')),
        },
      ],
    }),
  },
  {
    id: 'spiritual',
    label: 'Spiritual',
    line: 'A diya for temple festivals, Navratri and Diwali.',
    draw: () => {},
    color: () => GOLD,
    fixed: buildShape({
      lines: [
        // bowl: rim, deep curved body and a small foot
        { p: [...quad([34, 118], [100, 196], [166, 118]), [34, 118]], c: GOLD },
        { p: [[86, 160], [80, 170], [120, 170], [114, 160]], c: hex('#d9a840') },
        // flame: outer teardrop and an inner core
        { p: teardrop(100, 74, 21, 36), c: hex('#ff9a2e') },
        { p: teardrop(100, 84, 10, 20), c: hex('#ffe066') },
      ],
    }),
  },
  {
    id: 'sports',
    label: 'Sports & Entertainment',
    line: 'A trophy for the final whistle.',
    draw: () => {},
    color: () => GOLD,
    fixed: buildShape({
      lines: [
        { p: [[62, 40], [138, 40], ...quad([138, 40], [138, 110], [100, 116]), ...quad([100, 116], [62, 110], [62, 40])], c: GOLD },
        { p: circle(58, 64, 16, Math.PI * 0.5, Math.PI * 1.5, 40), c: GOLD },
        { p: circle(142, 64, 16, -Math.PI * 0.5, Math.PI * 0.5, 40), c: GOLD },
        { p: star(100, 72, 15), c: hex('#fff1b8') },
      ],
      fills: [
        { test: () => true, box: [94.4, 120, 106, 131.2], c: () => GOLD }, // stem
        { test: () => true, box: [72.4, 136.8, 128, 148], c: () => GOLD }, // base
      ],
    }),
  },
];

/** Draw a shape off screen, then pick DRONES evenly spread points from it. */
function sample(def: FormationDef, rand: () => number): Formation {
  const cv = document.createElement('canvas');
  cv.width = GRID;
  cv.height = GRID;
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  c.fillStyle = '#fff';
  c.strokeStyle = '#fff';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  def.draw(c);
  const data = c.getImageData(0, 0, GRID, GRID).data;
  const cand: [number, number][] = [];
  for (let y = 0; y < GRID; y += 2) {
    for (let x = 0; x < GRID; x += 2) {
      if (data[(y * GRID + x) * 4 + 3] > 120 && !def.keepOut?.(x, y)) cand.push([x, y]);
    }
  }
  // farthest point sampling: an even spread like a real drone grid
  const n = cand.length;
  const dist = new Float32Array(n).fill(Infinity);
  const picked: [number, number][] = [];
  let cur = Math.floor(rand() * n);
  const fixed = def.fixed ?? [];
  for (let k = 0; k < DRONES - fixed.length && n > 0; k++) {
    picked.push(cand[cur]);
    const [cx, cy] = cand[cur];
    let best = 0;
    let bestD = -1;
    for (let i = 0; i < n; i++) {
      const dx = cand[i][0] - cx;
      const dy = cand[i][1] - cy;
      const d = dx * dx + dy * dy;
      if (d < dist[i]) dist[i] = d;
      if (dist[i] > bestD) {
        bestD = dist[i];
        best = i;
      }
    }
    cur = best;
  }
  while (picked.length < DRONES - fixed.length) picked.push(picked[picked.length % Math.max(1, picked.length)] ?? [100, 100]);
  return {
    id: def.id,
    label: def.label,
    line: def.line,
    pts: [
      ...picked.map(([x, y]) => ({ x, y, c: def.color(x, y) })),
      ...fixed,
    ].map((p) => ({ x: (p.x - 100) / 100, y: (p.y - 100) / 100, z: 0, c: p.c })),
  };
}

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Drone {
  x: number; y: number; z: number;
  tx: number; ty: number; tz: number;
  nx: number; ny: number; nz: number; // next target, applied at `at`
  at: number;
  r: number; g: number; b: number;
  tr: number; tg: number; tb: number;
  nr: number; ng: number; nb: number;
  ease: number;
  ox: number; oy: number; // pointer push, screen px
  tw: number; // twinkle phase
}

const WA = (label: string) =>
  `https://wa.me/918238220357?text=${encodeURIComponent(
    `Hi Flybit, I'd like a quote for a ${label === 'Flybit' ? '' : label.toLowerCase() + ' '}drone show.\nCity: \nDate: `,
  )}`;

export default function SkyFormation() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const formationsRef = useRef<Formation[]>([]);
  const dronesRef = useRef<Drone[]>([]);
  const indexRef = useRef(0);
  const holdUntilRef = useRef(0);
  const goRef = useRef<(i: number, manual: boolean) => void>(() => {});
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [alt, setAlt] = useState(0);

  const go = useCallback((i: number, manual = true) => goRef.current(i, manual), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = mulberry(20261221);
    const formations = DEFS.map((d) => sample(d, rand));
    formationsRef.current = formations;

    // drones start parked on a ground grid, 20 x 10
    const drones: Drone[] = [];
    for (let i = 0; i < DRONES; i++) {
      const col = i % 20;
      const row = Math.floor(i / 20);
      const x = -0.95 + (col / 19) * 1.9;
      const z = -0.55 + (row / 9) * 1.1;
      drones.push({
        x, y: 1.12, z, tx: x, ty: 1.12, tz: z, nx: x, ny: 1.12, nz: z, at: Infinity,
        r: 255, g: 120, b: 60, tr: 255, tg: 120, tb: 60, nr: 255, ng: 120, nb: 60,
        ease: 0.035 + rand() * 0.03, ox: 0, oy: 0, tw: rand() * Math.PI * 2,
      });
    }
    dronesRef.current = drones;

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let now = performance.now();

    /** Send every drone to formation i, nearest drone to each spot. */
    const assign = (i: number, start: number, stagger: number) => {
      const f = formations[i];
      const free = drones.map((_, k) => k);
      const order = f.pts.map((_, k) => k).sort(() => rand() - 0.5);
      for (const p of order) {
        const t = f.pts[p];
        let best = 0, bd = Infinity;
        for (let q = 0; q < free.length; q++) {
          const d = drones[free[q]];
          const dx = d.tx - t.x, dy = d.ty - t.y, dz = d.tz - t.z;
          const dd = dx * dx + dy * dy + dz * dz;
          if (dd < bd) { bd = dd; best = q; }
        }
        const d = drones[free[best]];
        free.splice(best, 1);
        d.nx = t.x; d.ny = t.y; d.nz = t.z;
        [d.nr, d.ng, d.nb] = t.c;
        d.at = start + Math.hypot(t.x, t.y) * stagger;
      }
      indexRef.current = i;
      setIndex(i);
    };

    goRef.current = (i: number, manual: boolean) => {
      if (manual) holdUntilRef.current = performance.now() + 12000;
      assign(i, performance.now(), reduce ? 0 : 260);
      if (reduce) drones.forEach((d) => { d.at = 0; });
    };

    // launch: lift off row by row to a hover line, then write FLYBIT
    let phase: 'ground' | 'lift' | 'show' = reduce ? 'show' : 'ground';
    const t0 = now;
    if (reduce) {
      assign(0, 0, 0);
      drones.forEach((d) => {
        d.x = d.tx = d.nx; d.y = d.ty = d.ny; d.z = d.tz = d.nz;
        d.r = d.tr = d.nr; d.g = d.tg = d.ng; d.b = d.tb = d.nb;
      });
    }
    let lastSwitch = now;
    setReady(true);

    // pointer push
    let px = -9999, py = -9999;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
    };
    const onLeave = () => { px = py = -9999; };
    const onDown = () => {
      if (phase !== 'show') return;
      const n = indexRef.current + 1;
      goRef.current(n >= formations.length ? 1 : n, true);
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerdown', onDown);

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(wrap);

    let altShown = 0;
    let raf = 0;
    const frame = (time: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) { now = time; return; }
      const dt = Math.min(2.5, (time - now) / 16.67);
      now = time;
      const el = time - t0;

      if (phase === 'ground' && el > 700) {
        phase = 'lift';
        drones.forEach((d, k) => {
          const row = Math.floor(k / 20);
          d.nx = d.tx * 0.85;
          d.ny = 0.25 + rand() * 0.55;
          d.nz = d.tz * 0.6;
          d.nr = 255; d.ng = 214; d.nb = 140;
          d.at = time + row * 90 + rand() * 120;
        });
      } else if (phase === 'lift' && el > 2700) {
        phase = 'show';
        assign(0, time, 380);
        lastSwitch = time;
      } else if (phase === 'show' && !reduce) {
        if (time > holdUntilRef.current && time - lastSwitch > 5200) {
          const n = indexRef.current + 1;
          assign(n >= formations.length ? 1 : n, time, 260);
          lastSwitch = time;
        }
        if (time <= holdUntilRef.current) lastSwitch = time;
      }

      // fading trails on a transparent canvas
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = reduce ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0.32)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';

      // camera
      const yaw = 0;
      const pitch = 0;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const scale = Math.min(w, h) * 0.4;
      const cx0 = w / 2, cy0 = h * 0.44;
      const project = (x: number, y: number, z: number) => {
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y1 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const f = 3.2 / (3.2 + z2);
        return [cx0 + x1 * scale * f, cy0 + y1 * scale * f, f] as const;
      };

      ctx.globalCompositeOperation = 'lighter';
      let altSum = 0;
      for (const d of drones) {
        if (time >= d.at) {
          d.tx = d.nx; d.ty = d.ny; d.tz = d.nz;
          d.tr = d.nr; d.tg = d.ng; d.tb = d.nb;
          d.at = Infinity;
        }
        const k = reduce ? 1 : 1 - Math.pow(1 - d.ease, dt);
        d.x += (d.tx - d.x) * k;
        d.y += (d.ty - d.y) * k;
        d.z += (d.tz - d.z) * k;
        const kc = reduce ? 1 : 1 - Math.pow(1 - 0.06, dt);
        d.r += (d.tr - d.r) * kc;
        d.g += (d.tg - d.g) * kc;
        d.b += (d.tb - d.b) * kc;

        const [sx, sy2, f] = project(d.x, d.y, d.z);
        // push away from the pointer
        let pxT = 0, pyT = 0;
        const dx = sx - px, dy = sy2 - py;
        const dd = Math.hypot(dx, dy);
        if (dd < 80 && dd > 0.01) {
          const s = (1 - dd / 80) * 26;
          pxT = (dx / dd) * s;
          pyT = (dy / dd) * s;
        }
        d.ox += (pxT - d.ox) * 0.15;
        d.oy += (pyT - d.oy) * 0.15;
        const X = sx + d.ox, Y = sy2 + d.oy;

        const onGround = d.y > 1.08;
        const tw = reduce ? 1 : 0.75 + 0.25 * Math.sin(el * 0.004 + d.tw);
        const a = (onGround ? 0.35 : 0.9) * tw;
        const rad = (onGround ? 1.1 : 1.7) * f;
        const col = `${d.r | 0},${d.g | 0},${d.b | 0}`;
        ctx.fillStyle = `rgba(${col},${a * 0.13})`;
        ctx.beginPath();
        ctx.arc(X, Y, rad * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${col},${a})`;
        ctx.beginPath();
        ctx.arc(X, Y, rad, 0, Math.PI * 2);
        ctx.fill();
        altSum += Math.max(0, 1.12 - d.y);
      }
      ctx.globalCompositeOperation = 'source-over';

      const altM = Math.round((altSum / DRONES) * 95);
      if (Math.abs(altM - altShown) >= 2) { altShown = altM; setAlt(altM); }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
    };
  }, []);

  const current = DEFS[index];
  const chips = DEFS.slice(1);

  return (
    <div className="w-full max-w-[580px] select-none">
      <div
        ref={wrapRef}
        className="relative w-full aspect-square"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 cursor-none touch-pan-y"
          aria-label={`Drone formation: ${current.label}. Tap to see the next formation.`}
          role="img"
        />

        {/* HUD */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-4 font-sans text-[0.58rem] tracking-[0.22em] uppercase text-gold/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#3ddc84] animate-pulse" />
              Live formation
            </div>
            <div className="mt-1 text-text-muted">
              {String(index + 1).padStart(2, '0')} / {String(DEFS.length).padStart(2, '0')}
            </div>
          </div>
          <div className="text-right">
            <div>200 drones</div>
            <div className="mt-1 text-text-muted">Alt {ready ? alt : 0} m · RTK lock</div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 md:p-5">
          <div key={current.id} className="sky-caption">
            <div className="font-bebas text-[1.9rem] md:text-[2.2rem] leading-none tracking-[0.06em] text-gold">
              {current.id === 'intro' ? 'Flybit Dynamics' : current.label}
            </div>
            <div className="mt-1 text-[0.8rem] text-text-muted font-sans">{current.line}</div>
          </div>
        </div>
      </div>

      {/* formation picker */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {chips.map((d, k) => (
          <button
            key={d.id}
            type="button"
            onClick={() => go(k + 1, true)}
            className={`px-3 py-1.5 text-[0.6rem] tracking-[0.14em] uppercase border rounded-[2px] transition-all duration-300 cursor-none font-sans ${
              index === k + 1
                ? 'bg-gold border-gold text-black'
                : 'border-border text-text-muted hover:border-gold hover:text-gold'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <a
          href={WA(current.label)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-black text-[0.66rem] tracking-[0.18em] uppercase font-sans font-medium rounded-[2px] hover:bg-gold-light transition-colors cursor-none"
        >
          Plan {current.id === 'intro' ? 'a' : `a ${current.label}`} show on WhatsApp
        </a>
        {current.id !== 'intro' && (
          <Link
            href={`/services?select=${current.id}`}
            scroll={false}
            className="text-[0.64rem] tracking-[0.18em] uppercase text-gold-dim hover:text-gold transition-colors font-sans cursor-none"
          >
            See {current.label} details →
          </Link>
        )}
      </div>

      <style>{`
        .sky-caption {
          animation: skyCap 0.6s ease both;
        }
        @keyframes skyCap {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sky-caption { animation: none; }
        }
      `}</style>
    </div>
  );
}
