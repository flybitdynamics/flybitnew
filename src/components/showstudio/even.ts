/* Puts lights on a picture at one equal distance: lettering, symbols and drawings. */

/** Distance (px, chamfer 3-4) from each shape pixel to the outside. */
export function distanceField(r: { w: number; h: number; mask: Uint8Array }): Float32Array {
  const { w, h, mask } = r;
  const d = new Float32Array(w * h);
  const INF = 1e9;
  for (let i = 0; i < w * h; i++) d[i] = mask[i] ? INF : 0;
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      d[i] = Math.min(d[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (!d[i]) continue;
      d[i] = Math.min(d[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
    }
  for (let i = 0; i < w * h; i++) d[i] /= 3;
  return d;
}

/** Zhang–Suen thinning: a pixel band becomes a one-pixel centre line. */
function thin(src: Uint8Array, w: number, h: number): Uint8Array {
  const m = src.slice();
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(1, x0); y0 = Math.max(1, y0); x1 = Math.min(w - 2, x1); y1 = Math.min(h - 2, y1);
  const del: number[] = [];
  for (let changed = true, guard = 0; changed && guard < 200; guard++) {
    changed = false;
    for (let pass = 0; pass < 2; pass++) {
      del.length = 0;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const i = y * w + x;
          if (!m[i]) continue;
          const p2 = m[i - w], p3 = m[i - w + 1], p4 = m[i + 1], p5 = m[i + w + 1], p6 = m[i + w], p7 = m[i + w - 1], p8 = m[i - 1], p9 = m[i - w - 1];
          const b = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (b < 2 || b > 6) continue;
          const seq = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          let a = 0;
          for (let k = 0; k < 8; k++) if (!seq[k] && seq[k + 1]) a++;
          if (a !== 1) continue;
          if (pass === 0 ? p2 * p4 * p6 || p4 * p6 * p8 : p2 * p4 * p8 || p2 * p6 * p8) continue;
          del.push(i);
        }
      for (const i of del) m[i] = 0;
      if (del.length) changed = true;
    }
  }
  return m;
}

/* ── lines with joints ──────────────────────────────────── */

/** A line to light, as [x, y] points from joint to joint. `group` is handed back with its lights. */
export type LightLine = { p: [number, number][]; group: number };
export type Light = { x: number; y: number; group: number; dot?: boolean };
type P = [number, number];
type Edge = { a: number; b: number; p: P[]; len: number; group: number };
type Graph = { nodes: P[]; edges: Edge[]; dots: Light[] };

const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lengthOf = (p: P[]) => p.reduce((s, q, i) => (i ? s + dist(q, p[i - 1]) : 0), 0);
const edgeOf = (a: number, b: number, p: P[], group: number): Edge => ({ a, b, p, len: lengthOf(p), group });
const degree = (g: Graph, i: number) => g.edges.reduce((s, e) => s + (e.a === i ? 1 : 0) + (e.b === i ? 1 : 0), 0);

/** Rounds off the pixel staircase; the ends stay where they are. */
function smooth(p: P[], times: number): P[] {
  let q = p;
  for (let t = 0; t < times; t++) q = q.map((v, i) => (i && i < q.length - 1 ? [(q[i - 1][0] + 2 * v[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * v[1] + q[i + 1][1]) / 4] : v));
  return q;
}

/** Joins the two edges at every joint where only two meet: it is no joint. */
function dissolve(g: Graph): void {
  for (let i = 0; i < g.nodes.length; i++) {
    const at = g.edges.filter((e) => e.a === i || e.b === i);
    if (at.length !== 2 || at[0].a === at[0].b || at[1].a === at[1].b) continue;
    const [e, f] = at;
    const p = e.b === i ? e.p : [...e.p].reverse();
    const q = f.a === i ? f.p : [...f.p].reverse();
    g.edges = g.edges.filter((x) => x !== e && x !== f);
    g.edges.push(edgeOf(e.b === i ? e.a : e.b, f.a === i ? f.b : f.a, smooth([...p, ...q.slice(1)], 4), e.group));
  }
}

/** The centre lines of a shape, with the joints where they meet. */
function traceGraph(mask: Uint8Array, w: number, h: number, group: number): Graph {
  const sk = thin(mask, w, h);
  const N4 = [-w, 1, w, -1];
  // a stair step keeps only its diagonal, so it does not look like a joint
  for (let i = w + 1; i < w * h - w - 1; i++) {
    if (!sk[i]) continue;
    for (let k = 0; k < 4; k++) {
      const u = N4[k], v = N4[(k + 1) % 4];
      if (sk[i + u] && sk[i + v] && !sk[i - u] && !sk[i - v] && !sk[i - u - v]) { sk[i] = 0; break; }
    }
  }
  const N8 = [-w, 1, w, -1, -w + 1, w + 1, w - 1, -w - 1];
  const near = (i: number) => N8.map((d) => i + d).filter((j) => sk[j]);
  const xy = (i: number): P => [i % w, (i / w) | 0];
  const g: Graph = { nodes: [], edges: [], dots: [] };
  const nodeAt = new Map<number, number>();
  const pix: number[] = [];
  for (let i = w + 1; i < w * h - w - 1; i++) if (sk[i]) pix.push(i);
  const isNode = (i: number) => near(i).length !== 2;
  for (const s of pix) {
    if (nodeAt.has(s) || !isNode(s)) continue;
    const many = near(s).length > 2;
    const all = [s];
    nodeAt.set(s, g.nodes.length);
    for (let k = 0; many && k < all.length; k++)
      for (const j of near(all[k])) if (!nodeAt.has(j) && near(j).length > 2) { nodeAt.set(j, g.nodes.length); all.push(j); }
    g.nodes.push([all.reduce((a, i) => a + (i % w), 0) / all.length, all.reduce((a, i) => a + ((i / w) | 0), 0) / all.length]);
  }
  const seen = new Uint8Array(w * h);
  const walk = (from: number, first: number) => {
    const p: P[] = [];
    let prev = from, at = first;
    while (!nodeAt.has(at) && !seen[at]) {
      seen[at] = 1;
      p.push(xy(at));
      const next = near(at).find((j) => j !== prev);
      if (next === undefined) break;
      prev = at;
      at = next;
    }
    return { p, end: nodeAt.get(at) };
  };
  for (const [i, a] of nodeAt)
    for (const j of near(i)) {
      const b = nodeAt.get(j);
      if (b !== undefined) { if (b > a) g.edges.push(edgeOf(a, b, [g.nodes[a], g.nodes[b]], group)); continue; }
      if (seen[j]) continue;
      const { p, end } = walk(i, j);
      if (end === undefined || (end === a && p.length < 6)) continue;
      g.edges.push(edgeOf(a, end, smooth([g.nodes[a], ...p, g.nodes[end]], 4), group));
    }
  // what stands alone is a dot (ं, ज़, i)
  g.nodes.forEach((q, i) => { if (!degree(g, i)) g.dots.push({ x: q[0], y: q[1], group, dot: true }); });
  // closed rings have no joint: they start at their top
  for (const i of pix) {
    if (nodeAt.has(i) || seen[i]) continue;
    const { p } = walk(near(i)[1], i);
    if (p.length < 6) continue;
    g.nodes.push(p[0]);
    g.edges.push(edgeOf(g.nodes.length - 1, g.nodes.length - 1, smooth([...p, p[0]], 4), group));
  }
  // thinning leaves little twigs in the corners of thick strokes
  const d = distanceField({ w, h, mask });
  const thick = (q: P) => d[Math.round(q[1]) * w + Math.round(q[0])] || 1;
  for (let go = true; go; ) {
    go = false;
    const e = g.edges
      .filter((x) => x.a !== x.b)
      .filter((x) => { const da = degree(g, x.a), db = degree(g, x.b); return (da === 1 && db > 2 && x.len < thick(g.nodes[x.b]) * 1.6) || (db === 1 && da > 2 && x.len < thick(g.nodes[x.a]) * 1.6); })
      .sort((x, y) => x.len - y.len)[0];
    if (e) { g.edges = g.edges.filter((x) => x !== e); dissolve(g); go = true; }
  }
  dissolve(g);
  const inside = (q: P) => mask[Math.round(q[1]) * w + Math.round(q[0])] === 1;
  // thinning bends a flat stroke end into its corner: finish the stroke straight instead
  for (const e of g.edges)
    for (const last of [false, true]) {
      const tip = last ? e.b : e.a;
      if (e.a === e.b || degree(g, tip) !== 1) continue;
      const p = last ? e.p : [...e.p].reverse();
      const cum = cumulative(p);
      const L = cum[cum.length - 1], t = thick(pointAt(p, cum, L * 0.6));
      if (L < t * 3.6) continue;
      const cut = L - t * 1.8, from = pointAt(p, cum, cut - t * 1.2), at = pointAt(p, cum, cut), d = Math.max(1e-6, dist(from, at));
      const go = (v: number): P => [at[0] + ((at[0] - from[0]) / d) * v, at[1] + ((at[1] - from[1]) / d) * v];
      let far = 0;
      while (far < t * 3.5 && inside(go(far + 1))) far++;
      const end = go(Math.max(t * 0.5, far - t * 0.25)); // every stroke ends at the letter's own edge
      if (dist(end, p[p.length - 1]) > t * 2.2) continue; // a real curl
      const q: P[] = [...p.filter((_, i) => cum[i] < cut), at, end];
      g.nodes[tip] = end;
      e.p = last ? q : q.reverse();
      e.len = lengthOf(e.p);
    }
  return g;
}

/** The point at a distance along a line. */
function pointAt(p: P[], cum: number[], s: number): P {
  let i = 1;
  while (i < p.length - 1 && cum[i] < s) i++;
  const t = Math.min(1, Math.max(0, (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])));
  return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t];
}
const cumulative = (p: P[]) => { const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + dist(p[i], p[i - 1])); return c; };

