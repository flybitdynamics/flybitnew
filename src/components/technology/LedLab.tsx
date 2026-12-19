'use client';
/* Interactive RGB LED lab for the "RGB Color LED System" card.
   A round array of RGB LEDs drawn on a 2D canvas (no WebGL, no images):
   drag the colour ring to pick a colour, touch the LEDs to send ripples,
   pick an effect. Pauses off-screen; a still frame for reduced motion. */
import React, { useCallback, useEffect, useRef, useState } from 'react';

type Mode = 'solid' | 'breathe' | 'rainbow' | 'twinkle' | 'ripple';
const MODES: { id: Mode; label: string }[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'breathe', label: 'Breathe' },
  { id: 'rainbow', label: 'Rainbow' },
  { id: 'twinkle', label: 'Twinkle' },
  { id: 'ripple', label: 'Ripple' },
];
const PRESETS: { name: string; h: number; s: number }[] = [
  { name: 'Gold', h: 43, s: 0.78 },
  { name: 'Cyan', h: 188, s: 1 },
  { name: 'Magenta', h: 322, s: 1 },
  { name: 'Violet', h: 262, s: 0.9 },
  { name: 'Red', h: 0, s: 1 },
  { name: 'Green', h: 135, s: 1 },
  { name: 'White', h: 40, s: 0 },
];

