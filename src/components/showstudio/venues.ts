/* Night-time venues for the show studio: what stands behind and around the
   drones. Everything is built from simple shapes at start-up (no image files),
   kept dark the way a venue looks during a show, with its own warm and cool
   lights. The audience stands on +z, so backdrops sit far out on -z. */
import * as THREE from 'three';

export type VenueId = 'city' | 'wedding' | 'stadium' | 'temple' | 'studio';
export const VENUES: { id: VenueId; label: string }[] = [
  { id: 'city', label: 'City riverfront' },
  { id: 'wedding', label: 'Wedding lawn' },
  { id: 'stadium', label: 'Stadium' },
  { id: 'temple', label: 'Temple ghats' },
  { id: 'studio', label: 'Studio grid' },
];

export type Sky = { top: string; mid: string; horizon: string; glow: string; glowStrength: number };
export type Venue = {
  group: THREE.Group;
  sky: Sky;
  ground: number; // ground colour
  water: boolean; // lights reflect in water
  grid: boolean; // the gold survey grid
  crowd: boolean; // audience silhouettes in front
  eye: number; // camera height for the crowd's-eye view (m)
  update(t: number): void;
};

/* ── helpers ─────────────────────────────────────────────── */

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let glowTex: THREE.Texture | null = null;
function glow() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.6)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 32, 32);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}

/** Little glowing lamps (world-size sprites), one colour each. */
function lamps(pos: number[], cols: number[], size: number, opacity = 1) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const m = new THREE.PointsMaterial({
    size, map: glow(), vertexColors: true, transparent: true, opacity, depthWrite: false,
    blending: THREE.AdditiveBlending, fog: false, sizeAttenuation: true,
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}

const dark = (hex: number) => new THREE.MeshBasicMaterial({ color: hex, fog: false });
const rgb = (hex: string, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };

/** Colours a mesh from bottom to top (uplit buildings and temples). */
function uplit(geo: THREE.BufferGeometry, y0: number, y1: number, bottom: string, top: string) {
  const p = geo.getAttribute('position');
  const a = new THREE.Color(bottom), b = new THREE.Color(top), c = new THREE.Color();
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const u = Math.min(1, Math.max(0, (p.getY(i) - y0) / (y1 - y0)));
    c.copy(a).lerp(b, Math.pow(u, 0.7));
    out.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return geo;
}

/** A soft copy of the venue upside down in the water. */
function reflection(src: THREE.Group, opacity: number) {
  const r = src.clone(true);
  r.scale.y = -1;
  r.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.material) return;
    const mat = (m.material as THREE.Material).clone();
    mat.transparent = true;
    mat.opacity = (mat.opacity ?? 1) * opacity;
    mat.depthWrite = false;
    m.material = mat;
  });
  return r;
}

/** Lit windows for city towers. */
function windowTexture(r: () => number) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#04060b';
  g.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 8; x++) {
      const v = r();
      if (v > 0.24) continue;
      g.fillStyle = v < 0.05 ? '#9cc8ff' : v < 0.15 ? '#ffcf7a' : '#6b5a3c';
      g.globalAlpha = 0.35 + r() * 0.6;
      g.fillRect(x * 16 + 4, y * 8 + 2, 9, 4);
    }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  return t;
}

function tree(x: number, z: number, h: number, mat: THREE.Material) {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.SphereGeometry(h * 0.32, 7, 5), mat);
  crown.position.y = h * 0.62;
  crown.scale.y = 1.2;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.04, h * 0.06, h * 0.45, 5), mat);
  trunk.position.y = h * 0.22;
  g.add(crown, trunk);
  g.position.set(x, 0, z);
  return g;
}

/* ── venues ──────────────────────────────────────────────── */

function city(): Venue {
  const r = rng(7);
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ map: windowTexture(r), color: 0xc8c8c8, fog: false });
  const red: number[] = [];
  for (let i = 0; i < 190; i++) {
    const a = (r() * 2 - 1) * 1.8;
    const rad = 880 + r() * 520;
    const hmax = 40 + 170 * Math.exp(-((a * 1.5) ** 2));
    const h = 18 + r() * hmax, w = 26 + r() * 46, d = 24 + r() * 40;
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * (w / 18) + r(), uv.getY(k) * (h / 14));
    const b = new THREE.Mesh(geo, mat);
    b.position.set(Math.sin(a) * rad, h / 2, -Math.cos(a) * rad);
    b.rotation.y = -a;
    g.add(b);
    if (h > 120) red.push(b.position.x, h + 2, b.position.z);
  }
  // aviation lights on the tallest towers
  const beacons = lamps(red, red.flatMap(() => rgb('#ff2a1a')), 9);
  g.add(beacons);
  // a lit bridge across the river and street lights on the far bank
  const bp: number[] = [], bc: number[] = [];
  for (let x = -760; x <= 760; x += 7) {
    bp.push(x, 10 + 7 * Math.cos((x / 760) * Math.PI * 0.5), -360);
    bc.push(...(Math.round(x / 7) % 2 ? rgb('#ffcc88') : rgb('#bcd8ff', 0.8)));
  }
  for (const px of [-250, 250])
    for (let y = 14; y < 70; y += 3.5) { bp.push(px, y, -360); bc.push(...rgb('#e8f0ff', 0.7)); }
  for (let x = -1500; x <= 1500; x += 14) { bp.push(x, 4, -760 - Math.abs(x) * 0.15); bc.push(...rgb('#ffb45a', 0.75)); }
  g.add(lamps(bp, bc, 4.5));
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1520, 2.2, 10), dark(0x05070c));
  deck.position.set(0, 8, -360);
  g.add(deck);
  for (const px of [-250, 250]) {
    const py = new THREE.Mesh(new THREE.BoxGeometry(5, 72, 5), dark(0x06080e));
    py.position.set(px, 36, -360);
    g.add(py);
  }
  g.add(reflection(g, 0.28));
  return {
    group: g,
    sky: { top: '#01030a', mid: '#060d22', horizon: '#1d1628', glow: '#5a3216', glowStrength: 0.55 },
    ground: 0x03050a,
    water: true,
    grid: false,
    crowd: true,
    eye: 1.5,
    update(t) { (beacons.material as THREE.PointsMaterial).opacity = Math.sin(t * 3) > 0.55 ? 1 : 0.12; },
  };
}

