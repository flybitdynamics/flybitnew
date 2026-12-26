/* Formations for the show studio. Everything is in metres, centred on the
   formation's middle (x right, y up, z towards the audience). Text, logos and
   drawings become drone positions at one equal spacing: along traced lines
   (outline, double outline, or the centre line of each stroke) or as a grid
   fill, the way drones are laid out in a real show. */
import { drawLogo } from '../technology/drone3d/logo';
import { distanceField, evenLights } from './even';
import { hindi, hindiScript } from './hindiFonts';

export type FPoint = { x: number; y: number; z: number; tag?: number; rgb?: [number, number, number]; dim?: number }; // tag 1 = accent (gold); rgb = own colour (0–1); dim = brightness 0–1
export type LineStyle = 'single' | 'double' | 'fill';
export type Formation = {
  id: string;
  label: string;
  pts: FPoint[];
  spin?: number; // rad/s about the vertical axis
  roll?: number; // rad/s turning in its own plane (a wheel)
  sway?: boolean; // turns gently left and right to show its depth
  near?: boolean; // small letters: the camera may come closer
  wave?: boolean; // flag-style ripple
  chakra?: number; // the Indian flag: radius of the blue wheel in the middle
};

/* ── sampling ───────────────────────────────────────────── */

/** A rasterised picture: which pixels belong to the shape, and their colours. */
type Raster = { w: number; h: number; mask: Uint8Array; rgba: Uint8ClampedArray; bg?: number[] | null }; // bg = the paper colour that was keyed out

export function rasterFromCanvas(cv: HTMLCanvasElement, keyOutMargin = -1): Raster {
  const w = cv.width, h = cv.height;
  const rgba = cv.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h);
  // pictures without transparency (JPG logos on white): key out the corner colour
  let bg: number[] | null = null;
  if (keyOutMargin >= 0) {
    const m = keyOutMargin, x1 = w - 1 - m, y1 = h - 1 - m;
    const corners = [m * w + m, m * w + x1, y1 * w + m, y1 * w + x1].map((i) => i * 4);
    const opaque = corners.every((o) => rgba[o + 3] > 200);
    if (opaque) bg = [0, 1, 2].map((k) => corners.reduce((a, o) => a + rgba[o + k], 0) / 4);
  }
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    if (rgba[o + 3] <= 140) continue;
    if (bg && Math.abs(rgba[o] - bg[0]) + Math.abs(rgba[o + 1] - bg[1]) + Math.abs(rgba[o + 2] - bg[2]) < 70) continue;
    mask[i] = 1;
  }
  return { w, h, mask, rgba, bg };
}

function rasterize(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): Raster {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d', { willReadFrequently: true })!);
  return rasterFromCanvas(cv);
}

export type Stroke = 'outline' | 'centre';

/** Spreads n drones over a picture: one outline (or the centre line of each
    stroke), two outlines, or a filled grid. Spacing is equal everywhere, so
    every part of the shape gets its share. Each point keeps the picture's colour. */
type Dot = { x: number; y: number; rgb: [number, number, number]; tag?: number };

