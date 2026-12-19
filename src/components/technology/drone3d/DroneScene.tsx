'use client';
/* eslint-disable react-hooks/immutability -- three.js objects and materials are
   updated inside useFrame, which is the normal react-three-fiber pattern. */
import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import Board, { BoardMats } from './Board';
import { boards } from './pcb';
import {
  armSleeveTexture,
  batteryTexture,
  carbonTexture,
  chipTexture,
  glowTexture,
  holoRingTexture,
  logoTexture,
} from './textures';

/* ─────────────────────────────────────────────────────────────
   Shared live state. The viewer writes here; the scene reads it
   every frame, so buttons and drags never re-render the 3D tree.
   ───────────────────────────────────────────────────────────── */
export type DroneControls = {
  exploded: boolean;
  lightOn: boolean;
  cycle: boolean;
  spin: boolean;
  color: string;
  autoRotate: boolean;
  labels: boolean;
  zoom: number;
  drag: { active: boolean; vx: number; vy: number; dx: number; dy: number };
};

type Live = {
  explode: number; // 0 assembled … 1 exploded (smoothed)
  light: number; // 0 … 1 (smoothed)
  led: THREE.Color;
  omega: number; // prop speed rad/s
  labels: number; // annotation visibility (smoothed)
};

const LiveCtx = React.createContext<{
  ctl: React.RefObject<DroneControls>;
  live: React.RefObject<Live>;
  labels: React.RefObject<HTMLDivElement | null>;
  reg: React.RefObject<LabelEntry[]>;
} | null>(null);
const useLive = () => React.useContext(LiveCtx)!;

const PALETTE = ['#29e7ff', '#c9a84c', '#ff3fb4', '#7a5cff', '#3dff8b', '#ffffff', '#ff7a1a'];

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/* ───────────── Materials (shared, created once) ───────────── */
function useMaterials() {
  return useMemo(() => {
    const carbonMap = carbonTexture();
    carbonMap.repeat.set(2, 10);
    return {
      body: new THREE.MeshPhysicalMaterial({ color: '#0d0d0f', roughness: 0.55, metalness: 0.1, clearcoat: 0.35, clearcoatRoughness: 0.6 }),
      plate: new THREE.MeshPhysicalMaterial({ color: '#111113', roughness: 0.42, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.35, side: THREE.DoubleSide }),
      carbon: new THREE.MeshPhysicalMaterial({ map: carbonMap, roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15 }),
      sleeve: new THREE.MeshPhysicalMaterial({ map: armSleeveTexture(), roughness: 0.35, metalness: 0.1, clearcoat: 0.8 }),
      white: new THREE.MeshPhysicalMaterial({ color: '#e9e9ea', roughness: 0.35, metalness: 0.05, clearcoat: 0.5 }),
      silver: new THREE.MeshStandardMaterial({ color: '#cfd3d8', roughness: 0.22, metalness: 1 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: '#26282c', roughness: 0.3, metalness: 0.9 }),
      gold: new THREE.MeshStandardMaterial({ color: '#c9a84c', roughness: 0.25, metalness: 1, emissive: '#3a2a08', emissiveIntensity: 0.4 }),
      prop: new THREE.MeshPhysicalMaterial({ color: '#141416', roughness: 0.45, metalness: 0.05, clearcoat: 0.4 }),
      propTip: new THREE.MeshStandardMaterial({ color: '#ff7b16', roughness: 0.4, emissive: '#7a2c00', emissiveIntensity: 0.35 }),
      leg: new THREE.MeshPhysicalMaterial({ color: '#0f0f11', roughness: 0.5, clearcoat: 0.3 }),
      pcb: new THREE.MeshStandardMaterial({ color: '#0e1f17', roughness: 0.55, metalness: 0.25 }),
      pcbDark: new THREE.MeshStandardMaterial({ color: '#101114', roughness: 0.5, metalness: 0.3 }),
      chipBlack: new THREE.MeshStandardMaterial({ color: '#0b0b0d', roughness: 0.35, metalness: 0.4 }),
      chip: new THREE.MeshStandardMaterial({ map: chipTexture(), emissiveMap: chipTexture(), emissive: '#ffd27a', emissiveIntensity: 1.4, roughness: 0.3, metalness: 0.3 }),
      battery: new THREE.MeshPhysicalMaterial({ color: '#2357e0', roughness: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.2 }),
      batteryLabel: new THREE.MeshStandardMaterial({ map: batteryTexture(), roughness: 0.4 }),
      gpsInner: new THREE.MeshStandardMaterial({ color: '#050506', roughness: 0.9, side: THREE.BackSide }),
      gps: new THREE.MeshPhysicalMaterial({ color: '#0c0c0e', roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 }),
      logo: new THREE.MeshStandardMaterial({ map: logoTexture({ sub: true }), transparent: true, roughness: 0.4, depthWrite: false }),
      logoSmall: new THREE.MeshStandardMaterial({ map: logoTexture(), transparent: true, roughness: 0.4, depthWrite: false }),
      diffuser: new THREE.MeshPhysicalMaterial({ color: '#f2f6f8', roughness: 0.55, transmission: 0, transparent: true, opacity: 0.93, emissive: '#29e7ff', emissiveIntensity: 1, clearcoat: 0.3 }),
      led: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#29e7ff', emissiveIntensity: 3, toneMapped: false }),
      wireRed: new THREE.MeshPhysicalMaterial({ color: '#c0281f', roughness: 0.35, clearcoat: 0.6 }),
      xt: new THREE.MeshStandardMaterial({ color: '#e2b51c', roughness: 0.45 }),
      balance: new THREE.MeshStandardMaterial({ color: '#d8d2c4', roughness: 0.5 }),
      strap: new THREE.MeshStandardMaterial({ color: '#b9c43c', roughness: 0.55, emissive: '#2a3000', emissiveIntensity: 0.25 }),
      wireBlack: new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: 0.35, clearcoat: 0.6 }),
      blur: new THREE.MeshBasicMaterial({ color: '#1a1a1d', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }),
      blurTip: new THREE.MeshBasicMaterial({ color: '#ff7b16', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }),
      glow: new THREE.SpriteMaterial({ map: glowTexture(), color: '#29e7ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }),
      chipGlow: new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffcf6a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }),
      holo: new THREE.MeshBasicMaterial({ map: holoRingTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }),
    };
  }, []);
}
type Mats = ReturnType<typeof useMaterials>;

