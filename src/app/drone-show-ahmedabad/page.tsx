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
      tagline="Drone Shows from Our Home Base in Gujarat"
      h1="Drone Show in Ahmedabad"
      introText="FLYBIT Dynamics is an Ahmedabad drone show company. Our office, fleet and crew are on Science City Road, so we design and fly shows across the city and Gujarat without long travel. We have flown shows in and around Ahmedabad for temples, schools, civic celebrations, science festivals, police sports events and weddings."
      landmarkDetails="Shows in Ahmedabad fly from school grounds, temple campuses, farmhouses, party plots and open lawns on the city's edges. Because we are local, we can visit your venue before the show, check the airspace near the airport and plan a safe launch area with you. Prices for drone shows in Ahmedabad start from ₹4 lakh."
      popularEvents="Navratri and Garba nights, temple festivals and anniversaries, school and campus inaugurations, weddings and receptions, corporate annual days, real-estate launches and Uttarayan celebrations."
    />
  );
}
