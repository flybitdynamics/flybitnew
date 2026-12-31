'use client';

import { useEffect, useRef, useState } from 'react';
import { loadGoogle } from '@/lib/airspace/google';
import { AIRPORTS, RED_KM, SENSITIVE, YELLOW_KM, ringAround, runwayKm } from '@/lib/airspace/zones';
import type { ZoneMapProps } from './ZoneMap';

const RED = { strokeColor: '#c4261b', strokeWeight: 2, fillColor: '#ff3b30', fillOpacity: 0.32, clickable: false };
const YELLOW = { strokeColor: '#b98900', strokeWeight: 2, fillColor: '#ffd24a', fillOpacity: 0.28, clickable: false };

/** Google's map. Places found with Google's search may only be shown on this one. */
export default function GoogleZoneMap({ lat, lon, color, onMove }: ZoneMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const pin = useRef<google.maps.Marker | null>(null);
  const start = useRef({ lat, lng: lon });
  const moved = useRef(onMove);
  useEffect(() => { moved.current = onMove; }, [onMove]);

  useEffect(() => {
    let gone = false;
    // When Google refuses, ZoneMap changes to the free map by itself.
    loadGoogle().then(() => {
      if (gone || !box.current) return;
      const m = new google.maps.Map(box.current, {
        center: start.current,
        zoom: 12,
        minZoom: 5,
        clickableIcons: false,
        streetViewControl: false,
        fullscreenControl: false,
        // On phones the page must still scroll over the map: two fingers move the map.
        gestureHandling: 'cooperative',
      });
      m.addListener('click', (e: google.maps.MapMouseEvent) => { if (e.latLng) moved.current(e.latLng.lat(), e.latLng.lng()); });
      setMap(m);
    }).catch(() => {});
    return () => { gone = true; };
  }, []);

  useEffect(() => {
    if (!map) return;
    const spot = { lat, lng: lon };
    const icon: google.maps.Symbol = {
      path: 'M17 42C17 42 31 26 31 16A14 14 0 1 0 3 16C3 26 17 42 17 42ZM17 11A5 5 0 1 1 17 21A5 5 0 1 1 17 11Z',
      fillColor: color, fillOpacity: 1, strokeColor: '#111', strokeWeight: 2, anchor: new google.maps.Point(17, 42),
    };
    if (pin.current) {
      pin.current.setPosition(spot);
      pin.current.setIcon(icon);
      if (!map.getBounds()?.contains(spot)) { map.setCenter(spot); map.setZoom(12); }
    } else {
      const marker = new google.maps.Marker({ map, position: spot, icon, draggable: true, title: 'Your venue. Drag to the exact spot.' });
      marker.addListener('dragend', () => { const p = marker.getPosition(); if (p) moved.current(p.lat(), p.lng()); });
      pin.current = marker;
    }

    const areas: (google.maps.Polygon | google.maps.Circle)[] = [];
    const ring = (runway: [number, number, number, number], km: number, look: google.maps.PolygonOptions) =>
      areas.push(new google.maps.Polygon({ ...look, map, paths: ringAround(runway, km).map(([a, b]) => ({ lat: a, lng: b })) }));
    for (const { runway, main } of AIRPORTS) {
      if (runwayKm(lat, lon, runway) > 80) continue;
      ring(runway, YELLOW_KM, YELLOW);
      if (main) ring(runway, RED_KM, RED);
    }
    for (const [, sLat, sLon, km] of SENSITIVE) {
      areas.push(new google.maps.Circle({ ...RED, map, center: { lat: sLat, lng: sLon }, radius: km * 1000 }));
    }
    return () => areas.forEach((a) => a.setMap(null));
  }, [map, lat, lon, color]);

  return <div ref={box} role="group" aria-label="Map of your venue and the zones near it" className="h-full min-h-[300px] w-full text-black" />;
}
