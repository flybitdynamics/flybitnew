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
      tagline="Wedding & Event Drone Shows in Jaipur"
      h1="Drone Show in Jaipur"
      introText="FLYBIT Dynamics designs custom drone light shows for weddings and events in Jaipur. Our crew travels from Ahmedabad with the fleet, and we fly shows of up to 200 drones. Couple names, monograms, palace outlines and messages for your guests can all be drawn in light."
      landmarkDetails="Jaipur's palace hotels, heritage properties and wedding lawns make beautiful settings for a drone show. Each venue needs a safe launch area and approval for the flight, so we check the location with your planner and the hotel before booking is final. Prices for drone shows in Jaipur start from ₹4 lakh."
      popularEvents="Destination weddings and receptions, sangeet nights, corporate offsites and award nights, and festival celebrations."
    />
  );
}