function sampleRaster(r: Raster, n: number, style: LineStyle, widthM: number, line: Stroke = 'outline', dots: Dot[] = []): FPoint[] {
  const { w, h, mask, rgba, bg } = r;
  let cand: number[] = [];
  let spacing = 1;
  if (style === 'fill') {
    const on = (x: number, y: number) => {
      const xi = Math.round(x), yi = Math.round(y);
      return xi >= 0 && yi >= 0 && xi < w && yi < h && mask[yi * w + xi] === 1;
    };
    // Grid fill, like real drone logos. Thin parts the grid rows miss get
    // their own drones too, so no part of the shape is left dark. The finest
    // pitch that still gives at least n drones wins; the few extras come off
    // the ragged edges of the grid.
    const cover = new Uint8Array(w * h);
    const gridAt = (g: number) => {
      const pts: number[] = [];
      for (let y = g / 2; y < h; y += g) for (let x = g / 2; x < w; x += g) if (on(x, y)) pts.push(x, y);
      const gridN = pts.length / 2;
      cover.fill(0);
      const rad = Math.max(1, Math.round(g * 0.72));
      const stamp = (cx: number, cy: number) => {
        const x0 = Math.max(0, Math.round(cx) - rad), x1 = Math.min(w - 1, Math.round(cx) + rad);
        const y0 = Math.max(0, Math.round(cy) - rad), y1 = Math.min(h - 1, Math.round(cy) + rad);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) cover[y * w + x] = 1;
      };
      for (let i = 0; i < pts.length; i += 2) stamp(pts[i], pts[i + 1]);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (mask[i] && !cover[i]) {
            // centre the extra drone in the uncovered patch, roughly
            let ex = x, ey = y, k = 1;
            for (let dy = 0; dy <= rad; dy++)
              for (let dx = -rad; dx <= rad; dx++) {
                const xx = x + dx, yy = y + dy;
                if (xx >= 0 && yy < h && xx < w && mask[yy * w + xx] && !cover[yy * w + xx]) { ex += xx; ey += yy; k++; }
              }
            ex /= k; ey /= k;
            pts.push(ex, ey);
            stamp(ex, ey);
            cover[i] = 1;
          }
        }
      return { pts, gridN };
    };
    let lo = 1, hi = Math.max(w, h) / 2;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (gridAt(mid).pts.length / 2 >= n) lo = mid; else hi = mid;
    }
    const g = lo;
    const { pts: all, gridN } = gridAt(g);
    const m = all.length / 2;
    if (m > n) {
      const key = (x: number, y: number) => `${Math.round(x / g)},${Math.round(y / g)}`;
      const has = new Set<string>();
      for (let i = 0; i < gridN; i++) has.add(key(all[2 * i], all[2 * i + 1]));
      const nb = (i: number) => {
        const gx = Math.round(all[2 * i] / g), gy = Math.round(all[2 * i + 1] / g);
        return [[1, 0], [-1, 0], [0, 1], [0, -1]].reduce((a, [dx, dy]) => a + (has.has(`${gx + dx},${gy + dy}`) ? 1 : 0), 0);
      };
      // grid stragglers (fewest neighbours) go first, spread along the edge;
      // the drones that fill thin parts stay
      const order = [...Array(gridN).keys()].map((i) => [nb(i), ((i * 2654435761) >>> 0) / 4294967296, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const drop = new Set(order.slice(0, m - n).map((o) => o[2]));
      for (let i = 0; i < m; i++) if (!drop.has(i)) cand.push(all[2 * i], all[2 * i + 1]);
    } else cand = all;
    spacing = g;
  } else {
    let band: Uint8Array;
    if (line === 'centre' && style === 'single') {
      band = mask;
    } else {
      const d = distanceField(r);
      let maxD = 0;
      for (let i = 0; i < d.length; i++) if (d[i] > maxD) maxD = d[i];
      const inset = Math.max(3, maxD * 0.5);
      band = new Uint8Array(w * h);
      // pixels on the edge: inside, with a neighbour outside (and the same for the inner line)
      const edge = (lvl: number) => {
        for (let y = 1; y < h - 1; y++)
          for (let x = 1; x < w - 1; x++) {
            const i = y * w + x;
            if (d[i] < lvl) continue;
            if (d[i - 1] < lvl || d[i + 1] < lvl || d[i - w] < lvl || d[i + w] < lvl) band[i] = 1;
          }
      };
      edge(0.5);
      if (style === 'double' && maxD >= 4) edge(inset);
    }
    const res = evenLights({ w, h, mask: band }, [], n);
    cand = res.lights.flatMap((l) => [l.x, l.y]);
    spacing = res.gap;
  }
  // single drones placed by hand (dots of a drawing) share the picture's scale
  const firstDot = cand.length / 2;
  for (const d of dots) cand.push(d.x, d.y);
  let minX = w, maxX = 0, minY = h, maxY = 0;
  for (let i = 0; i < cand.length; i += 2) {
    minX = Math.min(minX, cand[i]); maxX = Math.max(maxX, cand[i]);
    minY = Math.min(minY, cand[i + 1]); maxY = Math.max(maxY, cand[i + 1]);
  }
  // metres per pixel: the requested width, made bigger if drones would end up
  // closer than about 2.2 m (bigger fleets fly bigger pictures)
  const sc = Math.max(widthM / Math.max(1, maxX - minX), 2.2 / Math.max(0.5, spacing));
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const out: FPoint[] = [];
  for (let i = 0; i < cand.length; i += 2) {
    const x = cand[i], y = cand[i + 1];
    if (i / 2 >= firstDot) {
      const d = dots[i / 2 - firstDot];
      out.push({ x: (x - cx) * sc, y: -(y - cy) * sc, z: 0, tag: d.tag ?? 0, rgb: d.rgb });
      continue;
    }
    // average a small neighbourhood of shape pixels for the colour; the soft
    // edge of a logo on white paper is half paper, so it hardly counts
    let r0 = 0, g0 = 0, b0 = 0, k = 0;
    const xi = Math.round(x), yi = Math.round(y);
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const xx = xi + dx, yy = yi + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h || !mask[yy * w + xx]) continue;
        const o = (yy * w + xx) * 4;
        const v = bg ? (Math.abs(rgba[o] - bg[0]) + Math.abs(rgba[o + 1] - bg[1]) + Math.abs(rgba[o + 2] - bg[2])) ** 6 : 1;
        r0 += rgba[o] * v; g0 += rgba[o + 1] * v; b0 += rgba[o + 2] * v; k += v;
      }
    if (!k) { r0 = g0 = b0 = 255; k = 1; }
    const rgb = lightColour(r0 / k, g0 / k, b0 / k);
    const accent = r0 / k > 200 && b0 / k < 90 ? 1 : 0;
    out.push({ x: (x - cx) * sc, y: -(y - cy) * sc, z: 0, tag: accent, rgb });
  }
  return out;
}