/** Cuts a line at its sharp corners, so each corner gets a light. */
function cutCorners(g: Graph, gap: number): void {
  for (const e of [...g.edges]) {
    const ring = e.a === e.b && degree(g, e.a) === 2;
    const reach = Math.max(4, gap * 0.3);
    const turnAt = (p: P[], cum: number[], s: number) => {
      const L = cum[cum.length - 1];
      const at = (v: number) => pointAt(p, cum, ring ? (v + L) % L : v);
      const a = at(s - reach), b = at(s), c = at(s + reach);
      const t = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]));
      return Math.min(t, Math.PI * 2 - t);
    };
    let p = e.p;
    let cum = cumulative(p);
    if (ring) {
      // start a ring at its sharpest corner, else leave it at the top
      let best = 0.8, from = 0;
      p.forEach((_, i) => { const t = turnAt(p, cum, cum[i]); if (t > best + 0.02) { best = t; from = i; } });
      if (from) { p = [...p.slice(from, -1), ...p.slice(0, from + 1)]; cum = cumulative(p); }
    }
    const turns = p.map((_, i) => ({ i, s: cum[i], t: cum[i] < gap * 0.78 || cum[i] > e.len - gap * 0.78 ? 0 : turnAt(p, cum, cum[i]) })).filter((x) => x.t > 0.8);
    turns.sort((x, y) => y.t - x.t);
    const cuts: { i: number; s: number }[] = [];
    for (const x of turns) if (cuts.every((c) => Math.abs(c.s - x.s) >= gap * 0.78)) cuts.push(x);
    if (!cuts.length && p === e.p) continue;
    cuts.sort((x, y) => x.i - y.i);
    g.edges = g.edges.filter((x) => x !== e);
    let from = 0, a = e.a;
    if (ring) g.nodes[e.a] = p[0];
    for (const c of cuts) {
      g.nodes.push(p[c.i]);
      g.edges.push(edgeOf(a, g.nodes.length - 1, p.slice(from, c.i + 1), e.group));
      a = g.nodes.length - 1;
      from = c.i;
    }
    g.edges.push(edgeOf(a, e.b, p.slice(from), e.group));
  }
}

