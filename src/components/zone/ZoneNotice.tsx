'use client';

import { useEffect, useRef, useState } from 'react';
import { inIndia, placeAt, readPosition, searchPlaces, wakeSearch, type Place } from '@/lib/airspace/places';
import type { Zone, ZoneResult } from '@/lib/airspace/zones';
import ZoneMap from './ZoneMap';

/** How early we must apply for permission, by the airspace zone of the venue. */
const ZONES: { id: Zone; name: string; time: string; unit: string; more?: string; color: string; advice: string }[] = [
  { id: 'red', name: 'Red zone', time: '6–7', unit: 'weeks', more: 'before', color: '#ff5a4f', advice: 'Permission takes 45 days, so call us at least 7 weeks before your event.' },
  { id: 'yellow', name: 'Yellow zone', time: '2–3', unit: 'weeks', more: 'before', color: '#ffd24a', advice: 'Permission takes 15 days, so call us at least 3 weeks before your event.' },
  { id: 'green', name: 'Green zone', time: '48', unit: 'hours', more: 'are enough', color: '#4ade80', advice: 'Some military and restricted areas are not on this map, so call us before you fix the date and we will confirm it.' },
];
const OFFICIAL_MAP = 'https://digitalsky.aai.aero/digital-sky-map';

interface ZoneNoticeProps {
  onOpenModal: (title: string, description: string, city?: string) => void;
  /** The visitor started using the search, so the banner must stop changing. */
  onUse: () => void;
}