function wedding(): Venue {
  const r = rng(11);
  const g = new THREE.Group();
  const leaf = dark(0x020403);
  const fp: number[] = [], fc: number[] = [];
  for (let i = 0; i < 70; i++) {
    const a = (r() * 2 - 1) * 2.0;
    const rad = 260 + r() * 260;
    const h = 14 + r() * 16;
    const x = Math.sin(a) * rad, z = -Math.cos(a) * rad;
    g.add(tree(x, z, h, leaf));
    // fairy lights wrapped on some trees
    if (r() < 0.55)
      for (let k = 0; k < 34; k++) {
        const th = r() * Math.PI * 2, yy = h * (0.3 + r() * 0.62);
        const rr = h * 0.33 * Math.sin(Math.PI * ((yy / h - 0.3) / 0.65)) + 0.6;
        fp.push(x + Math.cos(th) * rr, yy, z + Math.sin(th) * rr);
        fc.push(...rgb(r() < 0.85 ? '#ffd08a' : '#ffe9c4', 0.9));
      }
  }
  // pavilions, lit from inside
  for (const [x, z, s] of [[-120, -190, 0.85], [0, -215, 1.15], [120, -190, 0.85]]) {
    const rad = 16 * s, wallH = 7 * s;
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, wallH, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0x8a6232, fog: false, side: THREE.DoubleSide }));
    wall.position.set(x, wallH / 2, z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(rad * 1.2, 10 * s, 6), dark(0x3b2a18));
    roof.position.set(x, wallH + 5 * s, z);
    g.add(wall, roof);
    for (let k = 0; k <= 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      fp.push(x + Math.cos(a) * rad * 1.2, wallH, z + Math.sin(a) * rad * 1.2);
      fc.push(...rgb('#ffcf80'));
    }
  }
  // string lights over the lawn
  for (const z of [-95, -130, -160])
    for (let x0 = -220; x0 < 220; x0 += 44)
      for (let k = 0; k <= 22; k++) {
        const u = k / 22;
        fp.push(x0 + u * 44, 8 - Math.sin(Math.PI * u) * 2.6, z);
        fc.push(...rgb(k % 3 ? '#ffd48a' : '#ffb36b'));
      }
  g.add(lamps(fp, fc, 1.6));
  return {
    group: g,
    sky: { top: '#010208', mid: '#070a1b', horizon: '#141019', glow: '#3a2614', glowStrength: 0.32 },
    ground: 0x030604,
    water: false,
    grid: false,
    crowd: true,
    eye: 1.5,
    update() {},
  };
}

function stadium(): Venue {
  const r = rng(5);
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(340, 235, 58, 96, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x07090f, side: THREE.BackSide, fog: false }),
  );
  bowl.position.y = 29;
  bowl.scale.z = 0.86;
  g.add(bowl);
  // the crowd in the stands: faint seats and phone lights
  const sp: number[] = [], sc: number[] = [];
  for (let i = 0; i < 5200; i++) {
    const a = r() * Math.PI * 2, u = r();
    const rad = 236 + u * 102;
    sp.push(Math.cos(a) * rad, 1 + u * 56, Math.sin(a) * rad * 0.86);
    const phone = r() < 0.12;
    sc.push(...(phone ? rgb(r() < 0.5 ? '#eaf2ff' : '#fff1d6', 0.75) : rgb('#7a86a8', 0.09)));
  }
  g.add(lamps(sp, sc, 2.2));
  // floodlight towers (dimmed for the show)
  const fp: number[] = [], fc: number[] = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.5;
    const x = Math.cos(a) * 360, z = Math.sin(a) * 360 * 0.86;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2, 80, 6), dark(0x080a10));
    pole.position.set(x, 40, z);
    g.add(pole);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { fp.push(x + (i - 1.5) * 4, 80 + j * 3.5, z); fc.push(...rgb('#dfe9ff', 0.55)); }
  }
  g.add(lamps(fp, fc, 7));
  // pitch markings
  const lines = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(150, 100)),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, fog: false }),
  );
  lines.rotation.x = -Math.PI / 2;
  lines.position.y = 0.05;
  g.add(lines);
  return {
    group: g,
    sky: { top: '#01030a', mid: '#071026', horizon: '#18202e', glow: '#2b3550', glowStrength: 0.45 },
    ground: 0x020904,
    water: false,
    grid: false,
    crowd: false,
    eye: 24,
    update() {},
  };
}

