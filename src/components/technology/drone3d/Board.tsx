'use client';
/* eslint-disable react-hooks/immutability -- three.js objects are updated in useFrame (react-three-fiber pattern). */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { BoardSpec, COMP_H, Comp, chipLabelTexture, drawBoard } from './pcb';

export type BoardMats = {
  chip: THREE.Material; // glowing FLYBIT core chip
  led: THREE.MeshStandardMaterial; // live show-LED colour
  silver: THREE.Material;
  darkMetal: THREE.Material;
  gold: THREE.Material;
};

const labelMats = new Map<string, THREE.MeshStandardMaterial>();
function labelMat(label: string, kind: Parameters<typeof chipLabelTexture>[1] = 'chip') {
  const key = `${kind}:${label}`;
  let m = labelMats.get(key);
  if (!m) {
    const metal = kind === 'shield' || kind === 'xtal';
    m = new THREE.MeshStandardMaterial({ map: chipLabelTexture(label, kind), roughness: metal ? 0.3 : 0.45, metalness: metal ? 0.9 : 0.2 });
    labelMats.set(key, m);
  }
  return m;
}

const plain = {
  chipSide: new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.5, metalness: 0.2 }),
  beige: new THREE.MeshStandardMaterial({ color: '#e6dcc4', roughness: 0.6 }),
  slot: new THREE.MeshStandardMaterial({ color: '#2a2722', roughness: 0.7 }),
  ceramic: new THREE.MeshStandardMaterial({ color: '#c9a77a', roughness: 0.65 }),
  white: new THREE.MeshStandardMaterial({ color: '#f4f4f2', roughness: 0.35 }),
  edge: new THREE.MeshStandardMaterial({ color: '#3a3626', roughness: 0.7 }),
  grommet: new THREE.MeshStandardMaterial({ color: '#2a1f3a', roughness: 0.8 }),
};

const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

/** All 0402/0603 passives and chip pins of one board in two instanced meshes. */
function Instanced({ comps, top }: { comps: Comp[]; top: number }) {
  const passives = useMemo(() => comps.filter((c) => c.t === 'cap' || c.t === 'res'), [comps]);
  const pins = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number }[] = [];
    for (const c of comps) {
      if (c.t !== 'qfp') continue;
      const n = 14;
      for (let i = 0; i < n; i++) {
        const f = ((i + 0.5) / n - 0.5) * c.w * 0.86;
        out.push({ x: c.x + f, z: c.z - c.d / 2 - 0.006, w: 0.0035, d: 0.012 });
        out.push({ x: c.x + f, z: c.z + c.d / 2 + 0.006, w: 0.0035, d: 0.012 });
        out.push({ x: c.x - c.w / 2 - 0.006, z: c.z + f, w: 0.012, d: 0.0035 });
        out.push({ x: c.x + c.w / 2 + 0.006, z: c.z + f, w: 0.012, d: 0.0035 });
      }
    }
    return out;
  }, [comps]);
  const pRef = useRef<THREE.InstancedMesh>(null);
  const pinRef = useRef<THREE.InstancedMesh>(null);
  const pMat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }), []);
  const pinMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d9dde2', roughness: 0.25, metalness: 1 }), []);

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    const capCols = ['#b48c54', '#9c7744', '#c29a62', '#8d6c40'];
    if (pRef.current) {
      passives.forEach((c, i) => {
        const h = COMP_H[c.t];
        o.position.set(c.x, top + h / 2, c.z);
        // body shorter than the footprint so the gold pads show at the ends
        const horiz = c.w >= c.d;
        o.scale.set(horiz ? c.w * 0.72 : c.w * 0.9, h, horiz ? c.d * 0.9 : c.d * 0.72);
        o.updateMatrix();
        pRef.current!.setMatrixAt(i, o.matrix);
        pRef.current!.setColorAt(i, col.set(c.t === 'cap' ? capCols[i % capCols.length] : '#141416'));
      });
      pRef.current.instanceMatrix.needsUpdate = true;
      if (pRef.current.instanceColor) pRef.current.instanceColor.needsUpdate = true;
    }
    if (pinRef.current) {
      pins.forEach((p, i) => {
        o.position.set(p.x, top + 0.002, p.z);
        o.scale.set(p.w, 0.004, p.d);
        o.updateMatrix();
        pinRef.current!.setMatrixAt(i, o.matrix);
      });
      pinRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [passives, pins, top]);

  return (
    <>
      {passives.length > 0 && <instancedMesh ref={pRef} args={[UNIT_BOX, pMat, passives.length]} />}
      {pins.length > 0 && <instancedMesh ref={pinRef} args={[UNIT_BOX, pinMat, pins.length]} />}
    </>
  );
}

