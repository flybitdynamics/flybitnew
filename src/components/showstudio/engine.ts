/* The show studio's 3D viewport (plain three.js, loaded on demand).
   Up to MAX drones sit on a launch grid, take off, and fly from formation to
   formation the way a planned show does: every drone gets its own target,
   all arrive together, lights follow the chosen effect. The night is drawn
   for real: a sky in the scene, bloom on the lights, light trails while the
   drones move, shimmering reflections on water, a venue and an audience. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { FPoint, Formation } from './formations';
import { measure } from './formations';
import { buildVenue, type Venue, type VenueId } from './venues';

export const MAX = 500;
const MIN_GAP = 2; // metres, keep drones at least this far apart
const BASE_ALT = 30; // formation bottom above ground (m)
const TRAIL = 14; // samples of light trail per drone

export type Effect = 'brand' | 'solid' | 'gradient' | 'rainbow' | 'sparkle' | 'tricolour';
export type View = 'orbit' | 'crowd' | 'cinema';
export type Stats = {
  airborne: number;
  active: number;
  width: number;
  height: number;
  top: number;
  gap: number;
  phase: 'ground' | 'flying' | 'holding' | 'landing';
};
/** Simulated telemetry of one picked drone. */
export type DroneInfo = {
  id: number;
  alt: number;
  speed: number;
  battery: number;
  east: number;
  north: number;
  colour: string;
  status: 'On pad' | 'Flying' | 'Holding' | 'Landing';
};

export type Studio = {
  setFormation(f: Formation): void;
  setCount(n: number): void;
  land(): void;
  setEffect(e: Effect): void;
  setColors(a: string, b: string): void;
  setPaths(on: boolean): void;
  /** Drone light level, 1 = normal. */
  setBrightness(v: number): void;
  setAutoOrbit(on: boolean): void;
  setVenue(v: VenueId): void;
  setView(v: View): void;
  clearPick(): void;
  setActive(on: boolean): void;
  resize(): void;
  resetView(): void;
  /** The view as it is now, drawn again in high resolution. */
  picture(): HTMLCanvasElement;
  dispose(): void;
};

type Drone = {
  p: THREE.Vector3;
  off: THREE.Vector3; // how far the drone still is from its target (springs to zero)
  vo: THREE.Vector3; // speed of that offset
  vel: THREE.Vector3; // actual velocity, carried into the next move so changes stay smooth
  base: THREE.Vector3; // formation-local target (before spin / wave), or pad
  pad: THREE.Vector3;
  tag: number; // 1 accent, 2 flickering flame
  rgb?: [number, number, number];
  dim?: number;
  lit: number; // current light level
  litTo: number;
  seed: number;
  air: number; // seconds in the air (for the simulated battery)
  speed: number;
};


function spriteTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.1, 'rgba(255,255,255,0.95)');
  gr.addColorStop(0.24, 'rgba(255,255,255,0.32)');
  gr.addColorStop(0.55, 'rgba(255,255,255,0.06)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A round dot: enlarged stars and lamps would otherwise be little squares. */
function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(16, 16, 9, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

function ringTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.strokeStyle = '#e6c870';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(32, 32, 26, 0, Math.PI * 2);
  g.stroke();
  for (const a of [0, 1, 2, 3]) {
    const r = (a * Math.PI) / 2;
    g.beginPath();
    g.moveTo(32 + Math.cos(r) * 20, 32 + Math.sin(r) * 20);
    g.lineTo(32 + Math.cos(r) * 31, 32 + Math.sin(r) * 31);
    g.stroke();
  }
  return new THREE.CanvasTexture(c);
}

const blend = {
  transparent: true,
  depthWrite: false,
  premultipliedAlpha: true,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

/** A web colour as the light shader wants it: display values, not the linear
    ones three.js stores (those would be darkened twice: orange turns red). */
const ledColour = (hex: string, out = new THREE.Color()) => out.set(hex).convertLinearToSRGB();

function pointsGeo(count: number) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('size', new THREE.BufferAttribute(new Float32Array(count), 1));
  return geo;
}

function makePoints(tex: THREE.Texture, opacity: number, count = MAX) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, scale: { value: 600 }, opacity: { value: opacity } },
    vertexShader: /* glsl */ `
      attribute float size; attribute vec3 color; varying vec3 vColor; uniform float scale;
      void main(){ vColor = color; vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map; uniform float opacity; varying vec3 vColor;
      void main(){ vec4 t = texture2D(map, gl_PointCoord);
        vec3 core = mix(vColor, vec3(1.0), smoothstep(0.55, 1.0, t.a) * 0.7);
        float a = t.a * opacity;
        // colours are display values: turn them into linear light for the bloom pipeline
        gl_FragColor = vec4(pow(core, vec3(2.2)) * pow(a, 1.6), a); }`,
    ...blend,
  });
  const pts = new THREE.Points(pointsGeo(count), mat);
  pts.frustumCulled = false;
  return pts;
}