/** Where two strokes meet in a sharp point (A, M, W) the traced lines join a little
    before it, with a short stem up to the point. The point itself is the joint. */
function sharpenPoints(g: Graph, gap: number): void {
  for (const e of [...g.edges]) {
    if (e.a === e.b || e.len > gap * 1.1) continue;
    const da = degree(g, e.a), db = degree(g, e.b);
    if (!((da === 1 && db === 3) || (db === 1 && da === 3))) continue;
    const j = da === 3 ? e.a : e.b, tip = g.nodes[da === 3 ? e.b : e.a];
    const others = g.edges.filter((x) => x !== e && (x.a === j || x.b === j));
    if (others.length !== 2) continue;
    const aim = others.map((x) => { const p = x.a === j ? x.p : [...x.p].reverse(); const q = pointAt(p, cumulative(p), Math.min(x.len, gap * 1.5)); return Math.atan2(q[1] - g.nodes[j][1], q[0] - g.nodes[j][0]); });
    const turn = Math.abs(aim[0] - aim[1]);
    if (Math.min(turn, Math.PI * 2 - turn) > 1.15) continue;
    g.edges = g.edges.filter((x) => x !== e);
    g.nodes[j] = tip;
    for (const x of others) {
      // straight from the point into the stroke, without the bend at the old joint
      const p = x.a === j ? x.p : [...x.p].reverse();
      const cum = cumulative(p);
      const q: P[] = [tip, ...p.filter((_, i) => i === p.length - 1 || cum[i] > e.len * 0.8)];
      x.p = x.a === j ? q : q.reverse();
      x.len = lengthOf(x.p);
    }
  }
}

