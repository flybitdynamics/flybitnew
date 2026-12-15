import CityLandingPage from '@/components/CityLandingPage';
import { CITIES } from '@/lib/seo/cities';
import { cityImage } from '@/lib/seo/city-server';

export default function JaipurPage() {
  return (
    <CityLandingPage
      slug="drone-show-jaipur"
      content={CITIES['drone-show-jaipur']}
      image={cityImage('drone-show-jaipur', 'Jaipur')}
      city="Jaipur"
      tagline="Premium Drone Shows in Rajasthan"
      h1="Drone Show in Jaipur"
      introText="Breathe life into the Pink City's historical sky. FLYBIT Dynamics brings world-class drone light show jaipur displays to Rajasthan, painting the royal horizon. Our team designs custom drone show jaipur spectacles and performs the finest drone show in jaipur with up to 200 synchronized drones for weddings and events."
      landmarkDetails="From the grand backdrops of heritage palaces like Fairmont and Rambagh Palace to modern convention centers, Jaipur represents royal hospitality. As the leading drone show company in rajasthan, our drone swarms perform complex choreographies. We work closely with planners to detail the drone light show jaipur cost according to design scale."
      popularEvents="We collaborate with top-tier organizers to deliver a spectacular wedding drone show jaipur sky finale, corporate brand launches, and desert festival openings that leave guests completely spellbound."
    />
  );
}