function temple(): Venue {
  const r = rng(3);
  const g = new THREE.Group();
  const lit = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const Z = -470;
  const add = (geo: THREE.BufferGeometry, x: number, y: number, z: number, y0 = 0, y1 = 110) => {
    geo.translate(x, y, z);
    uplit(geo, y0, y1, '#e8924a', '#2a1306');
    g.add(new THREE.Mesh(geo, lit));
  };
  add(new THREE.BoxGeometry(240, 14, 70), 0, 7, Z);
  // spires: stacked tapering tiers
  const spire = (x: number, H: number, R: number) => {
    let y = 14;
    const tiers = 9;
    for (let k = 0; k < tiers; k++) {
      const u = k / tiers, h = H / tiers;
      const r0 = R * (1 - u * 0.82), r1 = R * (1 - (u + 1 / tiers) * 0.82);
      add(new THREE.CylinderGeometry(r1, r0, h, 8), x, y + h / 2, Z);
      y += h;
    }
    add(new THREE.SphereGeometry(R * 0.26, 10, 6), x, y + R * 0.1, Z);
    return y + R * 0.36;
  };
  const tip = spire(0, 86, 26);
  spire(-58, 50, 15); spire(58, 50, 15); spire(-98, 32, 10); spire(98, 32, 10);
  for (const x of [-28, 28]) add(new THREE.SphereGeometry(13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), x, 14, Z + 22);
  // saffron flag
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshBasicMaterial({ color: 0xd86a14, side: THREE.DoubleSide, fog: false }));
  flag.position.set(5.5, tip + 7, Z);
  g.add(flag);
  // ghats: long steps down to the river, lined with diyas
  const dp: number[] = [], dc: number[] = [];
  for (let s = 0; s < 8; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(340, 1.3, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#2a1c12').multiplyScalar(1 - s * 0.06), fog: false }));
    step.position.set(0, 12 - s * 1.4, Z + 40 + s * 6);
    g.add(step);
    if (s % 2 === 0)
      for (let x = -165; x <= 165; x += 4.2) { dp.push(x + r(), 13 - s * 1.4, Z + 37 + s * 6); dc.push(...rgb('#ffa53a')); }
  }
  const diyas = lamps(dp, dc, 1.9);
  g.add(diyas);
  const leaf = dark(0x020302);
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    g.add(tree(side * (150 + r() * 220), Z - 20 + r() * 80, 18 + r() * 14, leaf));
  }
  // far-bank lamps
  const lp: number[] = [], lc: number[] = [];
  for (let x = -1300; x <= 1300; x += 18) { lp.push(x, 3, Z - 260 - Math.abs(x) * 0.1); lc.push(...rgb('#ff9a40', 0.6)); }
  g.add(lamps(lp, lc, 4));
  g.add(reflection(g, 0.3));
  const base = (diyas.geometry.getAttribute('color') as THREE.BufferAttribute).array.slice();
  return {
    group: g,
    sky: { top: '#020208', mid: '#0a0a1d', horizon: '#26150f', glow: '#6a3010', glowStrength: 0.5 },
    ground: 0x04050a,
    water: true,
    grid: false,
    crowd: true,
    eye: 1.5,
    update(t) {
      // diyas flicker
      const c = diyas.geometry.getAttribute('color') as THREE.BufferAttribute;
      const a = c.array as Float32Array;
      for (let i = 0; i < c.count; i++) {
        const f = 0.7 + 0.3 * Math.sin(t * 9 + i * 1.7) * Math.sin(t * 5.3 + i * 0.9);
        a[i * 3] = base[i * 3] * f; a[i * 3 + 1] = base[i * 3 + 1] * f; a[i * 3 + 2] = base[i * 3 + 2] * f;
      }
      c.needsUpdate = true;
      flag.rotation.y = Math.sin(t * 1.3) * 0.25;
    },
  };
}

function studio(): Venue {
  return {
    group: new THREE.Group(),
    sky: { top: '#02040b', mid: '#0b1430', horizon: '#060912', glow: '#1a2a55', glowStrength: 0.25 },
    ground: 0x04060b,
    water: true,
    grid: true,
    crowd: false,
    eye: 1.5,
    update() {},
  };
}

export function buildVenue(id: VenueId): Venue {
  switch (id) {
    case 'wedding': return wedding();
    case 'stadium': return stadium();
    case 'temple': return temple();
    case 'studio': return studio();
    default: return city();
  }
}