/** A picture colour as a drone light: same hue, but never too dark to see
    (black and grey parts of a logo fly as white, navy as a clear blue). */
function lightColour(r: number, g: number, b: number): [number, number, number] {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  // very dark brand colours (a near-black navy) still have a hue worth keeping
  const tinted = mx - mn >= 40 || (mx >= 32 && (mx - mn) / mx > 0.55);
  if (!tinted) return [1, 1, 1];
  const c = [r / mx, g / mx, b / mx];
  // the eye sees pure blue as almost dark: mix in just enough white
  const glow = (t: number) => [0.2126, 0.7152, 0.0722].reduce((a, w, i) => a + w * (c[i] + (1 - c[i]) * t) ** 2.2, 0);
  let t = 0;
  while (t < 0.5 && glow(t) < 0.12) t += 0.02;
  return [c[0] + (1 - c[0]) * t, c[1] + (1 - c[1]) * t, c[2] + (1 - c[2]) * t];
}

/* ── formations ─────────────────────────────────────────── */

export type FontId = 'bold' | 'thin' | 'serif' | 'script';
const SCRIPTS = '"Nirmala UI", "Noto Sans Devanagari", "Noto Sans", sans-serif';
export const FONTS: { id: FontId; label: string; css: (px: number) => string }[] = [
  { id: 'bold', label: 'Bold', css: (px) => `900 ${px}px "Arial Black", "Segoe UI Black", Arial, ${SCRIPTS}` },
  { id: 'thin', label: 'Thin', css: (px) => `300 ${px}px "Segoe UI Light", "Helvetica Neue", Helvetica, Arial, ${SCRIPTS}` },
  { id: 'serif', label: 'Serif', css: (px) => `700 ${px}px Georgia, "Times New Roman", serif, ${SCRIPTS}` },
  { id: 'script', label: 'Script', css: (px) => `italic 700 ${px}px "Segoe Script", "Brush Script MT", "Lucida Handwriting", "Dancing Script", cursive, ${SCRIPTS}` },
];

const isHindi = (s: string) => /\p{Script=Devanagari}/u.test(s);

/** The lettering for a text. Hindi flown as a single line needs open loops. */
function fontCss(text: string, style: LineStyle, font: FontId): (px: number) => string {
  const css = (FONTS.find((f) => f.id === font) ?? FONTS[0]).css;
  if (style !== 'single' || !isHindi(text)) return css;
  const own = (font === 'script' ? hindiScript : hindi).style.fontFamily;
  const latin = /\p{Script=Latin}/u.test(text);
  return (px) => {
    const [, families] = css(px).split('px ');
    return `300 ${px}px ${latin ? families.replace(SCRIPTS, `${own}, ${SCRIPTS}`) : `${own}, ${SCRIPTS}`}`;
  };
}

