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
      tagline="Private & Corporate Drone Shows in Maharashtra"
      h1="Drone Show in Mumbai"
      introText="FLYBIT Dynamics designs custom drone light shows for weddings, brand launches and corporate events in and around Mumbai. Our crew travels from Ahmedabad with the fleet, and every show is designed for your event: your names, your logo or your message, timed to your music."
      landmarkDetails="Mumbai has two airports and dense neighbourhoods, so much of the city's airspace is controlled and the venue decides what is possible. Open venues in Navi Mumbai, Thane, Lonavala and Alibaug often work well. We check your venue on the Digital Sky airspace map before quoting, then apply for the permissions. Prices start from ₹4 lakh."
      popularEvents="Weddings and receptions at resorts and lawns, product and brand launches, corporate annual days, and festival and private celebrations."
    />
  );
}