/** Joints closer together than lights can be become one joint. */
function mergeClose(g: Graph, gap: number): void {
  for (;;) {
    const e = g.edges.filter((x) => x.a !== x.b && x.len < gap * (degree(g, x.a) === 1 || degree(g, x.b) === 1 ? 0.55 : 0.78)).sort((x, y) => x.len - y.len)[0];
    if (!e) break;
    const da = degree(g, e.a), db = degree(g, e.b);
    g.edges = g.edges.filter((x) => x !== e);
    if (da === 1 && db === 1) { g.dots.push({ x: (e.p[0][0] + e.p[e.p.length - 1][0]) / 2, y: (e.p[0][1] + e.p[e.p.length - 1][1]) / 2, group: e.group }); continue; }
    if (da === 1 || db === 1) continue; // a tip shorter than half a gap
    const A = g.nodes[e.a], B = g.nodes[e.b];
    const to: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    g.nodes[e.a] = to;
    for (const x of g.edges) {
      if (x.b === e.b) x.b = e.a;
      if (x.a === e.b) x.a = e.a;
      if (x.a === e.a) x.p = [to, ...x.p.slice(1)];
      if (x.b === e.a) x.p = [...x.p.slice(0, -1), to];
      if (x.a === e.a || x.b === e.a) x.len = lengthOf(x.p);
    }
  }
  g.edges = g.edges.filter((x) => x.a !== x.b || x.len > gap * 1.3);
}

/** Lights at equal distances along lines and lettering: one on every joint,
    corner and tip, the rest shared so that every gap comes out as equal as
    the shape allows. Uses exactly n lights. */
export function evenLights(shape: { w: number; h: number; mask: Uint8Array } | null, lines: LightLine[], n: number, group = 0): { lights: Light[]; gap: number; gaps: number[] } {
  const base: Graph = shape ? traceGraph(shape.mask, shape.w, shape.h, group) : { nodes: [], edges: [], dots: [] };
  const find = (q: P) => { const i = base.nodes.findIndex((v) => dist(v, q) < 0.5); return i >= 0 ? i : base.nodes.push(q) - 1; };
  for (const l of lines) base.edges.push(edgeOf(find(l.p[0]), find(l.p[l.p.length - 1]), l.p, l.group));
  const total = base.edges.reduce((s, e) => s + e.len, 0);
  if (n <= 0 || (!total && !base.dots.length)) return { lights: [], gap: 1, gaps: [] };

  // where two strokes run closer than one gap, they share a light; the ones saved go back into the shape
  const first = place(base, total, n, group);
  for (let spare = closePairs(first, n); spare > 0; spare--) {
    const more = place(base, total, n + spare, group);
    if (share(more, spare)) return more;
  }
  return first;
}

type Placed = { lights: Light[]; gap: number; gaps: number[] };
const NEAR = 0.62;

function closest(p: Placed): { d: number; i: number; j: number; count: number } {
  let d = Infinity, i = -1, j = -1, count = 0;
  const l = p.lights;
  for (let a = 0; a < l.length; a++)
    for (let b = a + 1; b < l.length; b++) {
      const dx = Math.abs(l[a].x - l[b].x);
      if (dx > p.gap || l[a].dot || l[b].dot) continue;
      const v = Math.hypot(dx, l[a].y - l[b].y);
      if (v < p.gap * NEAR) count++;
      if (v < d) { d = v; i = a; j = b; }
    }
  return { d, i, j, count };
}
const closePairs = (p: Placed, n: number) => Math.min(closest(p).count, Math.floor(n / 8));

