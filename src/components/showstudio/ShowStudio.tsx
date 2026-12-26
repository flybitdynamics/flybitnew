'use client';
/* Show Studio: a live, Composer-style viewport where visitors design a drone
   show (a name, the logo, shapes or their own drawing) and watch up to 500
   drones take off and fly it. The 3D engine loads only near the viewport. */
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { DroneInfo, Effect, Stats, Studio, View } from './engine';
import { trackEvent } from '@/components/Analytics';
import { VENUES, type VenueId } from './venues';
import { FONTS, LINES_MAX, TEXT_MAX, drawingFormation, imageFormation, loadLettering, logoFormation, shapeFormation, textFormation, textLines, type Align, type FontId, type Formation, type LineStyle } from './formations';

const MAX = 500; // largest fleet the studio shows; keep in step with engine.ts
const MIN = 50;

type Mode = 'name' | 'logo' | 'shapes' | 'draw';
const SHAPES = [
  { id: 'heart', label: 'Heart' },
  { id: 'star', label: 'Star' },
  { id: 'ring', label: 'Rings' },
  { id: 'globe', label: 'Globe' },
  { id: 'helix', label: 'DNA' },
  { id: 'flag', label: 'Flag' },
];
const VIEWS: { id: View; label: string }[] = [
  { id: 'orbit', label: 'Orbit' },
  { id: 'crowd', label: 'Crowd' },
  { id: 'cinema', label: 'Cinematic' },
];
const EFFECTS: { id: Effect; label: string }[] = [
  { id: 'brand', label: 'Brand' },
  { id: 'solid', label: 'Solid' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'rainbow', label: 'Rainbow' },
  { id: 'sparkle', label: 'Sparkle' },
  { id: 'tricolour', label: 'Tricolour' },
];
const CAMERA = 'M3 8h4l2-3h6l2 3h4v11H3zM15.6 13a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0z';
const SWATCHES = ['#c9a84c', '#ffffff', '#00d4ff', '#ff2d9b', '#7b5cff', '#ff3b30', '#22e07a'];
const ALIGNS: { id: Align; label: string; d: string }[] = [
  { id: 'left', label: 'Left', d: 'M4 6h16M4 12h9M4 18h13' },
  { id: 'center', label: 'Centre', d: 'M4 6h16M7.5 12h9M5.5 18h13' },
  { id: 'right', label: 'Right', d: 'M4 6h16M11 12h9M7 18h13' },
];
const SUGGEST = ['HAPPY DIWALI', 'MARRY ME?', 'WELCOME', 'नमस्ते'];

type Step = { label: string; mode: Mode; shape?: string; text?: string; effect: Effect; a?: string; b?: string };
const DEMO: Step[] = [
  { label: 'Logo', mode: 'logo', effect: 'brand' },
  { label: 'Name', mode: 'name', text: 'Welcome', effect: 'gradient', a: '#c9a84c', b: '#ffffff' },
  { label: 'Heart', mode: 'shapes', shape: 'heart', effect: 'solid', a: '#ff2d9b' },
  { label: 'Globe', mode: 'shapes', shape: 'globe', effect: 'rainbow' },
  { label: 'Star', mode: 'shapes', shape: 'star', effect: 'gradient', a: '#c9a84c', b: '#ffffff' },
  { label: 'Flag', mode: 'shapes', shape: 'flag', effect: 'tricolour' },
];
const STEP_SECONDS = 9;

const Icon = ({ d, className = '' }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`w-4 h-4 fill-none stroke-current stroke-[1.6] ${className}`} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

function Chip({ on, onClick, children, title }: { on?: boolean; onClick: () => void; children: React.ReactNode; title?: string }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`px-3 py-2 text-[0.58rem] tracking-[0.22em] uppercase font-sans border transition-all duration-200 ${
        on ? 'bg-gold text-black border-gold' : 'border-gold/20 text-gold/80 hover:border-gold/60 hover:text-gold'
      }`}
    >
      {children}
    </button>
  );
}

const STYLES: { id: LineStyle; label: string }[] = [
  { id: 'single', label: 'Single line' },
  { id: 'double', label: 'Double line' },
  { id: 'fill', label: 'Fill' },
];
/** Dots for the little style icons: a dotted rectangle, two of them, or a grid. */
function styleDots(id: LineStyle): [number, number][] {
  const rect = (x0: number, y0: number, x1: number, y1: number, step: number) => {
    const out: [number, number][] = [];
    for (let x = x0; x <= x1 + 0.01; x += step) out.push([x, y0], [x, y1]);
    for (let y = y0 + step; y < y1 - 0.01; y += step) out.push([x0, y], [x1, y]);
    return out;
  };
  if (id === 'single') return rect(3, 3, 37, 15, 3.4);
  if (id === 'double') return [...rect(2, 2, 38, 16, 3.6), ...rect(8, 6.5, 32, 11.5, 3)];
  const g: [number, number][] = [];
  for (let y = 3; y <= 15; y += 3) for (let x = 3; x <= 37; x += 3.4) g.push([x, y]);
  return g;
}

