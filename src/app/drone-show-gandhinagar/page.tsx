import CityLandingPage from '@/components/CityLandingPage';
import { CITY_PAGE_BY_SLUG, cityContent } from '@/lib/seo/city-pages';
import { cityImage, cityPageMetadata } from '@/lib/seo/city-server';

const SLUG = 'drone-show-gandhinagar';

export const metadata = cityPageMetadata(SLUG);

export default function Page() {
  const c = CITY_PAGE_BY_SLUG[SLUG];
  return (
    <CityLandingPage
      slug={SLUG}
      city={c.city}
      h1={`Drone Show in ${c.city}`}
      tagline={c.tagline}
      introText={c.introText}
      landmarkDetails={c.landmarkDetails}
      popularEvents={c.popularEvents}
      content={cityContent(c)}
      image={cityImage(SLUG, c.city)}
    />
  );
}