export default function ZoneNotice({ onOpenModal, onUse }: ZoneNoticeProps) {
  const [query, setQuery] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'failed' | 'outside' | 'link'>('idle');
  const [venue, setVenue] = useState<{ name: string; address: string; lat: number; lon: number; result: ZoneResult } | null>(null);
  const request = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Enter was pressed before the places arrived: take the first one when they do. */
  const pickFirst = useRef(false);
  /** Counts the choices, so a slow answer for an earlier place is ignored. */
  const choice = useRef(0);
  /** The text of the place that was chosen last: the button then shows its result instead of searching again. */
  const chosen = useRef('');
  const box = useRef<HTMLInputElement>(null);
  const answer = useRef<HTMLUListElement>(null);

  useEffect(() => () => { request.current?.abort(); if (timer.current) clearTimeout(timer.current); }, []);

  const check = async (name: string, address: string, lat: number, lon: number) => {
    const { zoneAt } = await import('@/lib/airspace/zones');
    setVenue({ name, address, lat, lon, result: zoneAt(lat, lon) });
  };

  const pick = async (place: Place) => {
    if (timer.current) clearTimeout(timer.current);
    request.current?.abort();
    const isPosition = place.id === 'position';
    const address = isPosition ? `Map position ${place.name}` : [place.name, ...place.detail.split(', ').filter((part) => part && !place.name.includes(part))].join(', ');
    chosen.current = isPosition ? place.name : address;
    setQuery(chosen.current);
    setOpen(false);
    onUse();
    const mine = ++choice.current;
    try {
      const { lat, lon } = await place.locate();
      if (mine === choice.current) await check(isPosition ? 'This position' : place.name, address, lat, lon);
    } catch {
      if (mine === choice.current) { setPlaces([]); setState('failed'); setOpen(true); }
    }
  };

  const type = (text: string) => {
    setQuery(text);
    choice.current++;
    onUse();
    if (timer.current) clearTimeout(timer.current);
    request.current?.abort();
    pickFirst.current = false;
    const position = readPosition(text);
    if (position || /^https?:/i.test(text.trim())) {
      const fine = position && inIndia(position.lat, position.lon);
      setPlaces(fine ? [placeAt({ id: 'position', name: `${position.lat.toFixed(5)}, ${position.lon.toFixed(5)}`, detail: 'Check this exact position', ...position })] : []);
      setActive(0);
      setState(fine ? 'done' : position ? 'outside' : 'link');
      setOpen(true);
      return;
    }
    if (text.trim().length < 2) {
      setOpen(false);
      setPlaces([]);
      setState('idle');
      return;
    }
    // The old list must not be chosen by mistake while the new one is on its way.
    setPlaces([]);
    setState('loading');
    setOpen(true);
    timer.current = setTimeout(async () => {
      const controller = new AbortController();
      request.current = controller;
      try {
        await searchPlaces(text, controller.signal, (found, finished) => {
          if (pickFirst.current && found.length) return void pick(found[0]);
          setPlaces(found);
          setActive(0);
          setState(finished ? 'done' : 'loading');
        });
      } catch {
        if (!controller.signal.aborted) { setPlaces([]); setState('failed'); }
      }
    }, 180);
  };

  const clear = () => {
    type('');
    setVenue(null);
  };

  /** The button at the end of the box, and the Enter key. */
  const go = () => {
    if (!query.trim()) return void box.current?.focus();
    if (venue && query === chosen.current) {
      box.current?.blur(); // puts the phone keyboard away
      return void answer.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (places.length) {
      box.current?.blur();
      return void pick(places[active]);
    }
    if (state === 'loading') pickFirst.current = true;
    if (state === 'failed' || state === 'idle') { type(query); pickFirst.current = true; }
    setOpen(true);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Enter') {
      e.preventDefault();
      return go();
    }
    if (!open || !places.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((n) => (n + (e.key === 'ArrowDown' ? 1 : places.length - 1)) % places.length);
    }
  };

  const zone = venue && ZONES.find((z) => z.id === venue.result.zone)!;

  return (
    <div className={venue ? 'grid gap-6 lg:gap-x-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_1fr] lg:gap-y-0 xl:grid-cols-[minmax(0,1fr)_460px]' : ''}>
      <div>
        <p className="mb-3 font-sans text-[0.95rem] font-medium text-gold">Important: drone shows need permission</p>
        <h2 className="mb-5 font-bebas text-[clamp(2.9rem,min(7vw,11vh),6.4rem)] leading-[0.9] tracking-[0.02em]">
          <span className="block text-gold">Call us 6 to 7 weeks</span>
          <span className="block text-text">before your event</span>
        </h2>

        <label htmlFor="zone-place" className="mb-2 block font-sans text-[1rem] font-medium text-white">
          Where is your event? Check its zone
        </label>
        <div className="relative z-20 mb-4 max-w-[760px] font-sans">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 fill-none stroke-[#5f6368] stroke-2">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" strokeLinecap="round" />
          </svg>
          <input
            ref={box}
            id="zone-place"
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls="zone-places"
            aria-autocomplete="list"
            aria-activedescendant={open && places.length ? `zone-place-${active}` : undefined}
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Search venue, area, city or 23.0225, 72.5714"
            value={query}
            onChange={(e) => type(e.target.value)}
            onFocus={() => { onUse(); wakeSearch(); if (places.length && !venue) setOpen(true); }}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
            className={`h-14 w-full cursor-text rounded-full border-2 border-transparent bg-white pl-12 text-ellipsis text-[1rem] text-[#202124] ${query ? 'pr-[8.2rem] sm:pr-[11.6rem]' : 'pr-[5.6rem] sm:pr-[9rem]'} shadow-lg outline-none placeholder:text-[#5f6368] focus:border-gold`}
          />
          {query && (
            <button type="button" aria-label="Clear the location" onClick={clear} className="absolute right-[5.4rem] top-1/2 h-11 w-10 -translate-y-1/2 sm:right-[8.8rem] cursor-pointer rounded-full text-[1.5rem] leading-none text-[#5f6368] hover:text-black md:cursor-none">
              &times;
            </button>
          )}
          <button
            type="button"
            aria-label="Check the zone"
            onMouseDown={(e) => e.preventDefault()} // the list of places stays open under the click
            onClick={go}
            className="absolute right-1.5 top-1/2 flex h-11 -translate-y-1/2 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-gold px-4 text-[0.95rem] font-semibold text-black transition-colors hover:bg-gold-light md:cursor-none"
          >
            <span>Check<span className="max-sm:hidden"> zone</span></span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-black stroke-[2.5] max-sm:hidden"><path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {open && (
            <div className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-[14px] bg-white text-[#202124] shadow-2xl">
              <ul id="zone-places" role="listbox" aria-label="Places">
                {places.map((p, n) => (
                  <li
                    key={p.id}
                    id={`zone-place-${n}`}
                    role="option"
                    aria-selected={n === active}
                    onPointerDown={(e) => e.preventDefault()}
                    onPointerMove={() => setActive(n)}
                    onClick={() => void pick(p)}
                    className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 md:cursor-none ${n === active ? 'bg-[#f1f3f4]' : ''}`}
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-[#5f6368]"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg>
                    <span className="min-w-0">
                      <span className="block truncate text-[0.95rem] font-medium">{p.name}</span>
                      <span className="block truncate text-[0.82rem] text-[#5f6368]">{p.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
              {!places.length && (
                <p role="status" className="px-5 py-4 text-[0.9rem]">
                  {state === 'loading' ? 'Searching…' : state === 'failed'
                    ? 'The search is not answering. Please call us and we will check the zone for you.'
                    : state === 'outside' ? 'This position is not in India.'
                    : state === 'link' ? 'This link does not show the position. In Google Maps, press and hold the venue, then copy the two numbers here.'
                    : 'Place not found. Type the area or city, then move the pin on the map.'}
                </p>
              )}
              {places.length > 0 && places[0].id !== 'position' && (
                <p className="border-t border-[#e3e5e8] px-4 py-2.5 text-[0.82rem] text-[#5f6368]">
                  Venue not listed? Choose its area or city, then move the pin on the map.
                  {places[0].source === 'google' && <span translate="no" className="float-right pl-3 font-medium">Google Maps</span>}
                </p>
              )}
            </div>
          )}
        </div>

        <ul ref={answer} className="mb-4 grid max-w-[760px] gap-2 font-sans sm:grid-cols-3 sm:gap-3">
          {ZONES.map((z) => {
            const on = zone?.id === z.id;
            return (
              <li
                key={z.id}
                aria-current={on || undefined}
                className={`relative flex items-center gap-2 rounded-[4px] border-2 px-4 py-2 transition-[opacity,background-color,box-shadow] duration-500 sm:flex-col sm:items-start sm:gap-1 sm:py-3 ${zone && !on ? 'opacity-45' : ''}`}
                style={on
                  ? { borderColor: z.color, backgroundColor: z.color, boxShadow: `0 0 34px ${z.color}80` }
                  : { borderColor: `${z.color}80`, backgroundColor: 'rgba(0,0,0,0.7)' }}
              >
                <span className={`flex w-[7.1rem] shrink-0 items-center gap-2.5 whitespace-nowrap text-[0.9rem] font-medium sm:w-auto ${on ? 'text-black' : 'text-white'}`}>
                  <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: on ? '#000' : z.color }} />
                  {z.name}
                </span>
                <span className="flex items-baseline gap-2 whitespace-nowrap">
                  <span className="font-bebas text-[2.2rem] leading-none sm:text-[3rem]" style={{ color: on ? '#000' : z.color }}>{z.time}</span>
                  <span className={`text-[0.9rem] ${on ? 'text-black' : 'text-white'}`}>{z.unit}{z.more && <span className="max-sm:hidden"> {z.more}</span>}</span>
                </span>
                {on && <span className="ml-auto whitespace-nowrap rounded-full bg-black px-2 py-1 text-[0.72rem] font-medium text-white sm:absolute sm:right-2.5 sm:top-2.5 sm:ml-0">{z.id === 'green' ? 'To confirm' : 'Your venue'}</span>}
              </li>
            );
          })}
        </ul>

        <div role="status" className="mb-5 max-w-[760px] font-sans text-[0.95rem] leading-[1.65] text-white">
          {venue && zone && (
            <p>
              <strong style={{ color: zone.color }}>{zone.id === 'green' ? 'May be a' : 'Likely'} {zone.name.toLowerCase()}.</strong>{' '}
              {venue.name} is {venue.result.reason}. {zone.advice}
            </p>
          )}
        </div>
      </div>

      {venue && zone && (
        <figure className="flex min-h-[380px] flex-col lg:col-start-2 lg:row-span-2 lg:row-start-1 overflow-hidden rounded-[8px] border-2 bg-[#0c0c0d] font-sans" style={{ borderColor: zone.color }}>
          <div className="isolate min-h-0 flex-1">
            <ZoneMap lat={venue.lat} lon={venue.lon} color={zone.color} onMove={(lat, lon) => void check('Your spot', `Near ${query} [map ${lat.toFixed(4)}, ${lon.toFixed(4)}]`, lat, lon)} />
          </div>
          <figcaption className="px-4 py-3 text-[0.82rem] leading-[1.55] text-white/85">
            <span className="block text-white">Tap the map or drag the pin to your exact venue.</span>
            This is a first estimate from airport and border distances, not an official result. We confirm the zone before applying.
          </figcaption>
        </figure>
      )}

        <div className="flex flex-wrap content-start gap-3 sm:gap-5 lg:col-start-1 lg:row-start-2">
          <button
            onClick={() =>
              onOpenModal(
                'Book your show date',
                'Share your event date and venue. The earlier you tell us, the more time we have to apply for permission.',
                venue && zone ? `${venue.address} (${zone.id === 'green' ? 'may be' : 'likely'} ${zone.name.toLowerCase()})` : undefined
              )
            }
            className="cursor-pointer rounded-[2px] bg-gold px-7 py-4 font-sans text-[0.88rem] font-semibold text-black transition-colors hover:bg-gold-light md:cursor-none md:px-9"
          >
            Tell us your date
          </button>
          <a
            href={OFFICIAL_MAP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-[2px] border border-white/40 bg-black/50 px-7 py-4 font-sans text-[0.88rem] text-text transition-colors hover:border-gold hover:text-gold md:cursor-none md:px-9"
          >
            Open the official zone map ↗
          </a>
        </div>
    </div>
  );
}