function StylePick({ value, onChange }: { value: LineStyle; onChange: (s: LineStyle) => void }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {STYLES.map((st) => (
        <button
          key={st.id}
          type="button"
          onClick={() => onChange(st.id)}
          className={`flex flex-col items-center gap-1.5 py-2 border text-[0.52rem] tracking-[0.2em] uppercase font-sans transition-colors ${
            value === st.id ? 'border-gold text-gold bg-gold/10' : 'border-white/10 text-text-muted hover:border-gold/40'
          }`}
        >
          <svg viewBox="0 0 40 18" className="w-10 h-[18px]">
            {styleDots(st.id).map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1.15" fill="currentColor" />
            ))}
          </svg>
          {st.label}
        </button>
      ))}
    </div>
  );
}

const Label = ({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) => (
  <div className="flex items-baseline justify-between mb-2.5">
    <span className="text-[0.56rem] tracking-[0.35em] uppercase text-text-dim font-sans">{children}</span>
    {right}
  </div>
);

export default function ShowStudio() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const studio = useRef<Studio | null>(null);
  const pad = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<[number, number][][]>([]);
  const drawing = useRef(false);

  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [mode, setMode] = useState<Mode>('logo');
  const [text, setText] = useState('Welcome');
  const [shape, setShape] = useState('heart');
  const [count, setCount] = useState(MAX);
  const [effect, setEffect] = useState<Effect>('brand');
  const [colA, setColA] = useState('#c9a84c');
  const [colB, setColB] = useState('#ffffff');
  const [paths, setPaths] = useState(false);
  const [orbit, setOrbit] = useState(true);
  const [bright, setBright] = useState(100);
  const [demo, setDemo] = useState(true);
  const [step, setStep] = useState(0);
  const [stats, setStats] = useState<Stats | null>(null);
  const [full, setFull] = useState(false);
  const [label, setLabel] = useState('');
  const [grounded, setGrounded] = useState(true);
  const [textStyle, setTextStyle] = useState<LineStyle>('single');
  const [font, setFont] = useState<FontId>('thin');
  const [logoStyle, setLogoStyle] = useState<LineStyle>('fill');
  const [logoName, setLogoName] = useState('');
  const [venue, setVenue] = useState<VenueId>('studio');
  const [view, setView] = useState<View>('orbit');
  const [info, setInfo] = useState<DroneInfo | null>(null);
  const [depth, setDepth] = useState(false);
  const [align, setAlign] = useState<Align>('center');
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const noteTimer = useRef(0);
  const flight = useRef(0); // the latest thing asked to fly
  const early = useRef(false); // asked to fly before the 3D engine had loaded
  const logoImg = useRef<HTMLImageElement | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  /* build the formation for the current settings */
  function build(m: Mode, n: number, opts: { text?: string; shape?: string; style?: LineStyle; font?: FontId; depth?: boolean; align?: Align } = {}): Formation | null {
    if (m === 'name') return textFormation(opts.text ?? text, n, opts.style ?? textStyle, opts.font ?? font, opts.depth ?? depth, opts.align ?? align);
    if (m === 'logo') {
      const st = opts.style ?? logoStyle;
      return logoImg.current ? imageFormation(logoImg.current, n, st, logoName || 'Your logo') : logoFormation(n, st);
    }
    if (m === 'shapes') return shapeFormation(opts.shape ?? shape, n);
    return drawingFormation(strokes.current, n);
  }

  function fly(m: Mode, n: number, opts: { text?: string; shape?: string; style?: LineStyle; font?: FontId; depth?: boolean; align?: Align } = {}) {
    const s = studio.current;
    if (!s) { early.current = true; return; }
    const turn = ++flight.current;
    const wait = m === 'name' ? loadLettering(opts.text ?? text, opts.style ?? textStyle, opts.font ?? font) : null;
    if (wait) {
      // the lettering arrives first, unless something else was flown meanwhile
      wait.then(() => { if (turn === flight.current && studio.current === s) launch(s, build(m, n, opts)); });
      return;
    }
    launch(s, build(m, n, opts));
  }

  function launch(s: Studio, f: Formation | null) {
    if (!f) return;
    s.setFormation(f);
    setLabel(f.label);
    setGrounded(false);
  }
  const hud = (k: string) => {
    if (k === 'reset') studio.current?.resetView();
    if (k === 'orbit') setOrbit((o) => !o);
    if (k === 'paths') setPaths((p) => !p);
    if (k === 'full') setFull((v) => !v);
  };

  /* the view as a high-resolution picture */
  const save = async () => {
    if (!studio.current || saving) return;
    take();
    setSaving(true);
    window.clearTimeout(noteTimer.current);
    setSaveNote('Making your picture…');
    try {
      await new Promise((r) => setTimeout(r, 60)); // let the note appear first
      if (!studio.current) return;
      const view = studio.current.picture();
      const { stampPicture, savePicture } = await import('./picture');
      const done = await savePicture(await stampPicture(view));
      setSaveNote(done === 'saved' ? `Picture saved to your downloads (${view.width} × ${view.height}).` : '');
      if (done !== 'closed') trackEvent('studio_picture_save');
    } catch {
      setSaveNote('The picture could not be made. Please try again.');
    } finally {
      setSaving(false);
      window.clearTimeout(noteTimer.current);
      noteTimer.current = window.setTimeout(() => setSaveNote(''), 8000);
    }
  };

  /* user took control: stop the demo */
  const take = () => setDemo(false);

  /* lazy-load the engine when near the viewport; pause when off-screen */
  useEffect(() => {
    const el = canvas.current!;
    let disposed = false;
    const test = document.createElement('canvas');
    if (!(test.getContext('webgl2') || test.getContext('webgl'))) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time capability check
      setWebgl(false);
      return;
    }
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || studio.current) return;
        near.disconnect();
        import('./engine').then(({ createStudio }) => {
          if (disposed) return;
          studio.current = createStudio(el, setStats, setInfo);
          setReady(true);
        });
      },
      { rootMargin: '400px' },
    );
    near.observe(el);
    const vis = new IntersectionObserver(([e]) => studio.current?.setActive(e.isIntersecting), { rootMargin: '80px' });
    vis.observe(el);
    const ro = new ResizeObserver(() => studio.current?.resize());
    ro.observe(el);
    return () => {
      disposed = true;
      near.disconnect();
      vis.disconnect();
      ro.disconnect();
      studio.current?.dispose();
      studio.current = null;
    };
  }, []);

  /* push settings to the engine */
  useEffect(() => { studio.current?.setEffect(effect); }, [effect, ready]);
  useEffect(() => { studio.current?.setColors(colA, colB); }, [colA, colB, ready]);
  useEffect(() => { studio.current?.setPaths(paths); }, [paths, ready]);
  useEffect(() => { studio.current?.setAutoOrbit(orbit); }, [orbit, ready]);
  useEffect(() => { studio.current?.setBrightness(bright / 100); }, [bright, ready]);
  useEffect(() => { studio.current?.setVenue(venue); }, [venue, ready]);
  useEffect(() => { studio.current?.setView(view); }, [view, ready]);

  /* a visitor who chose something while the engine was still loading: fly it now */
  useEffect(() => {
    if (!ready || !early.current) return;
    early.current = false;
    if (!demo) fly(mode, count);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the engine arrives
  }, [ready]);

  /* the demo show: steps through formations until the visitor takes over */
  useEffect(() => {
    if (!ready || !demo) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run = (i: number) => {
      const s = DEMO[i];
      setStep(i);
      setMode(s.mode);
      setEffect(s.effect);
      if (s.a) setColA(s.a);
      if (s.b) setColB(s.b);
      if (s.shape) setShape(s.shape);
      fly(s.mode, count, { text: s.text, shape: s.shape });
    };
    let i = step;
    const first = window.setTimeout(() => run(i), grounded ? 700 : 0);
    if (reduced) return () => window.clearTimeout(first);
    const timer = window.setInterval(() => {
      i = (i + 1) % DEMO.length;
      run(i);
    }, STEP_SECONDS * 1000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restart only when the demo is switched or the engine arrives
  }, [ready, demo]);

  /* drone count: refly the current formation (debounced while dragging) */
  const countTimer = useRef(0);
  const onCount = (n: number) => {
    setCount(n);
    window.clearTimeout(countTimer.current);
    countTimer.current = window.setTimeout(() => { if (!grounded) fly(mode, n); }, 140);
  };

  /* fullscreen overlay */
  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [full]);

  /* drawing pad */
  const padPoint = (e: React.PointerEvent): [number, number] => {
    const r = pad.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const redrawPad = () => {
    const c = pad.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    if (c.width !== c.clientWidth * dpr) { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; }
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, c.clientWidth, c.clientHeight);
    g.strokeStyle = '#e6c870';
    g.lineWidth = 2.5;
    g.lineCap = g.lineJoin = 'round';
    g.shadowColor = '#c9a84c';
    g.shadowBlur = 8;
    for (const s of strokes.current) {
      g.beginPath();
      s.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.stroke();
    }
  };
  const padDown = (e: React.PointerEvent) => {
    take();
    drawing.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
    strokes.current.push([padPoint(e)]);
    redrawPad();
  };
  const padMove = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const s = strokes.current[strokes.current.length - 1];
    const p = padPoint(e), q = s[s.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2) { s.push(p); redrawPad(); }
  };
  const padUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    fly('draw', count);
  };
  const clearPad = () => { strokes.current = []; redrawPad(); };

  const chooseMode = (m: Mode) => {
    take();
    setMode(m);
    if (m === 'logo') fly('logo', count);
    if (m === 'shapes') fly('shapes', count);
    if (m === 'name' && text.trim()) fly('name', count);
    if (m === 'draw') { setTimeout(redrawPad, 0); if (strokes.current.length) fly('draw', count); }
  };

  const onLogoFile = (file: File | undefined) => {
    if (!file) return;
    take();
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      logoImg.current = img;
      const name = file.name.replace(/\.[^.]+$/, '').slice(0, 28) || 'Your logo';
      setLogoName(name);
      setMode('logo');
      setEffect('brand'); // drones take the logo's own colours
      if (!studio.current) early.current = true;
      const f = imageFormation(img, count, logoStyle, name);
      studio.current?.setFormation(f);
      setLabel(f.label);
      setGrounded(false);
    };
    img.src = url;
  };
  const useOurLogo = () => {
    take();
    logoImg.current = null;
    setLogoName('');
    setEffect('brand');
    if (!studio.current) early.current = true;
    const f = logoFormation(count, logoStyle);
    studio.current?.setFormation(f);
    setLabel(f.label);
    setGrounded(false);
  };

  // drones per letter decide how readable the words are
  const letters = textLines(text).join('').replace(/\s/g, '').length;

  const submitName = (value = text) => {
    take();
    if (!value.trim()) return;
    setText(value);
    setMode('name');
    fly('name', count, { text: value });
  };

  const fmt = (v: number | undefined, unit = ' m') => (v ? `${v.toFixed(v < 10 ? 1 : 0)}${unit}` : '—');
  const phaseText = !stats ? 'Standby' : stats.phase === 'ground' ? 'On the pads' : stats.phase === 'landing' ? 'Landing' : stats.phase === 'flying' ? 'In transition' : 'Holding formation';

  /* ───────────── layout ───────────── */
  const timeline = (
    <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <button
        type="button"
        onClick={() => setDemo((d) => !d)}
        className={`shrink-0 flex items-center gap-2 px-3 py-2 text-[0.56rem] tracking-[0.25em] uppercase font-sans border transition-colors ${
          demo ? 'border-gold bg-gold/10 text-gold' : 'border-white/15 text-text/80 hover:border-gold/50'
        }`}
      >
        <Icon d={demo ? 'M8 5v14M16 5v14' : 'M7 5l12 7-12 7z'} className="w-3 h-3" />
        {demo ? 'Demo playing' : 'Play demo'}
      </button>
      <div className="flex items-center flex-1 min-w-[300px]">
        {DEMO.map((s, i) => (
          <React.Fragment key={s.label}>
            {i > 0 && <div className={`h-px flex-1 min-w-3 ${demo && i <= step ? 'bg-gold/60' : 'bg-white/10'}`} />}
            <button
              type="button"
              onClick={() => {
                setStep(i);
                setDemo(false);
                setMode(s.mode);
                setEffect(s.effect);
                          if (s.a) setColA(s.a);
                if (s.b) setColB(s.b);
                if (s.shape) setShape(s.shape);
                if (s.text) setText(s.text);
                fly(s.mode, count, { text: s.text, shape: s.shape });
              }}
              className={`shrink-0 px-2 py-1 text-[0.52rem] tracking-[0.2em] uppercase font-sans border transition-colors ${
                demo && i === step ? 'border-gold text-black bg-gold' : 'border-white/10 text-text-muted hover:border-gold/50 hover:text-gold'
              }`}
            >
              {s.label}
            </button>
          </React.Fragment>
        ))}
      </div>
    </div>
  );

  const viewport = (
    <div
      ref={wrap}
      className={
        full
          ? '@container fixed inset-0 z-[310] bg-[#030408] flex flex-col'
          : '@container relative w-full rounded-[4px] overflow-hidden border border-gold/15'
      }
      style={{ background: 'radial-gradient(ellipse 120% 80% at 50% 0%, #0d1630 0%, #060912 45%, #030408 100%)' }}
    >
      {/* the panels sit under the picture so they never cover the drones; only a wide full screen has room to lay them over it */}
      <div className={`relative w-full flex flex-col ${full ? 'flex-1 min-h-0' : ''}`}>
      <div className={`relative w-full ${full ? 'flex-1 min-h-0' : 'aspect-[4/3] sm:aspect-[16/10] min-h-[300px]'}`}>
        <canvas
          ref={canvas}
          aria-label="Live drone show viewport. Drag to orbit the camera."
          className={`absolute inset-0 w-full h-full block cursor-grab active:cursor-grabbing touch-pan-y transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
        />

        {!webgl && (
          <div className="absolute inset-0 flex items-center justify-center text-[0.65rem] tracking-[0.3em] uppercase text-gold/70 font-sans bg-black/40">
            3D preview needs WebGL
          </div>
        )}

        {/* HUD: top */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 flex items-start justify-between p-3 sm:p-4">
          <div className="font-sans">
            <div className="flex items-center gap-2 text-[0.55rem] tracking-[0.35em] uppercase text-gold">
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-[#ff3b30] animate-ping opacity-60" />
                <span className="relative w-2 h-2 rounded-full bg-[#ff3b30]" />
              </span>
              Live viewport
            </div>
            <div className="mt-1.5 pr-3 font-bebas text-[1.05rem] sm:text-[1.3rem] tracking-[0.12em] text-text leading-none line-clamp-2 max-w-[24rem]">
              {label || 'Ready for take-off'}
            </div>
            <div className="mt-1 text-[0.55rem] tracking-[0.25em] uppercase text-text-dim">{phaseText}</div>
            {saveNote && <div className="mt-2 inline-block px-2 py-1 text-[0.68rem] text-gold bg-black/60" aria-hidden="true">{saveNote.startsWith('Picture saved') ? 'Picture saved' : saveNote}</div>}
          </div>
          <div className="pointer-events-auto flex gap-1.5">
            <button
              type="button"
              title="Save a high-resolution picture"
              aria-label="Save a high-resolution picture"
              disabled={!ready || saving}
              onClick={save}
              className="h-8 min-w-8 px-2 flex items-center justify-center gap-2 border border-gold/70 text-gold bg-black/40 backdrop-blur-sm hover:bg-gold hover:text-black transition-colors disabled:opacity-50"
            >
              <Icon d={CAMERA} />
              <span className="hidden @[660px]:inline text-[0.54rem] tracking-[0.2em] uppercase whitespace-nowrap">Save picture</span>
            </button>
            {[
              { t: 'Reset view', on: false, d: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5', f: 'reset' },
              { t: orbit ? 'Stop camera drift' : 'Camera drift', on: orbit, d: 'M12 3a9 9 0 1 1-9 9M12 3l-3 3M12 3l3 3', f: 'orbit' },
              { t: paths ? 'Hide flight paths' : 'Show flight paths', on: paths, d: 'M4 19c4-1 4-13 8-14s4 12 8 13M4 19h.01M20 18h.01', f: 'paths' },
              {
                t: full ? 'Exit full screen' : 'Full screen',
                on: false,
                d: full ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
                f: 'full',
              },
            ].map((b) => (
              <button
                key={b.t}
                type="button"
                title={b.t}
                aria-label={b.t}
                onClick={() => hud(b.f)}
                className={`w-8 h-8 flex items-center justify-center border backdrop-blur-sm transition-colors ${
                  b.on ? 'border-gold/70 text-gold bg-gold/10' : 'border-white/15 text-text/80 bg-black/30 hover:border-gold/50 hover:text-gold'
                }`}
              >
                <Icon d={b.d} />
              </button>
            ))}
          </div>
        </div>

        {/* picked drone: simulated telemetry */}
        {info && (
          <div className="absolute right-3 sm:right-4 top-14 w-[200px] font-sans bg-black/55 backdrop-blur-md border border-gold/30 shadow-[0_0_24px_rgba(201,168,76,0.12)]">
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: info.colour, boxShadow: `0 0 10px ${info.colour}` }} />
                <span className="font-bebas text-[1.05rem] tracking-[0.12em] text-text leading-none">FB-{String(info.id).padStart(3, '0')}</span>
              </div>
              <button type="button" aria-label="Close drone details" onClick={() => studio.current?.clearPick()} className="text-text-dim hover:text-gold text-sm leading-none">×</button>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 px-3 py-2.5 font-mono text-[0.62rem]">
              {[
                ['Status', info.status],
                ['Altitude', `${info.alt.toFixed(1)} m`],
                ['Speed', `${info.speed.toFixed(1)} m/s`],
                ['Light', info.colour.toUpperCase()],
                ['East', `${info.east.toFixed(1)} m`],
                ['North', `${info.north.toFixed(1)} m`],
              ].map(([k, v]) => (
                <div key={k} className="leading-tight">
                  <div className="text-[0.46rem] tracking-[0.25em] uppercase text-gold/85 font-sans">{k}</div>
                  <div className="text-text tabular-nums">{v}</div>
                </div>
              ))}
              <div className="col-span-2">
                <div className="flex justify-between text-[0.46rem] tracking-[0.25em] uppercase text-gold/85 font-sans">
                  <span>Battery</span>
                  <span className="text-text font-mono tracking-normal text-[0.6rem]">{Math.round(info.battery)}%</span>
                </div>
                <div className="mt-1 h-1 bg-white/10">
                  <div className="h-full" style={{ width: `${info.battery}%`, background: info.battery > 40 ? '#22e07a' : '#ffb020' }} />
                </div>
              </div>
            </div>
            <div className="px-3 pb-2 text-[0.46rem] tracking-[0.2em] uppercase text-text-dim">Simulated preview data</div>
          </div>
        )}

      </div>

        {/* HUD: bottom stats */}
        <div className="pointer-events-none p-3 flex flex-col gap-2 border-t border-white/10 bg-black/40 @[1100px]:absolute @[1100px]:bottom-0 @[1100px]:inset-x-0 @[1100px]:p-4 @[660px]:flex-row @[660px]:justify-between @[660px]:gap-3 @[1100px]:items-end @[1100px]:border-0 @[1100px]:bg-transparent">
          <div className="grid grid-cols-5 gap-x-2 @[420px]:gap-x-4 font-mono text-[0.58rem] sm:text-[0.62rem] whitespace-nowrap @[1100px]:bg-black/35 @[1100px]:backdrop-blur-sm border border-white/10 px-3 py-2">
            {[
              ['Drones', stats ? `${stats.airborne}/${MAX}` : '—'],
              ['Width', fmt(stats?.width)],
              ['Height', fmt(stats?.height)],
              ['Top alt.', fmt(stats?.top)],
              ['Min gap', fmt(stats?.gap)],
            ].map(([k, v]) => (
              <div key={k} className="leading-tight">
                <div className="text-[0.48rem] tracking-[0.08em] @[420px]:tracking-[0.25em] uppercase text-gold/85 font-sans">{k}</div>
                <div className="text-text tabular-nums">{v}</div>
              </div>
            ))}
          </div>
          <div className="pointer-events-auto flex flex-wrap @[660px]:flex-nowrap items-stretch gap-1.5 @[1100px]:flex-col @[1100px]:items-end">
            {/* drone brightness, like the Composer preview */}
            <label className="flex flex-1 @[1100px]:flex-none items-center gap-2 px-2.5 py-1.5 border border-white/15 bg-black/40 backdrop-blur-sm" title="Drone brightness">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-gold shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
              <span className="sr-only">Drone brightness</span>
              <input
                type="range"
                min={10}
                max={200}
                step={5}
                value={bright}
                onChange={(e) => setBright(Number(e.target.value))}
                onDoubleClick={() => setBright(100)}
                className="w-20 flex-1 @[1100px]:w-32 @[1100px]:flex-none accent-[#c9a84c] cursor-pointer"
                aria-label="Drone brightness"
              />
              <span className="w-8 text-right font-mono text-[0.58rem] text-text/80 tabular-nums">{bright}%</span>
            </label>
            <div className="flex grow @[1100px]:grow-0 border border-white/15 bg-black/40 backdrop-blur-sm" role="radiogroup" aria-label="Camera">
              {VIEWS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={view === v.id}
                  onClick={() => setView(v.id)}
                  className={`grow px-2.5 sm:px-3 py-1.5 text-[0.5rem] sm:text-[0.54rem] tracking-[0.22em] uppercase font-sans transition-colors ${
                    view === v.id ? 'bg-gold text-black' : 'text-text/80 hover:text-gold'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <div className="hidden @[1100px]:block text-[0.48rem] tracking-[0.3em] uppercase text-gold/80 font-sans">Drag to look · click a drone</div>
          </div>
        </div>
      </div>

      {full && <div className="px-4 pb-4 shrink-0">{timeline}</div>}
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,380px)_1fr] gap-8 lg:gap-12 items-start">
      <style>{`
        .studio-range{-webkit-appearance:none;appearance:none;height:22px;background:transparent;cursor:pointer}
        .studio-range::-webkit-slider-runnable-track{height:3px;background:linear-gradient(90deg,#c9a84c var(--p),rgba(255,255,255,.1) var(--p))}
        .studio-range::-moz-range-track{height:3px;background:linear-gradient(90deg,#c9a84c var(--p),rgba(255,255,255,.1) var(--p))}
        .studio-range::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-7.5px;border-radius:50%;background:#c9a84c;box-shadow:0 0 0 5px rgba(201,168,76,.18),0 0 14px rgba(201,168,76,.6)}
        .studio-range::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:#c9a84c;box-shadow:0 0 0 5px rgba(201,168,76,.18),0 0 14px rgba(201,168,76,.6)}
        .studio-range:focus-visible{outline:1px solid rgba(201,168,76,.6);outline-offset:4px}
      `}</style>
      {/* controls */}
      <div className="font-sans order-2 lg:order-1">
        {/* formation */}
        <Label>Formation</Label>
        <div className="grid grid-cols-4 border border-gold/15 mb-4">
          {(
            [
              ['name', 'Name'],
              ['logo', 'Logo'],
              ['shapes', 'Shapes'],
              ['draw', 'Draw'],
            ] as [Mode, string][]
          ).map(([m, l]) => (
            <button
              key={m}
              type="button"
              onClick={() => chooseMode(m)}
              className={`py-2.5 text-[0.62rem] tracking-[0.2em] uppercase transition-colors ${
                mode === m ? 'bg-gold text-black' : 'text-text-muted hover:text-gold'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="min-h-[148px] mb-6">
          {mode === 'name' && (
            <div>
              <form
                onSubmit={(e) => { e.preventDefault(); submitName(); }}
                className="border border-gold/30 focus-within:border-gold transition-colors"
              >
                <textarea
                  value={text}
                  onChange={(e) => {
                    // no more lines than the drones can fly
                    const rows = e.target.value.split('\n');
                    setText(rows.length > LINES_MAX ? [...rows.slice(0, LINES_MAX - 1), rows.slice(LINES_MAX - 1).join(' ')].join('\n') : e.target.value);
                  }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submitName(); } }}
                  maxLength={TEXT_MAX}
                  rows={Math.min(LINES_MAX, Math.max(3, text.split('\n').length))}
                  placeholder={'Type a name or message\nPress Enter for a new line'}
                  aria-label="Name or message for the drones"
                  className="block w-full resize-none bg-transparent px-3 py-3 text-[1rem] leading-relaxed text-text placeholder:text-text-dim outline-none"
                  style={{ textAlign: align }}
                />
                <div className="flex items-stretch border-t border-gold/15">
                  <div className="flex" role="radiogroup" aria-label="Text alignment">
                    {ALIGNS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        role="radio"
                        aria-checked={align === a.id}
                        aria-label={`${a.label} align`}
                        title={`${a.label} align`}
                        onClick={() => { take(); setAlign(a.id); if (text.trim()) fly('name', count, { align: a.id }); }}
                        className={`w-11 h-11 flex items-center justify-center border-r border-gold/15 transition-colors ${
                          align === a.id ? 'text-gold bg-gold/10' : 'text-text-muted hover:text-gold'
                        }`}
                      >
                        <Icon d={a.d} />
                      </button>
                    ))}
                  </div>
                  <span className="flex-1 self-center px-2 text-right font-mono text-[0.62rem] text-text-dim tabular-nums">{text.length}/{TEXT_MAX}</span>
                  <button type="submit" className="px-5 bg-gold text-black text-[0.6rem] tracking-[0.25em] uppercase hover:bg-gold-light transition-colors">
                    Fly it
                  </button>
                </div>
              </form>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {SUGGEST.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => submitName(s)}
                    className="px-2.5 py-1.5 text-[0.6rem] tracking-[0.12em] border border-white/10 text-text-muted hover:border-gold/50 hover:text-gold transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="mt-4">
                <StylePick
                  value={textStyle}
                  onChange={(st) => { take(); setTextStyle(st); if (text.trim()) fly('name', count, { style: st }); }}
                />
              </div>
              <div className="mt-3 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Font">
                {FONTS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={font === f.id}
                    onClick={() => { take(); setFont(f.id); if (text.trim()) fly('name', count, { font: f.id }); }}
                    className={`py-2 border text-[0.95rem] leading-none transition-colors ${
                      font === f.id ? 'border-gold text-gold bg-gold/10' : 'border-white/10 text-text-muted hover:border-gold/40'
                    }`}
                    style={{ font: f.css(15) }}
                    title={`${f.label} font`}
                  >
                    Aa
                    <span className="block mt-1 font-sans not-italic font-normal text-[0.5rem] tracking-[0.2em] uppercase">{f.label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={depth}
                onClick={() => { take(); const d = !depth; setDepth(d); if (text.trim()) fly('name', count, { depth: d }); }}
                className={`mt-3 w-full flex items-center justify-between px-3 py-2.5 border text-[0.56rem] tracking-[0.22em] uppercase transition-colors ${
                  depth ? 'border-gold text-gold bg-gold/10' : 'border-white/10 text-text-muted hover:border-gold/40'
                }`}
              >
                <span>3D depth · layered drones</span>
                <span className={`relative w-8 h-4 rounded-full transition-colors ${depth ? 'bg-gold' : 'bg-white/15'}`}>
                  <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-black transition-all ${depth ? 'left-[18px]' : 'left-0.5'}`} />
                </span>
              </button>
              <p className="mt-3 text-[0.68rem] text-text-dim leading-relaxed">Any language, up to {TEXT_MAX} characters and {LINES_MAX} lines. Press Enter for a new line.
                {letters > 0 && count / letters < (depth ? 24 : 12) && <span className="text-gold"> {count < MAX || depth ? `For clearer letters, ${count < MAX ? 'add drones' : 'turn off 3D depth'} or use fewer words.` : 'Fewer words will give clearer letters.'}</span>}</p>
            </div>
          )}
          {mode === 'logo' && (
            <div>
              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                className="hidden"
                onChange={(e) => { onLogoFile(e.target.files?.[0]); e.target.value = ''; }}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-gold text-black text-[0.6rem] tracking-[0.22em] uppercase hover:bg-gold-light transition-colors"
                >
                  <Icon d="M12 16V4M7 9l5-5 5 5M4 20h16" className="w-3.5 h-3.5" />
                  Upload your logo
                </button>
                {logoName && (
                  <button
                    type="button"
                    onClick={useOurLogo}
                    className="px-3 border border-gold/30 text-gold/80 text-[0.55rem] tracking-[0.2em] uppercase hover:border-gold hover:text-gold transition-colors"
                  >
                    FLYBIT logo
                  </button>
                )}
              </div>
              <div className="mt-2 text-[0.68rem] text-text-dim leading-relaxed">
                {logoName ? (
                  <>Flying <span className="text-gold">{logoName}</span> in its own colours. </>
                ) : (
                  <>PNG, JPG, SVG or WebP. The drones take the logo&apos;s own colours. </>
                )}
                Your file stays on your device.
              </div>
              <div className="mt-3">
                <StylePick value={logoStyle} onChange={(st) => { take(); setLogoStyle(st); fly('logo', count, { style: st }); }} />
              </div>
            </div>
          )}
          {mode === 'shapes' && (
            <div className="grid grid-cols-3 gap-1.5">
              {SHAPES.map((s) => (
                <React.Fragment key={s.id}>
                  <Chip
                    on={shape === s.id}
                    onClick={() => {
                      take();
                      setShape(s.id);
                      if (s.id === 'flag') setEffect('tricolour');
                      fly('shapes', count, { shape: s.id });
                    }}
                  >
                    {s.label}
                  </Chip>
                </React.Fragment>
              ))}
              <p className="col-span-3 mt-2 text-[0.68rem] text-text-dim leading-relaxed">Globe, DNA and the rings turn in 3D.</p>
            </div>
          )}
          {mode === 'draw' && (
            <div>
              <canvas
                ref={pad}
                onPointerDown={padDown}
                onPointerMove={padMove}
                onPointerUp={padUp}
                onPointerCancel={padUp}
                aria-label="Drawing pad: draw a shape for the drones"
                className="w-full h-[130px] block border border-gold/25 bg-[#07080b] touch-none cursor-crosshair"
                style={{ backgroundImage: 'radial-gradient(rgba(201,168,76,0.12) 1px, transparent 1px)', backgroundSize: '14px 14px' }}
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[0.68rem] text-text-dim">Draw anything. The drones fly it when you lift your finger.</span>
                <button type="button" onClick={clearPad} className="text-[0.58rem] tracking-[0.2em] uppercase text-gold/80 hover:text-gold">
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        {/* drone count */}
        <Label right={<span className="font-bebas text-[1.6rem] leading-none text-gold tabular-nums">{count}</span>}>Drones</Label>
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={10}
          value={count}
          onChange={(e) => { take(); onCount(Number(e.target.value)); }}
          aria-label="Number of drones"
          className="studio-range w-full mb-1"
          style={{ ['--p' as string]: `${((count - MIN) / (MAX - MIN)) * 100}%` }}
        />
        <div className="flex justify-between text-[0.6rem] text-text-dim mb-6 font-mono">
          <span>{MIN}</span>
          <span>{MAX}</span>
        </div>

        {/* lights */}
        <Label>Light effect</Label>
        <div className="grid grid-cols-3 gap-1.5 mb-3">
          {EFFECTS.map((e) => (
            <Chip key={e.id} on={effect === e.id} onClick={() => { take(); setEffect(e.id); }}>
              {e.label}
            </Chip>
          ))}
        </div>
        {(effect === 'solid' || effect === 'gradient' || effect === 'sparkle') && (
          <div className="flex flex-col gap-2 mb-2">
            {(effect === 'gradient' ? [['From', colA, setColA], ['To', colB, setColB]] : [['Colour', colA, setColA]]).map(([name, val, set]) => (
              <div key={name as string} className="flex items-center gap-2">
                <span className="w-12 text-[0.52rem] tracking-[0.25em] uppercase text-text-dim">{name as string}</span>
                {SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`${name as string} ${c}`}
                    onClick={() => { take(); (set as (v: string) => void)(c); }}
                    className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 ${val === c ? 'border-white scale-110' : 'border-white/20'}`}
                    style={{ background: c, boxShadow: `0 0 8px ${c}` }}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {/* venue */}
        <div className="mt-5">
          <Label>Venue</Label>
          <div className="grid grid-cols-3 gap-1.5">
            {VENUES.map((v) => (
              <Chip key={v.id} on={venue === v.id} onClick={() => { take(); setVenue(v.id); }}>
                {v.label}
              </Chip>
            ))}
          </div>
        </div>

        {/* actions */}
        <div className="mt-6 flex flex-wrap gap-3 items-center">
          <button
            type="button"
            onClick={() => {
              take();
              if (grounded || stats?.phase === 'landing') fly(mode, count);
              else { studio.current?.land(); setGrounded(true); setLabel('Landing'); }
            }}
            className="px-5 py-3 border border-gold/40 text-gold text-[0.62rem] tracking-[0.22em] uppercase hover:bg-gold/10 transition-colors"
          >
            {grounded ? '↑ Take off' : '↓ Land all'}
          </button>
          <button
            type="button"
            disabled={!ready || saving}
            onClick={save}
            className="px-5 py-3 flex items-center gap-2 border border-gold/40 text-gold text-[0.62rem] tracking-[0.22em] uppercase hover:bg-gold/10 transition-colors disabled:opacity-50"
          >
            <Icon d={CAMERA} />
            Save picture
          </button>
          <Link
            href="/contact"
            className="bg-gold hover:bg-gold-light text-black font-medium px-7 py-3 text-[0.65rem] tracking-[0.2em] uppercase rounded-[2px] transition-all duration-200 hover:-translate-y-0.5 inline-block"
          >
            Get custom quote
          </Link>
          <p aria-live="polite" className="basis-full min-h-[1.2em] text-[0.72rem] text-text-muted">{saveNote}</p>
        </div>
      </div>

      {/* viewport */}
      <div className="order-1 lg:order-2 min-w-0">
        {viewport}
        {!full && timeline}
      </div>
    </div>
  );
}