type RGB = [number, number, number];
function hsv(h: number, s: number, v: number): RGB {
  h = ((h % 360) + 360) % 360;
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hex = (c: RGB) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();

const SIZE = 380; // css px, square
const C = SIZE / 2;
const RING_IN = 156, RING_OUT = 166;
const DISC_R = 130;
const PITCH = 18;

type Led = { x: number; y: number; d: number; a: number; seed: number; col: RGB };
function makeLeds(): Led[] {
  const out: Led[] = [];
  const n = Math.ceil(DISC_R / PITCH) + 1;
  for (let q = -n; q <= n; q++)
    for (let r = -n; r <= n; r++) {
      const x = PITCH * (q + r / 2), y = PITCH * r * 0.866;
      const d = Math.hypot(x, y);
      if (d > DISC_R - 6) continue;
      out.push({ x, y, d, a: Math.atan2(y, x), seed: Math.random(), col: [0, 0, 0] });
    }
  return out;
}

export default function LedLab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hexEl = useRef<HTMLSpanElement>(null);
  const bars = useRef<(HTMLDivElement | null)[]>([]);
  const vals = useRef<(HTMLSpanElement | null)[]>([]);
  const [mode, setMode] = useState<Mode>('ripple');
  const [ledCount, setLedCount] = useState(0);
  const st = useRef({
    h: 188, s: 1, v: 1,
    prev: [0, 0, 0] as RGB,
    changeAt: -10,
    mode: 'ripple' as Mode,
    ripples: [] as { x: number; y: number; t0: number; h: number }[],
    hover: null as null | { x: number; y: number },
    drag: false,
    leds: [] as Led[],
    t: 0,
  });

  const base = () => hsv(st.current.h, st.current.s, 1);
  const setColour = useCallback((h: number, s: number) => {
    const S = st.current;
    S.prev = mix(S.prev, hsv(S.h, S.s, 1), Math.min(1, Math.max(0, (S.t - S.changeAt) / 0.9)));
    S.h = h; S.s = s; S.changeAt = S.t;
  }, []);

  useEffect(() => { st.current.mode = mode; }, [mode]);

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const S = st.current;
    S.leds = makeLeds();
    S.prev = hsv(S.h, S.s, 1);
    setLedCount(S.leds.length);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = SIZE * dpr; cv.height = SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0, visible = true, last = performance.now();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }, { rootMargin: '100px' });
    io.observe(cv);

    function draw() {
      const t = S.t;
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cur = base();
      const shift = Math.min(1, Math.max(0, (t - S.changeAt) / 0.9));
      let ar = 0, ag = 0, ab = 0;

      // LED colours
      for (const L of S.leds) {
        // colour change sweeps out from the centre
        const k = Math.min(1, Math.max(0, (t - S.changeAt - L.d / 260) / 0.18));
        let c = shift >= 1 ? cur : mix(S.prev, cur, k);
        let lvl = 1;
        switch (S.mode) {
          case 'breathe': lvl = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2.2 - L.d * 0.01)); break;
          case 'rainbow': c = hsv(S.h + (L.a * 180) / Math.PI + t * 70, Math.max(S.s, 0.85), 1); break;
          case 'twinkle': {
            const p = Math.sin(t * (1.3 + L.seed * 2.2) + L.seed * 40);
            lvl = 0.3 + 0.7 * Math.max(0, p) ** 3;
            if (p > 0.985) c = mix(c, [255, 255, 255], 0.7);
            break;
          }
          case 'ripple': lvl = 0.22 + 0.78 * Math.max(0, Math.cos((L.d - t * 70) * 0.06)) ** 2; break;
        }
        for (const R of S.ripples) {
          const age = t - R.t0;
          const dd = Math.hypot(L.x - R.x, L.y - R.y);
          const w = Math.exp(-(((dd - age * 160) / 16) ** 2)) * Math.max(0, 1 - age / 1.4);
          if (w > 0.01) { c = mix(c, hsv(R.h, 0.9, 1), w * 0.85); lvl = Math.max(lvl, w); }
        }
        if (S.hover) {
          const dd = Math.hypot(L.x - S.hover.x, L.y - S.hover.y);
          lvl = Math.max(lvl, Math.exp(-((dd / 30) ** 2)));
        }
        lvl *= S.v;
        L.col = [c[0] * lvl, c[1] * lvl, c[2] * lvl];
        ar += L.col[0]; ag += L.col[1]; ab += L.col[2];
      }
      const n = S.leds.length || 1;
      const avg: RGB = [ar / n, ag / n, ab / n];

      // bloom behind the array
      const bloom = ctx.createRadialGradient(C, C, 10, C, C, RING_IN);
      bloom.addColorStop(0, `rgba(${avg.map((v) => Math.round(Math.min(255, v * 1.3))).join(',')},0.45)`);
      bloom.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, SIZE, SIZE);

      // board
      ctx.beginPath();
      ctx.arc(C, C, DISC_R + 10, 0, Math.PI * 2);
      ctx.fillStyle = '#0c0c0d';
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,168,76,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(C, C, DISC_R + 4, 0, Math.PI * 2);
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = 'rgba(201,168,76,0.18)';
      ctx.stroke();
      ctx.setLineDash([]);

      // LED packages
      for (const L of S.leds) {
        const x = C + L.x, y = C + L.y;
        ctx.fillStyle = '#1b1b1d';
        ctx.fillRect(x - 6.5, y - 6.5, 13, 13);
        ctx.strokeStyle = 'rgba(255,255,255,0.07)';
        ctx.strokeRect(x - 6, y - 6, 12, 12);
        ctx.fillStyle = 'rgba(201,168,76,0.5)';
        ctx.fillRect(x - 6.5, y - 6.5, 2, 2);
        const [r, g, b] = L.col;
        const lum = Math.max(r, g, b) / 255;
        ctx.beginPath();
        ctx.arc(x, y, 4.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${Math.round(28 + r * 0.9)},${Math.round(28 + g * 0.9)},${Math.round(28 + b * 0.9)})`;
        ctx.fill();
        if (lum > 0.55) {
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${(lum - 0.55) * 1.6})`;
          ctx.fill();
        }
      }
      // glow
      ctx.globalCompositeOperation = 'lighter';
      for (const L of S.leds) {
        const [r, g, b] = L.col;
        const lum = Math.max(r, g, b) / 255;
        if (lum < 0.05) continue;
        const x = C + L.x, y = C + L.y;
        const gr = ctx.createRadialGradient(x, y, 0, x, y, 20);
        gr.addColorStop(0, `rgba(${r | 0},${g | 0},${b | 0},${0.7 * lum})`);
        gr.addColorStop(0.35, `rgba(${r | 0},${g | 0},${b | 0},${0.22 * lum})`);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr;
        ctx.fillRect(x - 20, y - 20, 40, 40);
      }
      ctx.globalCompositeOperation = 'source-over';

      // colour ring
      const segs = 120;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1.4) / segs) * Math.PI * 2 - Math.PI / 2;
        const [r, g, b] = hsv((i / segs) * 360, 1, 1);
        ctx.beginPath();
        ctx.arc(C, C, RING_OUT, a0, a1);
        ctx.arc(C, C, RING_IN, a1, a0, true);
        ctx.closePath();
        ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},0.85)`;
        ctx.fill();
      }
      // tick marks
      ctx.strokeStyle = 'rgba(201,168,76,0.35)';
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const r1 = RING_OUT + (i % 6 === 0 ? 9 : 5);
        ctx.beginPath();
        ctx.moveTo(C + Math.cos(a) * (RING_OUT + 3), C + Math.sin(a) * (RING_OUT + 3));
        ctx.lineTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1);
        ctx.stroke();
      }
      // knob
      const ka = (S.h / 360) * Math.PI * 2 - Math.PI / 2;
      const kx = C + Math.cos(ka) * (RING_IN + RING_OUT) / 2, ky = C + Math.sin(ka) * (RING_IN + RING_OUT) / 2;
      const kc = hsv(S.h, S.s, 1);
      ctx.beginPath();
      ctx.arc(kx, ky, 10, 0, Math.PI * 2);
      ctx.fillStyle = hex(kc);
      ctx.shadowColor = hex(kc);
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      ctx.lineWidth = 1;

      // readouts in the DOM
      const show = S.mode === 'rainbow' ? avg.map((v) => v * 1.6) as RGB : mix(S.prev, cur, shift).map((v) => v * S.v) as RGB;
      if (hexEl.current) hexEl.current.textContent = hex(show);
      show.forEach((v, i) => {
        const cl = Math.max(0, Math.min(255, Math.round(v)));
        const b = bars.current[i];
        if (b) b.style.transform = `scaleX(${cl / 255})`;
        const tv = vals.current[i];
        if (tv) tv.textContent = String(cl).padStart(3, '0');
      });
    }

    function frame(now: number) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      S.t += dt;
      S.ripples = S.ripples.filter((r) => S.t - r.t0 < 1.4);
      draw();
      if (visible && !reduced) raf = requestAnimationFrame(frame);
    }
    if (reduced) { S.t = 2; draw(); } else raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  // pointer: ring = pick colour, disc = ripples + torch
  const local = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    const k = SIZE / r.width;
    return { x: (e.clientX - r.left) * k - C, y: (e.clientY - r.top) * k - C };
  };
  const pickFromRing = (x: number, y: number) => {
    const h = ((Math.atan2(y, x) + Math.PI / 2) * 180) / Math.PI;
    const S = st.current;
    if (S.s === 0) setColour((h + 360) % 360, 1);
    else { S.h = (h + 360) % 360; S.prev = hsv(S.h, S.s, 1); S.changeAt = S.t - 1; }
  };
  const onDown = (e: React.PointerEvent) => {
    const p = local(e);
    const d = Math.hypot(p.x, p.y);
    const S = st.current;
    if (d > RING_IN - 14 && d < RING_OUT + 14) {
      S.drag = true;
      (e.target as Element).setPointerCapture(e.pointerId);
      pickFromRing(p.x, p.y);
    } else if (d < DISC_R + 10) {
      S.ripples.push({ x: p.x, y: p.y, t0: S.t, h: S.h + 140 + Math.random() * 80 });
    }
  };
  const onMove = (e: React.PointerEvent) => {
    const p = local(e);
    const S = st.current;
    if (S.drag) { pickFromRing(p.x, p.y); return; }
    S.hover = e.pointerType === 'mouse' && Math.hypot(p.x, p.y) < DISC_R + 10 ? p : null;
    const d = Math.hypot(p.x, p.y);
    canvas.current!.style.cursor = d > RING_IN - 14 && d < RING_OUT + 14 ? 'grab' : d < DISC_R + 10 ? 'crosshair' : 'default';
  };
  const onUp = () => { st.current.drag = false; };
  const onLeave = () => { st.current.hover = null; };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 30 : 6;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); pickFromRing(...ringXY(st.current.h + step)); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); pickFromRing(...ringXY(st.current.h - step)); }
  };
  const ringXY = (h: number): [number, number] => {
    const a = (h / 360) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(a), Math.sin(a)];
  };

  return (
    <div className="relative w-full max-w-[440px] bg-[#0d0d0c] border border-gold/15 rounded-[3px] p-5 sm:p-6 select-none">
      <div className="absolute top-[-1px] left-[-1px] w-3.5 h-3.5 border-t-[1.5px] border-l-[1.5px] border-gold/40" />
      <div className="absolute top-[-1px] right-[-1px] w-3.5 h-3.5 border-t-[1.5px] border-r-[1.5px] border-gold/40" />
      <div className="absolute bottom-[-1px] left-[-1px] w-3.5 h-3.5 border-b-[1.5px] border-l-[1.5px] border-gold/40" />
      <div className="absolute bottom-[-1px] right-[-1px] w-3.5 h-3.5 border-b-[1.5px] border-r-[1.5px] border-gold/40" />

      {/* header readout */}
      <div className="flex items-center justify-between text-[0.55rem] tracking-[0.3em] uppercase font-sans text-gold/70 mb-2">
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#3ddc84] shadow-[0_0_6px_#3ddc84] animate-pulse" />
          LED array · {ledCount || '—'} RGB
        </span>
        <span ref={hexEl} className="font-mono tracking-[0.15em] text-text">#00D4FF</span>
      </div>

      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="LED colour: drag the ring to change colour, tap the LEDs to send a ripple"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onLeave}
        onKeyDown={onKey}
        className="block w-full aspect-square touch-pan-y outline-none focus-visible:ring-1 focus-visible:ring-gold/50 rounded-full"
      />

      {/* channel meters */}
      <div className="mt-3 grid grid-cols-3 gap-3">
        {(['R', 'G', 'B'] as const).map((ch, i) => (
          <div key={ch} className="font-mono text-[0.6rem] text-text-muted">
            <div className="flex justify-between mb-1">
              <span className="text-gold/80">{ch}</span>
              <span ref={(el) => { vals.current[i] = el; }}>000</span>
            </div>
            <div className="h-[3px] bg-white/[0.06] overflow-hidden">
              <div
                ref={(el) => { bars.current[i] = el; }}
                className="h-full origin-left"
                style={{ background: ['#ff3b3b', '#38e07b', '#3b8bff'][i], boxShadow: `0 0 6px ${['#ff3b3b', '#38e07b', '#3b8bff'][i]}` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* effects */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`px-2.5 py-1.5 text-[0.55rem] tracking-[0.25em] uppercase font-sans border transition-colors ${
              mode === m.id ? 'bg-gold text-black border-gold' : 'border-gold/25 text-gold/80 hover:border-gold/60'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* presets */}
      <div className="mt-3 flex items-center gap-2">
        <span className="text-[0.5rem] tracking-[0.3em] uppercase text-gold/50 font-sans mr-1">Presets</span>
        {PRESETS.map((p) => {
          const c = hex(hsv(p.h, p.s, 1));
          return (
            <button
              key={p.name}
              type="button"
              title={p.name}
              aria-label={`${p.name} light`}
              onClick={() => setColour(p.h, p.s)}
              className="w-4 h-4 rounded-full border border-white/20 hover:scale-125 transition-transform"
              style={{ background: c, boxShadow: `0 0 8px ${c}` }}
            />
          );
        })}
      </div>

      <div className="mt-3 text-[0.5rem] tracking-[0.3em] uppercase text-gold/40 font-sans text-center">
        Drag the ring · tap the LEDs
      </div>
    </div>
  );
}
