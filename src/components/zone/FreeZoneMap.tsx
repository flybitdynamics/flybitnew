'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AIRPORTS, RED_KM, SENSITIVE, YELLOW_KM, ringAround, runwayKm } from '@/lib/airspace/zones';
import type { ZoneMapProps } from './ZoneMap';

/** OpenStreetMap, used when Google Maps is not available. */
export default function FreeZoneMap({ lat, lon, color, onMove }: ZoneMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const pin = useRef<L.Marker | null>(null);
  const areas = useRef<L.LayerGroup | null>(null);
  const moved = useRef(onMove);
  useEffect(() => { moved.current = onMove; }, [onMove]);

  useEffect(() => {
    if (!box.current) return;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    // On phones the page must still scroll over the map, so a finger moves the pin, not the map.
    const m = L.map(box.current, { scrollWheelZoom: false, dragging: !touch, minZoom: 8, maxZoom: 17 }).setView([22.5, 79], 8);
    m.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, GeoNames',
    }).addTo(m);
    m.on('click', (e) => moved.current(e.latlng.lat, e.latlng.lng));
    areas.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => { m.remove(); map.current = null; pin.current = null; };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const icon = L.divIcon({
      className: '',
      iconSize: [34, 44],
      iconAnchor: [17, 42],
      html: `<svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 42C17 42 31 26 31 16A14 14 0 1 0 3 16C3 26 17 42 17 42Z" fill="${color}" stroke="#111" stroke-width="2.5"/><circle cx="17" cy="16" r="5" fill="#111"/></svg>`,
    });
    if (pin.current) {
      pin.current.setLatLng([lat, lon]).setIcon(icon);
      if (!m.getBounds().pad(-0.1).contains([lat, lon])) m.setView([lat, lon], 11);
    } else {
      pin.current = L.marker([lat, lon], { icon, draggable: true, title: 'Your venue. Drag to the exact spot.' }).addTo(m);
      pin.current.on('dragend', () => { const p = pin.current!.getLatLng(); moved.current(p.lat, p.lng); });
      m.setView([lat, lon], 11);
    }
    areas.current?.clearLayers();
    for (const { runway, main } of AIRPORTS) {
      if (runwayKm(lat, lon, runway) > 80) continue;
      L.polygon(ringAround(runway, YELLOW_KM), { color: '#b98900', weight: 2, fillColor: '#ffd24a', fillOpacity: 0.32, interactive: false }).addTo(areas.current!);
      if (main) L.polygon(ringAround(runway, RED_KM), { color: '#c4261b', weight: 2, fillColor: '#ff3b30', fillOpacity: 0.38, interactive: false }).addTo(areas.current!);
    }
    for (const [, sLat, sLon, km] of SENSITIVE) {
      L.circle([sLat, sLon], { radius: km * 1000, color: '#c4261b', weight: 2, fillColor: '#ff3b30', fillOpacity: 0.38, interactive: false }).addTo(areas.current!);
    }
  }, [lat, lon, color]);

  return <div ref={box} role="group" aria-label="Map of your venue and the zones near it" className="h-full w-full" />;
}
