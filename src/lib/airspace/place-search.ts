import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Finds places in India even when they are spelled wrongly. Runs on our own server, so it never depends on
 * an outside service. Places: GeoNames (CC BY), Wikidata (CC0) and OpenStreetMap (ODbL).
 */
export interface FoundPlace { name: string; detail: string; lat: number; lon: number }

/** Older or everyday names people still type. */
const OTHER_NAMES: Record<string, string> = {
  bengaluru: 'bangalore', mumbai: 'bombay', kolkata: 'calcutta', chennai: 'madras', vadodara: 'baroda', varanasi: 'banaras benares kashi',
  prayagraj: 'allahabad', gurugram: 'gurgaon', mysuru: 'mysore', kochi: 'cochin', thiruvananthapuram: 'trivandrum', puducherry: 'pondicherry',
  shimla: 'simla', pune: 'poona', ahmedabad: 'amdavad karnavati', visakhapatnam: 'vizag', mangaluru: 'mangalore', delhi: 'dilli',
};

/** One spelling for sounds that Indian names write in several ways: Vadodra/Wadodara, Bhavan/Bhawan, Sree/Shri. */
function sound(word: string): string {
  return word
    .replace(/ph/g, 'f').replace(/([bdgjkt])h/g, '$1').replace(/sh/g, 's').replace(/w/g, 'v').replace(/z/g, 'j')
    .replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/aa/g, 'a').replace(/ck|q/g, 'k').replace(/([aeiou])y|y$/g, '$1i')
    .replace(/(.)\1+/g, '$1');
}
const words = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’.]/g, '').split(/[^a-z0-9]+/).filter(Boolean).map(sound);

/** Letters to add, drop, change or swap to turn a into b; stops counting above max. */
function mistakes(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const now = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      let n = Math.min(last[j] + 1, now[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n = Math.min(n, before[j - 2] + 1);
      now.push(n);
      if (n < best) best = n;
    }
    if (best > max) return max + 1;
    before = last;
    last = now;
  }
  return last[b.length];
}

type Row = [name: string, area: string, lat: number, lon: number, fame: number, city?: number];
// Read from disk on the first search: too large to pass through the compiler.
let ROWS: Row[] = [];

interface Index {
  /** Every word, with the places that carry it in their name and in their area. */
  names: Map<string, number[]>;
  areas: Map<string, number[]>;
  joined: Map<string, number[]>;
  size: Uint8Array;
}
let index: Index | null = null;

function getIndex(): Index {
  if (index) return index;
  ROWS = JSON.parse(readFileSync(join(process.cwd(), 'src/lib/airspace/places.json'), 'utf8'));
  const names = new Map<string, number[]>(), areas = new Map<string, number[]>(), joined = new Map<string, number[]>();
  const size = new Uint8Array(ROWS.length);
  const put = (map: Map<string, number[]>, key: string, n: number) => {
    const list = map.get(key);
    if (!list) map.set(key, [n]);
    else if (list[list.length - 1] !== n) list.push(n);
  };
  ROWS.forEach(([name, area, , , , city], n) => {
    const own = words(name);
    size[n] = Math.min(255, own.length);
    own.forEach((w) => put(names, w, n));
    put(joined, own.join(''), n);
    words(area).forEach((w) => put(areas, w, n));
    if (city) words(OTHER_NAMES[name.toLowerCase()] ?? '').forEach((w) => put(names, w, n));
  });
  index = { names, areas, joined, size };
  return index;
}

const letterSets = new Map<string, number>();
/** Which letters a word has, as bits: a quick way to rule out words that are too different. */
function letters(word: string): number {
  let bits = letterSets.get(word);
  if (bits === undefined) {
    bits = 0;
    for (let i = 0; i < word.length; i++) bits |= 1 << (word.charCodeAt(i) - 97 & 31);
    letterSets.set(word, bits);
  }
  return bits;
}
function countBits(n: number): number {
  let count = 0;
  for (; n; n &= n - 1) count++;
  return count;
}

