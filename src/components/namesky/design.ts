/* "See your name in the sky": what a visitor designed, and how it becomes
   drone positions. The letters are traced with the same code as the home-page
   show studio; the fleet here never goes above our real 200 drones. */
import { evenLights } from '../showstudio/even';
import { rasterFromCanvas } from '../showstudio/formations';
import { hasEnglish, toHindi } from './hindi';
import { SITE_URL } from '@/lib/seo/site';

export type OccasionId = 'wedding' | 'proposal' | 'birthday' | 'festival' | 'brand';
export type SymbolId = 'heart' | 'rings' | 'star' | 'diya' | 'none';
export type ColourId = 'gold' | 'rose' | 'ice' | 'white' | 'tricolour';
export type SceneId = 'palace' | 'city' | 'sea';
export type LetterId = 'classic' | 'tall' | 'script';

export type LanguageId = 'en' | 'hi';

export interface Design {
  a: string;
  b: string;
  /** 'hi' writes names typed in English letters in Hindi. */
  language: LanguageId;
  /** The Hindi spelling the visitor picked; empty = our best guess. */
  hindiA: string;
  hindiB: string;
  occasion: OccasionId;
  symbol: SymbolId;
  colour: ColourId;
  scene: SceneId;
  letters: LetterId;
  drones: number;
}

export const PAGE_PATH = '/name-in-the-sky';
export const MAX_LETTERS = 50; // in each text box
export const DRONES = [100, 150, 200];

interface Occasion {
  id: OccasionId;
  label: string;
  /** Labels of the two text boxes. */
  a: string;
  b: string;
  /** Shown in the sky until the visitor types. */
  example: [string, string];
  /** What choosing the occasion sets. */
  look: Pick<Design, 'symbol' | 'colour' | 'scene'>;
  /** Text most people want for the second line. */
  fillB?: string;
}

export const OCCASIONS: Occasion[] = [
  { id: 'wedding', label: 'Wedding', a: 'First name', b: 'Partner’s name', example: ['Aarav', 'Diya'], look: { symbol: 'heart', colour: 'rose', scene: 'palace' } },
  { id: 'proposal', label: 'Proposal', a: 'Their name', b: 'Your question', example: ['Diya', 'Marry me?'], look: { symbol: 'rings', colour: 'gold', scene: 'sea' }, fillB: 'Marry me?' },
  { id: 'birthday', label: 'Birthday', a: 'Name', b: 'Second line (optional)', example: ['Kavya', ''], look: { symbol: 'star', colour: 'ice', scene: 'city' } },
  { id: 'festival', label: 'Festival', a: 'Your greeting', b: 'Second line (optional)', example: ['Happy', 'Diwali'], look: { symbol: 'diya', colour: 'gold', scene: 'palace' } },
  { id: 'brand', label: 'Brand', a: 'Brand name', b: 'Second line (optional)', example: ['Your brand', ''], look: { symbol: 'none', colour: 'white', scene: 'city' } },
];

export const SYMBOLS: { id: SymbolId; label: string }[] = [
  { id: 'heart', label: 'Heart' },
  { id: 'rings', label: 'Rings' },
  { id: 'star', label: 'Star' },
  { id: 'diya', label: 'Diya' },
  { id: 'none', label: 'None' },
];

/** Letter colours from left to right, and the symbol's colour. */
export const COLOURS: { id: ColourId; label: string; text: string[]; symbol: string }[] = [
  { id: 'gold', label: 'Gold', text: ['#ffb526', '#ffd97a'], symbol: '#ffffff' },
  { id: 'rose', label: 'Rose', text: ['#ffffff', '#ffc2d9'], symbol: '#ff2d5e' },
  { id: 'ice', label: 'Ice blue', text: ['#33c9ff', '#b8f0ff'], symbol: '#ffd24a' },
  { id: 'white', label: 'White', text: ['#ffffff', '#ffffff'], symbol: '#ffc23d' },
  { id: 'tricolour', label: 'Tricolour', text: ['#ff8a1f', '#ffffff', '#25d366'], symbol: '#4d8dff' },
];

