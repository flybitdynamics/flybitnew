import { NextResponse, type NextRequest } from 'next/server';
import { findPlaces } from '@/lib/airspace/place-search';

/** Places in India that match what the visitor typed on the zone checker. */
export function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get('q') ?? '').trim().slice(0, 80);
  if (query.length < 2) return NextResponse.json({ places: [], sure: false });
  return NextResponse.json(findPlaces(query), {
    headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=604800' },
  });
}
