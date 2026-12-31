'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { googleIsUsable } from '@/lib/airspace/google';

export interface ZoneMapProps {
  lat: number;
  lon: number;
  color: string;
  /** The visitor moved the pin to a new spot. */
  onMove: (lat: number, lon: number) => void;
}

const loading = () => <p className="p-6 font-sans text-[0.9rem] text-white">Loading the map…</p>;
const GoogleZoneMap = dynamic(() => import('./GoogleZoneMap'), { ssr: false, loading });
const FreeZoneMap = dynamic(() => import('./FreeZoneMap'), { ssr: false, loading });

/** The venue on a map, with the red and yellow areas around nearby airports. */
export default function ZoneMap(props: ZoneMapProps) {
  const [google, setGoogle] = useState(googleIsUsable);
  useEffect(() => {
    const off = () => setGoogle(false);
    window.addEventListener('flybit-google-refused', off);
    return () => window.removeEventListener('flybit-google-refused', off);
  }, []);
  return google ? <GoogleZoneMap {...props} /> : <FreeZoneMap {...props} />;
}