/** Joins the closest pairs until `spare` lights are saved; false when the shape has not that many. */
function share(p: Placed, spare: number): boolean {
  for (let k = 0; k < spare; k++) {
    const { d, i, j } = closest(p);
    if (d >= p.gap * NEAR) return false;
    const a = p.lights[i], b = p.lights[j];
    p.lights[i] = { ...a, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    p.lights.splice(j, 1);
  }
  return true;
}

/** One light on every joint, the rest where the gaps are widest. */
function place(base: Graph, total: number, n: number, group: number): Placed {
  let gap = Math.max(1, total / n);
  for (let round = 0; ; round++) {
    const g: Graph = { nodes: [...base.nodes], edges: base.edges.map((e) => ({ ...e })), dots: [...base.dots] };
    sharpenPoints(g, gap);
    cutCorners(g, gap);
    mergeClose(g, gap);
    const used = [...new Set(g.edges.flatMap((e) => [e.a, e.b]))];
    // two lines between the same joints (the halves of a loop) must stay two lines
    const seg = g.edges.map((e) => (e.a === e.b ? 3 : g.edges.some((f) => f !== e && ((f.a === e.a && f.b === e.b) || (f.a === e.b && f.b === e.a))) && e.len > dist(g.nodes[e.a], g.nodes[e.b]) * 1.15 ? 2 : 1));
    let left = n - used.length - g.dots.length - seg.reduce((s, k) => s + k - 1, 0);
    if (left < 0 && round < 40) { gap *= 1.08; continue; }
    // the next light always goes where the gaps are widest
    const want = g.edges.map((e, i) => e.len / Math.sqrt(seg[i] * (seg[i] + 1)));
    for (; left > 0 && g.edges.length; left--) {
      let i = 0;
      for (let k = 1; k < want.length; k++) if (want[k] > want[i]) i = k;
      seg[i]++;
      want[i] = g.edges[i].len / Math.sqrt(seg[i] * (seg[i] + 1));
    }
    const real = g.edges.reduce((s, e) => s + e.len, 0) / Math.max(1, seg.reduce((s, k) => s + k, 0));
    // joints merge by the gap: settle on the one that comes out
    if (g.edges.length && round < 3 && Math.abs(real / gap - 1) > 0.04) { gap = real; continue; }
    // a free tip may move a little, so its stroke holds whole gaps
    g.edges.forEach((e, i) => {
      const off = seg[i] * real - e.len;
      if (e.a === e.b || Math.abs(off) < real * 0.1) return;
      for (const [node, last] of [[e.a, false], [e.b, true]] as const) {
        if (degree(g, node) !== 1) continue;
        const move = Math.max(-0.2, Math.min(0.2, off / real)) * real;
        const p = last ? e.p : [...e.p].reverse();
        const cum = cumulative(p);
        const L = cum[cum.length - 1];
        const from = pointAt(p, cum, L - Math.min(L * 0.5, real * 0.6)), end = p[p.length - 1], d = Math.max(1e-6, dist(from, end));
        const tip: P = move < 0 ? pointAt(p, cum, L + move) : [end[0] + ((end[0] - from[0]) / d) * move, end[1] + ((end[1] - from[1]) / d) * move];
        const q: P[] = [...(move < 0 ? p.filter((_, k) => cum[k] < L + move) : p), tip];
        g.nodes[node] = tip;
        e.p = last ? q : q.reverse();
        e.len = lengthOf(e.p);
        return;
      }
    });
    const lights: Light[] = [...g.dots];
    const groupOf = new Map<number, number>();
    for (const e of g.edges) { groupOf.set(e.a, e.group); groupOf.set(e.b, e.group); }
    for (const i of used) lights.push({ x: g.nodes[i][0], y: g.nodes[i][1], group: groupOf.get(i) ?? group });
    g.edges.forEach((e, i) => {
      const cum = cumulative(e.p);
      for (let k = 1; k < seg[i]; k++) { const [x, y] = pointAt(e.p, cum, (cum[cum.length - 1] * k) / seg[i]); lights.push({ x, y, group: e.group }); }
    });
    return { lights: lights.slice(0, n), gap: g.edges.length ? real : gap, gaps: g.edges.flatMap((e, i) => Array<number>(seg[i]).fill(e.len / seg[i] / real)) };
  }
}