/** Fetches the Hindi lettering when a text needs it; null when it can fly at once. */
export function loadLettering(text: string, style: LineStyle, font: FontId): Promise<unknown> | null {
  const css = fontCss(text, style, font)(40);
  if (style !== 'single' || !isHindi(text) || document.fonts.check(css, text)) return null;
  // on a very slow line the device's own font has to do
  return Promise.race([document.fonts.load(css, text).catch(() => []), new Promise((r) => setTimeout(r, 4000))]);
}

export type Align = 'left' | 'center' | 'right';
export const TEXT_MAX = 100; // characters in a message
export const LINES_MAX = 6;

/** The lines a message flies on. Lines typed by the visitor are kept; a long
    message typed without line breaks is split at spaces into even lines. */
export function textLines(text: string): string[] {
  const typed = text.slice(0, TEXT_MAX).split(/\r?\n/).map((l) => l.trim().replace(/\s+/g, ' ')).filter(Boolean);
  if (typed.length > 1) return [...typed.slice(0, LINES_MAX - 1), ...(typed.length >= LINES_MAX ? [typed.slice(LINES_MAX - 1).join(' ')] : [])];
  const one = typed[0] ?? '';
  const words = one.split(' ');
  const want = Math.min(words.length, one.length <= 10 ? 1 : one.length <= 24 ? 2 : one.length <= 45 ? 3 : one.length <= 70 ? 4 : 5);
  if (want < 2) return one ? [one] : [];
  // the split whose lines are closest to equal length
  let best: string[] = [one], bestCost = Infinity;
  const split = (from: number, left: number, done: string[], cost: number) => {
    if (cost >= bestCost) return;
    if (left === 1) {
      const last = words.slice(from).join(' ');
      const c = cost + last.length ** 2;
      if (c < bestCost) { bestCost = c; best = [...done, last]; }
      return;
    }
    for (let i = from + 1; i <= words.length - left + 1; i++) {
      const l = words.slice(from, i).join(' ');
      split(i, left - 1, [...done, l], cost + l.length ** 2);
    }
  };
  split(0, want, [], 0);
  return best;
}

/** A name or message, on one or more lines. Single line flies the centre line
    of each stroke (one drone wide, like a pen line); double line flies the
    letter outlines; fill fills the letters. */
export function textFormation(text: string, n: number, style: LineStyle = 'fill', font: FontId = 'bold', depth = false, align: Align = 'center'): Formation {
  const typed = textLines(text);
  const lines = typed.length ? typed : ['FLYBIT'];
  const clean = lines.join(' ');
  const longest = Math.max(...lines.map((l) => l.length));
  const css = fontCss(clean, style, font);
  // signs above and below Hindi letters need room between two lines
  const tall = lines.length > 1 && isHindi(clean);
  const W = 1000;
  // the largest lettering that fits the width
  const pen = document.createElement('canvas').getContext('2d')!;
  let fs = tall ? 150 : 180;
  pen.font = css(fs);
  const widest = Math.max(...lines.map((l) => pen.measureText(l).width));
  fs = Math.min(fs, (fs * (W - 60)) / widest);
  const lh = fs * (tall ? 1.4 : 1.15);
  const H = Math.ceil(Math.max(lines.length > 1 ? 460 : 260, (lines.length - 1) * lh + fs * 1.5));
  const raster = rasterize(W, H, (ctx) => {
    ctx.fillStyle = '#fff';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.font = css(fs);
    const block = Math.min(W - 60, Math.max(...lines.map((l) => ctx.measureText(l).width)));
    const x = align === 'left' ? (W - block) / 2 : align === 'right' ? (W + block) / 2 : W / 2;
    lines.forEach((l, i) => ctx.fillText(l, x, H / 2 + (i - (lines.length - 1) / 2) * lh));
  });
  const widthM = Math.min(90, 26 + longest * 7);
  const near = clean.length > 10;
  if (!depth) return { id: 'text', label: `“${clean}”`, near, pts: sampleRaster(raster, n, style, widthM, 'centre') };
  // 3D: the same lettering repeated in layers one behind the other, back layers dimmer,
  // so from the front each drone hides the ones behind it and turning shows the depth
  const layers = n >= 150 ? 3 : 2;
  // the front keeps the chosen style with most of the drones; the layers behind follow the pen line
  const backN = style === 'single' ? Math.floor(n / layers) : Math.floor((n * 0.4) / (layers - 1));
  const front = sampleRaster(raster, n - backN * (layers - 1), style, widthM, 'centre');
  const box = (q: FPoint[]) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of q) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0 };
  };
  let spine = front;
  if (style !== 'single') {
    // same picture, but its own sampling can land at a slightly different scale: match it to the front
    const raw = sampleRaster(raster, backN, 'single', widthM, 'centre');
    const bf = box(front), br = box(raw), k = br.w > 0 ? bf.w / br.w : 1;
    spine = raw.map((p) => ({ ...p, x: bf.cx + (p.x - br.cx) * k, y: bf.cy + (p.y - br.cy) * k }));
  }
  const m = measure(front);
  const dz = Math.max(3.5, m.w * 0.05);
  const z0 = (dz * (layers - 1)) / 2;
  const pts: FPoint[] = front.map((p) => ({ ...p, z: z0 }));
  for (let L = 1; L < layers; L++) {
    const k = 1 - L * 0.3;
    for (let i = 0; i < backN && i < spine.length; i++) pts.push({ ...spine[i], z: z0 - dz * L, dim: k });
  }
  return { id: 'text3d', label: `“${clean}” in 3D`, near, pts, sway: true };
}

