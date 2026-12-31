import { googleIsUsable, googlePlaces, loadGoogle } from './google';

/** Place search for the zone checker: Google first; without it our own list, then an open map search. */
export interface Place {
  id: string;
  name: string;
  detail: string;
  source?: 'google';
  /** Google tells the position only of the place that is chosen, so it is asked for then. */
  locate: () => Promise<{ lat: number; lon: number }>;
}
interface Spot { id: string; name: string; detail: string; lat: number; lon: number }

export const placeAt = ({ id, name, detail, lat, lon }: Spot): Place => ({ id, name, detail, locate: async () => ({ lat, lon }) });

export const inIndia = (lat: number, lon: number) => lat > 6 && lat < 37.6 && lon > 68 && lon < 97.6;

/** "23.0779, 72.4948", 23°04'40"N 72°29'41"E, or a Google Maps link that carries the position. */
export function readPosition(text: string): { lat: number; lon: number } | null {
  let t = text.trim();
  if (/^https?:/i.test(t)) {
    try { t = decodeURIComponent(t); } catch { /* keep it as it is */ }
    const found = t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ?? t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ?? t.match(/[?&](?:q|query|ll|destination)=(-?\d+\.\d+),\s*\+?(-?\d+\.\d+)/);
    return found ? { lat: +found[1], lon: +found[2] } : null;
  }
  t = t.replace(/^\(|\)$/g, '');
  const plain = t.match(/^(-?\d{1,3}(?:\.\d+)?)\s*°?\s*([NSEW]?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*([NSEW]?)$/i);
  const parts = plain ? null : [...t.matchAll(/(\d{1,3})\s*°\s*(\d{1,2}(?:\.\d+)?)\s*['′’]\s*(?:(\d{1,2}(?:\.\d+)?)\s*(?:["″”]|''))?\s*([NSEW])/gi)];
  let a: number, b: number, sideA: string;
  if (plain) {
    [a, b, sideA] = [+plain[1], +plain[3], plain[2].toUpperCase()];
  } else if (parts?.length === 2) {
    const degrees = (m: RegExpMatchArray) => +m[1] + +m[2] / 60 + +(m[3] ?? 0) / 3600;
    [a, b, sideA] = [degrees(parts[0]), degrees(parts[1]), parts[0][4].toUpperCase()];
  } else return null;
  // Longitude first, as some apps give it. No place in India works both ways round.
  if (sideA === 'E' || (!inIndia(a, b) && inIndia(b, a))) [a, b] = [b, a];
  return { lat: a, lon: b };
}

interface PhotonFeature {
  properties: Record<string, string | number | undefined>;
  geometry: { coordinates: [number, number] };
}

const known = new Map<string, unknown>();
/** Asks once for the same thing. */
async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  if (known.has(url)) return known.get(url) as T;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Search failed: ${response.status}`);
  const result = await response.json();
  known.set(url, result);
  return result as T;
}

const same = (a: Spot, b: Spot) =>
  a.name.toLowerCase() === b.name.toLowerCase() && Math.abs(a.lat - b.lat) < 0.03 && Math.abs(a.lon - b.lon) < 0.03;

/** `show` is called with the first results at once, and again if the outside search finds more. */
export async function searchPlaces(query: string, signal: AbortSignal, show: (places: Place[], finished: boolean) => void) {
  if (googleIsUsable()) {
    try {
      const found = await googlePlaces(query.trim());
      if (signal.aborted) return;
      if (found.length) return show(found, true);
    } catch { /* our own list answers instead */ }
    if (signal.aborted) return;
  }
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
  let own: Spot[] = [], sure = false, ownFailed = false;
  try {
    const found = await getJson<{ places: Omit<Spot, 'id'>[]; sure: boolean }>(`/api/places?q=${encodeURIComponent(q.slice(0, 80))}`, signal);
    own = found.places.map((p) => ({ ...p, id: `${p.lat},${p.lon}` }));
    sure = found.sure;
  } catch { ownFailed = true; }
  if (signal.aborted) return;
  const enough = sure && own.length > 2;
  if (own.length || enough) show(own.map(placeAt), enough);
  if (enough) return;

  // The outside search refuses visitors who ask too often, so it waits until they stop typing.
  await new Promise((done) => setTimeout(done, 500));
  if (signal.aborted) return;
  const tooLong = new AbortController();
  const stop = () => tooLong.abort();
  const timer = setTimeout(stop, 4000);
  signal.addEventListener('abort', stop);
  try {
    const { features } = await getJson<{ features: PhotonFeature[] }>(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&lang=en&bbox=68,6,98,37.5`, tooLong.signal);
    const more: Spot[] = [];
    for (const { properties: p, geometry } of features) {
      const name = String(p.name ?? p.street ?? '');
      if (p.countrycode !== 'IN' || !name) continue;
      const detail = [...new Set([p.district, p.city, p.county, p.state])].filter((x) => x && x !== name).slice(-3).join(', ');
      const place = { id: `${p.osm_type}${p.osm_id}`, name, detail, lat: geometry.coordinates[1], lon: geometry.coordinates[0] };
      if (![...own, ...more].some((x) => same(x, place))) more.push(place);
    }
    // Our weak guesses go below a real find.
    if (!signal.aborted) show((sure ? [...own, ...more] : [...more.slice(0, 3), ...own]).slice(0, 7).map(placeAt), true);
  } catch {
    if (signal.aborted) return;
    if (ownFailed) throw new Error('Search failed');
    show(own.map(placeAt), true);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
}

let awake = false;
/** Loads the place list on the server while the visitor is still reaching for the keyboard. */
export function wakeSearch() {
  if (awake) return;
  awake = true;
  if (googleIsUsable()) { loadGoogle().catch(() => { awake = false; }); return; }
  fetch('/api/places?q=delhi').catch(() => { awake = false; });
}
