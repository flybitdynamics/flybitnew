import CityLandingPage from '@/components/CityLandingPage';
import { CITIES } from '@/lib/seo/cities';
import { cityImage } from '@/lib/seo/city-server';

export default function AhmedabadPage() {
  return (
    <CityLandingPage
      slug="drone-show-ahmedabad"
      content={CITIES['drone-show-ahmedabad']}
      image={cityImage('drone-show-ahmedabad', 'Ahmedabad')}
      city="Ahmedabad"
      tagline="Gujarat's Leading Drone Swarm Experts"
      h1="Drone Show in Ahmedabad"
      introText="Bring cutting-edge innovation to Gujarat's cultural heart. FLYBIT Dynamics delivers spectacular drone light show ahmedabad experiences. Whether you are looking for a public drone show in ahmedabad or a private display, we design a custom drone show ahmedabad event that provides premium entertainment for Navratri festivals, corporate milestones, and grand private functions."
      landmarkDetails="From the technology hubs and Sabarmati Riverfront to major sports stadiums, Ahmedabad is a center of rapid growth. As the premier drone show company in gujarat, we comply perfectly with local flight permissions. For details on the ahmedabad drone show cost, our packages are scaled to deliver high-density drone animations for thousands of spectators."
      popularEvents="We specialize in national holiday celebrations (Independence Day, Republic Day), major corporate inaugurations, and massive cultural gatherings. From a corporate drone show gujarat launch to grand weddings, we light up the sky with custom choreographies."
    />
  );
}