export function logoFormation(n: number, style: LineStyle = 'fill'): Formation {
  const withDyn = n >= 320; // the thin DYNAMICS line needs a bigger fleet
  const W = 1000, H = withDyn ? 430 : 330;
  const raster = rasterize(W, H, (ctx) => {
    drawLogo(ctx, 10, 10, W - 20, { color: '#ffffff', sparkle: '#F5A50A', dynamics: withDyn });
  });
  return { id: 'logo', label: 'FLYBIT logo', pts: sampleRaster(raster, n, style, 80) };
}

/** A visitor's own logo (any picture). It never leaves the browser. */
export function imageFormation(img: HTMLImageElement, n: number, style: LineStyle = 'fill', name = 'Your logo'): Formation {
  const iw = img.naturalWidth || img.width || 1, ih = img.naturalHeight || img.height || 1;
  const k = Math.min(900 / iw, 520 / ih);
  const w = Math.max(40, Math.round(iw * k)), h = Math.max(40, Math.round(ih * k));
  const cv = document.createElement('canvas');
  cv.width = w + 20; cv.height = h + 20; // a margin so outlines close at the edges
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 10, 10, w, h);
  const raster = rasterFromCanvas(cv, 11);
  const aspect = w / h;
  const widthM = aspect >= 1 ? Math.min(85, 40 + aspect * 15) : 50 * aspect + 10;
  return { id: 'upload', label: name, pts: sampleRaster(raster, n, style, widthM) };
}

/** Evenly spaced points along a closed curve. */
function alongCurve(f: (t: number) => [number, number], n: number, scale: number, res = 800): FPoint[] {
  const p: [number, number][] = [];
  for (let i = 0; i <= res; i++) p.push(f((i / res) * Math.PI * 2));
  const len: number[] = [0];
  for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = len[len.length - 1];
  const out: FPoint[] = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const target = (k / n) * total;
    while (len[j + 1] < target) j++;
    const u = (target - len[j]) / Math.max(1e-6, len[j + 1] - len[j]);
    out.push({ x: (p[j][0] + (p[j + 1][0] - p[j][0]) * u) * scale, y: (p[j][1] + (p[j + 1][1] - p[j][1]) * u) * scale, z: 0 });
  }
  return out;
}

/** Outer curve plus inner copies so bigger fleets stay evenly spaced. */
function nested(f: (t: number) => [number, number], n: number, scale: number, rings: number[]): FPoint[] {
  const weights = rings.reduce((a, r) => a + r, 0);
  const out: FPoint[] = [];
  let left = n;
  rings.forEach((r, i) => {
    const k = i === rings.length - 1 ? left : Math.round((n * r) / weights);
    left -= k;
    out.push(...alongCurve(f, k, scale * r));
  });
  return out;
}

