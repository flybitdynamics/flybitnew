'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import type { DroneControls } from './DroneScene';
import DroneFallback from './DroneFallback';

// Start fetching the 3D code the moment this file is evaluated in the
// browser, in parallel with hydration, so there is no wait after mount.
const loadScene = () => import('./DroneScene');
if (typeof window !== 'undefined') void loadScene();

const DroneScene = dynamic(loadScene, { ssr: false, loading: () => null });

const COLORS = [
  { name: 'Cyan', value: '#29e7ff' },
  { name: 'Gold', value: '#c9a84c' },
  { name: 'Magenta', value: '#ff3fb4' },
  { name: 'Violet', value: '#7a5cff' },
  { name: 'White', value: '#ffffff' },
];

const ZOOM_MIN = 0.7;
const ZOOM_MAX = 3.2;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

type Full = 'off' | 'native' | 'overlay';

export default function DroneViewer() {
  const [mode, setMode] = useState<'pending' | '3d' | 'static'>('pending');
  const [reduced, setReduced] = useState(false);
  const [webgl, setWebgl] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [mobile, setMobile] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [lightOn, setLightOn] = useState(true);
  const [cycle, setCycle] = useState(false);
  const [spin, setSpin] = useState(false);
  const [labelsOn, setLabelsOn] = useState(true);
  const [color, setColor] = useState(COLORS[0].value);
  const [full, setFull] = useState<Full>('off');
  const shell = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const controls = useRef<DroneControls>({
    exploded: false,
    lightOn: true,
    cycle: false,
    spin: false,
    color: COLORS[0].value,
    autoRotate: true,
    labels: true,
    zoom: 1,
    drag: { active: false, vx: 0, vy: 0, dx: 0, dy: 0 },
  });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const isFull = full !== 'off';

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = hasWebGL();
    // browser-only checks run after mount so the server HTML and first client
    // render match (the static drawing shows until then)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(rm);
    setWebgl(gl);
    setMobile(window.matchMedia('(max-width: 768px)').matches);
    controls.current.autoRotate = !rm;
    setMode(!gl || rm ? 'static' : '3d');
  }, []);

  // pause rendering while off screen or in a hidden tab
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '300px 0px' });
    io.observe(el);
    const vis = () => setActive(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', vis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    };
  }, [full]);

  useEffect(() => {
    Object.assign(controls.current, { exploded, lightOn, cycle, spin, color, labels: labelsOn });
  }, [exploded, lightOn, cycle, spin, color, labelsOn]);

  /* ───── fullscreen ───── */
  const exitFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    setFull('off');
    controls.current.zoom = 1;
  }, []);
  const toggleFull = useCallback(() => {
    if (isFull) return exitFull();
    const el = shell.current;
    if (el && typeof el.requestFullscreen === 'function' && document.fullscreenEnabled) {
      let settled = false;
      el.requestFullscreen()
        .then(() => { settled = true; setFull('native'); })
        .catch(() => { settled = true; setFull('overlay'); });
      // some embedded browsers never answer: fall back to the overlay
      window.setTimeout(() => {
        if (!settled && document.fullscreenElement !== el) setFull('overlay');
      }, 500);
    } else {
      setFull('overlay'); // iPhone Safari: fixed overlay instead
    }
  }, [isFull, exitFull]);
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement && full === 'native') {
        setFull('off');
        controls.current.zoom = 1;
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && full === 'overlay') exitFull();
    };
    document.addEventListener('fullscreenchange', onChange);
    window.addEventListener('keydown', onKey);
    if (full === 'overlay') document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [full, exitFull]);

  // wheel zoom only in fullscreen, so the page still scrolls normally
  useEffect(() => {
    const el = wrap.current;
    if (!el || !isFull) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const c = controls.current;
      c.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, c.zoom * Math.exp(-e.deltaY * 0.0012)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [isFull, mode]);

  const zoomBy = (k: number) => {
    const c = controls.current;
    c.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, c.zoom * k));
  };

  /* ───── drag to rotate, pinch to zoom (fullscreen) ───── */
  const onDown = useCallback((e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    if (pointers.current.size === 1) controls.current.drag.active = true;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: controls.current.zoom };
      controls.current.drag.active = false;
    }
  }, []);
  const onMove = useCallback(
    (e: React.PointerEvent) => {
      const prev = pointers.current.get(e.pointerId);
      if (!prev) return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.current.size >= 2 && pinch.current) {
        if (!isFull) return;
        const [a, b] = [...pointers.current.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        controls.current.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, pinch.current.zoom * (d / pinch.current.dist)));
        return;
      }
      const dr = controls.current.drag;
      dr.dx += e.clientX - prev.x;
      dr.dy += e.clientY - prev.y;
    },
    [isFull],
  );
  const onUp = useCallback((e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) controls.current.drag.active = false;
  }, []);

  const show3d = mode === '3d';

  const body = (
    <div
      ref={shell}
      className={
        isFull
          ? 'fixed inset-0 z-[9999] bg-[#060607] flex flex-col items-center justify-center p-3 sm:p-6'
          : 'w-full max-w-[640px] mx-auto lg:mr-0 flex flex-col items-center'
      }
      style={isFull ? { background: 'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(201,168,76,0.07), rgba(6,6,7,0) 70%), #060607' } : undefined}
    >
      <div
        ref={wrap}
        className={
          isFull
            ? 'relative w-full flex-1 min-h-0 select-none'
            : 'relative w-full aspect-[1/1] sm:aspect-[6/5] max-h-[560px] select-none'
        }
        style={{ touchAction: isFull ? 'none' : 'pan-y' }}
        onPointerDown={show3d ? onDown : undefined}
        onPointerMove={show3d ? onMove : undefined}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onUp}
        role="img"
        aria-label="Interactive 3D model of a FLYBIT show drone. Drag to rotate."
      >
        {/* static drawing: shown at once, and kept when WebGL or motion is off */}
        <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: show3d && ready ? 0 : 1, pointerEvents: 'none' }}>
          <DroneFallback />
        </div>

        {show3d && (
          <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
            <DroneScene controls={controls} labels={labels} active={active} onReady={() => setReady(true)} mobile={mobile && !isFull} />
            <div ref={labels} className="pointer-events-none absolute inset-0 overflow-visible" />
          </div>
        )}

        {/* corner tools */}
        {show3d && ready && (
          <div className="absolute right-1 top-1 flex gap-1.5 z-10" onPointerDown={(e) => e.stopPropagation()}>
            <IconButton
              title={labelsOn ? 'Hide labels' : 'Show labels'}
              on={labelsOn}
              onClick={() => {
                setLabelsOn((v) => !v);
                if (!labelsOn && !exploded) setExploded(true);
              }}
            >
              <path d="M3 5.5V3h2.5L13 10.5 10.5 13 3 5.5Z" />
              <circle cx="5.3" cy="5.3" r="0.9" fill="currentColor" stroke="none" />
            </IconButton>
            {isFull && (
              <>
                <IconButton title="Zoom out" onClick={() => zoomBy(1 / 1.25)}>
                  <path d="M4 8h8" />
                </IconButton>
                <IconButton title="Zoom in" onClick={() => zoomBy(1.25)}>
                  <path d="M4 8h8M8 4v8" />
                </IconButton>
              </>
            )}
            <IconButton title={isFull ? 'Exit full screen' : 'Full screen'} onClick={toggleFull}>
              {isFull ? <path d="M6 2.5V6H2.5M10 2.5V6h3.5M6 13.5V10H2.5M10 13.5V10h3.5" /> : <path d="M2.5 6V2.5H6M10 2.5h3.5V6M2.5 10v3.5H6M13.5 10v3.5H10" />}
            </IconButton>
          </div>
        )}

        {show3d && ready && (
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-1 text-[0.55rem] tracking-[0.4em] uppercase text-gold/70 font-sans whitespace-nowrap">
            {isFull ? (mobile ? 'Drag to rotate · pinch to zoom' : 'Drag to rotate · scroll to zoom') : exploded ? 'Every part, labelled' : 'Drag to rotate'}
          </div>
        )}
      </div>

      {/* controls */}
      {show3d ? (
        <div className={`${isFull ? 'mt-3' : 'mt-4'} w-full flex flex-col items-center gap-3`}>
          <div className={`grid grid-cols-2 sm:grid-cols-4 ${isFull ? '' : 'lg:grid-cols-2 xl:grid-cols-4'} gap-2 w-full max-w-[560px]`}>
            <ToggleButton on={exploded} onClick={() => setExploded((v) => !v)} label={exploded ? 'Assemble' : 'Exploded view'} icon={exploded ? '◆' : '◇'} primary />
            <ToggleButton on={lightOn} onClick={() => setLightOn((v) => !v)} label={lightOn ? 'Light on' : 'Light off'} icon="●" />
            <ToggleButton on={cycle} onClick={() => { setCycle((v) => !v); setLightOn(true); }} label="Colour cycle" icon="◐" />
            <ToggleButton on={spin} onClick={() => setSpin((v) => !v)} label={spin ? 'Spin down' : 'Spin up'} icon="✣" />
          </div>
          <div className="flex items-center gap-2" role="group" aria-label="LED colour">
            <span className="text-[0.55rem] tracking-[0.3em] uppercase text-text/50 font-sans mr-1">LED</span>
            {COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-label={`LED colour ${c.name}`}
                aria-pressed={!cycle && color === c.value}
                onClick={() => { setColor(c.value); setCycle(false); setLightOn(true); }}
                className="w-5 h-5 rounded-full border transition-transform duration-200 hover:scale-110"
                style={{
                  background: c.value,
                  borderColor: !cycle && color === c.value ? '#f0d080' : 'rgba(255,255,255,0.15)',
                  boxShadow: !cycle && color === c.value && lightOn ? `0 0 10px ${c.value}` : 'none',
                }}
              />
            ))}
          </div>
        </div>
      ) : (
        mode === 'static' && reduced && webgl && (
          <button
            type="button"
            onClick={() => setMode('3d')}
            className="mt-4 border border-border hover:border-gold hover:text-gold text-text px-6 py-2.5 text-[0.65rem] tracking-[0.18em] uppercase rounded-[2px] transition-colors"
          >
            View in 3D
          </button>
        )
      )}
    </div>
  );

  // the iPhone overlay is moved to <body> so no page layer can cover it
  if (full === 'overlay' && typeof document !== 'undefined') return createPortal(body, document.body);
  return body;
}

