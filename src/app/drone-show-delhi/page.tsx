import CityLandingPage from '@/components/CityLandingPage';
import { CITIES } from '@/lib/seo/cities';
import { cityImage } from '@/lib/seo/city-server';

export default function DelhiPage() {
  return (
    <CityLandingPage
      slug="drone-show-delhi"
      content={CITIES['drone-show-delhi']}
      image={cityImage('drone-show-delhi', 'Delhi')}
      city="Delhi"
      tagline="Private & Corporate Drone Shows in Delhi NCR"
      h1="Drone Show in Delhi"
      introText="FLYBIT Dynamics designs custom drone light shows for weddings, brand launches and corporate events in Delhi NCR. Our crew travels from Ahmedabad with the fleet, and every show is designed for you: your names, your logo or your message, timed to your music."
      landmarkDetails="Much of central Delhi and the area around the airport is restricted airspace, so the venue decides what is possible. Farmhouses on the city's edges and many venues in Gurugram, Noida and Faridabad can work. We check your venue on the Digital Sky airspace map first and then apply for the permissions. Prices start from ₹4 lakh."
      popularEvents="Farmhouse weddings and receptions, product and brand launches, corporate annual days and award nights, and private celebrations."
    />
  );
}