const heartF = (t: number): [number, number] => [
  16 * Math.sin(t) ** 3,
  13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2,
];
const starF = (t: number): [number, number] => {
  // 5-point star as a piecewise-linear closed curve
  const k = (t / (Math.PI * 2)) * 10;
  const i = Math.floor(k) % 10, u = k - Math.floor(k);
  const v = (j: number) => {
    const a = (j / 10) * Math.PI * 2 + Math.PI / 2;
    const r = j % 2 ? 0.42 : 1;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const a = v(i), b = v(i + 1);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
};

/** Scales a shape up (never down) so neighbouring drones sit about `gap` m apart. */
function fitSpacing(f: Formation, gap = 2.4): Formation {
  const p = f.pts;
  if (p.length < 3) return f;
  const nn = p.map((a, i) => {
    let m = Infinity;
    for (let j = 0; j < p.length; j++) if (j !== i) m = Math.min(m, (a.x - p[j].x) ** 2 + (a.y - p[j].y) ** 2 + (a.z - p[j].z) ** 2);
    return Math.sqrt(m);
  }).sort((a, b) => a - b);
  const typical = nn[Math.floor(nn.length * 0.5)];
  const k = typical > 0 && typical < gap ? gap / typical : 1;
  return k === 1 ? f : { ...f, pts: p.map((q) => ({ ...q, x: q.x * k, y: q.y * k, z: q.z * k })) };
}

/** The Indian flag: an even grid in three equal bands with a round chakra (ring,
    spokes and hub) in the middle. Tries every grid close to 3:2 and lets the
    chakra take exactly the drones the grid leaves over. */
function flagFormation(n: number): Formation {
  const SP = 3.2, NEAR = 2.1; // metres between grid drones, and the closest two drones may be
  const ideal = Math.sqrt(n / 1.5);
  let best: { cost: number; chakra: number; pts: [number, number][] } | null = null;
  for (let rows = Math.max(3, Math.floor(ideal / 3 - 0.7) * 3); rows <= ideal + 5; rows += 3) {
    for (let cols = Math.ceil(rows * 1.1); cols <= rows * 2.4; cols++) {
      const all: [number, number][] = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) all.push([(c - (cols - 1) / 2) * SP, ((rows - 1) / 2 - r) * SP]);
      for (let f = 0.32; f <= 0.521; f += 0.02) {
        const band = (rows / 3) * SP;
        const R = band * f; // chakra radius, about 3/8 of the white band
        if ((band + SP) / 2 - R < NEAR) break; // too close to the saffron and green rows
        for (let clear = NEAR; clear <= 3.3; clear += 0.2) {
          const grid = all.filter(([x, y]) => Math.abs(y) > band / 2 || Math.hypot(x, y) >= R + clear); // only white makes room
          const left = n - grid.length;
          if (left < 6) continue;
          for (const hub of R < NEAR ? [0] : [1, 0]) {
            const most = hub && R / 2 >= NEAR ? Math.floor((Math.PI * R) / NEAR) : 0;
            for (let spokes = 0; spokes <= most; spokes = Math.max(5, spokes + 1)) {
              const ring = left - hub - spokes;
              const gap = 2 * R * Math.sin(Math.PI / ring);
              if (ring < 6 || gap < NEAR || gap > 4) continue;
              const cost = Math.abs(Math.log(cols / rows / 1.5)) * 6 + Math.abs(f - 0.375) * 8 + Math.abs(clear - 2.6) * 0.6
                + Math.abs(gap - 2.6) * 0.8 + (R > 2 * NEAR && !spokes ? 0.8 : 0) + (hub ? 0 : 0.5);
              if (best && best.cost <= cost) continue;
              const round = (k: number, rad: number) => Array.from({ length: k }, (_, i): [number, number] => {
                const a = Math.PI / 2 + (i / k) * 2 * Math.PI;
                return [Math.cos(a) * rad, Math.sin(a) * rad];
              });
              best = { cost, chakra: R, pts: [...grid, ...round(ring, R), ...round(spokes, R / 2), ...round(hub, 0)] };
            }
          }
        }
      }
    }
  }
  if (!best) return flagFormation(n - 1);
  return { id: 'flag', label: 'Waving flag', pts: best.pts.map(([x, y]) => ({ x, y, z: 0 })), wave: true, chakra: best.chakra };
}

export function shapeFormation(id: string, n: number): Formation {
  return fitSpacing(shapeRaw(id, n));
}