function IconButton({ title, on, onClick, children }: { title: string; on?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={on}
      onClick={onClick}
      className={[
        'w-8 h-8 flex items-center justify-center rounded-[3px] border backdrop-blur-sm transition-colors duration-200',
        on ? 'border-gold/70 text-gold bg-[rgba(201,168,76,0.12)]' : 'border-[rgba(201,168,76,0.25)] text-text/75 bg-[rgba(6,6,7,0.55)] hover:border-gold hover:text-gold',
      ].join(' ')}
    >
      <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

function ToggleButton({ on, onClick, label, icon, primary }: { on: boolean; onClick: () => void; label: string; icon: string; primary?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={[
        'flex items-center justify-center gap-2 px-3 py-2.5 whitespace-nowrap text-[0.62rem] tracking-[0.18em] uppercase rounded-[2px] border transition-all duration-300 font-sans',
        primary
          ? on
            ? 'bg-gold text-black border-gold'
            : 'bg-gold/90 text-black border-gold hover:bg-gold-light'
          : on
            ? 'border-gold text-gold bg-[rgba(201,168,76,0.08)]'
            : 'border-border text-text/80 hover:border-gold hover:text-gold',
      ].join(' ')}
    >
      <span aria-hidden className="text-[0.7rem] leading-none">{icon}</span>
      {label}
    </button>
  );
}
