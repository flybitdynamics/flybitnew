/** Every city page, for links and the city directory. Kept free of server-only code so client components can use it. */
export interface CityLink {
  slug: string;
  name: string;
  state: string;
}

export const CITY_INDEX: CityLink[] = [
  // Gujarat (home state)
  { slug: 'drone-show-ahmedabad', name: 'Ahmedabad', state: 'Gujarat' },
  { slug: 'drone-show-gandhinagar', name: 'Gandhinagar', state: 'Gujarat' },
  { slug: 'drone-show-surat', name: 'Surat', state: 'Gujarat' },
  { slug: 'drone-show-vadodara', name: 'Vadodara', state: 'Gujarat' },
  { slug: 'drone-show-rajkot', name: 'Rajkot', state: 'Gujarat' },
  // Rajasthan
  { slug: 'drone-show-jaipur', name: 'Jaipur', state: 'Rajasthan' },
  { slug: 'drone-light-show-udaipur', name: 'Udaipur', state: 'Rajasthan' },
  { slug: 'drone-show-jodhpur', name: 'Jodhpur', state: 'Rajasthan' },
  { slug: 'drone-show-jaisalmer', name: 'Jaisalmer', state: 'Rajasthan' },
  // North
  { slug: 'drone-show-delhi', name: 'Delhi NCR', state: 'Delhi' },
  { slug: 'drone-show-chandigarh', name: 'Chandigarh', state: 'Chandigarh' },
  { slug: 'drone-show-amritsar', name: 'Amritsar', state: 'Punjab' },
  { slug: 'drone-show-lucknow', name: 'Lucknow', state: 'Uttar Pradesh' },
  { slug: 'drone-show-ayodhya', name: 'Ayodhya', state: 'Uttar Pradesh' },
  { slug: 'drone-show-varanasi', name: 'Varanasi', state: 'Uttar Pradesh' },
  // West and central
  { slug: 'drone-show-mumbai', name: 'Mumbai', state: 'Maharashtra' },
  { slug: 'drone-show-pune', name: 'Pune', state: 'Maharashtra' },
  { slug: 'drone-show-goa', name: 'Goa', state: 'Goa' },
  { slug: 'drone-show-indore', name: 'Indore', state: 'Madhya Pradesh' },
  // South and east
  { slug: 'drone-show-bengaluru', name: 'Bengaluru', state: 'Karnataka' },
  { slug: 'drone-show-mysore', name: 'Mysuru', state: 'Karnataka' },
  { slug: 'drone-show-hyderabad', name: 'Hyderabad', state: 'Telangana' },
  { slug: 'drone-show-chennai', name: 'Chennai', state: 'Tamil Nadu' },
  { slug: 'drone-show-kochi', name: 'Kochi & Kerala', state: 'Kerala' },
  { slug: 'drone-show-kolkata', name: 'Kolkata', state: 'West Bengal' },
];

/** The most searched cities, shown first in link lists. */
const MAJOR = ['drone-show-ahmedabad', 'drone-show-mumbai', 'drone-show-delhi', 'drone-show-jaipur', 'drone-show-hyderabad', 'drone-show-bengaluru', 'drone-show-kolkata', 'drone-light-show-udaipur'];

/** Cities to link from a page: same-state cities first, then the major cities, at most `max`. */
export function nearbyCities(currentSlug?: string, max = 8): CityLink[] {
  const current = CITY_INDEX.find((c) => c.slug === currentSlug);
  const sameState = current ? CITY_INDEX.filter((c) => c.state === current.state && c.slug !== currentSlug) : [];
  const majors = MAJOR.map((s) => CITY_INDEX.find((c) => c.slug === s)!).filter((c) => c.slug !== currentSlug);
  const seen = new Set<string>();
  return [...sameState, ...majors].filter((c) => (seen.has(c.slug) ? false : (seen.add(c.slug), true))).slice(0, max);
}

/** Cities grouped by state, in the order above. */
export function citiesByState(): { state: string; cities: CityLink[] }[] {
  const groups: { state: string; cities: CityLink[] }[] = [];
  for (const c of CITY_INDEX) {
    let g = groups.find((x) => x.state === c.state);
    if (!g) groups.push((g = { state: c.state, cities: [] }));
    g.cities.push(c);
  }
  return groups;
}