export const SCENES: { id: SceneId; label: string }[] = [
  { id: 'palace', label: 'Palace lake' },
  { id: 'city', label: 'City river' },
  { id: 'sea', label: 'Seaside' },
];

export const LETTERS: { id: LetterId; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'tall', label: 'Tall' },
  { id: 'script', label: 'Handwritten' },
];

export const LANGUAGES: { id: LanguageId; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' },
];

export const START: Design = { a: '', b: '', language: 'en', hindiA: '', hindiB: '', occasion: 'wedding', ...OCCASIONS[0].look, letters: 'classic', drones: 200 };

/** Letters of any language, digits and simple punctuation; emoji and symbols cannot be traced. */
export function cleanText(s: string): string {
  const text = s.replace(/[^\p{L}\p{M}\p{N}\u200c\u200d .,'’&!?+\-]/gu, '').replace(/^\s+/, '').replace(/\s{2,}/g, ' ');
  // vowel signs of Indian scripts do not count as letters
  let n = 0;
  return Array.from(text).filter((ch) => /[\p{M}\u200c\u200d]/u.test(ch) || ++n <= MAX_LETTERS).join('');
}

export function occasionOf(d: Design): Occasion {
  return OCCASIONS.find((o) => o.id === d.occasion) ?? OCCASIONS[0];
}

/** Text in Hindi: the picked spelling, else our best guess. Text already in another script stays as typed. */
function inHindi(text: string, picked: string): string {
  return hasEnglish(text) ? picked || toHindi(text)[0] : text;
}

/** The two lines to fly: the visitor's, or the example while the first box is empty. */
export function linesOf(d: Design): string[] {
  const own = d.a.trim() ? [d.a.trim(), d.b.trim()] : occasionOf(d).example;
  return own.map((t, i) => (d.language === 'hi' ? inHindi(t, d.a.trim() ? [d.hindiA, d.hindiB][i] : '') : t)).filter(Boolean);
}

export const isHindi = (s: string) => /\p{Script=Devanagari}/u.test(s);

/** Handwriting and tall capitals exist for Latin letters only; other scripts use the phone's own font. */
export const isLatin = (s: string) => /^[\p{Script=Latin}\p{N}\p{P}\p{M}\s+]*$/u.test(s);

/* ── the design as a link ───────────────────────────────── */

/** The design sits after the # so names never reach a server or its logs. */
export function designHash(d: Design): string {
  const q = new URLSearchParams({ a: d.a.trim(), o: d.occasion, s: d.symbol, c: d.colour, v: d.scene, f: d.letters, n: String(d.drones) });
  if (d.b.trim()) q.set('b', d.b.trim());
  if (d.language === 'hi') {
    const [ha, hb] = linesOf(d);
    q.set('l', 'hi');
    q.set('ha', ha);
    if (hb) q.set('hb', hb);
  }
  return q.toString();
}

export function designFromHash(hash: string): Design | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  const a = cleanText(q.get('a') ?? '');
  if (!a) return null;
  const pick = <T extends string>(list: { id: T }[], v: string | null, or: T): T => list.find((x) => x.id === v)?.id ?? or;
  const occasion = pick(OCCASIONS, q.get('o'), START.occasion);
  const look = occasionOf({ ...START, occasion }).look;
  const n = Number(q.get('n'));
  return {
    a,
    b: cleanText(q.get('b') ?? ''),
    language: pick(LANGUAGES, q.get('l'), 'en'),
    hindiA: cleanText(q.get('ha') ?? ''),
    hindiB: cleanText(q.get('hb') ?? ''),
    occasion,
    symbol: pick(SYMBOLS, q.get('s'), look.symbol),
    colour: pick(COLOURS, q.get('c'), look.colour),
    scene: pick(SCENES, q.get('v'), look.scene),
    letters: pick(LETTERS, q.get('f'), START.letters),
    drones: DRONES.includes(n) ? n : 200,
  };
}

export function whatsAppUrl(d: Design): string {
  const name = <T extends string>(list: { id: T; label: string }[], id: T) => list.find((x) => x.id === id)?.label ?? id;
  const message = [
    'Hi Flybit, I designed my name in the sky on your website.',
    '',
    `Text: ${linesOf(d).join(' + ')}${d.language === 'hi' && hasEnglish(d.a + ' ' + d.b) ? ` (${[d.a.trim(), d.b.trim()].filter(Boolean).join(' + ')})` : ''}`,
    `Occasion: ${occasionOf(d).label}`,
    `Look: ${name(COLOURS, d.colour)}${d.symbol === 'none' ? '' : `, ${name(SYMBOLS, d.symbol).toLowerCase()}`}, ${d.drones} drones`,
    `See my design: ${SITE_URL}${PAGE_PATH}#${designHash(d)}`,
    '',
    'City: ',
    'Date: ',
    'Please send me a quote.',
  ].join('\n');
  return `https://wa.me/918238220357?text=${encodeURIComponent(message)}`;
}

/* ── text and symbol → drone positions ──────────────────── */

export interface SkyPoint { x: number; y: number; rgb: [number, number, number] }
/** Metres, centred, y up. */
export interface Formation { pts: SkyPoint[]; width: number; height: number; small?: Formation; gaps?: number[] }

const OTHER_SCRIPTS = '"Noto Sans Devanagari", "Noto Sans Gujarati", "Nirmala UI", "Kohinoor Devanagari", "Noto Sans", sans-serif';

function fontCss(letters: LetterId, latin: boolean, hindi: boolean, px: number): string {
  const family = (v: string) => getComputedStyle(document.querySelector('[data-sky]') ?? document.body).getPropertyValue(v).trim();
  // even, thin strokes with open loops: a font with solid knobs turns म into प when traced
  if (hindi) return `${letters === 'script' ? 300 : 200} ${px}px ${family(letters === 'script' ? '--font-sky-hindi-script' : '--font-sky-hindi') || OTHER_SCRIPTS}, ${OTHER_SCRIPTS}`;
  if (!latin) return `400 ${px}px ${OTHER_SCRIPTS}`;
  if (letters === 'tall') return `400 ${px}px ${family('--font-bebas-neue') || 'Impact'}, sans-serif`;
  if (letters === 'script') return `500 ${px}px ${family('--font-sky-script') || 'cursive'}, cursive`;
  return `400 ${px}px ${family('--font-dm-sans') || 'Arial'}, Arial, sans-serif`;
}

type Line = [number, number][];

/** A symbol as lines from corner to corner, around (cx, cy), about `s` tall. Every
    line starts with a drone on its corner, so notches and tips are always lit. */
function symbolLines(id: SymbolId, cx: number, cy: number, s: number): Line[] {
  const curve = (f: (t: number) => [number, number], from = 0, to = 1): Line =>
    Array.from({ length: 161 }, (_, i) => {
      const [x, y] = f(from + ((to - from) * i) / 160);
      return [cx + x * s, cy + y * s];
    });
  const bend = (a: [number, number], b: [number, number], c: [number, number]) => (t: number): [number, number] => {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  };
  if (id === 'heart') {
    // a round lobe and a straight side on each half: the notch is open enough for evenly spaced lights
    const a = 0.453, down = 0.047, r = a * Math.SQRT1_2;
    const half = (side: number): Line => [
      ...curve((t) => { const v = Math.PI * (1.25 + t); return [side * (a / 2 + r * Math.cos(v)), down - a / 2 + r * Math.sin(v)]; }),
      ...curve((t) => [side * a * (1 - t), down + a * t]).slice(1),
    ];
    return [half(1), half(-1)];
  }
  if (id === 'star') {
    const tip = (i: number): [number, number] => {
      const r = i % 2 ? 0.22 : 0.54, t = -Math.PI / 2 + (i * Math.PI) / 5;
      return [r * Math.cos(t), r * Math.sin(t)];
    };
    return Array.from({ length: 10 }, (_, i) => {
      const a = tip(i), b = tip(i + 1);
      return curve((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    });
  }
  if (id === 'rings') {
    // each ring in two arcs, cut where the rings cross, so one light sits on each crossing
    const cross = Math.acos(-0.27 / 0.42);
    const arc = (side: number, from: number, to: number) => curve((t) => { const a = from + (to - from) * t; return [side * (0.27 + 0.42 * Math.cos(a)), 0.42 * Math.sin(a)]; });
    return [-1, 1].flatMap((side) => [arc(side, -cross, cross), arc(side, cross, Math.PI * 2 - cross)]);
  }
  if (id === 'diya') {
    const L: [number, number] = [-0.62, 0.08], R: [number, number] = [0.62, 0.08], B: [number, number] = [0, 0.52];
    const right = bend(R, [0.36, 0.52], B), left = bend(B, [-0.36, 0.52], L);
    const top: [number, number] = [0, -0.6], foot: [number, number] = [0, 0.02];
    return [
      curve(bend(L, [0, 0.3], R)),
      curve((t) => (t < 0.5 ? right(t * 2) : left(t * 2 - 1))),
      curve(bend(top, [0.3, -0.16], foot)),
      curve(bend(foot, [-0.3, -0.16], top)),
    ];
  }
  return [];
}

const rgbOf = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

/** Letters and vowel signs: in Indian scripts every sign needs its own lights. */
export const countLetters = (lines: string[]) => lines.join('').replace(/[\s\u094d\u0acd\u200c\u200d]/g, '').length;

/** Splits a long text at its spaces into the fewest even parts of at most `most` letters. */
function parts(text: string, most: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const size = (from: number, to: number) => countLetters(words.slice(from, to));
  for (let k = 1; k < words.length; k++) {
    let best: string[] | null = null, bestTop = Infinity;
    const cut = (from: number, left: number, done: string[], top: number) => {
      if (top >= bestTop) return;
      if (left === 1) {
        const t = Math.max(top, size(from, words.length));
        if (t < bestTop) { bestTop = t; best = [...done, words.slice(from).join(' ')]; }
        return;
      }
      for (let i = from + 1; i <= words.length - left + 1; i++) cut(i, left - 1, [...done, words.slice(from, i).join(' ')], Math.max(top, size(from, i)));
    };
    cut(0, k, [], 0);
    if (best && bestTop <= most) return best;
  }
  return words;
}

/** What each picture of the show writes. Long names would leave too few drones for
    each letter, so they fly one part after the other, as in a real show, with the
    symbol between the two names or at the end. */
export function picturesOf(d: Design): { words: string[]; symbol: SymbolId }[] {
  const lines = linesOf(d);
  const each = lines.every(isLatin) ? 11.5 : 13;
  if (d.drones / (countLetters(lines) + (d.symbol === 'none' ? 0 : 2)) >= each) return [{ words: lines, symbol: d.symbol }];
  const text = lines.map((l) => parts(l, d.drones / each));
  // one word that cannot be split keeps its symbol above it
  if (text.length === 1 && text[0].length === 1) return [{ words: lines, symbol: d.symbol }];
  const write = (list: string[] = []) => list.map((w) => ({ words: [w], symbol: 'none' as SymbolId }));
  return [...write(text[0]), ...(d.symbol === 'none' ? [] : [{ words: [], symbol: d.symbol }]), ...write(text[1])];
}

/** The pictures the drones make, in order. */
export async function buildScenes(d: Design): Promise<Formation[]> {
  const plan = picturesOf(d);
  const scenes: Formation[] = [];
  for (const p of plan) scenes.push(await buildFormation(d, p.words, p.symbol));
  const at = plan.findIndex((p) => !p.words.length);
  if (at >= 0) {
    // a still picture shows the symbol small, between the names: fewer lights give it the same spacing
    const beside = [scenes[at - 1], scenes[at + 1]].filter(Boolean);
    const few = Math.round((d.drones * beside.reduce((sum, f) => sum + f.height, 0)) / beside.length / scenes[at].height);
    scenes[at].small = await buildFormation(d, [], d.symbol, Math.min(60, Math.max(18, few)));
  }
  return scenes;
}

/** All pictures of a show under each other, for a still image. */
export function stackScenes(scenes: Formation[]): Formation {
  if (scenes.length === 1) return scenes[0];
  const gap = 0.45;
  const total = scenes.length + gap * (scenes.length - 1);
  const pts: SkyPoint[] = [];
  let width = 1;
  scenes.forEach((f, i) => {
    const top = total / 2 - i * (1 + gap) - 0.5;
    width = Math.max(width, f.width / f.height);
    const part = f.small ?? f;
    for (const p of part.pts) pts.push({ x: p.x / part.height, y: p.y / part.height + top, rgb: p.rgb });
  });
  return { pts, width, height: total };
}

/** Where every drone goes. Waits for the lettering's web font, so the shape is right the first time. */
async function buildFormation(d: Design, words: string[], symbol: SymbolId, drones = Math.min(200, d.drones)): Promise<Formation> {
  const latin = words.every(isLatin);
  const hindi = words.some(isHindi);
  // capitals are simple pen lines, so they stay clear with few drones
  const lines = words.map((l) => (latin && d.letters !== 'script' ? l.toLocaleUpperCase('en-IN') : l));
  await document.fonts.load(fontCss(d.letters, latin, hindi, 100), lines.join('')).catch(() => []);

  const W = 900;
  const cv = document.createElement('canvas');
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  const spread = latin && d.letters === 'classic' ? 0.06 : latin && d.letters === 'tall' ? 0.05 : 0; // room between letters
  const setFont = (px: number) => {
    c.font = fontCss(d.letters, latin, hindi, px);
    c.letterSpacing = `${px * spread}px`;
  };
  setFont(100);
  const widest = Math.max(100, ...lines.map((l) => c.measureText(l).width));
  const px = Math.min(230, ((W - 60) * 100) / widest);
  const lineH = px * (latin && d.letters !== 'script' ? 1 : 1.25);
  const sym = symbol === 'none' ? 0 : lines.length ? Math.min(px * 0.95, 170) : 380;
  const symH = sym ? sym * 1.35 : 0;
  cv.width = W;
  cv.height = Math.ceil(lines.length * lineH + symH + 60);

  setFont(px); // sizing the canvas resets the font
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#fff';
  const write = (t: string, mid: number) => {
    const m = c.measureText(t);
    c.fillText(t, W / 2 + (px * spread) / 2, mid + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  };
  // two names: the symbol sits between them; one line: above it
  let y = 30;
  let mark: Line[] = [];
  const putSymbol = () => { mark = symbolLines(symbol, W / 2, y + symH / 2, sym); y += symH; };
  if (lines.length < 2 && sym) putSymbol();
  if (lines.length) write(lines[0], y + lineH / 2);
  y += lineH;
  if (lines.length > 1) {
    if (sym) putSymbol();
    write(lines[1], y + lineH / 2);
  }

  // one equal distance between neighbours, in the letters and in the symbol
  const { lights, gap, gaps } = evenLights(lines.length ? rasterFromCanvas(cv) : null, mark.map((p) => ({ p, group: 1 })), drones);

  const theme = COLOURS.find((x) => x.id === d.colour) ?? COLOURS[0];
  const shades = theme.text.map(rgbOf);
  const half = (widest * px) / 200;
  const shade = (x: number) => {
    const t = Math.min(0.9999, Math.max(0, (x - (W / 2 - half)) / (2 * half))) * (shades.length - 1);
    const i = Math.floor(t);
    return shades[i].map((v, k) => v + (shades[i + 1][k] - v) * (t - i)) as [number, number, number];
  };
  const pts: SkyPoint[] = lights.map((l) => ({ x: l.x, y: l.y, rgb: l.group ? rgbOf(theme.symbol) : shade(l.x) }));

  // pixels to metres: neighbours 2.2 m apart, as close as we plan them
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const m = 2.2 / gap;
  return {
    pts: pts.map((p) => ({ x: (p.x - (x0 + x1) / 2) * m, y: ((y0 + y1) / 2 - p.y) * m, rgb: p.rgb })),
    width: Math.max(1, (x1 - x0) * m),
    height: Math.max(1, (y1 - y0) * m),
    gaps,
  };
}