/** Reflections on water: stretched downwards and shimmering with the ripples. */
function makeMirror(geo: THREE.BufferGeometry) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { scale: { value: 600 }, time: { value: 0 }, opacity: { value: 0.3 } },
    vertexShader: /* glsl */ `
      attribute float size; attribute vec3 color; varying vec3 vColor; varying float vFade;
      uniform float scale; uniform float time;
      void main(){ vColor = color;
        vec3 p = position;
        p.x += sin(time * 1.1 + p.y * 0.35 + p.z * 0.05) * (0.4 + p.y * 0.012);
        vFade = exp(-p.y * 0.006);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = size * 1.5 * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform float time; uniform float opacity; varying vec3 vColor; varying float vFade;
      void main(){ vec2 c = gl_PointCoord - 0.5;
        float a = exp(-(c.x * c.x * 30.0 + c.y * c.y * 3.2));
        a *= 0.6 + 0.4 * sin(time * 4.0 + gl_FragCoord.y * 0.3 + gl_FragCoord.x * 0.05);
        a *= opacity * vFade;
        gl_FragColor = vec4(pow(vColor * a, vec3(2.2)), a); }`,
    ...blend,
  });
  const m = new THREE.Points(geo, mat);
  m.scale.y = -1;
  m.frustumCulled = false;
  return m;
}

function makeSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() },
      glow: { value: new THREE.Color() }, gs: { value: 0.4 },
    },
    vertexShader: /* glsl */ `varying vec3 vDir;
      void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform vec3 top, mid, hor, glow; uniform float gs; varying vec3 vDir;
      void main(){ float h = vDir.y;
        vec3 c = mix(mid, top, smoothstep(0.0, 0.55, h));
        c = mix(hor, c, smoothstep(-0.01, 0.16, h));
        c += glow * gs * exp(-abs(h) * 13.0);
        if (h < 0.0) c = hor * 0.3;
        gl_FragColor = vec4(c, 1.0); }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), mat);
  m.renderOrder = -10;
  m.frustumCulled = false;
  return m;
}

function moonSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const halo = g.createRadialGradient(64, 64, 10, 64, 64, 64);
  halo.addColorStop(0, 'rgba(255,244,224,0.35)');
  halo.addColorStop(1, 'rgba(255,244,224,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, 128, 128);
  const disc = g.createRadialGradient(58, 58, 2, 64, 64, 16);
  disc.addColorStop(0, '#fffaf0');
  disc.addColorStop(1, '#d9d2c0');
  g.fillStyle = disc;
  g.beginPath();
  g.arc(64, 64, 15, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, opacity: 0.7 }));
  s.scale.setScalar(200);
  return s;
}

/** Keeps every pair of drones at least MIN_GAP apart: scale up a little if
    the whole shape is tight (at most 2×), then push apart any pairs still too
    close (overlapping corners in a drawing, for example). */
function spaced(src: FPoint[]): FPoint[] {
  if (src.length < 2) return src;
  let pts = src.map((p) => ({ ...p }));
  const { gap } = measure(pts);
  if (gap < MIN_GAP) {
    // typical neighbour distance decides the scale, not one overlapping pair
    const nn: number[] = pts.map((p, i) => {
      let m = Infinity;
      for (let j = 0; j < pts.length; j++) if (j !== i) m = Math.min(m, (p.x - pts[j].x) ** 2 + (p.y - pts[j].y) ** 2 + (p.z - pts[j].z) ** 2);
      return Math.sqrt(m);
    }).sort((a, b) => a - b);
    const typical = nn[Math.floor(nn.length * 0.5)] || MIN_GAP;
    const k = Math.min(2, Math.max(1, MIN_GAP / Math.max(typical, 0.01)));
    pts = pts.map((p) => ({ ...p, x: p.x * k, y: p.y * k, z: p.z * k }));
  }
  for (let it = 0; it < 40; it++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        let d = Math.hypot(dx, dy, dz);
        if (d >= MIN_GAP) continue;
        if (d < 1e-4) { dx = Math.cos(i + j); dy = Math.sin(i * 3 + j); dz = 0; d = Math.hypot(dx, dy); }
        const push = (MIN_GAP - d) / 2 + 0.01;
        dx /= d; dy /= d; dz /= d;
        a.x -= dx * push; a.y -= dy * push; a.z -= dz * push;
        b.x += dx * push; b.y += dy * push; b.z += dz * push;
        moved = true;
      }
    if (!moved) break;
  }
  return pts;
}

export function createStudio(
  canvas: HTMLCanvasElement,
  onStats: (s: Stats) => void,
  onPick: (d: DroneInfo | null) => void = () => {},
): Studio {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(small ? 1.5 : 2, window.devicePixelRatio || 1));
  renderer.setClearColor(0x02030a, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x05070d, 160, 420);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 9000);

  /* post: bloom makes the lights glow like a camera sees them at night */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.22, 0.5);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* sky, moon, stars */
  const sky = makeSky();
  scene.add(sky);
  const moon = moonSprite();
  const moonDir = new THREE.Vector3(-0.62, 0.32, -0.72).normalize();
  scene.add(moon);
  const stars = (() => {
    const n = 1400, a = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.asin(Math.random()) * 0.95 + 0.03;
      const r = 4200;
      a[i * 3] = Math.cos(th) * Math.cos(ph) * r;
      a[i * 3 + 1] = Math.sin(ph) * r;
      a[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * r;
      const b = 0.25 + Math.random() ** 3 * 0.75;
      c.set([b * 0.85, b * 0.9, b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const s = new THREE.Points(g, new THREE.PointsMaterial({ vertexColors: true, size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false, depthWrite: false }));
    s.frustumCulled = false;
    return s;
  })();
  scene.add(stars);

  /* ground (water or grass) and the survey grid for the studio look */
  const groundMat = new THREE.MeshBasicMaterial({ color: 0x04060b, transparent: true, opacity: 0.86, depthWrite: false });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.renderOrder = 1;
  scene.add(ground);
  const grid = new THREE.GridHelper(1600, 160, 0xc9a84c, 0xc9a84c);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.07;
  grid.position.y = 0.02;
  grid.renderOrder = 2;
  scene.add(grid);

  /* launch pads: 25 per row, 3 m apart, in front of the formation */
  const drones: Drone[] = [];
  const padGeo = new THREE.BufferGeometry();
  {
    const a = new Float32Array(MAX * 3);
    for (let i = 0; i < MAX; i++) {
      const c = i % 25, r = Math.floor(i / 25);
      const pad = new THREE.Vector3((c - 12) * 3, 0.15, 18 + r * 3);
      a.set([pad.x, 0.05, pad.z], i * 3);
      drones.push({ p: pad.clone(), off: new THREE.Vector3(), vo: new THREE.Vector3(), vel: new THREE.Vector3(), base: pad.clone(), pad, tag: 0, lit: 0.12, litTo: 0.12, seed: Math.random(), air: 0, speed: 0 });
    }
    padGeo.setAttribute('position', new THREE.BufferAttribute(a, 3));
    scene.add(new THREE.Points(padGeo, new THREE.PointsMaterial({ color: 0xc9a84c, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.3 })));
  }

  /* audience: silhouettes and a few phone screens, placed where the crowd view stands */
  const crowd = new THREE.Group();
  {
    const N = 380;
    const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.24, 0.72, 3, 6), new THREE.MeshBasicMaterial({ color: 0x010206 }), N);
    const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0x010206 }), N);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    const phones: number[] = [], pc: number[] = [];
    for (let i = 0; i < N; i++) {
      const z = -2.5 - Math.random() ** 1.4 * 95;
      const half = 30 + -z * 0.7;
      const x = (Math.random() * 2 - 1) * half;
      const h = 1.5 + Math.random() * 0.38;
      s.setScalar(h / 1.75);
      m.compose(new THREE.Vector3(x, 0.6 * (h / 1.75), z), q, s);
      body.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x, h - 0.08, z), q, s);
      head.setMatrixAt(i, m);
      if (Math.random() < 0.12) {
        const up = Math.random() < 0.4 ? 0.55 : 0.05;
        phones.push(x + 0.25, h + up, z);
        pc.push(...(Math.random() < 0.5 ? [0.85, 0.92, 1] : [1, 0.95, 0.85]));
      }
    }
    crowd.add(body, head);
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(phones, 3));
    pg.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
    crowd.add(new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false })));
    crowd.traverse((o) => { o.frustumCulled = false; });
  }
  scene.add(crowd);

  /* drones, their light trails, and their reflection */
  const tex = spriteTexture();
  const lights = makePoints(tex, 1);
  lights.renderOrder = 5;
  scene.add(lights);
  const trails = makePoints(tex, 1, MAX * TRAIL);
  trails.renderOrder = 4;
  scene.add(trails);
  const mirror = makeMirror(lights.geometry);
  mirror.renderOrder = 0;
  scene.add(mirror);
  const hist = new Float32Array(MAX * TRAIL * 3);
  let histHead = 0, histAt = 0;

  /* flight-path lines */
  const pathGeo = new THREE.BufferGeometry();
  pathGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 6), 3));
  pathGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX * 6), 3));
  const paths = new THREE.LineSegments(
    pathGeo,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  paths.frustumCulled = false;
  paths.visible = false;
  scene.add(paths);

  /* the picked drone's marker */
  const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTexture(), transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false }));
  marker.scale.setScalar(0.06);
  marker.renderOrder = 20;
  marker.visible = false;
  scene.add(marker);

  /* venue */
  let venue: Venue = buildVenue('studio');
  function switchVenue(v: Venue) {
    if (v !== venue) {
      scene.remove(venue.group);
      venue.group.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      venue = v;
      scene.add(v.group);
    }
    const u = (sky.material as THREE.ShaderMaterial).uniforms;
    u.top.value.set(v.sky.top); u.mid.value.set(v.sky.mid); u.hor.value.set(v.sky.horizon); u.glow.value.set(v.sky.glow); u.gs.value = v.sky.glowStrength;
    (scene.fog as THREE.Fog).color.set(v.sky.horizon).multiplyScalar(0.3);
    groundMat.color.set(v.ground);
    groundMat.opacity = v.water ? 0.86 : 1;
    mirror.visible = v.water;
    grid.visible = v.grid;
    crowd.visible = v.crowd;
  }
  scene.add(venue.group);
  switchVenue(venue);

  /* state */
  let active = 0; // drones in the formation
  let formation: Formation | null = null;
  let fpts: FPoint[] = [];
  let center = new THREE.Vector3(0, BASE_ALT + 15, 0);
  let spin = 0, roll = 0, sway = false, wave = false;
  let moveT0 = 0, vmax = 10, moving = false, phase: Stats['phase'] = 'ground';
  let effect: Effect = 'brand';
  const colA = ledColour('#c9a84c'), colB = ledColour('#ffffff');
  let showPaths = false, autoOrbit = true, running = true, bright = 1;
  let size = { w: 40, h: 25, gap: 0 };
  let view: View = 'orbit';
  let picked = -1;
  let audienceZ = 220;

  /* camera rig */
  const cam = { yaw: 0.35, pitch: 0.16, dist: 140, distTo: 140, target: new THREE.Vector3(0, 40, 0), targetTo: new THREE.Vector3(0, 40, 0) };
  let userYaw = 0, userPitch = 0;
  let dragging = false, lastX = 0, lastY = 0, downX = 0, downY = 0, idleSince = 0;

  const clock = new THREE.Clock();
  let t = 0;

  /** Frames the show. With grow = true (every shape change) the camera keeps where it is and
      only backs away, slowly, if the new shape would not fit; it never jumps. It comes closer
      only for a longer message, whose letters would be too small to read from far off. */
  function fitCamera(grow = false) {
    // with the camera's aim kept still, a shape higher or lower than before needs room on that side
    const top = center.y + size.h / 2, bottom = center.y - size.h / 2;
    const reachH = grow ? 2 * Math.max(top - cam.targetTo.y, cam.targetTo.y - bottom) : size.h;
    const w = Math.max(size.w, 30), h = Math.max(reachH, 20);
    const aspect = Math.max(0.4, canvas.clientWidth / Math.max(1, canvas.clientHeight));
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // a shape change only backs the camera away if the shape would really leave the frame
    const need = grow
      ? Math.max((h * 0.68) / tan, (w * 0.62) / (tan * aspect)) + 12
      : Math.max((h * 0.82) / tan, (w * 0.62) / (tan * aspect)) + 14;
    if (grow && need <= cam.distTo && !(formation?.near && need < cam.distTo * 0.8)) return;
    cam.distTo = need;
    // big formations sit further away: keep the fog behind them
    const fog = scene.fog as THREE.Fog;
    fog.near = Math.max(160, cam.distTo * 1.15);
    fog.far = Math.max(420, cam.distTo * 3);
    if (!grow) cam.targetTo.set(0, phase === 'ground' || phase === 'landing' ? 12 : center.y - 2, 0);
    // the audience stands far enough back to take in the whole formation
    audienceZ = Math.max(200, cam.distTo * 1.08);
    crowd.position.z = audienceZ;
  }

  function targetOf(d: Drone, out: THREE.Vector3) {
    if (d.base === d.pad) return out.copy(d.pad);
    out.copy(d.base);
    if (wave) {
      out.z += Math.sin(out.x * 0.18 - t * 2.2) * 2.4;
      out.y += Math.sin(out.x * 0.12 - t * 1.6) * 0.8;
    }
    if (roll) {
      const a = t * roll, c = Math.cos(a), s = Math.sin(a);
      const x = out.x * c - out.y * s, y = out.x * s + out.y * c;
      out.x = x; out.y = y;
    }
    const yawA = spin ? t * spin : sway ? Math.sin(t * 0.32) * 0.3 : 0;
    if (yawA) {
      const c = Math.cos(yawA), s = Math.sin(yawA);
      const x = out.x * c - out.z * s, z = out.x * s + out.z * c;
      out.x = x; out.z = z;
    }
    return out.add(center);
  }

  /** Gives each active drone a target point: farthest-first nearest pick, then swap pairs to shorten the total. */
  function assign(targets: THREE.Vector3[], ids: number[]) {
    const n = ids.length;
    const order = [...ids].sort((i, j) => drones[j].p.distanceToSquared(center) - drones[i].p.distanceToSquared(center));
    const free = targets.map((_, i) => i);
    const pick = new Map<number, number>();
    for (const id of order) {
      let best = 0, bd = Infinity;
      for (let k = 0; k < free.length; k++) {
        const d = drones[id].p.distanceToSquared(targets[free[k]]);
        if (d < bd) { bd = d; best = k; }
      }
      pick.set(id, free[best]);
      free.splice(best, 1);
    }
    // pair swaps
    for (let it = 0; it < n * 60; it++) {
      const a = ids[(Math.random() * n) | 0], b = ids[(Math.random() * n) | 0];
      if (a === b) continue;
      const ta = targets[pick.get(a)!], tb = targets[pick.get(b)!];
      const pa = drones[a].p, pb = drones[b].p;
      if (pa.distanceToSquared(tb) + pb.distanceToSquared(ta) < pa.distanceToSquared(ta) + pb.distanceToSquared(tb)) {
        const x = pick.get(a)!; pick.set(a, pick.get(b)!); pick.set(b, x);
      }
    }
    return pick;
  }

  /** Starts a move. Each drone keeps its current velocity and springs towards its new target,
      so changing the shape mid-flight bends the paths smoothly instead of stopping and restarting. */
  function startMove(maxDist: number) {
    const v = new THREE.Vector3();
    for (const d of drones) {
      targetOf(d, v);
      d.off.copy(d.p).sub(v);
      d.vo.copy(d.vel);
    }
    moveT0 = t;
    moving = true;
    // top speed set so the farthest drone takes about four seconds
    vmax = Math.min(45, Math.max(6, maxDist / 3.4));
  }

  function apply() {
    if (!formation || active === 0) return;
    fpts = spaced(formation.pts.slice(0, active));
    const m = measure(fpts);
    size = { w: m.w, h: m.h, gap: m.gap };
    spin = formation.spin ?? 0;
    roll = formation.roll ?? 0;
    sway = !!formation.sway;
    wave = !!formation.wave;
    // once flying, new shapes take the place of the old one (same middle height, kept off the ground),
    // so the view does not have to move; the first take-off sets the height
    const midY = phase === 'ground' || !framed ? BASE_ALT + m.h / 2 : Math.max(BASE_ALT + m.h / 2, cam.targetTo.y + 2);
    center = new THREE.Vector3(0, midY, 0);
    const targets = fpts.map((p) => new THREE.Vector3(p.x, p.y, p.z).add(center));
    const ids = Array.from({ length: fpts.length }, (_, i) => i);
    const pick = assign(targets, ids);
    let maxDist = 0;
    for (let i = 0; i < MAX; i++) {
      const d = drones[i];
      if (i < fpts.length) {
        const k = pick.get(i)!;
        d.base = new THREE.Vector3(fpts[k].x, fpts[k].y, fpts[k].z);
        d.tag = fpts[k].tag ?? 0;
        d.rgb = fpts[k].rgb;
        d.dim = fpts[k].dim;
        d.litTo = 1;
      } else {
        d.base = d.pad;
        d.litTo = 0.12;
      }
      maxDist = Math.max(maxDist, d.p.distanceTo(targetOf(d, new THREE.Vector3())));
    }
    const first = phase === 'ground';
    phase = 'flying';
    startMove(maxDist);
    // the first take-off frames the show; after that the camera stays put
    if (first && !framed) { framed = true; fitCamera(); } else fitCamera(true);
  }

  /* colours */
  const tmpC = new THREE.Color();
  const padGold = ledColour('#c9a84c'), accent = ledColour('#f5a50a'), softWhite = ledColour('#eef3ff');
  // The flag's green and navy are lifted: as printed (#138808, #000080) they vanish against the night.
  const white = new THREE.Color('#ffffff');
  const saffron = new THREE.Color().setRGB(1, 0.67, 0.18), green = new THREE.Color().setRGB(0.08, 0.72, 0.16), navy = new THREE.Color().setRGB(0.16, 0.32, 1);
  const flameHi = ledColour('#ffd24a');
  function colourOf(d: Drone, local: THREE.Vector3, out: THREE.Color) {
    const nx = size.w ? (local.x / size.w + 0.5) : 0.5;
    const ny = size.h ? (local.y / size.h + 0.5) : 0.5;
    switch (effect) {
      case 'brand': { // the formation's own colours (logo colours, gold accents)
        if (d.rgb) out.setRGB(d.rgb[0], d.rgb[1], d.rgb[2]);
        else if (d.tag) out.copy(accent);
        else out.copy(softWhite);
        if (d.tag === 2) {
          // a flame: flickers and dances towards yellow
          const f = Math.sin(t * 11 + d.seed * 40) * Math.sin(t * 6.7 + d.seed * 13);
          out.lerp(flameHi, 0.35 + 0.35 * f).multiplyScalar(0.8 + 0.25 * f);
        }
        return out;
      }
      case 'solid':
        return out.copy(colA);
      case 'gradient':
        return out.copy(colA).lerp(colB, Math.min(1, Math.max(0, nx)));
      case 'rainbow':
        return out.setHSL(((nx * 0.9 + t * 0.12) % 1 + 1) % 1, 1, 0.58).convertLinearToSRGB();
      case 'sparkle': {
        out.copy(colA);
        const f = Math.sin(t * (2 + d.seed * 3) + d.seed * 50);
        if (f > 0.93) out.lerp(white, (f - 0.93) / 0.07);
        return out;
      }
      case 'tricolour': {
        if (formation?.chakra && Math.hypot(local.x, local.y) < formation.chakra + 0.5) return out.copy(navy);
        return ny > 0.66 ? out.copy(saffron) : ny > 0.33 ? out.copy(white) : out.copy(green);
      }
    }
    return out;
  }

  /* picking a drone */
  const proj = new THREE.Vector3();
  function pickAt(cx: number, cy: number) {
    const r = canvas.getBoundingClientRect();
    let best = -1, bd = 22 * 22;
    for (let i = 0; i < MAX; i++) {
      const d = drones[i];
      if (d.p.y < 1 || d.lit < 0.5) continue;
      proj.copy(d.p).project(camera);
      if (proj.z > 1) continue;
      const sx = r.left + ((proj.x + 1) / 2) * r.width, sy = r.top + ((1 - proj.y) / 2) * r.height;
      const dd = (sx - cx) ** 2 + (sy - cy) ** 2;
      if (dd < bd) { bd = dd; best = i; }
    }
    picked = best;
    if (best < 0) onPick(null);
    else { infoAt = -1; }
  }

  /* pointer orbit */
  const onDown = (e: PointerEvent) => {
    dragging = true; lastX = downX = e.clientX; lastY = downY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    userYaw -= (e.clientX - lastX) * 0.006;
    userPitch = Math.min(0.9, Math.max(-0.12, userPitch + (e.clientY - lastY) * 0.004));
    lastX = e.clientX; lastY = e.clientY;
    idleSince = t;
  };
  const onUp = (e: PointerEvent) => {
    if (dragging && Math.hypot(e.clientX - downX, e.clientY - downY) < 6) pickAt(e.clientX, e.clientY);
    dragging = false; idleSince = t;
  };
  const onCancel = () => { dragging = false; idleSince = t; };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onCancel);

  /* frame */
  const pos = lights.geometry.getAttribute('position') as THREE.BufferAttribute;
  const col = lights.geometry.getAttribute('color') as THREE.BufferAttribute;
  const siz = lights.geometry.getAttribute('size') as THREE.BufferAttribute;
  const tp = trails.geometry.getAttribute('position') as THREE.BufferAttribute;
  const tc = trails.geometry.getAttribute('color') as THREE.BufferAttribute;
  const ts = trails.geometry.getAttribute('size') as THREE.BufferAttribute;
  const pp = pathGeo.getAttribute('position') as THREE.BufferAttribute;
  const pc = pathGeo.getAttribute('color') as THREE.BufferAttribute;
  const tgt = new THREE.Vector3(), local = new THREE.Vector3(), prev = new THREE.Vector3(), look = new THREE.Vector3();
  const pickedCol = new THREE.Color();
  let lightScale = 600;
  let statsAt = 0, infoAt = 0, raf = 0, trailK = 0, framed = false;

  function scaleLights(sc: number) {
    for (const o of [lights, trails, mirror]) (o.material as THREE.ShaderMaterial).uniforms.scale.value = sc;
  }

  function frame() {
    raf = 0;
    const dt = Math.min(0.05, clock.getDelta());
    t += dt;
    const W = 1.5; // spring stiffness: critically damped, so no overshoot
    let maxOff = 0;
    let airborne = 0;
    const sample = t - histAt > 1 / 40;
    // trails belong to transitions: once a formation has formed they fade out, so a turning shape stays crisp
    trailK = moving ? Math.min(1, trailK + dt * 4) : Math.max(0, trailK - dt * 1.8);
    if (sample) { histAt = t; histHead = (histHead + 1) % TRAIL; }
    for (let i = 0; i < MAX; i++) {
      const d = drones[i];
      prev.copy(d.p);
      targetOf(d, tgt);
      if (moving) {
        // spring the remaining offset to zero, with a speed limit like a real drone
        d.vo.x += (-W * W * d.off.x - 2 * W * d.vo.x) * dt;
        d.vo.y += (-W * W * d.off.y - 2 * W * d.vo.y) * dt;
        d.vo.z += (-W * W * d.off.z - 2 * W * d.vo.z) * dt;
        const sp = d.vo.length();
        if (sp > vmax) d.vo.multiplyScalar(vmax / sp);
        d.off.addScaledVector(d.vo, dt);
        maxOff = Math.max(maxOff, d.off.length());
        d.p.copy(tgt).add(d.off);
      } else d.p.copy(tgt);
      d.vel.copy(d.p).sub(prev).divideScalar(Math.max(dt, 1e-3));
      d.speed += (prev.distanceTo(d.p) / Math.max(dt, 1e-3) - d.speed) * Math.min(1, dt * 4);
      d.lit += (d.litTo - d.lit) * Math.min(1, dt * (d.litTo > d.lit ? 1.6 : 2.5));
      if (d.p.y > 1) { airborne++; d.air += dt; }
      local.copy(d.p).sub(center);
      if (d.base !== d.pad) { colourOf(d, d.base, tmpC); if (d.dim !== undefined) tmpC.multiplyScalar(d.dim); }
      else tmpC.copy(padGold);
      const k = d.lit * bright;
      col.setXYZ(i, tmpC.r * k, tmpC.g * k, tmpC.b * k);
      pos.setXYZ(i, d.p.x, d.p.y, d.p.z);
      siz.setX(i, d.base === d.pad && d.p.y < 1 ? 2.2 : i === picked ? 5.2 : 3.1);
      if (i === picked) pickedCol.copy(tmpC);
      // light trail: recent positions, fading; they vanish when the drone holds still
      const h0 = (i * TRAIL + histHead) * 3;
      if (sample) { hist[h0] = d.p.x; hist[h0 + 1] = d.p.y; hist[h0 + 2] = d.p.z; }
      for (let j = 1; j < TRAIL; j++) {
        const slot = (i * TRAIL + ((histHead - j + TRAIL) % TRAIL)) * 3;
        const o = i * TRAIL + j;
        const hx = hist[slot], hy = hist[slot + 1], hz = hist[slot + 2];
        const away = Math.hypot(hx - d.p.x, hy - d.p.y, hz - d.p.z);
        const f = 1 - j / TRAIL;
        const m = d.p.y > 1.5 && hy > 1 ? Math.min(1, away / 2.5) : 0;
        const a = f * f * 0.55 * m * k * trailK;
        tp.setXYZ(o, hx, hy, hz);
        tc.setXYZ(o, tmpC.r * a, tmpC.g * a, tmpC.b * a);
        ts.setX(o, a > 0.004 ? 1.2 + 2.6 * f : 0);
      }
      // path: from here to the target
      const show = showPaths && moving && d.base !== d.pad;
      pp.setXYZ(i * 2, d.p.x, d.p.y, d.p.z);
      pp.setXYZ(i * 2 + 1, show ? tgt.x : d.p.x, show ? tgt.y : d.p.y, show ? tgt.z : d.p.z);
      pc.setXYZ(i * 2, tmpC.r * 0.9, tmpC.g * 0.9, tmpC.b * 0.9);
      pc.setXYZ(i * 2 + 1, 0.05, 0.05, 0.08);
    }
    pos.needsUpdate = col.needsUpdate = siz.needsUpdate = true;
    tp.needsUpdate = tc.needsUpdate = ts.needsUpdate = true;
    pp.needsUpdate = pc.needsUpdate = true;
    paths.visible = showPaths;

    if (moving && maxOff < 0.05 && t - moveT0 > 0.5) {
      moving = false;
      for (const d of drones) { d.off.set(0, 0, 0); d.vo.set(0, 0, 0); }
      if (phase === 'flying') phase = 'holding';
      if (phase === 'landing') phase = 'ground';
    }

    // camera
    const idle = !dragging && t - idleSince > 4;
    if (autoOrbit && idle) cam.yaw += dt * 0.07;
    if (idle) { userPitch *= 1 - dt * 0.3; }
    cam.dist += (cam.distTo - cam.dist) * Math.min(1, dt * 1.6);
    cam.target.lerp(cam.targetTo, Math.min(1, dt * 1.6));
    if (view === 'crowd') {
      // standing in the audience, looking up at the show
      const sideways = Math.max(-0.6, Math.min(0.6, userYaw));
      camera.position.set(Math.sin(sideways) * audienceZ * 0.35, venue.eye, audienceZ + 1);
      look.set(0, Math.max(cam.target.y, 18) + userPitch * 40, 0);
      camera.lookAt(look);
    } else {
      let yaw = Math.sin(cam.yaw) * 0.55 + userYaw;
      let pitch = Math.min(1.1, Math.max(-0.05, cam.pitch + userPitch));
      let dist = cam.dist;
      if (view === 'cinema') {
        // a slow crane-and-dolly move around the show
        yaw = Math.sin(t * 0.045) * 1.05 + userYaw;
        pitch = 0.04 + 0.26 * (0.5 + 0.5 * Math.sin(t * 0.063)) + userPitch;
        dist = cam.dist * (0.78 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.081)));
      }
      camera.position.set(
        cam.target.x + Math.sin(yaw) * Math.cos(pitch) * dist,
        Math.max(2, cam.target.y + Math.sin(pitch) * dist - cam.target.y * 0.55),
        cam.target.z + Math.cos(yaw) * Math.cos(pitch) * dist,
      );
      camera.lookAt(cam.target);
    }
    sky.position.copy(camera.position);
    stars.position.copy(camera.position);
    moon.position.copy(camera.position).addScaledVector(moonDir, 3800);
    // lights grow a little with the camera distance so big formations stay bright
    const camDist = camera.position.distanceTo(center);
    const grow = Math.pow(Math.max(1, camDist / 150), 0.6);
    lightScale = Math.max(460, canvas.clientHeight * 1.1) * grow;
    scaleLights(lightScale);
    (mirror.material as THREE.ShaderMaterial).uniforms.time.value = t;
    venue.update(t);

    // picked drone: marker and telemetry
    marker.visible = picked >= 0;
    if (picked >= 0) {
      const d = drones[picked];
      marker.position.copy(d.p);
      marker.material.rotation = t * 0.8;
      if (d.p.y < 1 && d.base === d.pad && phase === 'ground') { picked = -1; onPick(null); }
      else if (t - infoAt > 0.25) {
        infoAt = t;
        onPick({
          id: picked + 1,
          alt: d.p.y,
          speed: d.speed,
          battery: Math.max(18, Math.min(100, 99 - d.seed * 5 - (d.air / 60) * 5.5)),
          east: d.p.x,
          north: -d.p.z,
          colour: `#${pickedCol.getHexString(THREE.LinearSRGBColorSpace)}`,
          status: phase === 'landing' ? 'Landing' : d.speed > 0.6 ? 'Flying' : 'Holding',
        });
      }
    }

    composer.render();

    if (t - statsAt > 0.25) {
      statsAt = t;
      onStats({
        airborne,
        active,
        width: phase === 'ground' ? 0 : size.w,
        height: phase === 'ground' ? 0 : size.h,
        top: phase === 'ground' ? 0 : center.y + size.h / 2,
        gap: phase === 'ground' ? 0 : size.gap,
        phase,
      });
    }
    if (running) raf = requestAnimationFrame(frame);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fitCamera();
    cam.dist = cam.distTo;
  }
  resize();
  cam.dist = cam.distTo;
  raf = requestAnimationFrame(frame);

  return {
    setFormation(f) { formation = f; active = Math.min(MAX, f.pts.length); apply(); },
    setCount(n) { active = Math.max(0, Math.min(MAX, n)); apply(); },
    land() {
      let maxDist = 0;
      for (const d of drones) { d.base = d.pad; d.litTo = 0.12; maxDist = Math.max(maxDist, d.p.distanceTo(d.pad)); }
      spin = 0; roll = 0; sway = false; wave = false;
      phase = 'landing';
      startMove(maxDist);
      size = { w: 40, h: 25, gap: 0 };
    },
    setEffect(e) { effect = e; },
    setColors(a, b) { ledColour(a, colA); ledColour(b, colB); },
    setPaths(on) { showPaths = on; },
    setBrightness(v) { bright = Math.max(0.05, Math.min(2, v)); },
    setAutoOrbit(on) { autoOrbit = on; },
    setVenue(v) { switchVenue(buildVenue(v)); },
    setView(v) { view = v; userYaw = 0; userPitch = 0; idleSince = t; },
    clearPick() { picked = -1; onPick(null); },
    setActive(on) {
      if (on === running) return;
      running = on;
      if (on) { clock.getDelta(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
    },
    resize,
    picture() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const usual = renderer.getPixelRatio();
      const long = Math.min(small ? 2560 : 3840, renderer.capabilities.maxTextureSize);
      const sharp = Math.max(usual, long / Math.max(w, h));
      const out = document.createElement('canvas');
      const wasMarked = marker.visible;
      const dot = dotTexture();
      const square: THREE.PointsMaterial[] = [];
      scene.traverse((o) => {
        const m = (o as THREE.Points).material;
        if (m instanceof THREE.PointsMaterial && !m.map && !square.includes(m)) square.push(m);
      });
      const round = (map: THREE.Texture | null) => square.forEach((m) => { m.map = map; m.needsUpdate = true; });
      // the small glow picture is made from the big one: averaged, so no light is missed
      const average = (on: boolean) => [composer.renderTarget1, composer.renderTarget2].forEach((target) => {
        target.dispose(); // made anew with the new settings
        target.texture.generateMipmaps = on;
        target.texture.minFilter = on ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
      });
      try {
        average(true);
        round(dot);
        renderer.setPixelRatio(sharp);
        composer.setPixelRatio(sharp);
        // the glow is made at its usual size and enlarged, so it looks the same as on screen
        bloom.setSize(w * usual, h * usual);
        scaleLights((lightScale * sharp) / usual);
        marker.visible = false;
        composer.render();
        out.width = canvas.width;
        out.height = canvas.height;
        out.getContext('2d')!.drawImage(canvas, 0, 0); // before the browser clears the frame
      } finally {
        average(false);
        round(null);
        dot.dispose();
        renderer.setPixelRatio(usual);
        composer.setPixelRatio(usual);
        scaleLights(lightScale);
        marker.visible = wasMarked;
        composer.render();
      }
      return out;
    },
    resetView() { userYaw = 0; userPitch = 0; cam.yaw = 0.35; idleSince = t; },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onCancel);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      tex.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