/* ───────────── Geometry builders ───────────── */
const BODY = { w: 0.95, h: 0.34, d: 1.55 };
const TOP_Y = BODY.h / 2;

/** Top plate with a real hex pattern of holes (you can see inside through it). */
function usePlateGeometry() {
  return useMemo(() => {
    const w = BODY.w, d = BODY.d, ch = 0.12;
    const s = new THREE.Shape();
    // chamfered outline (x = width, y = -z)
    s.moveTo(-w / 2 + ch, -d / 2);
    s.lineTo(w / 2 - ch, -d / 2);
    s.lineTo(w / 2, -d / 2 + ch);
    s.lineTo(w / 2, d / 2 - ch);
    s.lineTo(w / 2 - ch, d / 2);
    s.lineTo(-w / 2 + ch, d / 2);
    s.lineTo(-w / 2, d / 2 - ch);
    s.lineTo(-w / 2, -d / 2 + ch);
    s.closePath();
    const pitch = 0.072, r = 0.021;
    const gpsZ = 0.45;
    let row = 0;
    for (let y = -d / 2 + 0.09; y <= d / 2 - 0.09; y += pitch * 0.866, row++) {
      for (let x = -w / 2 + 0.08 + (row % 2 ? pitch / 2 : 0); x <= w / 2 - 0.08; x += pitch) {
        const z = -y;
        // keep solid areas: under the GPS mount and a "V" like the real plate
        if (Math.hypot(x, z - gpsZ) < 0.2) continue;
        if (z > 0.1 && Math.abs(Math.abs(x) - (z - 0.1) * 0.55) < 0.05) continue;
        const hole = new THREE.Path();
        hole.absarc(x, y, r, 0, Math.PI * 2, true);
        s.holes.push(hole);
      }
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.032, bevelEnabled: false, curveSegments: 6 });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
}

function useBladeGeometries() {
  return useMemo(() => {
    const L = 0.6, tipStart = 0.53;
    const outline = (x0: number, x1: number) => {
      const wAt = (x: number) => 0.085 - (x / L) * 0.04;
      const s = new THREE.Shape();
      s.moveTo(x0, -wAt(x0) * 0.35);
      s.quadraticCurveTo((x0 + x1) / 2, -wAt((x0 + x1) / 2) * 0.55, x1, -wAt(x1) * 0.4);
      if (x1 >= L - 1e-6) {
        s.quadraticCurveTo(x1 + 0.04, 0, x1, wAt(x1) * 0.6);
      } else {
        s.lineTo(x1, wAt(x1) * 0.6);
      }
      s.quadraticCurveTo((x0 + x1) / 2, wAt((x0 + x1) / 2) * 0.75, x0, wAt(x0) * 0.6);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1, curveSegments: 10 });
      g.rotateX(-Math.PI / 2);
      return g;
    };
    return { blade: outline(0.05, tipStart), tip: outline(tipStart, L) };
  }, []);
}

/* ───────────── Exploding part (+ label registration) ───────────── */
type PartProps = {
  base: [number, number, number];
  offset: [number, number, number];
  delay?: number;
  label?: string;
  sub?: string;
  anchor?: [number, number, number];
  children: React.ReactNode;
};

type LabelEntry = { label: string; sub?: string; obj: THREE.Object3D };

/** Registers a callout label at a point; it follows whatever group it is in. */
function Pin({ label, sub, position = [0, 0, 0] }: { label: string; sub?: string; position?: [number, number, number] }) {
  const { reg } = useLive();
  const pin = useRef<THREE.Object3D>(null);
  useEffect(() => {
    if (!pin.current) return;
    const entry: LabelEntry = { label, sub, obj: pin.current };
    const list = reg.current!;
    list.push(entry);
    return () => {
      const i = list.indexOf(entry);
      if (i >= 0) list.splice(i, 1);
    };
  }, [label, sub, reg]);
  return <object3D ref={pin} position={position} />;
}

function Part({ base, offset, delay = 0, label, sub, anchor = [0, 0, 0], children }: PartProps) {
  const { live } = useLive();
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    const t = live.current!.explode;
    const k = ease((t - delay) / (1 - 0.35));
    if (g.current) g.current.position.set(base[0] + offset[0] * k, base[1] + offset[1] * k, base[2] + offset[2] * k);
  });
  return (
    <group ref={g} position={base}>
      {children}
      {label && <Pin label={label} sub={sub} position={anchor} />}
    </group>
  );
}

/* Exploded-view callouts: two tidy columns at the canvas edges with leader
   lines to each part. Plain DOM + one SVG, updated every frame. */