function shapeRaw(id: string, n: number): Formation {
  const rings = n > 320 ? [1, 0.75, 0.5, 0.25] : n > 140 ? [1, 0.66, 0.34] : n > 80 ? [1, 0.55] : [1];
  switch (id) {
    case 'heart':
      return { id, label: 'Heart', pts: nested(heartF, n, 1.45, rings) };
    case 'star':
      return { id, label: 'Star', pts: nested(starF, n, 24, rings) };
    case 'ring': {
      const pts: FPoint[] = [];
      const rr = n > 320 ? [1, 0.78, 0.56, 0.34] : n > 120 ? [1, 0.7, 0.4] : [1, 0.6];
      const w = rr.reduce((a, r) => a + r, 0);
      let left = n;
      rr.forEach((r, i) => {
        const k = i === rr.length - 1 ? left : Math.round((n * r) / w);
        left -= k;
        for (let j = 0; j < k; j++) {
          const a = (j / k) * Math.PI * 2;
          pts.push({ x: Math.cos(a) * 22 * r, y: Math.sin(a) * 22 * r, z: 0, tag: i === 1 ? 1 : 0 });
        }
      });
      return { id, label: 'Rings', pts, spin: 0.25 };
    }
    case 'globe': {
      const pts: FPoint[] = [];
      const R = 18;
      const g = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < n; i++) {
        const y = 1 - (i / Math.max(1, n - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        pts.push({ x: Math.cos(i * g) * r * R, y: y * R, z: Math.sin(i * g) * r * R, tag: Math.abs(y) < 0.08 ? 1 : 0 });
      }
      return { id, label: 'Globe', pts, spin: 0.35 };
    }
    case 'helix': {
      const pts: FPoint[] = [];
      const turns = 2.2, Hh = 44, R = 7;
      const rungs = Math.floor(n * 0.2);
      const strand = Math.floor((n - rungs) / 2);
      for (let s = 0; s < 2; s++)
        for (let i = 0; i < strand; i++) {
          const u = i / Math.max(1, strand - 1);
          const a = u * turns * Math.PI * 2 + s * Math.PI;
          pts.push({ x: Math.cos(a) * R, y: (u - 0.5) * Hh, z: Math.sin(a) * R, tag: s });
        }
      const left = n - pts.length;
      const perRung = 3;
      const rcount = Math.ceil(left / perRung);
      for (let r = 0; r < rcount && pts.length < n; r++) {
        const u = (r + 0.5) / rcount;
        const a = u * turns * Math.PI * 2;
        for (let k = 1; k <= perRung && pts.length < n; k++) {
          const f = k / (perRung + 1);
          const x1 = Math.cos(a) * R, z1 = Math.sin(a) * R;
          pts.push({ x: x1 + (-2 * x1) * f, y: (u - 0.5) * Hh, z: z1 + (-2 * z1) * f, tag: 1 });
        }
      }
      return { id, label: 'DNA helix', pts, spin: 0.5 };
    }
    case 'flag':
    default: {
      return flagFormation(n);
    }
  }
}

/** Drone positions along hand-drawn strokes (pad pixels in, metres out). */
export function drawingFormation(strokes: [number, number][][], n: number): Formation | null {
  let total = 0, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const s of strokes) {
    for (const p of s) {
      minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
      minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
    }
    for (let i = 1; i < s.length; i++) total += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
  }
  if (total < 20) return null;
  const size = Math.max(maxX - minX, maxY - minY, 1);
  // size so drones along the strokes sit about 2.3 m apart (40–260 m across)
  const s = Math.min(260 / size, Math.max(40 / size, (n * 2.3) / total));
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const { lights } = evenLights(null, strokes.filter((p) => p.length > 1).map((p) => ({ p, group: 0 })), n);
  const pts: FPoint[] = lights.map((l) => ({ x: (l.x - cx) * s, y: -(l.y - cy) * s, z: 0 }));
  return { id: 'draw', label: 'Your drawing', pts };
}

/** Width, height, depth and smallest gap between drones, in metres. */
export function measure(pts: FPoint[]) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
  }
  let gap = Infinity;
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const d = (pts[i].x - pts[j].x) ** 2 + (pts[i].y - pts[j].y) ** 2 + (pts[i].z - pts[j].z) ** 2;
      if (d < gap) gap = d;
    }
  return { w: maxX - minX, h: maxY - minY, d: maxZ - minZ, gap: Math.sqrt(gap) };
}
