import CityLandingPage from '@/components/CityLandingPage';
import { CITIES } from '@/lib/seo/cities';
import { cityImage } from '@/lib/seo/city-server';

export default function UdaipurPage() {
  return (
    <CityLandingPage
      slug="drone-light-show-udaipur"
      content={CITIES['drone-light-show-udaipur']}
      image={cityImage('drone-light-show-udaipur', 'Udaipur')}
      city="Udaipur"
      tagline="Destination Wedding Drone Shows in Udaipur"
      h1="Drone Light Show in Udaipur"
      introText="FLYBIT Dynamics designs custom drone light shows for destination weddings and events in Udaipur. Our crew travels from Ahmedabad with the fleet, and every show is designed for you: couple names, monograms and messages for your guests, timed to your music."
      landmarkDetails="Udaipur's lakes, palace hotels and resorts make a beautiful backdrop for a drone show. Shows near water and heritage buildings need careful planning of the launch area and the flight area, and the hotel and the airspace both have to allow it. We check this with your venue before booking is final. Prices for drone shows in Udaipur start from ₹4 lakh."
      popularEvents="Destination weddings, receptions and sangeet nights, sky proposals, and corporate retreats."
    />
  );
}
