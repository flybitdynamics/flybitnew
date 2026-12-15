import CityLandingPage from '@/components/CityLandingPage';
import { CITIES } from '@/lib/seo/cities';
import { cityImage } from '@/lib/seo/city-server';

export default function MumbaiPage() {
  return (
    <CityLandingPage
      slug="drone-show-mumbai"
      content={CITIES['drone-show-mumbai']}
      image={cityImage('drone-show-mumbai', 'Mumbai')}
      city="Mumbai"
      tagline="Premium Drone Shows in Maharashtra"
      h1="Drone Show in Mumbai"
      introText="Animate the horizon of India's entertainment capital. FLYBIT Dynamics brings high-density drone light show mumbai spectacles to Maharashtra. We illuminate the Arabian Sea with precise, synchronized drone show in mumbai choreographies and custom drone show mumbai designs."
      landmarkDetails="From the iconic Gateway of India backdrops to corporate headquarters in BKC, Mumbai demands perfection. As a premier drone show company in mumbai, we engineer our swarms to fly safely in coastal winds. For queries regarding the mumbai drone show cost, we offer packages scaled to high-density urban environments."
      popularEvents="We collaborate with top-tier agencies and sports teams to deliver landmark spectacles, including corporate launches, stadium openings, and a grand wedding drone show mumbai experience."
    />
  );
}
