/* The drones over a real place: the phone's camera, or a photo of the venue,
   with the visitor's design flying in it. The phone's motion sensors keep the
   drones in one spot of the sky while the phone turns. Everything is drawn on one
   canvas, so the picture and the clip show exactly what is on the screen.
   Nothing is uploaded: the camera picture never leaves the phone. */
import { ease, mix, randoms, sprite } from './sky';
import type { Formation, SkyPoint } from './design';

const FLIGHT = 2800;
const STAGGER = 900;
const HOLD = 2600;
const LONG_SIDE = 1280; // px of the picture's longer side: sharp enough for WhatsApp, light enough for any phone
const VIEW = (63 * Math.PI) / 180; // what a phone's main camera sees along its longer side when filming
const RAD = Math.PI / 180;

type V = [number, number, number];
type Q = [number, number, number, number]; // x y z w

const times = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const about = (axis: 0 | 1 | 2, angle: number): Q => {
  const q: Q = [0, 0, 0, Math.cos(angle / 2)];
  q[axis] = Math.sin(angle / 2);
  return q;
};
function turn(q: Q, v: V): V {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
}
const back = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]];

/** The phone's sensor angles → where the camera looks (y is up, the camera looks along -z). */
export function lookFrom(alpha: number, beta: number, gamma: number, screenAngle: number): Q {
  const q = times(times(about(1, alpha * RAD), about(0, beta * RAD)), about(2, -gamma * RAD));
  return times(times(q, about(0, -Math.PI / 2)), about(2, -screenAngle * RAD));
}
export function aimOf(q: Q): { yaw: number; pitch: number } {
  const [x, y, z] = turn(q, [0, 0, -1]);
  return { yaw: Math.atan2(-x, -z), pitch: Math.asin(Math.max(-1, Math.min(1, y))) };
}

/** The usual distance between neighbouring lights, in the design's own metres. */
const gaps = new WeakMap<Formation, number>();
function gapOf(f: Formation): number {
  let g = gaps.get(f);
  if (g === undefined) {
    const near = f.pts.map((p) => Math.min(...f.pts.map((q) => (q === p ? Infinity : Math.hypot(p.x - q.x, p.y - q.y))))).sort((a, b) => a - b);
    g = near[near.length >> 1] || 1;
    gaps.set(f, g);
  }
  return g;
}

interface Drone { from: SkyPoint; ground: boolean; to: SkyPoint; delay: number; tw: number }
export type Source = HTMLVideoElement | HTMLImageElement;

export interface SkyCamera {
  source(s: Source | null): void;
  pictures(p: Formation[]): void;
  /** The drones take off and stay where the camera looks now. */
  launch(): void;
  /** Back to aiming: the drones follow the camera. */
  aim(): void;
  size(scale: number): void;
  drag(dx: number, dy: number): void;
  night(on: boolean): void;
  /** True when the picture is too bright for lights to show. */
  isBright(): boolean;
  hasSensors(): boolean;
  /** How long one full show takes, in ms. */
  length(): number;
  photo(): Promise<Blob>;
  record(ms: number, onTick: (left: number) => void): { done: Promise<Blob>; stop: () => void } | null;
  destroy(): void;
}

/** MP4 first: WhatsApp and iPhones play it. */
export function clipType(): string | null {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
  return ['video/mp4;codecs=avc1.42E01F', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t)) ?? null;
}

