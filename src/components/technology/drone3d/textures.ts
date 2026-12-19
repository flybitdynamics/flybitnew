import * as THREE from 'three';
import { LOGO_H, LOGO_W, drawLogo, logoHeight } from './logo';

/* All textures are drawn in code on small canvases, so the 3D drone needs
   no image downloads at all. */

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  return { c, ctx };
}

function finish(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Woven carbon fibre, tiled along the arm tubes. */
export function carbonTexture() {
  const { c, ctx } = canvas(128, 128);
  ctx.fillStyle = '#0b0b0c';
  ctx.fillRect(0, 0, 128, 128);
  const s = 16;
  for (let y = 0; y < 128; y += s) {
    for (let x = 0; x < 128; x += s) {
      const horiz = ((x + y) / s) % 2 === 0;
      const g = horiz
        ? ctx.createLinearGradient(x, y, x, y + s)
        : ctx.createLinearGradient(x, y, x + s, y);
      g.addColorStop(0, '#141416');
      g.addColorStop(0.5, '#2e2f33');
      g.addColorStop(1, '#101012');
      ctx.fillStyle = g;
      ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
    }
  }
  const t = finish(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** The official FLYBIT Dynamics logo (white letters, gold sparkles) on a
    transparent ground, sized for a 3.2 : 1 plane. */
export function logoTexture(opts: { sub?: boolean } = {}) {
  const { c, ctx } = canvas(1024, 320);
  ctx.clearRect(0, 0, 1024, 320);
  const dyn = opts.sub !== false;
  const h = 300;
  const w = dyn ? (h * LOGO_W) / LOGO_H : (h * LOGO_W) / 614;
  drawLogo(ctx, (1024 - w) / 2, 10, w, { dynamics: dyn });
  return finish(c);
}

/** Arm sleeve: black band with the logo running along the tube. The tube
    is ~2.3× longer per pixel along its length than around it, so the logo
    is stretched on the canvas to look right on the arm. */
export function armSleeveTexture() {
  const { c, ctx } = canvas(256, 1024);
  ctx.fillStyle = '#0d0d0e';
  ctx.fillRect(0, 0, 256, 1024);
  const k = 2.3;
  const lw = 250; // logo width in logo-space canvas px
  const lh = logoHeight(lw);
  for (const cx of [64, 192]) {
    ctx.save();
    ctx.translate(cx, 512);
    ctx.scale(1, k);
    ctx.rotate(-Math.PI / 2);
    drawLogo(ctx, -lw / 2, -lh / 2, lw);
    ctx.restore();
  }
  return finish(c);
}

/** The glowing chip on the flight controller. */
export function chipTexture() {
  const { c, ctx } = canvas(256, 256);
  const g = ctx.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, '#16161a');
  g.addColorStop(1, '#0a0a0c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#c9a84c';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 228, 228);
  drawLogo(ctx, 38, 62, 180, { color: '#f0d080' });
  ctx.fillStyle = '#c9a84c';
  ctx.textAlign = 'center';
  ctx.font = '600 20px Arial, sans-serif';
  ctx.fillText('SHOW CORE', 128, 200);
  ctx.beginPath();
  ctx.arc(36, 36, 7, 0, Math.PI * 2);
  ctx.fill();
  return finish(c);
}

/** Label on the battery pack (canvas matches the 0.6 × 0.26 label). */
export function batteryTexture() {
  const { c, ctx } = canvas(512, 222);
  ctx.fillStyle = '#1f4fd1';
  ctx.fillRect(0, 0, 512, 222);
  const g = ctx.createLinearGradient(0, 0, 0, 222);
  g.addColorStop(0, 'rgba(255,255,255,0.16)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 222);
  const w = 250;
  drawLogo(ctx, (512 - w) / 2, (222 - logoHeight(w)) / 2, w, { color: 'rgba(255,255,255,0.95)' });
  return finish(c);
}

/** Soft round glow used for additive light halos. */
export function glowTexture() {
  const { c, ctx } = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.08)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return finish(c, false);
}

/** Thin gold rings with tick marks for the hologram base under the drone. */
export function holoRingTexture() {
  const { c, ctx } = canvas(512, 512);
  ctx.translate(256, 256);
  ctx.strokeStyle = 'rgba(201,168,76,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 240, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, 200, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r0 = i % 6 === 0 ? 216 : 228;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * 240, Math.sin(a) * 240);
    ctx.stroke();
  }
  return finish(c, false);
}