function Part3D({ c, top, bottom, m }: { c: Comp; top: number; bottom: number; m: BoardMats }) {
  const h = c.h ?? COMP_H[c.t];
  const y = c.bottom ? bottom - h / 2 : top + h / 2;
  const pos: [number, number, number] = [c.x, y, c.z];
  const chipTop = (label?: string) => [plain.chipSide, plain.chipSide, label ? labelMat(label) : plain.chipSide, plain.chipSide, plain.chipSide, plain.chipSide];
  switch (c.t) {
    case 'qfp':
      return (
        <mesh position={pos} material={c.glow ? [plain.chipSide, plain.chipSide, m.chip, plain.chipSide, plain.chipSide, plain.chipSide] : chipTop(c.label)}>
          <boxGeometry args={[c.w, h, c.d]} />
        </mesh>
      );
    case 'qfn':
    case 'sot':
      return (
        <mesh position={pos} material={chipTop(c.label)}>
          <boxGeometry args={[c.w, h, c.d]} />
        </mesh>
      );
    case 'mosfet':
      return (
        <group position={pos}>
          <mesh position={[0, 0, -c.d * 0.06]} material={chipTop(c.label)}>
            <boxGeometry args={[c.w * 0.86, h, c.d * 0.78]} />
          </mesh>
          <mesh position={[0, -h * 0.35, c.d * 0.36]} material={m.silver}>
            <boxGeometry args={[c.w * 0.8, h * 0.3, c.d * 0.12]} />
          </mesh>
        </group>
      );
    case 'inductor':
      return (
        <mesh position={pos} material={[plain.chipSide, plain.chipSide, labelMat(c.label ?? '', 'inductor'), plain.chipSide, plain.chipSide, plain.chipSide]}>
          <boxGeometry args={[c.w, h, c.d]} />
        </mesh>
      );
    case 'xtal':
      return (
        <mesh position={pos} material={[m.silver, m.silver, labelMat(c.label ?? '', 'xtal'), m.silver, m.silver, m.silver]}>
          <boxGeometry args={[c.w, h, c.d]} />
        </mesh>
      );
    case 'shield':
      return (
        <mesh position={pos} material={[m.silver, m.silver, labelMat(c.label ?? '', 'shield'), m.silver, m.silver, m.silver]}>
          <boxGeometry args={[c.w, h, c.d]} />
        </mesh>
      );
    case 'shunt':
      return (
        <mesh position={pos} material={m.silver}>
          <boxGeometry args={[c.w * 0.75, h, c.d * 0.8]} />
        </mesh>
      );
    case 'elcap':
      return (
        <group position={[c.x, top, c.z]}>
          <mesh position={[0, 0.075, 0]} material={m.darkMetal}>
            <cylinderGeometry args={[c.w / 2, c.w / 2, 0.15, 28]} />
          </mesh>
          <mesh position={[0, 0.151, 0]} material={m.silver}>
            <cylinderGeometry args={[c.w / 2 - 0.002, c.w / 2 - 0.002, 0.004, 28]} />
          </mesh>
          <mesh position={[0, 0.154, 0]} material={plain.slot}>
            <boxGeometry args={[c.w * 0.7, 0.002, 0.004]} />
          </mesh>
          <mesh position={[0, 0.154, 0]} material={plain.slot}>
            <boxGeometry args={[0.004, 0.002, c.w * 0.7]} />
          </mesh>
          <mesh position={[0, 0.008, 0]} material={plain.chipSide}>
            <boxGeometry args={[c.w * 1.05, 0.016, c.w * 1.05]} />
          </mesh>
        </group>
      );
    case 'usbc':
      return (
        <group position={pos}>
          <mesh material={m.silver}>
            <boxGeometry args={[c.w, h, c.d]} />
          </mesh>
          <mesh position={[0, 0, c.d / 2 + 0.0005]} material={plain.slot}>
            <boxGeometry args={[c.w * 0.82, h * 0.55, 0.002]} />
          </mesh>
        </group>
      );
    case 'jst': {
      const horiz = c.w > c.d;
      const n = 6;
      return (
        <group position={pos}>
          <mesh material={plain.beige}>
            <boxGeometry args={[c.w, h, c.d]} />
          </mesh>
          {Array.from({ length: n }).map((_, i) => {
            const f = ((i + 0.5) / n - 0.5) * (horiz ? c.w : c.d) * 0.9;
            return (
              <mesh key={i} position={[horiz ? f : 0, h / 2 + 0.0005, horiz ? 0 : f]} material={plain.slot}>
                <boxGeometry args={[horiz ? 0.012 : c.w * 0.6, 0.002, horiz ? c.d * 0.6 : 0.012]} />
              </mesh>
            );
          })}
        </group>
      );
    }
    case 'led':
      return (
        <mesh position={pos}>
          <boxGeometry args={[c.w, h, c.d]} />
          <meshStandardMaterial color="#ffffff" emissive={c.color ?? '#ffffff'} emissiveIntensity={2.5} toneMapped={false} />
        </mesh>
      );
    case 'led5050':
      return (
        <group position={pos}>
          <mesh material={plain.white}>
            <boxGeometry args={[c.w, h, c.d]} />
          </mesh>
          <mesh position={[0, -h / 2 - 0.0008, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.led}>
            <circleGeometry args={[c.w * 0.34, 24]} />
          </mesh>
        </group>
      );
    case 'button':
      return (
        <group position={pos}>
          <mesh material={m.silver}>
            <boxGeometry args={[c.w, h, c.d]} />
          </mesh>
          <mesh position={[0, h / 2 + 0.003, 0]} material={plain.slot}>
            <cylinderGeometry args={[c.w * 0.25, c.w * 0.25, 0.006, 16]} />
          </mesh>
        </group>
      );
    case 'ufl':
      return (
        <mesh position={pos} material={m.gold}>
          <cylinderGeometry args={[c.w / 2, c.w / 2, h, 16]} />
        </mesh>
      );
    case 'patch':
      return (
        <group position={pos}>
          <mesh material={plain.ceramic}>
            <boxGeometry args={[c.w, h, c.d]} />
          </mesh>
          <mesh position={[0, h / 2 + 0.001, 0]} material={m.silver}>
            <boxGeometry args={[c.w * 0.74, 0.002, c.d * 0.74]} />
          </mesh>
          <mesh position={[c.w * 0.12, h / 2 + 0.003, c.d * 0.12]} material={m.gold}>
            <cylinderGeometry args={[0.006, 0.006, 0.004, 12]} />
          </mesh>
        </group>
      );
    default:
      return null;
  }
}

/** A complete circuit board: textured PCB, parts, and pulsing trace glow. */
export default function Board({
  spec,
  m,
  glowColor,
  thickness = 0.03,
  grommets = false,
  phase = 0,
  maxPx,
}: {
  spec: BoardSpec;
  m: BoardMats;
  glowColor: THREE.Color;
  thickness?: number;
  grommets?: boolean;
  phase?: number;
  maxPx?: number;
}) {
  const tex = useMemo(() => drawBoard(spec, maxPx), [spec, maxPx]);
  const mats = useMemo(() => {
    const top = new THREE.MeshStandardMaterial({ map: tex.map, roughness: 0.55, metalness: 0.15 });
    const bottom = new THREE.MeshStandardMaterial({ color: spec.mask, roughness: 0.6 });
    const glow = (map: THREE.Texture) =>
      new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false });
    return { top, bottom, glowA: glow(tex.glowA), glowB: glow(tex.glowB) };
  }, [tex, spec.mask]);
  const t = thickness;

  useFrame(({ clock }) => {
    const s = clock.elapsedTime * 1.6 + phase;
    mats.glowA.opacity = 0.12 + Math.max(0, Math.sin(s)) * 0.5;
    mats.glowB.opacity = 0.12 + Math.max(0, Math.sin(s + Math.PI)) * 0.5;
    mats.glowA.color.copy(glowColor);
    mats.glowB.color.copy(glowColor);
  });

  return (
    <group>
      {spec.round ? (
        <mesh material={[plain.edge, mats.top, mats.bottom]}>
          <cylinderGeometry args={[spec.w / 2, spec.w / 2, t, 48]} />
        </mesh>
      ) : (
        <mesh material={[plain.edge, plain.edge, mats.top, mats.bottom, plain.edge, plain.edge]}>
          <boxGeometry args={[spec.w, t, spec.d]} />
        </mesh>
      )}
      <mesh position={[0, t / 2 + 0.0012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.glowA} renderOrder={2}>
        {spec.round ? <circleGeometry args={[spec.w / 2, 48]} /> : <planeGeometry args={[spec.w, spec.d]} />}
      </mesh>
      <mesh position={[0, t / 2 + 0.0014, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.glowB} renderOrder={2}>
        {spec.round ? <circleGeometry args={[spec.w / 2, 48]} /> : <planeGeometry args={[spec.w, spec.d]} />}
      </mesh>
      <Instanced comps={spec.comps} top={t / 2} />
      {spec.comps.map((c, i) => (c.t === 'cap' || c.t === 'res' ? null : <Part3D key={i} c={c} top={t / 2} bottom={-t / 2} m={m} />))}
      {grommets &&
        spec.holes.map((hh, i) => (
          <group key={i} position={[hh.x, 0, hh.z]}>
            <mesh position={[0, t / 2 + 0.008, 0]} rotation={[Math.PI / 2, 0, 0]} material={plain.grommet}>
              <torusGeometry args={[hh.r * 1.15, hh.r * 0.55, 10, 24]} />
            </mesh>
            <mesh position={[0, -0.05, 0]} material={m.gold}>
              <cylinderGeometry args={[hh.r * 0.8, hh.r * 0.8, 0.1, 10]} />
            </mesh>
          </group>
        ))}
    </group>
  );
}