export function createSkyCamera(canvas: HTMLCanvasElement): SkyCamera {
  const c = canvas.getContext('2d')!;
  let src: Source | null = null;
  let shows: Formation[] = [];
  let index = 0;
  let before = 0; // the picture the drones come from
  let drones: Drone[] = [];
  let look: Q = [0, 0, 0, 1];
  let sensors = false;
  let placed = false;
  let spot = { yaw: 0, pitch: 0 };
  let scale = 1;
  let dark = false;
  let start = 0, raf = 0, gone = false;
  let onDrawn: ((now: number) => void) | null = null;

  const logo = new Image();
  logo.src = '/logo-flybit.png';
  const sans = `${getComputedStyle(document.body).getPropertyValue('--font-dm-sans').trim() || 'Arial'}, Arial, sans-serif`;

  const onTurn = (e: DeviceOrientationEvent) => {
    if (e.alpha === null || e.beta === null || e.gamma === null) return;
    const angle = window.screen.orientation?.angle ?? Number((window as unknown as { orientation?: number }).orientation ?? 0);
    let q = lookFrom(e.alpha, e.beta, e.gamma, angle);
    if (!sensors) { sensors = true; look = q; if (placed) spot = resting(); return; }
    // a little smoothing takes the shake out of the hand
    if (q.reduce((s, v, i) => s + v * look[i], 0) < 0) q = q.map((v) => -v) as Q;
    const m = look.map((v, i) => mix(v, q[i], 0.45)) as Q;
    const n = Math.hypot(...m);
    look = m.map((v) => v / n) as Q;
  };
  window.addEventListener('deviceorientation', onTurn);

  const natural = () => (src instanceof HTMLVideoElement ? [src.videoWidth, src.videoHeight] : src ? [src.naturalWidth, src.naturalHeight] : [0, 0]);
  /** How the camera picture fills the canvas, and its focal length in canvas pixels. */
  const lens = () => {
    const [sw, sh] = natural();
    const w = canvas.width, h = canvas.height;
    const k = sw ? Math.max(w / sw, h / sh) : 1;
    const long = sw ? Math.max(sw, sh) * k : Math.max(w, h);
    return { dw: sw * k, dh: sh * k, f: long / 2 / Math.tan(VIEW / 2) };
  };

  /** The middle of the sky on the screen, a little above the centre (the buttons are below). */
  const resting = () => {
    const a = aimOf(look);
    return { yaw: a.yaw, pitch: Math.min(1.35, a.pitch + Math.atan((canvas.height * 0.1) / lens().f)) };
  };

  const fit = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const k = LONG_SIDE / Math.max(box.width, box.height);
    // even numbers: video encoders need them
    const w = Math.round((box.width * k) / 2) * 2, h = Math.round((box.height * k) / 2) * 2;
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
  };
  const ro = new ResizeObserver(() => { if (!onDrawn) fit(); }); // a clip keeps its size
  ro.observe(canvas);
  fit();

  const progress = (d: Drone, now: number) => ease(Math.min(1, Math.max(0, (now - start - d.delay) / FLIGHT)));

  function fly(f: Formation, fromGround: boolean) {
    const now = performance.now();
    const was = drones.map((d) => {
      const t = progress(d, now);
      return { x: mix(d.from.x, d.to.x, t), y: mix(d.from.y, d.to.y, t), rgb: d.from.rgb.map((v, i) => mix(v, d.to.rgb[i], t)) as V };
    }).sort((m, n) => m.x - n.x || m.y - n.y);
    const r = randoms(9);
    const to = [...f.pts].sort((m, n) => m.x - n.x || n.y - m.y);
    drones = to.map((p, i) => {
      const o = !fromGround && was.length ? was[Math.floor((i * was.length) / to.length)] : null;
      return {
        from: o ?? { x: ((i + 0.5) / to.length - 0.5) * f.width * 0.7, y: 0, rgb: [1, 1, 1] },
        ground: !o, to: p, delay: r() * STAGGER, tw: r() * 6.28,
      };
    });
    start = now;
  }

  const background = () => {
    const w = canvas.width, h = canvas.height;
    const { dw, dh } = lens();
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    if (src && dw) c.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
    else { c.fillStyle = '#05070f'; c.fillRect(0, 0, w, h); }
    if (!dark) return;
    // evening: deep blue above, a little warmer near the ground
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0b1230');
    g.addColorStop(0.6, '#1a2348');
    g.addColorStop(1, '#3a3550');
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
  };

  const lights = (now: number) => {
    const f0 = shows[index];
    if (!f0) return;
    const w = canvas.width, h = canvas.height, { f } = lens();
    const at = placed ? spot : resting();
    // far enough away for the widest picture to fit the screen
    const away = (s: Formation) => Math.max((s.width * f) / (w * 0.8), (s.height * f) / (h * 0.42));
    const far = Math.max(...shows.map(away));
    const D = far / scale;
    // pictures that follow each other each fill the screen, whatever their own size
    const zoom = far / away(f0), zoomWas = far / away(shows[before] ?? f0);
    const base = (yaw: number, pitch: number): V => [-Math.sin(yaw) * Math.cos(pitch) * D, Math.sin(pitch) * D, -Math.cos(yaw) * Math.cos(pitch) * D];
    const mid = base(at.yaw, at.pitch);
    const right: V = [Math.cos(at.yaw), 0, -Math.sin(at.yaw)];
    const up: V = [Math.sin(at.yaw) * Math.sin(at.pitch), Math.cos(at.pitch), Math.cos(at.yaw) * Math.sin(at.pitch)];
    // take-off: the horizon, or the bottom of the picture when the phone gives no angles
    const field = base(at.yaw, sensors ? Math.min(-0.03, at.pitch - 0.2) : -Math.atan((h * 0.46) / f));
    const inv = back(look);
    // each light keeps clear of its neighbours, so the dots stay dots
    const size = Math.max(Math.min(w, h) * 0.011, Math.min(Math.min(w, h * 0.7) * 0.05 * Math.min(1.6, Math.max(0.6, scale)), (gapOf(f0) * zoom * f * 2) / D));
    c.globalCompositeOperation = 'lighter';
    for (const d of drones) {
      const t = placed ? progress(d, now) : 1;
      const z = d.ground ? zoom : zoomWas;
      const x = mix(d.from.x * z, d.to.x * zoom, t), y = mix(d.from.y * z, d.to.y * zoom, t);
      const p = [0, 1, 2].map((i) => (d.ground ? mix(field[i], mid[i], t) : mid[i]) + right[i] * x + up[i] * y) as V;
      const v = turn(inv, p);
      if (v[2] > -1) continue; // behind the camera
      const X = w / 2 + (f * v[0]) / -v[2], Y = h / 2 - (f * v[1]) / -v[2];
      if (X < -size || X > w + size || Y < -size || Y > h + size) continue;
      const im = sprite(d.from.rgb.map((q, i) => mix(q, d.to.rgb[i], t)) as V);
      c.globalAlpha = (placed ? 1 : 0.55) * (0.9 + 0.1 * Math.sin(now / 420 + d.tw));
      c.drawImage(im, X - size / 2, Y - size / 2, size, size);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  };

  const label = () => {
    const w = canvas.width, h = canvas.height, u = Math.min(w, h) / 24;
    const g = c.createLinearGradient(0, h - u * 4, 0, h);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,.6)');
    c.fillStyle = g;
    c.fillRect(0, h - u * 4, w, u * 4);
    if (logo.complete && logo.naturalWidth) { const lw = u * 5.6; c.drawImage(logo, u, h - u * 0.9 - (lw * logo.naturalHeight) / logo.naturalWidth, lw, (lw * logo.naturalHeight) / logo.naturalWidth); }
    c.textAlign = 'right';
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.font = `500 ${u * 0.82}px ${sans}`;
    c.fillText('Drone show preview', w - u, h - u * 2);
    c.fillStyle = 'rgba(255,255,255,.78)';
    c.font = `400 ${u * 0.76}px ${sans}`;
    c.fillText('flybitdynamics.com', w - u, h - u * 0.95);
  };

  const draw = (now: number, named: boolean) => { background(); lights(now); if (named) label(); };
  const frame = (now: number) => {
    if (gone) return;
    if (placed && shows.length > 1 && now - start > FLIGHT + STAGGER + HOLD) { before = index; index = (index + 1) % shows.length; fly(shows[index], false); }
    draw(now, !!onDrawn);
    onDrawn?.(now);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    source(s) { src = s; fit(); },
    pictures(p) { shows = p; index = before = 0; if (p.length) fly(p[0], placed); },
    launch() {
      if (!shows.length) return;
      if (!placed) spot = resting();
      placed = true;
      index = before = 0;
      fly(shows[0], true);
    },
    aim() { placed = false; before = index; index = 0; if (shows.length) fly(shows[0], false); },
    size(s) { scale = s; },
    drag(dx, dy) {
      if (!placed) return;
      const k = canvas.width / canvas.getBoundingClientRect().width / lens().f;
      spot = { yaw: spot.yaw - (dx * k) / Math.max(0.3, Math.cos(spot.pitch)), pitch: Math.max(-0.4, Math.min(1.4, spot.pitch - dy * k)) };
    },
    night(on) { dark = on; },
    isBright() {
      const [sw, sh] = natural();
      if (!src || !sw) return false;
      const t = document.createElement('canvas');
      t.width = t.height = 16;
      const g = t.getContext('2d')!;
      g.drawImage(src, 0, 0, sw, sh * 0.6, 0, 0, 16, 16); // the upper part: the sky
      const px = g.getImageData(0, 0, 16, 16).data;
      let sum = 0;
      for (let i = 0; i < px.length; i += 4) sum += px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;
      return sum / 256 > 60;
    },
    hasSensors: () => sensors,
    length: () => (shows.length > 1 ? shows.length * (FLIGHT + STAGGER + HOLD) : FLIGHT + STAGGER + 5300),
    photo() {
      draw(performance.now(), true);
      return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('No picture'))), 'image/jpeg', 0.92));
    },
    record(ms, onTick) {
      const type = clipType();
      if (!type) return null;
      const stream = canvas.captureStream(30);
      const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5_000_000 });
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      const stop = () => { if (rec.state !== 'inactive') rec.stop(); };
      const done = new Promise<Blob>((ok, no) => {
        const end = () => { onDrawn = null; stream.getTracks().forEach((t) => t.stop()); fit(); };
        rec.onstop = () => { end(); if (parts.length) ok(new Blob(parts, { type: type.split(';')[0] })); else no(new Error('Empty clip')); };
        rec.onerror = () => { end(); no(new Error('Recording failed')); };
      });
      const began = performance.now();
      onDrawn = (now) => { const left = ms - (now - began); onTick(Math.max(0, Math.ceil(left / 1000))); if (left <= 0) stop(); };
      rec.start(1000);
      return { done, stop };
    },
    destroy() {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('deviceorientation', onTurn);
    },
  };
}
