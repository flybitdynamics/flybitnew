/**
 * Google's own place search and map for the zone checker. Needs NEXT_PUBLIC_GOOGLE_MAPS_KEY, a key that
 * Google accepts only from our website. Without it, or when Google refuses, the checker uses our own list
 * and OpenStreetMap instead.
 */
import type { Place } from './places';

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? '';

let loading: Promise<void> | null = null;
let refused = false;

export const googleIsUsable = () => KEY !== '' && !refused;

/** Google calls this name when it does not accept the key, also some time after loading. */
type WithCallbacks = Window & { gm_authFailure?: () => void; flybitMapsReady?: () => void };

export function loadGoogle(): Promise<void> {
  if (!googleIsUsable()) return Promise.reject(new Error('Google Maps is not available'));
  loading ??= new Promise<void>((resolve, reject) => {
    const w = window as WithCallbacks;
    const fail = () => {
      refused = true;
      window.dispatchEvent(new Event('flybit-google-refused'));
      reject(new Error('Google Maps did not load'));
    };
    const timer = setTimeout(fail, 8000);
    w.gm_authFailure = fail;
    w.flybitMapsReady = () => { clearTimeout(timer); resolve(); };
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&v=weekly&loading=async&libraries=places&language=en&region=IN&callback=flybitMapsReady`;
    script.async = true;
    script.onerror = () => { clearTimeout(timer); fail(); };
    document.head.append(script);
  });
  return loading;
}

/** One visitor's typing and final choice count as one search on Google's bill. */
let session: google.maps.places.AutocompleteSessionToken | null = null;

export async function googlePlaces(query: string): Promise<Place[]> {
  await loadGoogle();
  const { AutocompleteSuggestion, AutocompleteSessionToken } = (await google.maps.importLibrary('places')) as google.maps.PlacesLibrary;
  session ??= new AutocompleteSessionToken();
  const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
    input: query,
    sessionToken: session,
    includedRegionCodes: ['in'],
    language: 'en',
    region: 'in',
  });
  return suggestions.flatMap(({ placePrediction: p }) => {
    if (!p) return [];
    return {
      id: p.placeId,
      name: p.mainText?.text ?? p.text.text,
      detail: (p.secondaryText?.text ?? '').replace(/,? ?India$/, ''),
      source: 'google' as const,
      locate: async () => {
        const place = p.toPlace();
        session = null;
        await place.fetchFields({ fields: ['location'] });
        if (!place.location) throw new Error('Google gave no position');
        return { lat: place.location.lat(), lon: place.location.lng() };
      },
    };
  });
}
