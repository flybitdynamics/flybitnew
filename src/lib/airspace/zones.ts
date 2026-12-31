import data from './zone-data.json';

/**
 * A first estimate of the airspace zone for a drone show, from the distances in India's Drone Rules, 2021.
 * Airports and runways: OurAirports (public domain). Borders: Natural Earth (public domain).
 * Military areas and other restricted places are not in open data, so "green" is only ever "likely".
 */
export type Zone = 'red' | 'yellow' | 'green';

export interface ZoneResult {
  zone: Zone;
  /** Finishes the sentence "<place> is ..." */
  reason: string;
}

type Runway = [number, number, number, number]; // lat, lon of both ends
export interface Airport {
  name: string;
  /** False for small airstrips, which may or may not be in use: counted as yellow, to be safe. */
  main: boolean;
  runway: Runway;
}

export const AIRPORTS: Airport[] = (data.airports as [string, number, number[]][]).map(([name, main, r]) => ({
  name,
  main: main === 1,
  runway: r as Runway,
}));

/** Government seats, landmarks and military flying areas where flying is tightly controlled: name, lat, lon, km around it. */
export const SENSITIVE: [string, number, number, number][] = [
  ['Central Delhi', 28.6143, 77.2039, 12],
  ['the government offices in Gandhinagar', 23.218, 72.657, 4],
  ['the Statue of Unity', 21.838, 73.7191, 4],
  ['the government offices in Mumbai', 18.9275, 72.8268, 4],
  ['the government offices in Jaipur', 26.9026, 75.7975, 4],
  ['the government offices in Bhopal', 23.2384, 77.4243, 4],
  ['the government offices in Lucknow', 26.842, 80.9445, 4],
  ['the government offices in Bengaluru', 12.9797, 77.5907, 4],
  ['the government offices in Hyderabad', 17.4096, 78.4716, 4],
  ['the government offices in Chennai', 13.0797, 80.2875, 4],
  ['the government offices in Kolkata', 22.5685, 88.3115, 4],
  ['the Taj Mahal', 27.1751, 78.0421, 4],
  ['the military airfield at Pune', 18.52, 73.92, 25],
  ['the military airfield at Solapur', 17.66, 75.91, 25],
  ['the military airfield at Junagadh', 21.4, 70.3, 25],
];

/** The rules count from the airport's boundary; this much is allowed from the runway to the boundary. */
const BOUNDARY_KM = 1;
export const RED_KM = 5 + BOUNDARY_KM;
export const YELLOW_KM = 12 + BOUNDARY_KM;
const BORDER_KM = 25;

const KM_LAT = 111.2;
const kmLon = (lat: number) => KM_LAT * Math.cos((lat * Math.PI) / 180);

/** Distance in km from a point to a runway, on a flat map around the point. */
export function runwayKm(lat: number, lon: number, [aLat, aLon, bLat, bLon]: Runway): number {
  const kx = kmLon(lat);
  const ax = (aLon - lon) * kx, ay = (aLat - lat) * KM_LAT;
  const dx = (bLon - aLon) * kx, dy = (bLat - aLat) * KM_LAT;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
  return Math.hypot(ax + t * dx, ay + t * dy);
}

/** The outline of everything within `km` of a runway. */
export function ringAround([aLat, aLon, bLat, bLon]: Runway, km: number): [number, number][] {
  const kx = kmLon(aLat);
  return Array.from({ length: 72 }, (_, i) => {
    const angle = (i / 72) * 2 * Math.PI;
    const x = Math.cos(angle), y = Math.sin(angle);
    const useB = (bLon - aLon) * kx * x + (bLat - aLat) * KM_LAT * y > 0;
    return [(useB ? bLat : aLat) + (y * km) / KM_LAT, (useB ? bLon : aLon) + (x * km) / kx];
  });
}

export function zoneAt(lat: number, lon: number): ZoneResult {
  const nearest = (main: boolean) => {
    let name = '', km = Infinity;
    for (const airport of AIRPORTS) {
      if (airport.main !== main) continue;
      const d = runwayKm(lat, lon, airport.runway);
      if (d < km) { km = d; name = airport.name; }
    }
    return { km, name, reason: `about ${Math.max(1, Math.round(km))} km from ${name}` };
  };
  const airport = nearest(true);
  if (airport.km < RED_KM) return { zone: 'red', reason: airport.reason };
  for (const [name, sLat, sLon, km] of SENSITIVE) {
    if (runwayKm(lat, lon, [sLat, sLon, sLat, sLon]) < km) return { zone: 'red', reason: `in the controlled area around ${name}` };
  }
  // Jammu and Kashmir, and Ladakh
  if (lat > 33.2 && lon > 73 && lon < 80.5) return { zone: 'red', reason: 'in a border region with strict flying rules' };
  const kx = kmLon(lat);
  for (const [bLat, bLon] of data.border as [number, number][]) {
    if (Math.hypot((bLat - lat) * KM_LAT, (bLon - lon) * kx) < BORDER_KM) {
      return { zone: 'red', reason: `within ${BORDER_KM} km of the international border` };
    }
  }
  if (airport.km < YELLOW_KM) return { zone: 'yellow', reason: airport.reason };
  const airstrip = nearest(false);
  if (airstrip.km < YELLOW_KM) return { zone: 'yellow', reason: `${airstrip.reason}, a small airfield` };
  if (airport.km < YELLOW_KM + 2) return { zone: 'green', reason: `just outside the yellow zone around ${airport.name}` };
  return { zone: 'green', reason: 'not close to an airport or the border' };
}