/** How well a typed word fits a known word: 1 is the same, 0 is not at all. */
function fit(typed: string, known: string, isLast: boolean): number {
  if (typed === known) return 1;
  if (known.startsWith(typed) && typed.length >= 2) return isLast ? 0.95 : typed.length > 3 ? 0.8 : 0;
  const max = typed.length < 4 ? 0 : typed.length < 7 ? 1 : 2;
  if (!max) return 0;
  // Every letter that is missing from the known word costs at least one mistake.
  if (countBits(letters(typed) & ~letters(known)) > max) return 0;
  const wrong = mistakes(typed, known, max);
  if (wrong <= max) return 1 - 0.15 * wrong - (typed[0] === known[0] ? 0 : 0.15);
  // Still typing, with a mistake already made: "ahemda" for Ahmedabad
  if (isLast && typed.length >= 5 && known.length > typed.length && mistakes(typed, known.slice(0, typed.length), 1) <= 1) return 0.84;
  return 0;
}

export function findPlaces(query: string, limit = 6): { places: FoundPlace[]; sure: boolean } {
  const typed = words(query).slice(0, 8);
  if (!typed.length) return { places: [], sure: false };
  const { names, areas, joined, size } = getIndex();
  const total = new Map<number, { score: number; own: number }>();
  let weights = 0;

  typed.forEach((word, t) => {
    const best = new Map<number, [number, boolean]>();
    let hits = 0;
    const scan = (map: Map<string, number[]>, isName: boolean) => {
      for (const [known, list] of map) {
        const f = fit(word, known, t === typed.length - 1);
        if (!f) continue;
        const value = isName ? f : f * 0.9;
        if (isName && f > 0.8) hits += list.length;
        for (const n of list) if ((best.get(n)?.[0] ?? 0) < value) best.set(n, [value, isName]);
      }
    };
    scan(names, true);
    scan(areas, false);
    // A rare word such as "Savanna" says more than a common one such as "hotel".
    const weight = 1 / Math.log2(8 + hits / 20);
    weights += weight;
    for (const [n, [value, isName]] of best) {
      const sum = total.get(n) ?? { score: 0, own: 0 };
      sum.score += value * weight;
      if (isName) sum.own += value;
      total.set(n, sum);
    }
  });

  const exact = query.trim().toLowerCase();
  const ranked: [number, number, number][] = [];
  for (const [n, { score, own }] of total) {
    if (!own) continue;
    const match = score / weights;
    if (match < 0.45) continue;
    ranked.push([n, match, match + 0.2 * Math.min(1, own / size[n]) + 0.35 * ROWS[n][4] + (ROWS[n][0].toLowerCase() === exact ? 0.1 : 0)]);
  }
  // "Shaniwarwada" for "Shaniwar Wada", and the other way round
  const together = typed.join('');
  if (together.length > 5) {
    for (const [known, list] of joined) {
      const wrong = mistakes(together, known, 2);
      if (wrong > 2) continue;
      for (const n of list) ranked.push([n, 1 - wrong * 0.08, 1.2 - wrong * 0.1 + 0.35 * ROWS[n][4]]);
    }
  }
  // Weak guesses only confuse next to a good find.
  const top = ranked.reduce((most, r) => Math.max(most, r[1]), 0);
  ranked.sort((a, b) => b[2] - a[2]);

  const places: FoundPlace[] = [];
  const seen = new Set<string>();
  for (const [n, match] of ranked) {
    if (match < top - (ROWS[n][4] > 0.8 ? 0.2 : 0.12)) continue;
    const [name, detail, lat, lon] = ROWS[n];
    const key = `${name}|${detail}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    places.push({ name, detail, lat, lon });
    if (places.length === limit) break;
  }
  const sure = top >= 0.8;
  if (!sure) {
    // The venue itself is not known: offer its city, so the visitor can place the pin there.
    let city = -1;
    for (const word of typed) {
      if (word.length < 4) continue;
      for (const [known, list] of names) {
        if (fit(word, known, false) < 0.84) continue;
        for (const n of list) if (ROWS[n][5] && ROWS[n][4] >= 0.7 && ROWS[n][4] > (ROWS[city]?.[4] ?? 0)) city = n;
      }
    }
    if (city >= 0) {
      const [name, detail, lat, lon] = ROWS[city];
      const others = places.filter((p) => p.name !== name || p.detail !== detail);
      const inCity = others.filter((p) => p.detail.startsWith(name));
      const elsewhere = others.filter((p) => !inCity.includes(p));
      return { places: [...inCity.slice(0, limit - 1), { name, detail, lat, lon }, ...elsewhere].slice(0, limit), sure };
    }
  }
  return { places, sure };
}