function LabelLayout() {
  const { live, reg, labels } = useLive();
  const nodes = useRef(new Map<LabelEntry, { el: HTMLDivElement; path: SVGPathElement; dot: SVGCircleElement }>());
  const svg = useRef<SVGSVGElement | null>(null);
  const v = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const host = labels.current;
    if (!host) return;
    const ns = 'http://www.w3.org/2000/svg';
    const sv = document.createElementNS(ns, 'svg');
    sv.setAttribute('class', 'absolute inset-0 w-full h-full overflow-visible');
    host.appendChild(sv);
    svg.current = sv;
    const map = nodes.current;
    return () => {
      sv.remove();
      map.forEach((n) => n.el.remove());
      map.clear();
    };
  }, [labels]);

  useFrame(({ camera, size }) => {
    const host = labels.current;
    const sv = svg.current;
    if (!host || !sv) return;
    const lv = ease((live.current!.explode - 0.7) / 0.3) * live.current!.labels;
    const hidden = lv < 0.02;
    host.style.opacity = String(lv);
    host.style.visibility = hidden ? 'hidden' : 'visible';
    if (hidden) return;

    const ns = 'http://www.w3.org/2000/svg';
    const compact = size.width < 520;
    const entries = reg.current!;
    // create DOM nodes lazily
    for (const e of entries) {
      if (nodes.current.has(e)) continue;
      const el = document.createElement('div');
      el.className = 'absolute left-0 top-0 whitespace-nowrap flex flex-col gap-0.5 select-none will-change-transform';
      const t = document.createElement('span');
      t.className = 'font-sans uppercase leading-none tracking-[0.3em] text-[#e6c870]';
      t.textContent = e.label;
      el.appendChild(t);
      host.appendChild(el);
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'rgba(201,168,76,0.55)');
      path.setAttribute('stroke-width', '1');
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('r', '2');
      dot.setAttribute('fill', '#f0d080');
      sv.appendChild(path);
      sv.appendChild(dot);
      nodes.current.set(e, { el, path, dot });
    }

    const W = size.width, H = size.height;
    const pad = compact ? 4 : 8;
    const rowH = compact ? 18 : 24;
    const pts = entries.map((e) => {
      e.obj.getWorldPosition(v);
      v.project(camera);
      return { e, x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H };
    });
    // balanced split: the half nearest the left edge goes left
    const byX = [...pts].sort((a, b) => a.x - b.x);
    const half = Math.floor(byX.length / 2);
    for (const side of [0, 1]) {
      const col = (side === 0 ? byX.slice(0, half) : byX.slice(half)).sort((a, b) => a.y - b.y);
      // spread vertically with a minimum gap, then pull back inside the canvas
      const ys: number[] = [];
      const topY = side === 1 ? 52 : rowH * 0.6; // keep clear of the corner icons
      col.forEach((p, i) => ys.push(Math.max(p.y, i ? ys[i - 1] + rowH : topY)));
      const over = (ys[ys.length - 1] ?? 0) - (H - rowH * 0.6);
      if (over > 0) for (let i = ys.length - 1; i >= 0; i--) {
        const lim = i === ys.length - 1 ? ys[i] - over : Math.min(ys[i], ys[i + 1] - rowH);
        ys[i] = Math.max(i === 0 ? topY : rowH * 0.6, lim);
      }
      col.forEach((p, i) => {
        const n = nodes.current.get(p.e)!;
        const y = ys[i];
        n.el.style.fontSize = compact ? '0.5rem' : '0.58rem';
        n.el.style.alignItems = side === 0 ? 'flex-start' : 'flex-end';
        n.el.style.textAlign = side === 0 ? 'left' : 'right';
        const tx = side === 0 ? pad : W - pad;
        n.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(${side === 0 ? '0' : '-100%'}, -50%)`;
        const w = n.el.offsetWidth;
        const ex = side === 0 ? pad + w + 6 : W - pad - w - 6;
        const mx = side === 0 ? Math.min(ex + 18, p.x) : Math.max(ex - 18, p.x);
        n.path.setAttribute('d', `M${ex.toFixed(1)},${y.toFixed(1)} L${mx.toFixed(1)},${y.toFixed(1)} L${p.x.toFixed(1)},${p.y.toFixed(1)}`);
        n.dot.setAttribute('cx', p.x.toFixed(1));
        n.dot.setAttribute('cy', p.y.toFixed(1));
      });
    }
  });
  return null;
}

/* ───────────── Drone sub-assemblies ───────────── */
const CORNERS: [number, number][] = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
];
const MOTOR_R = 1.5;
const ARM_Y = 0.02;

function Arm({ sx, sz, m }: { sx: number; sz: number; m: Mats }) {
  const geo = useMemo(() => {
    const a = new THREE.Vector3(sx * 0.36, ARM_Y, sz * 0.55);
    const b = new THREE.Vector3(sx * MOTOR_R, ARM_Y, sz * MOTOR_R);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const sleeveMid = a.clone().lerp(b, 0.42);
    return { len, q, mid, sleeveMid };
  }, [sx, sz]);
  return (
    <group>
      <mesh position={geo.mid} quaternion={geo.q} material={m.carbon} castShadow>
        <cylinderGeometry args={[0.042, 0.042, geo.len, 20, 1, false]} />
      </mesh>
      <mesh position={geo.sleeveMid} quaternion={geo.q} material={m.sleeve}>
        <cylinderGeometry args={[0.046, 0.046, geo.len * 0.34, 24, 1, true]} />
      </mesh>
      {/* body clamp */}
      <mesh position={[sx * 0.4, ARM_Y, sz * 0.6]} quaternion={geo.q} material={m.body}>
        <cylinderGeometry args={[0.065, 0.065, 0.16, 16]} />
      </mesh>
    </group>
  );
}

function Motor({ m, dirSign }: { m: Mats; dirSign: number }) {
  const bell = useRef<THREE.Group>(null);
  const { live } = useLive();
  useFrame((_, dt) => {
    if (bell.current) bell.current.rotation.y += live.current!.omega * dirSign * dt;
  });
  return (
    <group>
      {/* white arm clamp mount */}
      <RoundedBox args={[0.2, 0.12, 0.2]} radius={0.03} smoothness={3} position={[0, 0, 0]} material={m.white} />
      {/* stator base */}
      <mesh position={[0, 0.09, 0]} material={m.darkMetal}>
        <cylinderGeometry args={[0.11, 0.115, 0.05, 32]} />
      </mesh>
      <group ref={bell}>
        {/* silver bell with machined ring */}
        <mesh position={[0, 0.16, 0]} material={m.silver}>
          <cylinderGeometry args={[0.122, 0.122, 0.1, 40]} />
        </mesh>
        <mesh position={[0, 0.16, 0]} material={m.gold}>
          <torusGeometry args={[0.123, 0.006, 8, 48]} />
        </mesh>
        <mesh position={[0, 0.215, 0]} material={m.darkMetal}>
          <cylinderGeometry args={[0.09, 0.118, 0.012, 32]} />
        </mesh>
        {/* vents on the bell */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[Math.cos((i / 6) * Math.PI * 2) * 0.122, 0.16, Math.sin((i / 6) * Math.PI * 2) * 0.122]} rotation={[0, -(i / 6) * Math.PI * 2, 0]} material={m.darkMetal}>
            <boxGeometry args={[0.006, 0.05, 0.03]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Prop({ m, dirSign, geo }: { m: Mats; dirSign: number; geo: ReturnType<typeof useBladeGeometries> }) {
  const spin = useRef<THREE.Group>(null);
  const disc = useRef<THREE.Group>(null);
  const blades = useRef<THREE.Group>(null);
  const { live } = useLive();
  useFrame((_, dt) => {
    const w = live.current!.omega;
    if (spin.current) spin.current.rotation.y += w * dirSign * dt;
    const blur = Math.min(1, Math.max(0, (w - 8) / 30));
    m.blur.opacity = blur * 0.32;
    m.blurTip.opacity = blur * 0.5;
    if (disc.current) disc.current.visible = blur > 0.01;
    if (blades.current) blades.current.visible = blur < 0.75;
  });
  const pitch = 0.2 * dirSign;
  return (
    <group>
      <group ref={spin}>
        <mesh material={m.darkMetal}>
          <cylinderGeometry args={[0.045, 0.05, 0.05, 24]} />
        </mesh>
        <mesh position={[0, 0.035, 0]} material={m.silver}>
          <sphereGeometry args={[0.03, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <group ref={blades}>
        {[0, Math.PI].map((r) => (
          <group key={r} rotation={[0, r, 0]}>
            <group rotation={[pitch, 0, 0]}>
              <mesh geometry={geo.blade} material={m.prop} />
              <mesh geometry={geo.tip} material={m.propTip} />
            </group>
          </group>
        ))}
        </group>
      </group>
      <group ref={disc} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.blur}>
          <ringGeometry args={[0.06, 0.53, 48]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.blurTip}>
          <ringGeometry args={[0.53, 0.61, 48]} />
        </mesh>
      </group>
    </group>
  );
}

function Leg({ m, front }: { m: Mats; front: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.darkMetal}>
        <cylinderGeometry args={[0.03, 0.03, 0.11, 16]} />
      </mesh>
      <RoundedBox args={[0.045, 0.66, 0.075]} radius={0.015} smoothness={3} position={[0, -0.34, 0]} material={m.leg} />
      <RoundedBox args={[0.05, 0.09, 0.08]} radius={0.02} smoothness={3} position={[0, -0.68, 0]} material={front ? m.white : m.leg} />
    </group>
  );
}

/* Power leads: out of the battery's back end, over the plate edge and down
   the back of the body into the XT-style plug (socket is on the body). */
const LEAD_X = { red: -0.04, black: -0.12 };
const PLUG_LOCAL: [number, number, number] = [-0.08, -0.332, -0.497];

function useLeadGeometry(x: number) {
  return useMemo(() => {
    const pts = [
      [x, -0.03, -0.33],
      [x, -0.03, -0.42],
      [x, -0.075, -0.5],
      [x * 0.9 - 0.008, -0.17, -0.53],
      [x * 0.6 - 0.032, -0.27, -0.525],
      [PLUG_LOCAL[0] + (x - PLUG_LOCAL[0]) * 0.45, -0.312, PLUG_LOCAL[2]],
    ].map(([a, b, c]) => new THREE.Vector3(a, b, c));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4), 48, 0.014, 10, false);
  }, [x]);
}

function Battery({ m }: { m: Mats }) {
  const red = useLeadGeometry(LEAD_X.red);
  const black = useLeadGeometry(LEAD_X.black);
  return (
    <group>
      <RoundedBox args={[0.36, 0.22, 0.72]} radius={0.07} smoothness={4} material={m.battery} />
      <mesh position={[0, 0.111, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={m.batteryLabel}>
        <planeGeometry args={[0.6, 0.26]} />
      </mesh>
      {/* heat-shrink end cap where the leads leave the pack */}
      <mesh position={[-0.08, -0.03, -0.345]} material={m.wireBlack}>
        <boxGeometry args={[0.17, 0.06, 0.03]} />
      </mesh>
      <mesh geometry={red} material={m.wireRed} />
      <mesh geometry={black} material={m.wireBlack} />
      {/* XT-style plug on the end of the leads */}
      <group position={PLUG_LOCAL}>
        <RoundedBox args={[0.1, 0.05, 0.04]} radius={0.008} smoothness={2} material={m.xt} />
        <mesh position={[-0.032, 0.03, 0]} material={m.xt}>
          <boxGeometry args={[0.03, 0.012, 0.03]} />
        </mesh>
      </group>
      {/* balance lead tucked along the pack */}
      <mesh position={[0.11, -0.03, -0.38]} rotation={[Math.PI / 2, 0, 0]} material={m.balance}>
        <cylinderGeometry args={[0.009, 0.009, 0.07, 8]} />
      </mesh>
      <mesh position={[0.11, -0.03, -0.425]} material={m.white}>
        <boxGeometry args={[0.06, 0.028, 0.03]} />
      </mesh>
    </group>
  );
}

/* Elastic cords holding the pack down, wrapped round battery and body
   (like the green bands on the real drone). Hidden once exploded. */
function Straps({ m }: { m: Mats }) {
  const { live } = useLive();
  const g = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const bt = TOP_Y + 0.032 + 0.22 + 0.007; // battery top
    const py = TOP_Y + 0.012; // inside the top plate (cords pass through its slots)
    const hx = 0.188;
    const pts = [
      [hx, py], [hx, bt - 0.05], [hx - 0.012, bt - 0.012], [hx - 0.05, bt], [0, bt + 0.001],
      [-hx + 0.05, bt], [-hx + 0.012, bt - 0.012], [-hx, bt - 0.05], [-hx, py], [0, py],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'centripetal'), 140, 0.0075, 8, true);
  }, []);
  useFrame(() => {
    if (g.current) g.current.visible = live.current!.explode < 0.04;
  });
  return (
    <group ref={g}>
      {[-0.13, -0.47].map((z) => (
        <mesh key={z} geometry={geo} position={[0, 0, z]} material={m.strap} />
      ))}
    </group>
  );
}

function useBoardMats(m: Mats): BoardMats {
  return useMemo(() => ({ chip: m.chip, led: m.led, silver: m.silver, darkMetal: m.darkMetal, gold: m.gold }), [m]);
}
const GOLD_GLOW = new THREE.Color('#ffc65a');

function Gps({ m }: { m: Mats }) {
  const { live } = useLive();
  const shell = useRef<THREE.Group>(null);
  const bm = useBoardMats(m);
  // the shell lifts off a little later than the puck itself, revealing the patch antenna
  useFrame(() => {
    const k = ease((live.current!.explode - 0.45) / 0.55);
    if (shell.current) shell.current.position.y = k * 0.4;
  });
  return (
    <group>
      <mesh position={[0, 0.0, 0]} material={m.darkMetal}>
        <cylinderGeometry args={[0.17, 0.17, 0.03, 48]} />
      </mesh>
      <group position={[0, 0.03, 0]}>
        <Board spec={boards().gps} m={bm} glowColor={GOLD_GLOW} thickness={0.014} phase={1.3} maxPx={512} />
      </group>
      <group ref={shell}>
        <mesh position={[0, 0.27, 0]} material={m.gps}>
          <cylinderGeometry args={[0.15, 0.155, 0.48, 48, 1, true]} />
        </mesh>
        <mesh position={[0, 0.27, 0]} material={m.gpsInner}>
          <cylinderGeometry args={[0.143, 0.148, 0.48, 48, 1, true]} />
        </mesh>
        <mesh position={[0, 0.512, 0]} material={m.gps}>
          <cylinderGeometry args={[0.14, 0.15, 0.025, 48]} />
        </mesh>
        <mesh position={[0, 0.06, 0]} material={m.gold}>
          <torusGeometry args={[0.156, 0.007, 8, 64]} />
        </mesh>
        <mesh position={[0, 0.4, 0.153]}>
          <sphereGeometry args={[0.012, 10, 10]} />
          <meshBasicMaterial color="#3dff8b" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.526, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.logoSmall}>
          <planeGeometry args={[0.2, 0.0625]} />
        </mesh>
        <Pin label="GPS / RTK" position={[0.155, 0.35, 0]} />
      </group>
    </group>
  );
}

function FlightController({ m }: { m: Mats }) {
  const glow = useRef<THREE.Sprite>(null);
  const bm = useBoardMats(m);
  useFrame(({ clock }) => {
    const p = 0.75 + Math.sin(clock.elapsedTime * 2.2) * 0.25;
    m.chip.emissiveIntensity = 1.1 + p * 0.6;
    if (glow.current) glow.current.material.opacity = 0.45 + p * 0.35;
  });
  return (
    <group>
      <Board spec={boards().fc} m={bm} glowColor={GOLD_GLOW} thickness={0.03} grommets />
      <sprite ref={glow} position={[0, 0.06, 0.01]} scale={[0.5, 0.5, 0.5]} material={m.chipGlow} />
    </group>
  );
}

function EscBoard({ m }: { m: Mats }) {
  const bm = useBoardMats(m);
  return <Board spec={boards().esc} m={bm} glowColor={GOLD_GLOW} thickness={0.032} phase={0.7} />;
}

function Radio({ m }: { m: Mats }) {
  const bm = useBoardMats(m);
  return (
    <group>
      <Board spec={boards().radio} m={bm} glowColor={GOLD_GLOW} thickness={0.02} phase={2.1} maxPx={512} />
      {/* dipole whip on the u.FL connector */}
      <mesh position={[0.09, 0.22, -0.05]} material={m.leg}>
        <cylinderGeometry args={[0.012, 0.016, 0.4, 12]} />
      </mesh>
      <mesh position={[0.09, 0.43, -0.05]} material={m.gold}>
        <sphereGeometry args={[0.018, 12, 12]} />
      </mesh>
    </group>
  );
}

function LedModule({ m }: { m: Mats }) {
  const { live } = useLive();
  const bm = useBoardMats(m);
  return <Board spec={boards().led} m={bm} glowColor={live.current!.led} thickness={0.025} phase={0.3} />;
}

function Diffuser({ m }: { m: Mats }) {
  const glow = useRef<THREE.Sprite>(null);
  return (
    <group>
      <RoundedBox args={[0.78, 0.3, 1.08]} radius={0.06} smoothness={4} material={m.diffuser} />
      <sprite ref={glow} position={[0, -0.05, 0]} scale={[3.2, 3.2, 3.2]} material={m.glow} />
    </group>
  );
}

function Body({ m }: { m: Mats }) {
  return (
    <group>
      <RoundedBox args={[BODY.w, BODY.h, BODY.d]} radius={0.05} smoothness={4} material={m.body} />
      {/* logo on both long sides and the front */}
      <mesh position={[BODY.w / 2 + 0.002, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={m.logo}>
        <planeGeometry args={[0.72, 0.225]} />
      </mesh>
      <mesh position={[-BODY.w / 2 - 0.002, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={m.logo}>
        <planeGeometry args={[0.72, 0.225]} />
      </mesh>
      <mesh position={[0, 0, BODY.d / 2 + 0.002]} material={m.logo}>
        <planeGeometry args={[0.6, 0.1875]} />
      </mesh>
      {/* battery socket on the back face; the battery plug sits on it */}
      <group position={[-0.08, -0.02, -BODY.d / 2 - 0.012]}>
        <RoundedBox args={[0.12, 0.05, 0.03]} radius={0.006} smoothness={2} material={m.xt} />
        <mesh position={[0, 0, 0.0]} material={m.body}>
          <boxGeometry args={[0.13, 0.016, 0.034]} />
        </mesh>
      </group>
      {/* gold seam line */}
      <mesh position={[0, -0.135, BODY.d / 2 + 0.003]} material={m.gold}>
        <boxGeometry args={[0.42, 0.005, 0.002]} />
      </mesh>
    </group>
  );
}

/* ───────────── The whole drone ───────────── */
function Drone() {
  const m = useMaterials();
  const plateGeo = usePlateGeometry();
  const blades = useBladeGeometries();
  const { ctl, live } = useLive();
  const spinGroup = useRef<THREE.Group>(null);
  const tiltGroup = useRef<THREE.Group>(null);
  const underLight = useRef<THREE.PointLight>(null);
  const floorGlow = useRef<THREE.Mesh>(null);
  const holo = useRef<THREE.Mesh>(null);
  const rot = useRef({ y: -0.6, x: 0.32, vy: 0, vx: 0, bob: 0 });
  const target = useMemo(() => new THREE.Color(), []);
  const cycleT = useRef(0);
  const cycleIdx = useRef(0);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const c = ctl.current!;
    const L = live.current!;

    // explode + light smoothing
    L.explode += ((c.exploded ? 1 : 0) - L.explode) * (1 - Math.exp(-dt * 2.6));
    L.light += ((c.lightOn ? 1 : 0) - L.light) * (1 - Math.exp(-dt * 6));
    L.omega += ((c.spin ? 46 : 0) - L.omega) * (1 - Math.exp(-dt * 1.6));
    L.labels += ((c.labels ? 1 : 0) - L.labels) * (1 - Math.exp(-dt * 7));

    // colour: fixed pick, or cycling through the palette
    if (c.cycle) {
      cycleT.current += dt;
      if (cycleT.current > 1.8) {
        cycleT.current = 0;
        cycleIdx.current = (cycleIdx.current + 1) % PALETTE.length;
      }
      target.set(PALETTE[cycleIdx.current]);
    } else {
      target.set(c.color);
    }
    L.led.lerp(target, 1 - Math.exp(-dt * 4));

    const on = L.light;
    m.led.emissive.copy(L.led);
    m.led.emissiveIntensity = 0.05 + on * 3.2;
    m.diffuser.emissive.copy(L.led);
    m.diffuser.emissiveIntensity = 0.02 + on * 1.15;
    m.glow.color.copy(L.led);
    m.glow.opacity = on * 0.85;
    if (underLight.current) {
      underLight.current.color.copy(L.led);
      underLight.current.intensity = on * 9;
    }
    if (floorGlow.current) {
      const fm = floorGlow.current.material as THREE.MeshBasicMaterial;
      fm.color.copy(L.led);
      fm.opacity = on * 0.55 * (1 - L.explode * 0.5);
    }

    // rotation: drag with inertia, else gentle idle spin
    const r = rot.current;
    const d = c.drag;
    if (d.active) {
      r.vy = d.dx * 0.009;
      r.vx = d.dy * 0.006;
      r.y += d.dx * 0.009;
      r.x += d.dy * 0.006;
      d.dx = 0;
      d.dy = 0;
    } else {
      r.y += r.vy;
      r.x += r.vx;
      r.vy *= Math.exp(-dt * 3);
      r.vx *= Math.exp(-dt * 3);
      if (c.autoRotate && Math.abs(r.vy) < 0.002) r.y += dt * (0.28 - L.explode * 0.2);
      r.x += (0.32 - r.x) * (1 - Math.exp(-dt * 0.8));
    }
    r.x = Math.max(-0.35, Math.min(1.15, r.x));
    r.bob += dt;
    if (spinGroup.current) spinGroup.current.rotation.y = r.y;
    if (tiltGroup.current) {
      tiltGroup.current.rotation.x = r.x;
      const hover = c.spin ? 0.05 : 0.025;
      tiltGroup.current.position.y = Math.sin(r.bob * 1.3) * hover;
    }
    if (holo.current) holo.current.rotation.z -= dt * 0.12;
    void state;
  });

  // explode layout
  const radial = (sx: number, sz: number, k: number, up = 0): [number, number, number] => [
    sx * k * 0.7071,
    up,
    sz * k * 0.7071,
  ];

  return (
    <group ref={tiltGroup}>
      <group ref={spinGroup}>
        {/* fixed parts */}
        <Body m={m} />
        <Straps m={m} />

        <Part base={[0, TOP_Y, 0]} offset={[0, 0.95, 0]} delay={0.08}>
          <mesh geometry={plateGeo} material={m.plate} />
        </Part>

        <Part base={[0, TOP_Y + 0.032, 0.45]} offset={[0, 1.72, 0.1]} delay={0.18}>
          <Gps m={m} />
        </Part>

        <Part base={[0, TOP_Y + 0.032 + 0.11, -0.3]} offset={[0, 1.34, -0.15]} delay={0.14} label="Battery" anchor={[-0.18, 0, -0.1]}>
          <Battery m={m} />
        </Part>

        <Part base={[0, 0.06, 0.05]} offset={[0, 0.68, 0]} delay={0.1} label="Flight controller" anchor={[0.0, 0.03, 0.01]}>
          <FlightController m={m} />
        </Part>

        <Part base={[0, -0.07, 0]} offset={[0, 0.3, 0]} delay={0.06} label="ESC board" anchor={[0.19, 0.03, 0.31]}>
          <EscBoard m={m} />
        </Part>

        <Part base={[0.2, TOP_Y - 0.05, -0.72]} offset={[0.1, 0.55, -0.85]} delay={0.12} label="Radio" anchor={[-0.02, 0.03, 0]}>
          <Radio m={m} />
        </Part>

        <Part base={[0, -BODY.h / 2 - 0.015, 0]} offset={[0, -0.42, 0]} delay={0.04} label="LED module" anchor={[0.18, -0.03, 0.16]}>
          <LedModule m={m} />
        </Part>

        <Part base={[0, -BODY.h / 2 - 0.17, 0]} offset={[0, -0.82, 0]} delay={0}>
          <Diffuser m={m} />
        </Part>

        {CORNERS.map(([sx, sz], i) => {
          const dirSign = i % 2 === 0 ? 1 : -1;
          const mp: [number, number, number] = [sx * MOTOR_R, ARM_Y, sz * MOTOR_R];
          const legPos: [number, number, number] = [sx * 1.0, ARM_Y - 0.04, sz * 1.08];
          const first = i === 0;
          const second = i === 1;
          return (
            <group key={i}>
              <Part base={[0, 0, 0]} offset={radial(sx, sz, 0.38)} delay={0.02} {...(first ? { label: 'Arm', anchor: [sx * 0.95, 0.05, sz * 1.05] as [number, number, number] } : {})}>
                <Arm sx={sx} sz={sz} m={m} />
              </Part>
              <Part base={mp} offset={radial(sx, sz, 0.78, 0.22)} delay={0.1} {...(second ? { label: 'Motor', anchor: [0.12, 0.16, 0] as [number, number, number] } : {})}>
                <Motor m={m} dirSign={dirSign} />
              </Part>
              <Part base={[mp[0], mp[1] + 0.24, mp[2]]} offset={radial(sx, sz, 0.78, 0.72)} delay={0.2} {...(first ? { label: 'Propeller', anchor: [0.4, 0, 0.1] as [number, number, number] } : {})}>
                <Prop m={m} dirSign={dirSign} geo={blades} />
              </Part>
              <Part base={legPos} offset={radial(sx, sz, 0.3, -0.48)} delay={0.03} >
                <Leg m={m} front={sz > 0} />
              </Part>
            </group>
          );
        })}

        <ExplodeFx />
        <pointLight ref={underLight} position={[0, -0.7, 0]} distance={4.5} decay={1.6} intensity={9} color="#29e7ff" />
      </group>

      {/* floor glow + slowly turning hologram ring */}
      <mesh ref={floorGlow} position={[0, -0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.6, 3.6]} />
        <meshBasicMaterial map={m.glow.map} transparent depthWrite={false} blending={THREE.AdditiveBlending} color="#29e7ff" opacity={0.5} />
      </mesh>
      <mesh ref={holo} position={[0, -0.93, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.holo}>
        <planeGeometry args={[3.5, 3.5]} />
      </mesh>
    </group>
  );
}

/* Technical-drawing extras for the exploded view: a dashed assembly axis
   and a slow scan ring, plus floating gold dust around the drone. */
function ExplodeFx() {
  const { live } = useLive();
  const axis = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -1.45, 0), new THREE.Vector3(0, 3.0, 0)]);
    const mat = new THREE.LineDashedMaterial({ color: '#c9a84c', dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0, depthWrite: false });
    const l = new THREE.Line(g, mat);
    l.computeLineDistances();
    return l;
  }, []);
  const ring = useRef<THREE.Mesh>(null);
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#f0d080', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    [],
  );
  useFrame(({ clock }) => {
    const t = ease((live.current!.explode - 0.3) / 0.7);
    (axis.material as THREE.LineDashedMaterial).opacity = t * 0.55;
    axis.visible = t > 0.01;
    if (ring.current) {
      const ph = (clock.elapsedTime * 0.22) % 1;
      ring.current.position.y = -1.3 + ph * 4.1;
      ringMat.opacity = t * 0.35 * Math.sin(ph * Math.PI);
      ring.current.visible = t > 0.01;
    }
  });
  return (
    <>
      <primitive object={axis} />
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} material={ringMat}>
        <ringGeometry args={[1.05, 1.07, 96]} />
      </mesh>
    </>
  );
}

function Dust({ count = 160 }: { count?: number }) {
  const pts = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const r = (() => {
      let a = 7;
      return () => ((a = (a * 16807) % 2147483647) / 2147483647);
    })();
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const rad = 1.6 + r() * 2.2, th = r() * Math.PI * 2;
      arr[i * 3] = Math.cos(th) * rad;
      arr[i * 3 + 1] = -1.2 + r() * 3.6;
      arr[i * 3 + 2] = Math.sin(th) * rad;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, [count]);
  const mat = useMemo(() => new THREE.PointsMaterial({ map: glowTexture(), color: '#e8c56a', size: 0.05, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }), []);
  useFrame((_, dt) => {
    if (pts.current) pts.current.rotation.y += dt * 0.03;
  });
  return <points ref={pts} geometry={geo} material={mat} />;
}

/* Fit the camera to the canvas so the drone always fills it (phones too). */
function CameraRig() {
  const { camera, size } = useThree();
  const { live, ctl } = useLive();
  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const t = live.current!.explode;
    const tall = size.height > size.width * 1.25;
    // assembled: props (and their spin rings) reach ~2.3 out and swing towards
    // the camera, so leave room for perspective growth at the sides
    const halfW = (2.85 + t * 0.85) * (tall ? 0.8 : 1);
    const halfH = 1.2 + t * 1.2;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const aspect = size.width / Math.max(1, size.height);
    const zoom = ctl.current?.zoom ?? 1;
    const dist = Math.max(halfH / tan, halfW / (tan * aspect)) / zoom;
    const ty = -0.1 + t * 0.85;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 3.5);
    cam.position.z += (dist - cam.position.z) * k;
    cam.position.y += (ty + dist * 0.12 - cam.position.y) * k;
    cam.lookAt(0, ty, 0);
  });
  return null;
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  const done = useRef(false);
  const frames = useRef(0);
  // keeps drawing until the first frames are on screen, even while the
  // canvas is still off screen (frameloop "demand"), so shaders are ready
  useFrame((state) => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current > 2) {
      done.current = true;
      onReady?.();
    } else {
      state.invalidate();
    }
  });
  return null;
}

export default function DroneScene({
  controls,
  active,
  onReady,
  mobile,
  labels,
}: {
  labels: React.RefObject<HTMLDivElement | null>;
  controls: React.RefObject<DroneControls>;
  active: boolean;
  onReady?: () => void;
  mobile?: boolean;
}) {
  const live = useRef<Live>({ explode: 0, light: 1, led: new THREE.Color(controls.current?.color ?? '#29e7ff'), omega: 0, labels: controls.current?.labels === false ? 0 : 1 });
  const reg = useRef<LabelEntry[]>([]);
  const ctx = useMemo(() => ({ ctl: controls, live, labels, reg }), [controls, labels]);

  useEffect(() => {
    live.current.light = controls.current?.lightOn ? 1 : 0;
  }, [controls]);

  return (
    <Canvas
      dpr={mobile ? [1, 1.5] : [1, 2]}
      frameloop={active ? 'always' : 'demand'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0.8, 7], fov: 30, near: 0.1, far: 50 }}
      style={{ background: 'transparent' }}
    >
      <LiveCtx.Provider value={ctx}>
        <ambientLight intensity={0.25} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff6e4" />
        <directionalLight position={[-4, 2, -3]} intensity={0.9} color="#c9a84c" />
        <spotLight position={[0, 6, 0]} angle={0.5} penumbra={1} intensity={8} color="#ffffff" distance={12} />
        {/* studio reflections made from light panels: no HDR download */}
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={2.2} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 3, 1]} />
          <Lightformer intensity={1.6} position={[-5, 1, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 2, 1]} color="#f0d080" />
          <Lightformer intensity={1.2} position={[5, 1, -1]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 2, 1]} />
          <Lightformer intensity={0.8} position={[0, -3, 4]} rotation={[0, 0, 0]} scale={[6, 1, 1]} color="#9fe9ff" />
        </Environment>
        <Drone />
        <Dust count={mobile ? 90 : 160} />
        <CameraRig />
        <LabelLayout />
        <ReadySignal onReady={onReady} />
      </LiveCtx.Provider>
    </Canvas>
  );
}
